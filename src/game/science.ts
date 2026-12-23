/**
 * science.ts — trade becomes gold and science, and science brings advances (STORY-040).
 *
 * Civilization I's rules with Freeciv's numbers (GPL):
 *  - an advance costs base_tech_cost 20 × (1 + advances known) × sciencebox 50 %: the first
 *    10 bulbs, then 20, 30 … (data/civ1/game.ruleset tech_cost_style "Civ I|II";
 *    common/research.c research_total_bulbs_required and recalculate_techs_researched,
 *    commit 3a9e586b). Bulbs over the cost carry over.
 *  - the advances and what they need are from data/civ1/techs.ruleset; the names are own
 *  - the tax rate is the share of a city's trade that becomes gold, the rest is science
 *    (no luxury yet). Freeciv civ1 sets no cap by government (effects.ruleset Max_Rates 100).
 * Own: the start rate is half and half (Freeciv's player default is all science), and only
 * the advances that open something in the game are here so far.
 *
 * Resources (STORY-072; Sami 2026-10-20: the people study a special resource and then see the
 * others on the map, finds bring new studies, and resources open advances). Own rules: each
 * kind of special resource found on the map is a study of STUDY_COST bulbs; until it is
 * studied the kind shows as unknown and yields nothing. Five advances need a kind studied:
 * Horseback Riding and The Wheel horses, Iron Working coal, Currency gold or gems, Map
 * Making fish. They open too once a rival knows them (STORY-129, Sami 2026-12-22: else a land
 * without horses, coal, gold or gems never reached Gunpowder). The old start (?classic) and saves from before know every kind.
 */
import type { Build } from './cities';
import { RESOURCES, TERRAINS, TERRAIN_RULES, type ResourceKind } from './terrainTypes';

export type Advance = 'alphabet' | 'bronze' | 'ceremonial' | 'pottery' | 'masonry' | 'currency' | 'writing' | 'law' | 'monarchy' | 'construction' | 'mapmaking' | 'horseback' | 'iron' | 'wheel' | 'mathematics'
  | 'mysticism' | 'literacy' | 'trade' | 'philosophy' | 'astronomy' | 'bridges' | 'republic'
  | 'engineering' | 'feudalism' | 'religion' | 'academia' | 'banking' | 'medicine' | 'chivalry' | 'invention' | 'gunpowder'
  | 'democracy' | 'navigation' | 'physics' | 'magnetism' | 'gravity' | 'chemistry' | 'metallurgy'
  | 'steam' | 'railroad' | 'industry' | 'electricity' | 'corporation' | 'explosives' | 'conscription' | 'refining' | 'communism' | 'steel'
  | 'combustion' | 'automobile' | 'flight' | 'advflight' | 'electronics' | 'atomic' | 'massproduction' | 'laborunion' | 'computers' | 'rocketry'
  | 'fission' | 'nuclearpower' | 'spaceflight' | 'plastics' | 'robotics' | 'superconductors' | 'recycling' | 'genetics' | 'fusion';

/** An advance, or a kind of special resource to study (STORY-072). */
export type Study = Advance | ResourceKind;

