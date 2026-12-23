/**
 * cities.ts — cities: what they work, grow and build (STORY-028, design 8a).
 *
 * Civilization I's base rules, with the numbers from Freeciv (GPL, commit 75451811f4):
 *  - a citizen eats 2 food (common/game.h RS_DEFAULT_FOOD_COST; civ1 keeps the default)
 *  - the food box of a size-n city holds 20 + 10 × (n − 1) (data/civ1/game.ruleset
 *    granary_food_ini 20 and granary_food_inc 10, at the default foodbox of 100 %,
 *    common/game.h GAME_DEFAULT_FOODBOX)
 *  - Militia (here Soturi) costs 10 shields, Settlers 40 shields and one citizen
 *    (data/civ1/units.ruleset build_cost and pop_cost)
 *  - a city works its centre and one tile per citizen within init_city_radius_sq 5
 *    (data/civ1/game.ruleset); on the hex grid that is two rings, 19 tiles
 *  - the centre yields food as if irrigated (data/civ1/effects.ruleset
 *    effect_irrigation_center with terrain.ruleset irrigation_food_incr)
 *  - under Despotism, the starting government (data/civ1/nations.ruleset), a city pays
 *    1 shield for each unit it built beyond 3 free ones (units.ruleset uk_shield,
 *    effects.ruleset Unit_Upkeep_Free_Per_City) and 1 food for each settler (uk_food);
 *    a unit it cannot pay for is disbanded (cities.ruleset missing_unit_upkeep)
 * One turn is one game day. Own choices: citizens work the tiles with the most
 * 2 × food + shields + trade, and a starving city shrinks with an empty food box.
 */
import type { HistoryEvent } from './history';
import type { Strategy } from './strategy';
import { mealsReady, MEAL_FOOD, type ChainState } from './chains';
import { GOVERNMENTS, governed, type Government } from './government';
import { isAttacker, type Attacker } from './war';
import { isShip, SHIPS, type Ship } from './ships';
import { isPlane, PLANES, type Plane } from './planes';
import { improvementYield } from './improvements';
import { NEEDS, replaced, splitTrade, type Advance } from './science';
import { tilesInRings } from './pathfinding';
import { tileYield, type ResourceKind, type Terrain, type TileInfo, type Yield } from './terrainTypes';

/** Extra food on a city centre: irrigation_food_incr of the terrains that can be irrigated. */
export const CENTRE_IRRIGATION: Partial<Record<Terrain, number>> = { desert: 1, grassland: 1, hills: 1, plains: 1 };

/**
 * A worked tile's yield; the centre gets its irrigation, and its road: Freeciv civ1 has a
 * road on every city centre (terrain.ruleset extra Road, flag AlwaysOnCityCenter, commit
 * 63c099a4), +1 trade on desert, grassland and plains (STORY-040).
 */
export function workedYield(info: TileInfo, centre: boolean): Yield {
  const y = tileYield(info);
  return centre ? { ...y, food: y.food + (CENTRE_IRRIGATION[info.terrain] ?? 0), trade: y.trade + improvementYield('road', info.terrain).trade } : y;
}

/** Units a city built and still supports, and how many of them are settlers. */
export interface Support {
  units: number;
  settlers: number;
  /** What the player has for every city (STORY-123): Hoover Dam, Fusion Power and Recycling. */
  hoover?: boolean;
  fusion?: boolean;
  recycling?: boolean;
}
const NO_SUPPORT: Support = { units: 0, settlers: 0 };

/** Food a citizen eats each day. */
export const FOOD_PER_CITIZEN = 2;
/** Rings a site is judged by, and mapped when a city is founded there. */
export const CITY_RINGS = 2;

/**
 * Rings of tiles a city may work (STORY-039, own rule so that the area grows with the city):
 * one at size 1, two at 2 to 4, three from size 5. Civ I has a fixed area of 21 tiles.
 */
export const cityRings = (size: number) => (size <= 1 ? 1 : size <= 4 ? 2 : 3);

/** What a city's citizens work for: food, a balance, or production (STORY-039). */
export type Focus = 'food' | 'balanced' | 'production';
export const FOCUS_NAMES: Record<Focus, string> = { food: 'Ruoka', balanced: 'Tasapaino', production: 'Tuotanto' };
/** How a tile is valued for each focus (own weights). */
const FOCUS_SCORE: Record<Focus, (y: Yield) => number> = {
  food: y => 4 * y.food + y.shield + y.trade,
  balanced: y => 2 * y.food + y.shield + y.trade,
  production: y => y.food + 3 * y.shield + y.trade,
};

/**
 * Buildings (STORY-038), Freeciv civ1 buildings.ruleset (commit 27a6a0c1): build_cost and
 * upkeep in gold a day. A granary keeps half of the new food box when the city grows
 * (effects.ruleset Growth_Food 50), walls give defenders +200 % (Defend_Bonus 200, and no
 * fortify bonus with walls), a marketplace +50 % gold (Output_Bonus 50), a library +50 %
 * science (STORY-040). Each needs an advance (science.ts NEEDS).
 */
export const BUILDINGS = ['granary', 'walls', 'market', 'library', 'temple', 'aqueduct', 'colosseum', 'colossus', 'gardens', 'greatwall', 'fishery', 'sawmill', 'quarry', 'field', 'lumberjack', 'mill', 'bakery',
  'harbour', 'sealery', 'canal', 'lodge', 'corral', 'farmstead', 'forge', 'stable', 'oilwell', 'jeweller', 'mint', 'oracle', 'greatlibrary', 'observatory',
  'cathedral', 'university', 'bank', 'chapel', 'bach', 'theatre',
  'factory', 'powerplant', 'magellan', 'newton', 'darwin', 'suffrage', 'nations',
  'hydro', 'nuclearplant', 'mfgplant', 'hoover', 'seti', 'cure', 'apollo', 'manhattan', 'sdi'] as const;
