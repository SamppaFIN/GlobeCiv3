/**
 * units.ts — the player's units and what they do each day.
 *
 * Units act on their own (the approved autonomous play): the player sets a scout's
 * mode and a flag, and picks the settler's city site. Each day a unit takes the next
 * step of its path; entering a tile with movement cost c takes c days. Scouts map
 * the tiles within two rings of where they stand.
 *
 *   Tutki (explore)   to the flag if there is one, else to the nearest unmapped tile
 *   Kerää (gather)    to the nearest mapped resource tile and back to the camp
 *   Puolusta (defend) back to the camp, and stay
 *
 * A settler sent to its site founds a city there (STORY-028); cities add soldiers and
 * settlers. Soldiers stay in their city. A settler set to Kehitä improves the land around
 * its city: it walks to the most worthwhile job and works it for the job's days (STORY-033).
 */
import { findPath, nearestTile, tilesInRings } from './pathfinding';
import { compassIndex } from './names';
import { IMPROVEMENT_NAMES, type ImprovementKind, type Job } from './improvements';
import type { UnitsSave } from './save';
import { tileCenter } from '../globe/hexTiles';
import { BUILDS, isSoldier, type Defender } from './cities';
import { ATTACKER_NAMES, isAttacker, type Attacker } from './war';
import { ashore, cargoOf, isShip, SHIP_LIST, SHIPS, type Ship, type Voyage } from './ships';
import { isPlane, PLANE_LIST, PLANES, type Plane } from './planes';
import { givenName } from './personNames';

export type UnitKind = 'scout' | 'settler' | 'worker' | Defender | 'caravan' | Attacker | Ship | Plane;
export type Mode = 'explore' | 'gather' | 'defend';
export const MODE_NAMES: Record<Mode, string> = { explore: 'Tutki', gather: 'Kerää', defend: 'Puolusta' };
/** Rings a scout maps around itself (the state line Tutkimus adds one). */
export const SIGHT = 2;

/** A settler founds a city (Asuta) or improves land (Kehitä). */
export type SettlerTask = 'found' | 'improve';
export const TASK_NAMES: Record<SettlerTask, string> = { found: 'Asuta', improve: 'Kehitä' };

/** A city area's emphasis at the province level (design 6a). */
export type AreaPlan = 'explore' | 'settle' | 'skip';
export const AREA_PLAN_NAMES: Record<AreaPlan, string> = { explore: 'Tutki', settle: 'Asuta', skip: 'Ohita' };
/** The state line at the state level (design 7a). */
export type StateLine = 'expand' | 'research' | 'defend';
export const STATE_LINE_NAMES: Record<StateLine, string> = { expand: 'Laajentuminen', research: 'Tutkimus', defend: 'Puolustus' };

export interface Unit {
  id: number;
  kind: UnitKind;
  name: string;
  tile: number;
  mode: Mode;
  /** Tiles still to walk, the next first. */
  path: number[];
  /** Days left before the next step. */
  wait: number;
  /** A gatherer on its way back with a load. */
  carrying: boolean;
  /** Loads brought to the camp. */
  gathered: number;
  /** The city that built and supports the unit; the starting units have none, as in Freeciv. */
  home: number | null;
  /** A settler's task, and the improvement it is on with the days of work left. */
  task: SettlerTask;
  job: (Job & { left: number }) | null;
  /** A caravan's city: the wonder it takes its shields to (STORY-121); a save from before has none. */
  to?: number;
  /** The ship that carries the unit, by its id (STORY-122): the unit is on the ship's tile. */
  aboard?: number;
  /** A ship's order (STORY-122). */
  voyage?: Voyage;
}

/** What units need to know about the world. */
export interface World {
  /** Days to enter a tile; Infinity where a land unit cannot go. Finite means land. */
  cost(id: number): number;
  /** Days for a unit to enter a tile, sea included once it can sail (STORY-059); else cost. */
  travel?(id: number): number;
  isMapped(id: number): boolean;
  hasResource(id: number): boolean;
  /** Map tiles (the fog lifts). */
  reveal(ids: number[]): void;
  /** Score of a city site, higher is better. */
  siteScore(id: number): number;
  /** City area of a tile (its province is ⌊id / 7⌋). */
  cityOf(id: number): number;
  /** Tiles of a province, for a quick look before a long search (STORY-135). */
  provinceTiles?(province: number): readonly number[];
  /** A settler's next job improving land, or null (STORY-033). */
  nextJob?(u: Unit): Job | null;
  /** A settler finished an improvement. */
  improve?(tile: number, kind: ImprovementKind): void;
  /** The strategic resource a worker's road is for, by name, or null (STORY-093). */
  joining?(u: Unit): string | null;
}