export const ADVANCES: Record<Advance, { name: string; needs: Advance[]; from?: ResourceKind[] }> = {
  alphabet: { name: 'Aakkoset', needs: [] },
  bronze: { name: 'Pronssityö', needs: [] },
  ceremonial: { name: 'Hautajaisriitit', needs: [] },
  pottery: { name: 'Keramiikka', needs: [] },
  masonry: { name: 'Muuraus', needs: [] },
  currency: { name: 'Rahatalous', needs: ['bronze'], from: ['gold', 'gems'] },
  writing: { name: 'Kirjoitus', needs: ['alphabet'] },
  // Code of Laws and Monarchy (STORY-047): Monarchy opens the government
  law: { name: 'Lakikokoelma', needs: ['alphabet'] },
  monarchy: { name: 'Monarkia', needs: ['ceremonial', 'law'] },
  // Construction (STORY-054): the aqueduct and the arena
  construction: { name: 'Rakentaminen', needs: ['masonry', 'currency'] },
  // Map Making (STORY-059, techs.ruleset: Alphabet): units go along the coast as by trireme
  mapmaking: { name: 'Kartanteko', needs: ['alphabet'], from: ['fish'] },
  // The attack units' advances (STORY-064): Horseback Riding, Iron Working (Bronze Working),
  // The Wheel and Mathematics (Alphabet and Masonry)
  horseback: { name: 'Ratsastus', needs: [], from: ['horses'] },
  iron: { name: 'Rautatyö', needs: ['bronze'], from: ['coal'] },
  wheel: { name: 'Pyörä', needs: [], from: ['horses'] },
  mathematics: { name: 'Matematiikka', needs: ['alphabet', 'masonry'] },
  // The early and iron age's advances (STORY-121, techs.ruleset commit 04852fb), after the
  // others so that their order (ruins, the science tree) stays: Mysticism (Ceremonial Burial),
  // Literacy (Writing and Code of Laws), Trade (Currency and Code of Laws), Philosophy
  // (Mysticism and Literacy), Astronomy (Mysticism and Mathematics) and Bridge Building (Iron
  // Working and Construction)
  mysticism: { name: 'Mystiikka', needs: ['ceremonial'] },
  literacy: { name: 'Lukutaito', needs: ['writing', 'law'] },
  trade: { name: 'Kaupankäynti', needs: ['currency', 'law'] },
  philosophy: { name: 'Filosofia', needs: ['mysticism', 'literacy'] },
  astronomy: { name: 'Tähtitiede', needs: ['mysticism', 'mathematics'] },
  bridges: { name: 'Siltojenrakennus', needs: ['iron', 'construction'] },
  // The Republic (STORY-125, techs.ruleset commit 04852fb): Code of Laws and Literacy
  republic: { name: 'Tasavalta', needs: ['law', 'literacy'] },
  // The middle ages (STORY-124, techs.ruleset commit 731ae24): Engineering, Feudalism, Religion,
  // University (its own name, as the building is called Yliopisto), Banking, Medicine, Chivalry,
  // Invention and Gunpowder
  engineering: { name: 'Insinööritaito', needs: ['wheel', 'construction'] },
  feudalism: { name: 'Feodalismi', needs: ['masonry', 'monarchy'] },
  religion: { name: 'Uskonto', needs: ['philosophy', 'writing'] },
  academia: { name: 'Yliopistolaitos', needs: ['mathematics', 'philosophy'] },
  banking: { name: 'Pankkitoiminta', needs: ['trade', 'republic'] },
  medicine: { name: 'Lääketiede', needs: ['philosophy', 'trade'] },
  chivalry: { name: 'Ritarilaitos', needs: ['feudalism', 'horseback'] },
  invention: { name: 'Keksiminen', needs: ['engineering', 'literacy'] },
  gunpowder: { name: 'Ruuti', needs: ['invention', 'iron'] },
  // The renaissance and the industrial age (STORY-122, techs.ruleset commit 731ae24): Democracy,
  // Navigation, Physics, Magnetism, Theory of Gravity, Chemistry and Metallurgy; Steam Engine,
  // Railroad, Industrialization, Electricity, The Corporation, Explosives, Conscription,
  // Refining, Communism and Steel. Physics, Chemistry, Electricity, The Corporation and
  // Explosives only lead on (Sami 2026-12-22)
  democracy: { name: 'Demokratia', needs: ['philosophy', 'literacy'] },
  navigation: { name: 'Merenkulku', needs: ['mapmaking', 'astronomy'] },
  physics: { name: 'Fysiikka', needs: ['mathematics', 'navigation'] },
  magnetism: { name: 'Magnetismi', needs: ['navigation', 'physics'] },
  gravity: { name: 'Painovoimateoria', needs: ['astronomy', 'academia'] },
  chemistry: { name: 'Kemia', needs: ['academia', 'medicine'] },
  metallurgy: { name: 'Metallurgia', needs: ['gunpowder', 'academia'] },
  steam: { name: 'Höyryvoima', needs: ['physics', 'invention'] },
  railroad: { name: 'Rautatie', needs: ['steam', 'bridges'] },
  industry: { name: 'Teollistuminen', needs: ['railroad', 'banking'] },
  electricity: { name: 'Sähkö', needs: ['metallurgy', 'magnetism'] },
  corporation: { name: 'Osakeyhtiö', needs: ['banking', 'industry'] },
  explosives: { name: 'Räjähteet', needs: ['gunpowder', 'chemistry'] },
  conscription: { name: 'Asevelvollisuus', needs: ['republic', 'explosives'] },
  refining: { name: 'Jalostus', needs: ['chemistry', 'corporation'] },
  communism: { name: 'Kommunismi', needs: ['philosophy', 'industry'] },
  steel: { name: 'Teräs', needs: ['metallurgy', 'industry'] },
  // The modern and the atomic age (STORY-123, techs.ruleset commit 731ae24): Combustion,
  // Automobile, Flight, Advanced Flight, Electronics, Atomic Theory, Mass Production, Labor
  // Union, Computers and Rocketry; Nuclear Fission, Nuclear Power, Space Flight, Plastics,
  // Robotics, Superconductors, Recycling, Genetic Engineering and Fusion Power. With them all
  // 67 are in the game. What Recycling and Fusion Power give is own (cities.ts)
  combustion: { name: 'Polttomoottori', needs: ['refining', 'explosives'] },
  automobile: { name: 'Auto', needs: ['combustion', 'steel'] },
  flight: { name: 'Lentäminen', needs: ['combustion', 'physics'] },
  advflight: { name: 'Kehittynyt lentäminen', needs: ['flight', 'electricity'] },
  electronics: { name: 'Elektroniikka', needs: ['engineering', 'electricity'] },
  atomic: { name: 'Atomiteoria', needs: ['gravity', 'physics'] },
  massproduction: { name: 'Massatuotanto', needs: ['automobile', 'corporation'] },
  laborunion: { name: 'Ammattiyhdistys', needs: ['massproduction', 'communism'] },
  computers: { name: 'Tietokoneet', needs: ['mathematics', 'electronics'] },
  rocketry: { name: 'Rakettitekniikka', needs: ['advflight', 'electronics'] },
  fission: { name: 'Ydinfissio', needs: ['massproduction', 'atomic'] },
  nuclearpower: { name: 'Ydinvoima', needs: ['fission', 'electronics'] },
  spaceflight: { name: 'Avaruuslento', needs: ['computers', 'rocketry'] },
  plastics: { name: 'Muovit', needs: ['refining', 'spaceflight'] },
  robotics: { name: 'Robotiikka', needs: ['plastics', 'computers'] },
  superconductors: { name: 'Suprajohteet', needs: ['plastics', 'massproduction'] },
  recycling: { name: 'Kierrätys', needs: ['massproduction', 'democracy'] },
  genetics: { name: 'Geenitekniikka', needs: ['medicine', 'corporation'] },
  fusion: { name: 'Fuusiovoima', needs: ['nuclearpower', 'superconductors'] },
};
export const ADVANCE_LIST = Object.keys(ADVANCES) as Advance[];