/**
 * The terrain buildings (STORY-070; Sami 2026-10-20, own rules): a city builds them from the
 * start where its two rings hold their terrain, each 30 shields, no upkeep, +1 food or shield
 * a day. The first building of the game opens the units.
 */
export const TERRAIN_BUILDINGS = { fishery: ['ocean'], sawmill: ['forest', 'jungle'], quarry: ['hills', 'mountains'], field: ['grassland', 'plains'] } as const satisfies Record<string, readonly Terrain[]>;
export type TerrainBuilding = keyof typeof TERRAIN_BUILDINGS;
export const isTerrainBuilding = (b: Build): b is TerrainBuilding => b in TERRAIN_BUILDINGS;
/**
 * The resource buildings (STORY-073; Sami 2026-10-20: settling a new resource gives its
 * building, and the building done gives an advance, a unit or a bonus; own names and numbers).
 * A city with a known kind of special resource in its area builds the kind's building, 40
 * shields and no upkeep. It gives its bonus each day, and once, when it is done, its reward:
 * an advance (KNOWN_REWARD_GOLD gold if it is known already) or a unit of no city.
 */
export const RESOURCE_BUILDING_LIST = ['harbour', 'sealery', 'canal', 'lodge', 'corral', 'farmstead', 'forge', 'stable', 'oilwell', 'jeweller', 'mint'] as const;
export type ResourceBuilding = (typeof RESOURCE_BUILDING_LIST)[number];
export interface ResourceBuildingRule {
  kind: ResourceKind;
  food?: number;
  shield?: number;
  /** Citizens it calms, as a temple does. */
  content?: number;
  gold?: number;
  reward: Advance | 'scout' | 'settler' | 'horseman' | null;
}
export const RESOURCE_BUILDINGS: Record<ResourceBuilding, ResourceBuildingRule> = {
  harbour: { kind: 'fish', food: 2, reward: 'mapmaking' },
  sealery: { kind: 'seals', food: 2, reward: 'scout' },
  canal: { kind: 'oasis', food: 2, reward: 'pottery' },
  lodge: { kind: 'game', food: 1, shield: 1, reward: 'scout' },
  corral: { kind: 'reindeer', food: 2, reward: 'scout' },
  farmstead: { kind: 'fertile', food: 1, shield: 1, reward: 'settler' },
  forge: { kind: 'coal', shield: 2, reward: 'iron' },
  stable: { kind: 'horses', shield: 1, reward: 'horseman' },
  oilwell: { kind: 'oil', shield: 3, reward: null },
  jeweller: { kind: 'gems', content: 1, reward: 'ceremonial' },
  mint: { kind: 'gold', gold: 3, reward: 'currency' },
};
export const isResourceBuilding = (b: Build): b is ResourceBuilding => b in RESOURCE_BUILDINGS;
/** Gold a resource building gives instead of an advance already known (own). */
export const KNOWN_REWARD_GOLD = 30;
/** A city's resource buildings' bonus of one kind a day. */
const fromResources = (city: City, key: 'food' | 'shield' | 'content' | 'gold') =>
  city.buildings.reduce((sum, b) => sum + (isResourceBuilding(b) ? RESOURCE_BUILDINGS[b][key] ?? 0 : 0), 0);
/**
 * Wonders (STORY-045), Freeciv civ1 buildings.ruleset and effects.ruleset: once in the game,
 * no upkeep. Kolossi (Colossus, 200, Bronze Working): +1 trade on each tile the city works
 * that has trade (Output_Inc_Tile); Riippuvat puutarhat (Hanging Gardens, 300, Pottery): a
 * happy citizen in every city (Make_Happy 1, player range); Suuri muuri (Great Wall, 300,
 * Masonry): walls in every city (Defend_Bonus 200 at every city centre).
 */
export const WONDERS = ['colossus', 'gardens', 'greatwall', 'oracle', 'greatlibrary', 'observatory', 'chapel', 'bach', 'theatre', 'magellan', 'newton', 'darwin', 'suffrage', 'nations', 'hoover', 'seti', 'cure', 'apollo', 'manhattan'] as const;
export const isWonder = (b: Build): boolean => (WONDERS as readonly string[]).includes(b);
export type Building = (typeof BUILDINGS)[number];
export const UPKEEP: Record<Building, number> = { granary: 1, walls: 2, market: 1, library: 1, temple: 1, aqueduct: 2, colosseum: 4, colossus: 0, gardens: 0, greatwall: 0, fishery: 0, sawmill: 0, quarry: 0, field: 0, lumberjack: 0, mill: 0, bakery: 0,
  harbour: 0, sealery: 0, canal: 0, lodge: 0, corral: 0, farmstead: 0, forge: 0, stable: 0, oilwell: 0, jeweller: 0, mint: 0, oracle: 0, greatlibrary: 0, observatory: 0,
  cathedral: 3, university: 3, bank: 3, chapel: 0, bach: 0, theatre: 0,
  factory: 4, powerplant: 4, magellan: 0, newton: 0, darwin: 0, suffrage: 0, nations: 0,
  hydro: 4, nuclearplant: 2, mfgplant: 6, hoover: 0, seti: 0, cure: 0, apollo: 0, manhattan: 0, sdi: 4 };