/** Each kind's word before a character's given name (STORY-102). */
const KIND_LABEL: Record<UnitKind, string> = { scout: 'Tiedustelija', settler: 'Uudisasukas', worker: 'Työläinen', caravan: 'Karavaani', warrior: 'Soturi', phalanx: 'Falangi', musketeer: 'Muskettisoturi', rifleman: 'Kiväärimies', mechinf: 'Mekanisoitu jalkaväki', ...ATTACKER_NAMES,
  ...(Object.fromEntries(PLANE_LIST.map(s => [s, PLANES[s].name])) as Record<Plane, string>),
  ...(Object.fromEntries(SHIP_LIST.map(s => [s, SHIPS[s].name])) as Record<Ship, string>) };

export class Units {
  readonly units: Unit[] = [];
  /** The settler's camp: where defenders stay and gatherers bring loads. */
  camp: number;
  /** The player's exploration flag, or null. */
  flag: number | null = null;
  /** City sites around the camp, best first, and the chosen one. */
  sites: number[] = [];
  site = 0;
  /** The settler is walking to the site to found a city there. */
  founding = false;
  /** City areas' emphasis; areas not listed are explored. */
  readonly areaPlans = new Map<number, AreaPlan>();
  /** The state line: Tutkimus widens sight, Laajentuminen the search for sites, Puolustus keeps scouts home. */
  stateLine: StateLine = 'research';
  /** The province Vartija keeps the scouts in the home province (STORY-050); set each day, not saved. */
  keepHome = false;
  /** Provinces the province Vartija lets the scouts into besides the home one (STORY-111); not saved, set each day. */
  keepAlso: ReadonlySet<number> = new Set();
  /** States open to scouts, flags and city sites (STORY-016), or null for all; set by the game, not saved. */
  openStates: Set<number> | null = null;
  /**
   * Land the scouts map first while the next level waits for it (STORY-060): the home province,
   * then the home state. Set by the game, not saved; null for anywhere.
   */
  focus: ((id: number) => boolean) | null = null;
  /** Tiles where no city may be founded: near a city-state (STORY-063). Set by the game, not saved. */
  noCity: ((id: number) => boolean) | null = null;
  /** The home province: Puolustus keeps exploring scouts inside it. */
  homeProvince = -1;
  private nextId = 0;
  /**
   * The game's seed when its characters get given names (STORY-102): "Tiedustelija Kalervo".
   * Null in the old start (?classic), whose units keep "Tiedustelija 1".
   */
  private readonly naming: number | null;

  /** A new game's units at the landing tile, or a saved game's as they were (STORY-036). */
  constructor(landing: number, world: World, saved?: UnitsSave, naming: number | null = null) {
    this.naming = naming;
    if (saved) {
      this.units.push(...saved.units);
      this.camp = saved.camp;
      this.flag = saved.flag;
      this.sites = saved.sites;
      this.site = saved.site;
      this.founding = saved.founding;
      for (const [area, plan] of saved.areaPlans) this.areaPlans.set(area, plan);
      this.stateLine = saved.stateLine;
      this.homeProvince = saved.homeProvince;
      this.nextId = saved.nextId;
      return;
    }
    this.camp = landing;
    this.homeProvince = Math.floor(world.cityOf(landing) / 7);
    const land = tilesInRings(landing, 1).filter(id => id !== landing && Number.isFinite(world.cost(id)));
    this.add('settler', this.nameFor('settler', 'Uudisasukas'), landing);
    this.add('scout', this.nameFor('scout', 'Tiedustelija 1'), land[0] ?? landing);
    this.add('scout', this.nameFor('scout', 'Tiedustelija 2'), land[Math.floor(land.length / 2)] ?? landing);
    this.findSites(world);
    for (const u of this.units) if (u.kind === 'scout') world.reveal(tilesInRings(u.tile, this.sight));
  }