/**
 * The science tree's layout (STORY-109): each advance in the column of its depth, the longest
 * chain of needs before it, and in a row of its column. A column after the first is ordered by
 * the rows of the needs, and the first by the rows of the advances it leads to, those leading
 * nowhere last, so that few lines cross (own, a barycentre ordering in two passes).
 */
export function treeLayout(): { advance: Advance; col: number; row: number }[] {
  const depth = new Map<Advance, number>();
  const deep = (a: Advance): number => {
    if (!depth.has(a)) depth.set(a, ADVANCES[a].needs.length ? 1 + Math.max(...ADVANCES[a].needs.map(deep)) : 0);
    return depth.get(a)!;
  };
  const cols: Advance[][] = [];
  for (const a of ADVANCE_LIST) (cols[deep(a)] ??= []).push(a);
  const row = new Map<Advance, number>();
  const place = (col: Advance[]) => col.forEach((a, i) => row.set(a, i));
  const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
  // A stable sort by keys taken before it
  const order = (col: Advance[], key: (a: Advance) => number) => {
    const keys = new Map(col.map(a => [a, key(a)]));
    col.sort((a, b) => keys.get(a)! - keys.get(b)!);
    place(col);
  };
  const down = () => cols.slice(1).forEach(col => order(col, a => mean(ADVANCES[a].needs.map(n => row.get(n)!))));
  place(cols[0]);
  down();
  order(cols[0], a => {
    const next = ADVANCE_LIST.filter(n => ADVANCES[n].needs.includes(a) && row.has(n));
    return next.length ? mean(next.map(n => row.get(n)!)) : 1000 + row.get(a)!;
  });
  down();
  return cols.flatMap((col, c) => col.map(a => ({ advance: a, col: c, row: row.get(a)! })));
}