/** The plants (STORY-123): only one adds to a city's shields, so a city builds one, and none once Hoover Dam does it for every city (own). */
export const PLANTS: readonly Build[] = ['powerplant', 'hydro', 'nuclearplant'];
/** Buildings whose upkeep the treasury has to bear before an advisor orders one. */
export const HEAVY: readonly Build[] = ['factory', 'mfgplant', 'sdi', ...PLANTS];
/** The building in the same city that another needs (STORY-124; Freeciv civ1 buildings.ruleset reqs). */
export const BUILDING_NEEDS: Partial<Record<Build, Building>> = { university: 'library', bank: 'market', powerplant: 'factory', hydro: 'factory', nuclearplant: 'factory', mfgplant: 'factory' };
export const isBuilding = (b: Build): b is Building => (BUILDINGS as readonly string[]).includes(b);

/**
 * Kultaa: the shields become gold each day and nothing is built (Freeciv classic Coinage,
 * genus Convert, data/classic/buildings.ruleset commit 27a6a0c1; Civ I has none). After a
 * soldier or a building the city goes on to it (STORY-039).
 */
export type Build = Defender | 'settler' | 'scout' | 'worker' | 'caravan' | Attacker | Ship | Plane | Building | 'coinage';
/** Soldiers defend their city; a phalanx twice as well (STORY-043), a musketeer three times (STORY-124), a rifleman five (STORY-122), mechanized infantry six (STORY-123). */
export type Defender = 'warrior' | 'phalanx' | 'musketeer' | 'rifleman' | 'mechinf';
export const DEFENDERS: readonly Defender[] = ['warrior', 'phalanx', 'musketeer', 'rifleman', 'mechinf'];
export const isSoldier = (b: string): b is Defender => (DEFENDERS as readonly string[]).includes(b);
export const BUILDS: Record<Build, { name: string; cost: number; pop: number }> = {
  warrior: { name: 'Soturi', cost: 10, pop: 0 },
  // Freeciv civ1 units.ruleset Phalanx: build_cost 20, attack 1, defense 2 (Bronze Working)
  phalanx: { name: 'Falangi', cost: 20, pop: 0 },
  // Freeciv civ1 units.ruleset Musketeers (STORY-124): build_cost 30, attack 2, defense 3 (Gunpowder)
  musketeer: { name: 'Muskettisoturi', cost: 30, pop: 0 },
  // Freeciv civ1 units.ruleset Riflemen (STORY-122): build_cost 30, attack 3, defense 5 (Conscription)
  rifleman: { name: 'Kiväärimies', cost: 30, pop: 0 },
  // Freeciv civ1 units.ruleset (STORY-064): Cavalry 20, Legion 20, Chariot 40, Catapult 40 (war.ts)
  horseman: { name: 'Ratsumies', cost: 20, pop: 0 },
  swordsman: { name: 'Miekkamies', cost: 20, pop: 0 },
  chariot: { name: 'Sotavaunut', cost: 40, pop: 0 },
  // Freeciv civ1 units.ruleset Knights (STORY-124): build_cost 40 (Chivalry)
  knight: { name: 'Ritari', cost: 40, pop: 0 },
  catapult: { name: 'Katapultti', cost: 40, pop: 0 },
  // Freeciv civ1 units.ruleset Cannon (STORY-122): build_cost 40 (Metallurgy); the ships are in ships.ts
  cannon: { name: 'Tykki', cost: 40, pop: 0 },
  // Freeciv civ1 units.ruleset (STORY-123): Mech. Inf. 50 (Labor Union), Armor 80 (Automobile) and
  // Artillery 60 (Robotics); the planes are in planes.ts
  mechinf: { name: 'Mekanisoitu jalkaväki', cost: 50, pop: 0 },
  armor: { name: 'Panssarivaunu', cost: 80, pop: 0 },
  artillery: { name: 'Tykistö', cost: 60, pop: 0 },
  ...(Object.fromEntries(Object.entries(PLANES).map(([k, r]) => [k, { name: r.name, cost: r.cost, pop: 0 }])) as Record<Plane, { name: string; cost: number; pop: number }>),
  ...(Object.fromEntries(Object.entries(SHIPS).map(([s, r]) => [s, { name: r.name, cost: r.cost, pop: 0 }])) as Record<Ship, { name: string; cost: number; pop: number }>),
  settler: { name: 'Uudisasukas', cost: 40, pop: 1 },
  // Own (STORY-070): Freeciv civ1 has no explorer
  scout: { name: 'Tiedustelija', cost: 20, pop: 0 },
  // Freeciv civ2civ3 units.ruleset Workers (STORY-093): build_cost 20, pop_cost 0, uk_shield 1, no tech
  worker: { name: 'Työläinen', cost: 20, pop: 0 },
  // Freeciv civ1 units.ruleset Caravan (STORY-121): build_cost 50, pop_cost 0, uk_shield 0, defense 1, NonMil, HelpWonder (Trade)
  caravan: { name: 'Karavaani', cost: 50, pop: 0 },
  granary: { name: 'Viljavarasto', cost: 60, pop: 0 },
  walls: { name: 'Muuri', cost: 120, pop: 0 },
  market: { name: 'Tori', cost: 80, pop: 0 },
  library: { name: 'Kirjasto', cost: 80, pop: 0 },
  // Freeciv civ1 buildings.ruleset Temple: build_cost 40, upkeep 1 (STORY-044)
  temple: { name: 'Temppeli', cost: 40, pop: 0 },
  // Freeciv civ1 buildings.ruleset (STORY-054): Aqueduct 120 and upkeep 2, Colosseum 100 and
  // upkeep 4, both with Construction
  aqueduct: { name: 'Vesijohto', cost: 120, pop: 0 },
  colosseum: { name: 'Areena', cost: 100, pop: 0 },
  colossus: { name: 'Kolossi', cost: 200, pop: 0 },
  gardens: { name: 'Riippuvat puutarhat', cost: 300, pop: 0 },
  greatwall: { name: 'Suuri muuri', cost: 300, pop: 0 },
  coinage: { name: 'Kultaa', cost: 0, pop: 0 },
  fishery: { name: 'Kalastamo', cost: 30, pop: 0 },
  sawmill: { name: 'Saha', cost: 30, pop: 0 },
  quarry: { name: 'Louhos', cost: 30, pop: 0 },
  field: { name: 'Pelto', cost: 30, pop: 0 },
  // The chain buildings of a new game's cities are built of planks and stone (STORY-088,
  // chains.ts); the three only they have get no shield cost anywhere (CHAIN_ONLY)
  lumberjack: { name: 'Metsuri', cost: 0, pop: 0 },
  mill: { name: 'Mylly', cost: 0, pop: 0 },
  bakery: { name: 'Leipomo', cost: 0, pop: 0 },
  // The resource buildings (STORY-073, own)
  harbour: { name: 'Kalasatama', cost: 40, pop: 0 },
  sealery: { name: 'Pyyntiasema', cost: 40, pop: 0 },
  canal: { name: 'Kastelukanava', cost: 40, pop: 0 },
  lodge: { name: 'Metsästysmaja', cost: 40, pop: 0 },
  corral: { name: 'Poroaitaus', cost: 40, pop: 0 },
  farmstead: { name: 'Viljelmä', cost: 40, pop: 0 },
  forge: { name: 'Paja', cost: 40, pop: 0 },
  stable: { name: 'Talli', cost: 40, pop: 0 },
  oilwell: { name: 'Öljylähde', cost: 40, pop: 0 },
  jeweller: { name: 'Koruverstas', cost: 40, pop: 0 },
  mint: { name: 'Rahapaja', cost: 40, pop: 0 },
  // The iron age's wonders (STORY-121), Freeciv civ1 buildings.ruleset: Oracle (Mysticism),
  // Great Library (Literacy) and Copernicus' Observatory (Astronomy), each 300 and upkeep 0
  oracle: { name: 'Ennustajan temppeli', cost: 300, pop: 0 },
  greatlibrary: { name: 'Suuri kirjasto', cost: 300, pop: 0 },
  observatory: { name: 'Tähtitorni', cost: 300, pop: 0 },
  // The middle ages (STORY-124), Freeciv civ1 buildings.ruleset (commit 731ae24): Cathedral 160,
  // University 160 and Bank 120, upkeep 3 each; the wonders Michelangelo's Chapel 300, J.S. Bach's
  // Cathedral 400 and Shakespeare's Theatre 400
  cathedral: { name: 'Katedraali', cost: 160, pop: 0 },
  university: { name: 'Yliopisto', cost: 160, pop: 0 },
  bank: { name: 'Pankki', cost: 120, pop: 0 },
  chapel: { name: 'Michelangelon kappeli', cost: 300, pop: 0 },
  bach: { name: 'Bachin katedraali', cost: 400, pop: 0 },
  theatre: { name: 'Shakespearen teatteri', cost: 400, pop: 0 },
  // The renaissance and the industrial age (STORY-122), Freeciv civ1 buildings.ruleset (commit
  // 731ae24): Factory 200 and Power Plant 160, upkeep 4 each; the wonders Magellan's Expedition
  // 400, Isaac Newton's College 400, Darwin's Voyage 300, Women's Suffrage 600 and United Nations
  // 600. No pollution (Sami 2026-12-22)
  factory: { name: 'Tehdas', cost: 200, pop: 0 },
  powerplant: { name: 'Voimala', cost: 160, pop: 0 },
  magellan: { name: 'Magalhãesin matka', cost: 400, pop: 0 },
  newton: { name: 'Newtonin koulu', cost: 400, pop: 0 },
  darwin: { name: 'Darwinin matka', cost: 300, pop: 0 },
  suffrage: { name: 'Äänioikeus', cost: 600, pop: 0 },
  nations: { name: 'Kansojen liitto', cost: 600, pop: 0 },
  // The modern and the atomic age (STORY-123), Freeciv civ1 buildings.ruleset (commit 731ae24):
  // Hydro Plant 240 and upkeep 4, Nuclear Plant 240 and 2, Mfg. Plant 320 and 6; the wonders
  // Hoover Dam, SETI Program, Cure For Cancer and Apollo Program 600 each
  hydro: { name: 'Vesivoimala', cost: 240, pop: 0 },
  nuclearplant: { name: 'Ydinvoimala', cost: 240, pop: 0 },
  mfgplant: { name: 'Tuotantolaitos', cost: 320, pop: 0 },
  hoover: { name: 'Hooverin pato', cost: 600, pop: 0 },
  seti: { name: 'SETI-ohjelma', cost: 600, pop: 0 },
  cure: { name: 'Syövän parannuskeino', cost: 600, pop: 0 },
  apollo: { name: 'Apollo-ohjelma', cost: 600, pop: 0 },
  // The nuclear war (STORY-133), the same ruleset: Manhattan Project 600, SDI Defense 200 and upkeep 4
  manhattan: { name: 'Manhattan-projekti', cost: 600, pop: 0 },
  sdi: { name: 'Ohjuskilpi', cost: 200, pop: 0 },
};