  /** Everything the constructor restores, copied. */
  save(): UnitsSave {
    return {
      units: this.units.map(u => ({ ...u, path: [...u.path], job: u.job && { ...u.job }, ...(u.voyage ? { voyage: { ...u.voyage, units: [...u.voyage.units] } } : {}) })),
      camp: this.camp, flag: this.flag, sites: [...this.sites], site: this.site, founding: this.founding,
      areaPlans: [...this.areaPlans], stateLine: this.stateLine, homeProvince: this.homeProvince, nextId: this.nextId,
    };
  }

  /** Rings more from the city area's advisor (STORY-107); set by the game each day, not saved. */
  extraSight = 0;

  get sight(): number {
    return SIGHT + (this.stateLine === 'research' ? 1 : 0) + this.extraSight;
  }

  /**
   * Candidate city sites around the camp, best first: within three rings (four with the
   * state line Laajentuminen), with the best site of every area marked Asuta in front.
   */
  /** A tile in an open state (STORY-016). */
  isOpen(tile: number, world: World): boolean {
    return !this.openStates || this.openStates.has(Math.floor(world.cityOf(tile) / 49));
  }

  findSites(world: World) {
    const rings = this.stateLine === 'expand' ? 4 : 3;
    const settler = this.settler;
    if (!settler) {
      this.sites = [];
      this.site = 0;
      return;
    }
    const scored = tilesInRings(settler.tile, rings)
      .filter(id => Number.isFinite(world.cost(id)) && this.isOpen(id, world) && !this.noCity?.(id))
      .map(id => [world.siteScore(id), id] as const)
      .sort((a, b) => b[0] - a[0] || a[1] - b[1])
      .map(([, id]) => id);
    const settle = scored.filter(id => this.areaPlans.get(world.cityOf(id)) === 'settle');
    this.sites = [...settle.slice(0, 1), ...scored.filter(id => id !== settle[0])];
    this.site = 0;
  }

  setAreaPlan(city: number, plan: AreaPlan, world: World) {
    if (plan === 'explore') this.areaPlans.delete(city);
    else this.areaPlans.set(city, plan);
    for (const u of this.units) if (u.kind === 'scout' && u.mode === 'explore') u.path = [];
    if (!this.founding) this.findSites(world);
  }

  setStateLine(line: StateLine, world: World) {
    this.stateLine = line;
    for (const u of this.units) if (u.kind === 'scout' && u.mode === 'explore') u.path = [];
    if (!this.founding) this.findSites(world);
  }

  /** Send the exploring scouts toward a tile (an expedition or a target province). */
  sendTo(tile: number, world: World) {
    if (!Number.isFinite(world.cost(tile)) || !this.isOpen(tile, world)) return false;
    this.flag = tile;
    for (const u of this.units) if (u.kind === 'scout' && u.mode === 'explore') u.path = [];
    return true;
  }

  /** A new scout joins on a tile (a find, STORY-027) and maps around itself. */
  recruit(tile: number, world: World): Unit {
    return this.spawn('scout', tile, world);
  }

  /** A new unit on a tile: a find's scout, or a city's soldier or settler (STORY-028). */
  spawn(kind: UnitKind, tile: number, world: World, home: number | null = null): Unit {
    const n = this.units.filter(u => u.kind === kind).length + 1;
    const name = kind === 'scout' ? `Tiedustelija ${n}` : kind === 'worker' ? `Työläinen ${n}` : isSoldier(kind) ? `${BUILDS[kind].name} ${n}` : kind === 'caravan' ? `Karavaani ${n}` : isAttacker(kind) ? `${ATTACKER_NAMES[kind]} ${n}` : isShip(kind) ? `${SHIPS[kind].name} ${n}` : isPlane(kind) ? `${PLANES[kind].name} ${n}` : n === 1 ? 'Uudisasukas' : `Uudisasukas ${n}`;
    this.add(kind, this.nameFor(kind, name), tile);
    const u = this.units[this.units.length - 1];
    u.home = home;
    if (kind === 'scout') world.reveal(tilesInRings(tile, this.sight));
    if (isSoldier(kind) || isAttacker(kind) || isShip(kind) || isPlane(kind)) u.mode = 'defend';
    if (kind === 'settler' && this.settler === u) this.findSites(world);
    // A worker builds roads and improves land (STORY-093)
    if (kind === 'worker') u.task = 'improve';
    return u;
  }