/** The kinds of special resource, one on each terrain. */
export const RESOURCE_KINDS = Object.keys(RESOURCES) as ResourceKind[];
export const isKind = (s: Study): s is ResourceKind => s in RESOURCES;
/** Bulbs to study a kind of resource (own: as much as the first advance). */
export const STUDY_COST = 10;
/** The terrain each kind is found on. */
export const KIND_TERRAIN = Object.fromEntries(TERRAINS.map(t => [TERRAIN_RULES[t].resource, t])) as Record<ResourceKind, (typeof TERRAINS)[number]>;
const TERRAIN_GENITIVE: Record<(typeof TERRAINS)[number], string> = {
  ocean: 'Valtameren', arctic: 'Arktisen maan', desert: 'Aavikon', forest: 'Metsän', grassland: 'Ruohomaan', hills: 'Kukkuloiden',
  jungle: 'Viidakon', mountains: 'Vuorten', plains: 'Tasangon', swamp: 'Suon', tundra: 'Tundran',
};
/** A study's name: an advance, a kind the people know by name, or one they do not know yet: "Tasangon resurssi". */
export const studyName = (s: Study, known = false) => (isKind(s) ? (known ? RESOURCES[s].name : `${TERRAIN_GENITIVE[KIND_TERRAIN[s]]} resurssi`) : ADVANCES[s].name);
/** The advances a kind of resource opens. */
export const opensFrom = (k: ResourceKind) => ADVANCE_LIST.filter(a => ADVANCES[a].from?.includes(k));

/** The advance each building and unit needs (buildings.ruleset and units.ruleset reqs). */
export const NEEDS: Partial<Record<Build, Advance>> = { granary: 'pottery', walls: 'masonry', market: 'currency', library: 'writing', phalanx: 'bronze', temple: 'ceremonial', aqueduct: 'construction', colosseum: 'construction', colossus: 'bronze', gardens: 'pottery', greatwall: 'masonry', horseman: 'horseback', swordsman: 'iron', chariot: 'wheel', catapult: 'mathematics',
  oracle: 'mysticism', greatlibrary: 'literacy', observatory: 'astronomy', caravan: 'trade',
  cathedral: 'religion', university: 'academia', bank: 'banking', chapel: 'religion', bach: 'religion', theatre: 'medicine', musketeer: 'gunpowder', knight: 'chivalry',
  cannon: 'metallurgy', rifleman: 'conscription', factory: 'industry', powerplant: 'refining',
  sail: 'navigation', frigate: 'magnetism', ironclad: 'steam', transport: 'industry', battleship: 'steel',
  magellan: 'navigation', newton: 'gravity', darwin: 'railroad', suffrage: 'industry', nations: 'communism',
  armor: 'automobile', artillery: 'robotics', mechinf: 'laborunion', cruiser: 'combustion', fighter: 'flight', bomber: 'advflight',
  hydro: 'electronics', nuclearplant: 'nuclearpower', mfgplant: 'robotics', hoover: 'electronics', seti: 'computers', cure: 'genetics', apollo: 'spaceflight', manhattan: 'fission', sdi: 'superconductors' };

/**
 * The unit that takes another's place (STORY-124; units.ruleset obsolete_by): once it can be
 * built the old one cannot, and those already built stay. The wonders do not grow obsolete
 * (own rule, Sami 2026-12-21; in Freeciv they do).
 */