/**
 * The size a city cannot grow past without an aqueduct (STORY-054; Freeciv civ1
 * effects.ruleset Size_Adj 10, and Size_Unlimit with an Aqueduct).
 */
export const SIZE_LIMIT = 10;
export const sizeLimit = (city: City) => (city.buildings.includes('aqueduct') ? Infinity : SIZE_LIMIT);

/** Why a city may not start a build now: an advance or a building it needs, a newer unit in its place, or there already. */
export type BuildLock = 'advance' | 'building' | 'replaced' | 'built';

/**
 * The one check of what a city may start (STORY-124), for the advisors, the city's card and the
 * build command alike; null when it may. A wonder is there once among the player's `cities`. What
 * depends on the land and the open level is the game's (sim/game.ts startable).
 */
export function buildLock(city: City, kind: Build, known: { has(a: Advance): boolean }, cities: readonly City[]): BuildLock | null {
  if (isBuilding(kind) && (city.buildings.includes(kind) || (isWonder(kind) && cities.some(c => c.buildings.includes(kind))))) return 'built';
  if (PLANTS.includes(kind) && (PLANTS.some(b => city.buildings.includes(b as Building)) || cities.some(c => c.buildings.includes('hoover')))) return 'built';
  if (replaced(kind, known)) return 'replaced';
  if (NEEDS[kind] !== undefined && !known.has(NEEDS[kind]!)) return 'advance';
  const need = BUILDING_NEEDS[kind];
  return need !== undefined && !city.buildings.includes(need) ? 'building' : null;
}