  /** A unit its city cannot pay for leaves (Freeciv's missing upkeep). */
  disband(u: Unit, world: World) {
    if (!this.units.includes(u)) return;
    const wasActive = u === this.settler;
    // A ship's cargo steps ashore in a city and goes down at sea (STORY-122)
    if (isShip(u.kind)) {
      for (const c of cargoOf(this.units, u)) {
        if (Number.isFinite(world.cost(u.tile))) ashore(c, u.tile);
        else this.disband(c, world);
      }
    }
    this.units.splice(this.units.indexOf(u), 1);
    if (wasActive) {
      this.founding = false;
      this.findSites(world);
    }
  }

  /** The player marks a city site: the tile, or the nearest land to it. */
  setSite(tile: number, world: World): boolean {
    const cost = (id: number) => world.cost(id);
    const land = Number.isFinite(cost(tile)) ? tile : nearestTile(tile, () => 1, id => Number.isFinite(cost(id)));
    if (land === null || !this.settler || !this.isOpen(land, world) || this.noCity?.(land)) return false;
    this.sites = [land, ...this.sites.filter(id => id !== land)];
    this.site = 0;
    this.founding = false;
    this.settler.path = [];
    return true;
  }

  /**
   * The name of the next unit: its kind and a given name free among the living (STORY-102),
   * or the old numbered name in the old start.
   */
  private nameFor(kind: UnitKind, numbered: string): string {
    if (this.naming === null) return numbered;
    const taken = new Set(this.units.map(u => u.name.slice(u.name.indexOf(' ') + 1)));
    return `${KIND_LABEL[kind]} ${givenName(this.naming, this.nextId, taken)}`;
  }

  private add(kind: UnitKind, name: string, tile: number) {
    this.units.push({ id: this.nextId++, kind, name, tile, mode: 'explore', path: [], wait: 0, carrying: false, gathered: 0, home: null, task: 'found', job: null });
  }

  /** The settler whose site is chosen: the first set to found cities, if any. */
  get settler(): Unit | undefined {
    return this.units.find(u => u.kind === 'settler' && u.task === 'found');
  }

  setMode(unit: Unit, mode: Mode) {
    unit.mode = mode;
    unit.path = [];
    unit.carrying = false;
  }

  /** The chosen city site, or null if no land is near. */
  currentSite(): number | null {
    return this.sites.length ? this.sites[this.site % this.sites.length] : null;
  }

  nextSite() {
    if (this.sites.length) this.site = (this.site + 1) % this.sites.length;
    this.founding = false;
    if (this.settler) this.settler.path = [];
  }

  /** A settler founds cities or improves land; the change drops the work it is on. */
  setTask(u: Unit, task: SettlerTask, world: World) {
    if (u === this.settler && task === 'improve') this.founding = false;
    u.task = task;
    u.job = null;
    u.path = [];
    if (!this.founding) this.findSites(world);
  }

  /** Send the settler to the chosen site. */
  found(world: World) {
    const site = this.currentSite();
    const settler = this.settler;
    if (site === null || !settler) return;
    settler.task = 'found';
    settler.job = null;
    this.founding = true;
    settler.path = findPath(settler.tile, site, id => travel(world, id)) ?? [];
  }

  /** Days of walking along a path. */
  static days(path: number[], world: World): number {
    return path.reduce((sum, id) => sum + travel(world, id), 0);
  }

  /** The units ships are to carry or carry now (STORY-122). */
  booked(): Set<number> {
    return new Set(this.units.flatMap(u => u.voyage?.units ?? []));
  }

  /** One day: every unit acts. Returns the tiles where cities were founded. */
  day(world: World): number[] {
    const run = this.dayEach(world);
    for (;;) {
      const step = run.next();
      if (step.done) return step.value;
    }
  }