export const REPLACED_BY: Partial<Record<Build, Build>> = { warrior: 'musketeer', phalanx: 'musketeer', swordsman: 'musketeer', horseman: 'musketeer', chariot: 'knight',
  // STORY-122: Cannon and Riflemen, and the ships that carry
  catapult: 'cannon', musketeer: 'rifleman', sail: 'frigate', frigate: 'transport',
  // STORY-123: Armor, Artillery and the Cruiser
  knight: 'armor', cannon: 'artillery', ironclad: 'cruiser' };
/** Whether a unit's place is taken by one the people can build, or by the one after it. */
export const replaced = (b: Build, known: { has(a: Advance): boolean }): boolean => {
  const by = REPLACED_BY[b];
  return by !== undefined && (known.has(NEEDS[by]!) || replaced(by, known));
};

/** Bulbs for the next advance when `known` advances are known. */
export const advanceCost = (known: number) => 10 * (1 + known);

/** Tax rates the player can choose: the share of trade that becomes gold. */
export const TAX_RATES = [30, 50, 70] as const;
export type TaxRate = (typeof TAX_RATES)[number];
/** Luxury rates (STORY-046): the share of trade that makes citizens happy. */
export const LUX_RATES = [0, 10, 20, 30] as const;
export type LuxRate = (typeof LUX_RATES)[number];

/** A city's trade split into gold, luxury and science (the rest) by the rates. */
export function splitTrade(trade: number, tax: number, lux = 0): { gold: number; luxury: number; science: number } {
  const gold = Math.round((trade * tax) / 100);
  const luxury = Math.min(trade - gold, Math.round((trade * lux) / 100));
  return { gold, luxury, science: trade - gold - luxury };
}

export class Research {
  readonly known = new Set<Advance>();
  /** Kinds of resource the people know (STORY-072): they show and yield on the map. */
  readonly kinds = new Set<ResourceKind>();
  /** What is researched, or null until the player chooses. */
  target: Study | null = null;
  bulbs = 0;
  /** Whether others could teach an advance: a rival of the player's knows it (STORY-129). Set by the game, not saved. */
  taught: (a: Advance) => boolean = () => false;

  /** Without kinds (the old start, a save from before STORY-072) every kind is known. */
  constructor(saved?: { known: Advance[]; target: Study | null; bulbs: number; kinds?: ResourceKind[] }) {
    for (const k of saved?.kinds ?? RESOURCE_KINDS) this.kinds.add(k);
    if (!saved) return;
    for (const a of saved.known) this.known.add(a);
    this.target = saved.target;
    this.bulbs = saved.bulbs;
  }

  save() {
    return { known: [...this.known], target: this.target, bulbs: this.bulbs, kinds: [...this.kinds] };
  }

  /**
   * What can be researched now: the kinds found on the map and not yet known, then the
   * advances not known whose needs are known and, if they come from a resource, one of its kinds
   * or a rival that knows the advance (STORY-129).
   */
  available(found: Iterable<ResourceKind> = []): Study[] {
    const kinds = RESOURCE_KINDS.filter(k => !this.kinds.has(k) && new Set(found).has(k));
    return [...kinds, ...ADVANCE_LIST.filter(a => !this.known.has(a) && ADVANCES[a].needs.every(n => this.known.has(n))
      && (ADVANCES[a].from === undefined || ADVANCES[a].from.some(k => this.kinds.has(k)) || this.taught(a)))];
  }

  /** Bulbs a study costs: a kind STUDY_COST, an advance by the advances known. */
  costOf(s: Study): number {
    return isKind(s) ? STUDY_COST : advanceCost(this.known.size);
  }

  get cost(): number {
    return this.target ? this.costOf(this.target) : advanceCost(this.known.size);
  }

  /** A day's bulbs: they gather even without a target. Returns what was learned, if anything. */
  add(bulbs: number): Study | null {
    this.bulbs += bulbs;
    const target = this.target;
    if (!target || this.bulbs < this.cost) return null;
    this.bulbs -= this.cost;
    if (isKind(target)) this.kinds.add(target);
    else this.known.add(target);
    this.target = null;
    return target;
  }
}