/** Own city names (rule 4), given in order. */
export const CITY_NAMES = [
  'Aamuranta', 'Kivisalmi', 'Tuulikallio', 'Hopealahti', 'Karhuniemi', 'Sammalvuori', 'Kaislakorpi', 'Routajärvi',
  // More own names (STORY-060: a long game ran out of the eight and repeated them)
  'Koivuranta', 'Lumivaara', 'Peltoniemi', 'Kuusisalo', 'Hiekkalahti', 'Tähtiniemi', 'Ruskovaara', 'Myllysalmi',
  'Kalliokoski', 'Suvantola', 'Pajulahti', 'Vuorenrinne', 'Lehtokorpi', 'Kanervala', 'Jäkälänummi', 'Ahvenlampi',
];

export interface City {
  id: number;
  name: string;
  tile: number;
  /** The first city is the capital (design 8a: "Pääkaupunki"). */
  capital: boolean;
  size: number;
  /** Food and shields in store. */
  food: number;
  shields: number;
  build: Build;
  /** Buildings in the city (STORY-038). */
  buildings: Building[];
  /** A building put first from an advance's card (STORY-118): built before the advisors' choice. */
  first?: Building;
  /** What the citizens work for (STORY-039). */
  focus: Focus;
  /** The direction chosen from the advisor's card (STORY-128, strategy.ts), and the day it last came about the city. */
  strategy?: Strategy;
  asked?: number;
  /**
   * Citizens off the tiles as entertainers, 2 luxury each (STORY-061; Freeciv civ1
   * cities.ruleset specialist elvis, effects.ruleset Specialist_Output 2). Chosen each day.
   */
  entertainers?: number;
  /** A city-state taken (STORY-064): its land was the city-state's, not one of the player's sites. */
  native?: boolean;
  /** The tile each building stands on at the city level (STORY-071, placement.ts). */
  placed?: Partial<Record<Building, number>>;
  /** Buildings on their best ground, which give a bonus (STORY-071); set by placeAll. */
  best?: Building[];
  /**
   * The production chains (STORY-088): a new game's capital and the cities founded after it
   * (STORY-091) have them, and their chain buildings are built of planks and stone and make
   * goods instead of the terrain buildings' +1. Cities taken, the old start and saves from
   * before keep the old rules.
   */
  chain?: ChainState;
  /** What happened to the city, for its chronicle (STORY-106, history.ts); a save from before has none. */
  history?: HistoryEvent[];
  /** Culture gathered (STORY-093, culture.ts): it widens the border at the province level; a save from before has 0. */
  culture?: number;
  /** Days in disorder in a row, counted while the government falls by them (STORY-122). */
  riot?: number;
}

/** 1 when the building stands on its best ground (STORY-071, placement.ts). */
const onBest = (city: City, b: Building) => (city.best?.includes(b) ? 1 : 0);

export function foundCity(cities: City[], tile: number): City {
  const city: City = {
    // After the list, the names come round again with a number: "Aamuranta 2"
    id: cities.length, name: CITY_NAMES[cities.length % CITY_NAMES.length] + (cities.length >= CITY_NAMES.length ? ` ${Math.floor(cities.length / CITY_NAMES.length) + 1}` : ''), tile,
    capital: cities.length === 0, size: 1, food: 0, shields: 0, build: 'warrior', buildings: [], focus: 'balanced',
  };
  cities.push(city);
  return city;
}

/** A tile's yield for a city; `centre` for the city's own tile. */
export type YieldOf = (id: number, centre: boolean) => Yield;

/** Food box of a city of this size. */
export const granary = (size: number) => 20 + 10 * (size - 1);

/**
 * The centre and the best `size` tiles in the city's area that no other city works, by
 * the city's focus (balanced: 2 × food + shields + trade).
 */
export function workedTiles(city: City, yieldOf: YieldOf, taken: ReadonlySet<number> = new Set()): number[] {
  // Entertainers work no tile (STORY-061)
  const workers = city.size - (city.entertainers ?? 0);
  const score = FOCUS_SCORE[city.focus ?? 'balanced'];
  const around = tilesInRings(city.tile, cityRings(city.size))
    .filter(id => id !== city.tile && !taken.has(id))
    .map(id => [score(yieldOf(id, false)), id] as const)
    .sort((a, b) => b[0] - a[0] || a[1] - b[1])
    .map(([, id]) => id);
  return [city.tile, ...around.slice(0, workers)];
}

export interface CityYield extends Yield {
  /** Food left after the citizens and the settlers it supports have eaten. */
  surplus: number;
  /** In civil disorder (STORY-044): no surplus food or shields, no gold or science. */
  disorder?: boolean;
}