  /** The units' day a unit at a time (STORY-117): the browser works it out over several frames. */
  *dayEach(world: World): Generator<void, number[], void> {
    const founded: number[] = [];
    // Those a ship is to fetch only walk to the shore (STORY-122)
    const booked = this.booked();
    for (const u of this.units) {
      yield;
      // Ships and those aboard go in the ships' day (STORY-122)
      if (isShip(u.kind) || u.aboard !== undefined) continue;
      if (u.wait > 0) { u.wait--; continue; }
      if ((u.kind === 'settler' || u.kind === 'worker') && u.task === 'improve' && !booked.has(u.id) && this.work(u, world)) continue;
      if (!u.path.length && u.kind === 'scout' && !booked.has(u.id)) u.path = this.plan(u, world);
      const next = u.path[0];
      if (next === undefined || !Number.isFinite(travel(world, next))) { u.path = []; continue; }
      u.path.shift();
      u.tile = next;
      u.wait = travel(world, next) - 1;
      if (u.kind === 'scout') {
        world.reveal(tilesInRings(u.tile, this.sight));
        if (u.tile === this.flag) this.flag = null;
        if (u.mode === 'gather') this.atGatherStop(u);
      }
      if (u.kind === 'settler' && u.task === 'found' && !u.path.length) this.camp = u.tile;
    }
    // The founding settler at its site becomes the city
    const settler = this.settler;
    if (this.founding && settler && settler.aboard === undefined && !settler.path.length && settler.wait === 0 && settler.tile === this.currentSite()) {
      this.units.splice(this.units.indexOf(settler), 1);
      founded.push(settler.tile);
      this.founding = false;
      this.findSites(world);
    }
    return founded;
  }

  /**
   * A day of an improving settler: take the next job and walk to it, or work it. Returns
   * true when the day was spent working or idle (false: it walks a step).
   */
  private work(u: Unit, world: World): boolean {
    if (!u.job) {
      const job = world.nextJob?.(u) ?? null;
      if (!job) return true;
      u.path = u.tile === job.tile ? [] : findPath(u.tile, job.tile, id => travel(world, id)) ?? [];
      if (u.tile !== job.tile && !u.path.length) return true;
      u.job = { ...job, left: job.days };
    }
    if (u.path.length) return false;
    if (--u.job.left > 0) return true;
    world.improve?.(u.job.tile, u.job.kind);
    u.job = null;
    return true;
  }

  private atGatherStop(u: Unit) {
    if (!u.carrying && !u.path.length && u.tile !== this.camp) u.carrying = true;
    else if (u.carrying && u.tile === this.camp) {
      u.carrying = false;
      u.gathered++;
    }
  }

  /** A scout's next path for its mode. */
  private plan(u: Unit, world: World): number[] {
    // Paths may cross the sea; their ends are on land
    const cost = (id: number) => travel(world, id);
    const land = (id: number) => Number.isFinite(world.cost(id));
    const to = (target: number | null) => (target === null || target === u.tile ? [] : findPath(u.tile, target, cost) ?? []);
    if (u.mode === 'defend') return to(this.camp);
    if (u.mode === 'gather') {
      if (u.carrying) return to(this.camp);
      return to(nearestTile(u.tile, cost, id => world.isMapped(id) && world.hasResource(id) && id !== this.camp && land(id)));
    }
    if (this.flag !== null) {
      const path = to(this.flag);
      if (path.length) return path;
      this.flag = null;
    }
    // Unmapped land, not in areas marked Ohita, and inside the home province with Puolustus or the province Vartija
    const allowed = (id: number) => {
      const city = world.cityOf(id);
      return this.areaPlans.get(city) !== 'skip' && ((this.stateLine !== 'defend' && !this.keepHome) || Math.floor(city / 7) === this.homeProvince || (this.keepHome && this.keepAlso.has(Math.floor(city / 7)))) && this.isOpen(id, world);
    };
    // Kept to their provinces and nothing left to map there, the search would find nothing: none
    // is made (STORY-135; a whole search each day was most of a late day under Puolustus)
    if ((this.stateLine === 'defend' || this.keepHome) && world.provinceTiles) {
      const provinces = [this.homeProvince, ...(this.keepHome ? this.keepAlso : [])];
      if (!provinces.some(p => world.provinceTiles!(p).some(id => !world.isMapped(id) && land(id) && allowed(id)))) return [];
    }
    // The focus first, then anywhere (the nearest land could lie outside the home province for ever)
    const unmapped = (also: (id: number) => boolean) => nearestTile(u.tile, cost, id => !world.isMapped(id) && land(id) && allowed(id) && also(id));
    return to((this.focus && unmapped(this.focus)) ?? unmapped(() => true));
  }
}

/** Days for a unit to enter a tile: by sea too once it can sail (STORY-059). */
export const travel = (world: World, id: number) => (world.travel ? world.travel(id) : world.cost(id));