/**
 * Citizens content under Despotism before anything calms them (Freeciv civ1
 * effects.ruleset City_Unhappy_Size 4, Empire_Size_Base 10 and Empire_Size_Step 10;
 * common/city.c player_base_citizen_happiness, commit fc8f694f): one fewer from the 11th
 * city on, and one fewer again each 10 cities more.
 */
export function baseContent(cities: number, gov: Government = 'despotism'): number {
  // The base is per government (STORY-047): 9, 10 or 11 cities
  const base = GOVERNMENTS[gov].empireBase;
  const fewer = cities > base ? 1 + Math.floor((cities - base - 1) / 10) : 0;
  return Math.max(0, 4 - fewer);
}

export interface Mood {
  /** Happy citizens (Riippuvat puutarhat, STORY-045). */
  happy: number;
  content: number;
  unhappy: number;
  /** Citizens a temple and the soldiers calmed. */
  calmed: number;
  disorder: boolean;
}

/** What the player has that every city's mood feels (player range): wonders and Mysticism. */
export interface Faith {
  /** Riippuvat puutarhat (STORY-045). */
  gardens?: boolean;
  /** Ennustajan temppeli (STORY-121). */
  oracle?: boolean;
  mysticism?: boolean;
  /** Michelangelon kappeli and Bachin katedraali (STORY-124). */
  chapel?: boolean;
  bach?: boolean;
  /** Äänioikeus (STORY-122). */
  suffrage?: boolean;
  /** Syövän parannuskeino (STORY-123). */
  cure?: boolean;
}

/**
 * Citizens a temple calms (STORY-121, Freeciv civ1 effects.ruleset): 1 (effect_temple), and 1
 * more with Mysticism (effect_temple_1), with the Oracle (effect_oracle) and with both
 * (effect_oracle_mysticism): 1, 2, 2 or 4.
 */
export const templeCalms = (f: Faith) => 1 + (f.mysticism ? 1 : 0) + (f.oracle ? 1 : 0) + (f.oracle && f.mysticism ? 1 : 0);

/**
 * Citizens a cathedral calms (STORY-124): 4 (Freeciv civ1 effect_cathedral), and 3 more in every
 * city with one while the player has Michelangelo's Chapel (civ2civ3 effect_michelangelos_chapel,
 * chosen over civ1's 4 in the chapel's own city only; Sami 2026-12-21).
 */
export const cathedralCalms = (f: Faith) => 4 + (f.chapel ? 3 : 0);

/**
 * A city's mood: citizens over the content base are unhappy; a temple calms one or more
 * (Make_Content, templeCalms) and each soldier in the city one (Despotism: Martial_Law_Each 1),
 * and under the Republic each of its units away makes one unhappy (`away`).
 * Any unhappy citizen left over the happy ones means civil disorder (common/city.c
 * city_unhappy: happy < unhappy).
 */
export function cityMood(city: City, soldiers: number, cities: number, faith: Faith = {}, luxury = 0, gov: Government = 'despotism', away = 0): Mood {
  // Entertainers come out of the content ones and are never unhappy (common/city.c citizen_base_mood)
  const spes = city.entertainers ?? 0;
  let content = Math.max(0, Math.min(city.size, baseContent(cities, gov)) - spes);
  let unhappy = city.size - spes - content;
  let happy = 0;
  // Luxury first (STORY-046, common/city.c citizen_luxury_happy, happy_cost 2): content to
  // happy for 2, unhappy to happy for 4, then unhappy to content for 2
  let lux = luxury;
  for (; lux >= 2 && content > 0; lux -= 2) { content--; happy++; }
  for (; lux >= 4 && unhappy > 0; lux -= 4) { unhappy--; happy++; }
  if (lux >= 2 && unhappy > 0) { unhappy--; content++; }
  // Then the temple and the soldiers, then the gardens make a content citizen happy
  // An arena calms three (STORY-054, Freeciv civ1 effects.ruleset Colosseum Make_Content 3)
  const buildings = (city.buildings.includes('temple') ? templeCalms(faith) + onBest(city, 'temple') : 0) + (city.buildings.includes('colosseum') ? 3 : 0) + (city.buildings.includes('cathedral') ? cathedralCalms(faith) : 0) + fromResources(city, 'content');
  const calmed = Math.min(unhappy, buildings + Math.min(soldiers, GOVERNMENTS[gov].martialLaw));
  unhappy -= calmed;
  content += calmed;
  // Then its units away from home, under the Republic one unhappy each (STORY-125; common/city.c
  // citizen_happy_units): content to unhappy, then happy to unhappy for 2, then happy to content
  // (Unhappy_Factor), one fewer for each with Women's Suffrage (Make_Content_Mil_Per 1, STORY-122)
  let cost = away * Math.max(0, GOVERNMENTS[gov].awayUnhappy - (faith.suffrage ? 1 : 0));
  for (; cost > 0 && content > 0; cost--) { content--; unhappy++; }
  for (; cost > 1 && happy > 0; cost -= 2) { happy--; unhappy++; }
  for (; cost > 0 && happy > 0; cost--) { happy--; content++; }
  // Then the wonders (common/city.c citizen_happy_wonders): the gardens make a content citizen
  // happy, or with none content calm an unhappy one; Bach's Cathedral forces two unhappy content
  // in every city (Force_Content 2, STORY-124; own: Freeciv's on its continent, which the game has
  // not), those the units away made too; and Shakespeare's Theatre leaves none unhappy in its city
  // (No_Unhappy). The Cure For Cancer calms one in every city (Force_Content 1, STORY-123)
  let left = faith.gardens ? 1 : 0;
  if (left && content > 0) { content--; happy++; left = 0; }
  const forced = city.buildings.includes('theatre') ? unhappy : Math.min(unhappy, left + (faith.bach ? 2 : 0) + (faith.cure ? 1 : 0));
  unhappy -= forced;
  content += forced;
  return { happy, content, unhappy, calmed, disorder: unhappy > happy };
}

/**
 * A city's gold and luxury bonus, added up as Freeciv adds Output_Bonus effects: a marketplace
 * +50 %, and a bank +50 % more with it (effect_bank, STORY-124).
 */
export const marketShare = (city: City) => (!city.buildings.includes('market') ? 1 : city.buildings.includes('bank') ? 2 : 1.5);

/** Luxury a city makes: its share of trade with the market's and the bank's bonus (effects.ruleset). */
export const cityLuxury = (city: City, y: Yield & { disorder?: boolean }, tax: number, lux: number) =>
  Math.floor((splitTrade(y.trade, tax, lux).luxury + 2 * (city.entertainers ?? 0)) * marketShare(city));

/**
 * A city's yield in disorder (common/city.c, output_types: food and shields lose their
 * surplus, gold and science all of it; trade stays).
 */
export function withMood(y: CityYield, mood: Mood): CityYield {
  return mood.disorder ? { ...y, surplus: Math.min(y.surplus, 0), shield: Math.min(y.shield, 0), disorder: true } : y;
}

/** What a worked tile gives the city: Kolossi adds a trade where there is trade, then the government's penalty. */
export function tileOutput(city: City, t: Yield, gov: Government = 'despotism'): Yield {
  const colossus = city.buildings.includes('colossus');
  return governed({ ...t, trade: t.trade + (colossus && t.trade > 0 ? 1 : 0) }, gov);
}

/**
 * A city's bonus on its shields (Freeciv civ1 effects.ruleset): a factory +50 %, or a
 * manufacturing plant in it +100 %; and one plant of any kind +50 % more (STORY-122, STORY-123),
 * which Hoover Dam gives every city (own: Freeciv's on its continent, which the game has not).
 * Own: with Fusion Power the plant gives +100 %.
 */
export const shieldShare = (city: City, support: Support = NO_SUPPORT) =>
  1 + (city.buildings.includes('mfgplant') ? 1 : city.buildings.includes('factory') ? 0.5 : 0)
  + (support.hoover || PLANTS.some(b => city.buildings.includes(b as Building)) ? (support.fusion ? 1 : 0.5) : 0);
/** Own (STORY-123): what Recycling saves a city with a factory, shields a day. */
export const RECYCLED = 2;

/** Food, shields left after unit upkeep, trade, and the food surplus. */
export function cityYield(city: City, yieldOf: YieldOf, taken?: ReadonlySet<number>, support: Support = NO_SUPPORT, gov: Government = 'despotism'): CityYield {
  const y = { food: 0, shield: 0, trade: 0 };
  for (const id of workedTiles(city, yieldOf, taken)) {
    const t = tileOutput(city, yieldOf(id, id === city.tile), gov);
    y.food += t.food;
    y.shield += t.shield;
    y.trade += t.trade;
  }
  // The terrain buildings' +1 a day (STORY-070), and the buildings on their best ground (STORY-071);
  // in a city of chains they make goods instead, and its meals feed it (STORY-088)
  const has = (b: Building) => (city.buildings.includes(b) && !city.chain ? 1 : 0);
  const best = (b: Building) => (city.chain ? 0 : onBest(city, b));
  y.food += has('fishery') + has('field') + best('field') + onBest(city, 'granary');
  y.shield += has('sawmill') + has('quarry') + best('quarry');
  if (city.chain) y.food += mealsReady(city.chain, city.size) * MEAL_FOOD;
  // The resource buildings (STORY-073)
  y.food += fromResources(city, 'food');
  y.shield += fromResources(city, 'shield');
  y.trade += onBest(city, 'market');
  // The factory's and the power plant's share of the shields, before the units' upkeep (STORY-122)
  y.shield = Math.floor(y.shield * shieldShare(city, support)) + (support.recycling && city.buildings.includes('factory') ? RECYCLED : 0);
  return {
    food: y.food,
    shield: y.shield - Math.max(0, support.units - GOVERNMENTS[gov].freeUnits),
    trade: y.trade,
    // A settler eats 1 food, 2 under the Republic (STORY-125)
    surplus: y.food - FOOD_PER_CITIZEN * city.size - support.settlers * GOVERNMENTS[gov].settlerFood,
  };
}

/**
 * Upkeep the city cannot pay today: 'shield' when its units cost more shields than it
 * makes, 'food' when its food would run out while it feeds a settler. Freeciv disbands
 * a unit then, before the city starves.
 */
export function shortfall(city: City, y: CityYield, support: Support): 'shield' | 'food' | null {
  if (y.shield < 0) return 'shield';
  if (support.settlers > 0 && city.food + y.surplus < 0) return 'food';
  return null;
}

/**
 * One day: the city grows or starves and builds. Returns what was completed, if anything.
 * `settlerOff` is the province advisor's bonus: shields off a settler (STORY-107, own).
 */