const COMPASS = ['pohjoista', 'koillista', 'itää', 'kaakkoa', 'etelää', 'lounasta', 'länttä', 'luodetta'];

/** Compass direction from one tile to another, in the partitive ("kohti koillista"). */
export function directionName(from: number, to: number): string {
  return COMPASS[compassIndex(tileCenter(from), tileCenter(to))];
}

/** A ship's status (STORY-122): what it carries and where it goes. */
function shipStatus(units: Units, u: Unit): string {
  const n = cargoOf(units.units, u).length;
  const load = SHIPS[u.kind as Ship].carries ? `${n}/${SHIPS[u.kind as Ship].carries} kyydissä` : 'Sotalaiva';
  const v = u.voyage;
  if (!v) return `Odottaa · ${load}`;
  if (v.units.some(id => units.units.find(x => x.id === id)?.aboard !== u.id)) return u.path.length ? 'Hakee yksiköitä' : 'Odottaa yksiköitä rannassa';
  return `Purjehtii · kohti ${directionName(u.tile, v.to)} · ${load}`;
}

/** Status line under a unit's name (design 2b). */
export function unitStatus(units: Units, u: Unit, world: World, terrainName: (id: number) => string): string {
  if (isShip(u.kind)) return shipStatus(units, u);
  if (u.aboard !== undefined) return `Laivassa · ${units.units.find(s => s.id === u.aboard)?.name ?? ''}`;
  if (isSoldier(u.kind)) return 'Puolustaa kaupunkia';
  // The planes are in their cities (STORY-123)
  if (u.kind === 'fighter') return 'Vartioi kaupungin ilmatilaa';
  if (u.kind === 'bomber') return u.wait > 0 ? 'Palaa iskulta kotikaupunkiin' : 'Valmiina iskuun Kenraalin käskystä';
  // A caravan takes its shields to a wonder (STORY-121)
  if (u.kind === 'caravan') return u.to === undefined ? 'Odottaa · vie tuotanto ihmeeseen' : u.path.length ? 'Kuljettaa tuotantoa ihmeeseen' : 'Odottaa ihmettä kaupungissa';
  // Attackers go where the Kenraali sends them (STORY-064)
  if (isAttacker(u.kind)) return u.path.length ? `Sotaretki · kohti ${directionName(u.tile, u.path.at(-1)!)}` : 'Valmiina sotaretkeen';
  // A worker joins a strategic resource by road, else improves land as a settler does (STORY-093)
  const joining = u.kind === 'worker' && u.job ? world.joining?.(u) ?? null : null;
  if (joining) return u.path.length ? `Yhdistää: ${joining} · kohti tietyötä` : `Yhdistää: ${joining} · tie, ${u.job!.left} pv`;
  if (u.kind === 'worker' || (u.kind === 'settler' && u.task === 'improve')) {
    if (!u.job) return 'Kehittää · ei työtä lähellä';
    const name = IMPROVEMENT_NAMES[u.job.kind].toLowerCase();
    return u.path.length ? `Kehittää · kohti: ${name}` : `Kehittää · ${name}, ${u.job.left} pv`;
  }
  if (u.kind === 'settler' && u !== units.settler) return 'Odottaa · seuraava uudisasukas';
  if (u.kind === 'settler') {
    const site = units.currentSite();
    if (site === null) return 'Ei maata lähellä';
    if (units.founding && !u.path.length && u.tile === site) return 'Perillä · kaupunki perustetaan';
    const path = u.tile === site ? [] : findPath(u.tile, site, id => travel(world, id)) ?? [];
    return `Kaupungin paikka: ${terrainName(site).toLowerCase()}, ${Units.days(path, world)} pv`;
  }
  const goal = u.path.at(-1);
  if (u.mode === 'defend') return u.tile === units.camp ? 'Puolustaa · leiri' : 'Puolustaa · palaa leiriin';
  if (u.mode === 'gather') {
    if (u.carrying) return 'Kerää · palaa leiriin';
    return goal === undefined ? 'Kerää · ei resursseja lähellä' : `Kerää · kohti resurssia · tuotu ${u.gathered}`;
  }
  if (goal !== undefined && goal === units.flag) return 'Tutkii · kohti lippua';
  return goal === undefined ? 'Tutkii · lepää' : `Tutkii · kohti ${directionName(u.tile, goal)}`;
}