export function cityDay(city: City, y: CityYield, settlerOff = 0): Build | null {
  city.food += y.surplus;
  if (city.food >= granary(city.size) && city.size >= sizeLimit(city)) {
    // At the limit the box holds no more (server/cityturn.c city_increase_size, aqueductloss 0)
    city.food = granary(city.size);
  } else if (city.food >= granary(city.size)) {
    // Freeciv (server/cityturn.c city_increase_size, commit ed7a0f77): the food over the box
    // carries over, a granary keeps half of the new box, and the store never grows
    const stock = city.food;
    const over = stock - granary(city.size);
    city.size++;
    city.food = Math.min(stock, over + (city.buildings.includes('granary') ? Math.floor(granary(city.size) / 2) : 0));
  } else if (city.food < 0) {
    if (city.size > 1) city.size--;
    city.food = 0;
  }
  if (city.build === 'coinage') return null;
  const build = BUILDS[city.build];
  const cost = city.build === 'settler' ? Math.max(0, build.cost - settlerOff) : build.cost;
  city.shields += y.shield;
  // A build that costs a citizen waits until the city can spare one
  if (city.shields < cost || city.size <= build.pop) return null;
  city.shields -= cost;
  city.size -= build.pop;
  const done = city.build;
  // Own rule: after a soldier the city goes on to gold (STORY-039). In Freeciv the build
  // repeats, and a city left alone built soldiers until their upkeep took all its shields;
  // settlers next (STORY-033) took a citizen at each growth and ate the city's food.
  // A building is there once, and the city goes on to gold after it too.
  if (isBuilding(done) && !city.buildings.includes(done)) city.buildings.push(done);
  // A caravan too (STORY-121): its advisor orders the next one, if the wonder needs it
  if (isSoldier(done) || isAttacker(done) || isShip(done) || isPlane(done) || done === 'scout' || done === 'caravan' || isBuilding(done)) city.build = 'coinage';
  return done;
}

/**
 * Gold a city brings a day: the tax rate's share of its trade with the market's and the bank's bonus,
 * and its shields while it makes gold (Kultaa).
 */
export const cityGold = (city: City, y: Yield & { disorder?: boolean }, tax = 100, lux = 0) => y.disorder ? 0 :
  Math.floor(splitTrade(y.trade, tax, lux).gold * marketShare(city)) + (city.build === 'coinage' ? Math.max(0, y.shield) : 0) + fromResources(city, 'gold');

/**
 * A city's science bonus, added up as Freeciv adds Output_Bonus effects (effects.ruleset): a
 * library +50 %, the Observatory (Copernicus' Observatory, STORY-121) +100 % in its city, and
 * +50 % more when the city has both (effect_copernicus_observatory with the Library); a
 * university +50 % with the library (effect_university, STORY-124), and +50 % more with the
 * Observatory (effect_copernicus_observatory_1). Isaac Newton's College (STORY-122): +50 % in its
 * city with a library (effect_isaac_newtons_college), and +50 % in every city with a university
 * while the player has it (`newton`, effect_isaac_newtons_college_1). The SETI Program (STORY-123):
 * +50 % in every city (`seti`, effect_seti_program).
 */
export function scienceShare(city: City, newton = false, seti = false): number {
  const library = city.buildings.includes('library');
  const observatory = city.buildings.includes('observatory');
  const university = city.buildings.includes('university');
  return 1 + (library ? 0.5 : 0) + (observatory ? 1 : 0) + (library && observatory ? 0.5 : 0) + (library && university ? 0.5 : 0) + (university && observatory ? 0.5 : 0)
    + (library && city.buildings.includes('newton') ? 0.5 : 0) + (university && newton ? 0.5 : 0) + (seti ? 0.5 : 0);
}

/** Science a city brings a day: the rest of its trade with its bonus (STORY-040, STORY-121), +1 with a library up high (STORY-071). */
export const cityScience = (city: City, y: Yield & { disorder?: boolean }, tax: number, lux = 0, newton = false, seti = false) => y.disorder ? 0 :
  Math.floor(splitTrade(y.trade, tax, lux).science * scienceShare(city, newton, seti)) + onBest(city, 'library');

/**
 * Pay a city's building upkeep from the treasury. When it would fall below zero, buildings
 * are sold for their cost until it does not (Freeciv gold_upkeep_style "City" and
 * impr_sell_gold; own: the dearest upkeep first, not at random).
 */
export function payUpkeep(city: City, treasury: number): { treasury: number; sold: Building[] } {
  treasury -= city.buildings.reduce((sum, b) => sum + UPKEEP[b], 0);
  const sold: Building[] = [];
  while (treasury < 0 && city.buildings.length) {
    const dearest = city.buildings.reduce((a, b) => (UPKEEP[b] > UPKEEP[a] ? b : a));
    city.buildings.splice(city.buildings.indexOf(dearest), 1);
    treasury += BUILDS[dearest].cost;
    sold.push(dearest);
  }
  return { treasury, sold };
}

/**
 * Gold to buy the rest of the build (Freeciv common/improvement.c impr_buy_gold_cost and
 * common/unittype.c utype_buy_gold_cost, commit eecd32c8): 2 a missing shield for a
 * building, 2 a shield + missing² / 20 for a unit, twice that with nothing in store.
 */
export function buyCost(city: City): number {
  if (city.build === 'coinage') return 0;
  const missing = BUILDS[city.build].cost - city.shields;
  if (missing <= 0) return 0;
  const cost = 2 * missing + (isBuilding(city.build) ? 0 : Math.floor((missing * missing) / 20));
  return city.shields === 0 ? 2 * cost : cost;
}

/** Buy the rest of the build: the shields are in store and it is done the next day. The price paid, or null. */
export function buy(city: City, treasury: number): number | null {
  const price = buyCost(city);
  if (price === 0 || price > treasury) return null;
  city.shields = BUILDS[city.build].cost;
  return price;
}

/** Days until the city grows, or null if it does not. */
export function daysToGrow(city: City, y: CityYield): number | null {
  return y.surplus > 0 && city.size < sizeLimit(city) ? Math.max(1, Math.ceil((granary(city.size) - city.food) / y.surplus)) : null;
}

/** Days until the build is ready (0: ready, waiting for a citizen to spare), or null without shields. */
export function daysToBuild(city: City, y: CityYield): number | null {
  if (city.build === 'coinage') return null;
  const left = BUILDS[city.build].cost - city.shields;
  if (left <= 0) return 0;
  return y.shield > 0 ? Math.ceil(left / y.shield) : null;
}
