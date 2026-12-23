import { describe, expect, it } from 'vitest';
import { buildLock, cityMood, cityScience, cityYield, foundCity, shieldShare } from '../../src/game/cities';
import { stateBuild } from '../../src/game/advisors';
import { eraOf } from '../../src/game/eras';
import { tilesInRings } from '../../src/game/pathfinding';
import { validateSave } from '../../src/game/save';
import { ADVANCE_LIST, ADVANCES, type Advance } from '../../src/game/science';
import { TILE_COUNT } from '../../src/globe/hexTiles';
import { bestSoldier, boardable, foundAt, mapState, natives, reveal, saveState, supportOf, uplands, world } from '../../src/sim/game';
import { Run, type Advisors } from '../../src/sim/run';

/** The modern and the atomic age in a game (STORY-123): the plants, the wonders and the planes. */
const OWN: Advisors = { town: 'none', city: 'none', province: 'none', state: 'none', planet: 'none' };
const LIMITS = { tiles: TILE_COUNT, cityAreas: 362 * 49 };

function know(known: Set<Advance>, a: Advance) {
  for (const n of ADVANCES[a].needs) know(known, n);
  known.add(a);
}
function start(...advances: Advance[]): Run {
  const run = Run.play(42, OWN);
  for (const a of advances) know(run.state.research.known, a);
  return run;
}
const savedNow = () => JSON.parse(JSON.stringify({ ...saveState()!, savedAt: 0, speed: 1, paused: false, selected: 0 }));
const day = (run: Run, days = 1) => run.until(run.clock.day + days);

describe('the plants and the factory (STORY-123, Freeciv civ1)', () => {
  const city = (...buildings: string[]) => ({ ...foundCity([], 500_000), buildings: buildings as never });
  const none = { units: 0, settlers: 0 };

  it('one plant adds 50 %, a manufacturing plant 100 % in the factory\'s stead; Hoover Dam is a plant for every city, and Fusion Power doubles it', () => {
    expect([[], ['factory'], ['factory', 'hydro'], ['factory', 'hydro', 'nuclearplant'], ['factory', 'mfgplant'], ['factory', 'mfgplant', 'powerplant']].map(b => shieldShare(city(...b)))).toEqual([1, 1.5, 2, 2, 2, 2.5]);
    expect([shieldShare(city(), { ...none, hoover: true }), shieldShare(city('factory', 'powerplant'), { ...none, hoover: true })]).toEqual([1.5, 2]);
    expect([shieldShare(city('factory'), { ...none, fusion: true }), shieldShare(city('factory', 'powerplant'), { ...none, fusion: true })]).toEqual([1.5, 2.5]);
  });

  it('Recycling gives a city with a factory two shields a day', () => {
    const y = (c: ReturnType<typeof city>, recycling: boolean) => cityYield(c, () => ({ food: 2, shield: 2, trade: 0 }), undefined, { ...none, recycling }, 'monarchy').shield;
    expect([y(city('factory'), true) - y(city('factory'), false), y(city(), true) - y(city(), false)]).toEqual([2, 0]);
  });

  it('a city builds one plant, none under Hoover Dam, and a hydro plant only by hills or mountains', () => {
    const known = new Set(ADVANCE_LIST);
    const c = city('factory');
    expect((['powerplant', 'hydro', 'nuclearplant', 'mfgplant'] as const).map(b => buildLock(c, b, known, [c]))).toEqual([null, null, null, null]);
    expect(buildLock(city(), 'mfgplant', known, [])).toBe('building');
    const powered = city('factory', 'nuclearplant');
    expect(buildLock(powered, 'hydro', known, [powered])).toBe('built');
    expect(buildLock(c, 'powerplant', known, [c, city('hoover')])).toBe('built');
    const run = start('electronics', 'industry');
    const own = run.state.cities[0];
    own.buildings.push('factory');
    expect(run.give({ kind: 'build', city: own.tile, build: 'hydro' })).toBe(uplands(own.tile));
  });

  it('the state\'s advisor builds the cheapest plant to keep', () => {
    expect(stateBuild('war', ['bank', 'powerplant', 'nuclearplant', 'mfgplant'], true)).toBe('nuclearplant');
    expect(stateBuild('expand', ['powerplant', 'mfgplant'], true)).toBe('powerplant');
  });
});

describe('the wonders and the eras (STORY-123)', () => {
  it('SETI adds 50 % to science and the cure calms one, in every city', () => {
    const c = { ...foundCity([], 500_000), size: 6 };
    expect([cityScience(c, { food: 0, shield: 0, trade: 20 }, 0), cityScience(c, { food: 0, shield: 0, trade: 20 }, 0, 0, false, true)]).toEqual([20, 30]);
    expect(cityMood(c, 0, 1, {}, 0, 'monarchy').unhappy - cityMood(c, 0, 1, { cure: true }, 0, 'monarchy').unhappy).toBe(1);
  });

  it('they work in the game: the support tells Hoover Dam, and Apollo shows every city', () => {
    const run = start('spaceflight', 'fusion');
    const s = run.state;
    const c = s.cities[0];
    expect(supportOf(c)).toMatchObject({ hoover: false, fusion: true, recycling: false });
    c.buildings.push('hoover');
    expect(supportOf(c).hoover).toBe(true);
    s.progress.openLevel = 1;
    day(run, 2);
    const hidden = natives.filter(n => !mapState.isMapped(n.tile));
    expect(hidden.length).toBeGreaterThan(0);
    Object.assign(c, { build: 'apollo', shields: 600 });
    day(run, 2);
    expect(c.buildings).toContain('apollo');
    expect(hidden.every(n => mapState.isMapped(n.tile))).toBe(true);
    for (const r of s.rivals) for (const x of r.cities) expect(mapState.isMapped(x.tile)).toBe(true);
    expect(eraOf(s.research.known)).toBe('atomic');
  });
});

describe('planes in the game (STORY-123)', () => {
  /** A rival's city at war with the player, `far` tiles from the capital. */
  function war(run: Run, far: number) {
    const s = run.state;
    s.progress.openLevel = 1;
    s.units.units.length = 0;
    const home = s.cities[0];
    const inner = new Set(tilesInRings(home.tile, far - 1));
    const r = s.rivals[0];
    r.cities.length = 0;
    r.units.length = 0;
    const theirs = r.found(tilesInRings(home.tile, far).find(t => !inner.has(t) && Number.isFinite(world.cost(t)))!);
    Object.assign(s.ties[0], { met: true, state: 'war', since: run.clock.day });
    for (const x of s.ties.slice(1)) x.state = 'peace';
    reveal(tilesInRings(theirs.tile, 2));
    return { s, home, r, theirs };
  }

  it('stay in their city, are saved, and are taken by no ship', () => {
    const run = start('advflight', 'navigation');
    const s = run.state;
    s.units.units.length = 0;
    const c = s.cities[0];
    expect(run.give({ kind: 'build', city: c.tile, build: 'bomber' })).toBe(true);
    c.shields = 120;
    c.size = 5;
    day(run);
    const bomber = s.units.units.find(u => u.kind === 'bomber')!;
    expect([bomber.tile, c.build]).toEqual([c.tile, 'coinage']);
    expect(boardable(s.units.spawn('sail', c.tile, world, 0))).not.toContain(bomber);
    day(run, 5);
    expect(bomber.tile).toBe(c.tile);
    expect(validateSave(savedNow(), LIMITS)!.units.units.some(u => u.kind === 'bomber')).toBe(true);
  });

  it('the Kenraali has bombers built near its target, and they wear its defenders down', () => {
    const run = start('advflight', 'steel');
    const { s, home, theirs, r } = war(run, 6);
    s.stateAdvisor = 'war';
    s.gold = 5000;
    s.war.setTarget(theirs.tile);
    // More defenders than its city could pay for: the army has to wait
    const garrison = () => { while (r.units.filter(u => u.kind === 'warrior').length < 14) r.units.push({ id: 800 + r.units.length, kind: 'warrior', tile: theirs.tile, path: [], wait: 0, home: theirs.id, site: null }); };
    home.size = 8;
    let built = false;
    for (let k = 0; k < 60 && !built; k++) { if (home.build === 'bomber') home.shields = 120; garrison(); day(run); built = s.units.units.some(u => u.kind === 'bomber'); }
    expect(built).toBe(true);
    for (let k = 0; k < 5; k++) s.units.spawn('armor', home.tile, world, 0);
    for (let k = 0; k < 60 && s.war.target === theirs.tile; k++) day(run);
    expect(s.cities.some(c => c.tile === theirs.tile) || !r.cities.includes(theirs)).toBe(true);
  }, 120_000);

  it('a rival\'s bomber strikes a city near its own, and a fighter there shoots bombers down', () => {
    const run = start('laborunion');
    const { s, home, r, theirs } = war(run, 7);
    know(r.research.known, 'advflight');
    const bomb = () => r.units.push({ id: 700 + r.units.length, kind: 'bomber', tile: theirs.tile, path: [], wait: 0, home: theirs.id, site: null });
    expect(bestSoldier()).toBe('mechinf');
    // Without a fighter soldiers fall, one a strike at most
    for (let k = 0; k < 6; k++) s.units.spawn('warrior', home.tile, world, 0);
    const soldiers = () => s.units.units.filter(u => u.kind === 'warrior').length;
    let fell = 0;
    for (let k = 0; k < 12; k++) { if (!r.units.some(u => u.kind === 'bomber')) bomb(); const n = soldiers(); day(run); fell += Math.max(0, n - soldiers()); }
    expect(fell).toBeGreaterThan(0);
    expect(validateSave(savedNow(), LIMITS)).not.toBeNull();
    // With fighters most bombers fall
    let shot = 0, sent = 0;
    for (let k = 0; k < 20; k++) {
      while (s.units.units.filter(u => u.kind === 'fighter').length < 2) s.units.spawn('fighter', home.tile, world, null);
      if (!s.units.units.some(u => u.kind === 'warrior')) s.units.spawn('warrior', home.tile, world, null);
      r.units.splice(0, r.units.length, ...r.units.filter(u => u.kind !== 'bomber'));
      bomb(); sent++;
      day(run);
      if (!r.units.some(u => u.kind === 'bomber' && u.id >= 700)) shot++;
    }
    expect(shot / sent).toBeGreaterThan(0.7);
  }, 120_000);

  it('a city lost takes its planes with it', () => {
    const run = start('flight');
    const { s, r } = war(run, 6);
    const tile = tilesInRings(s.cities[0].tile, 5).find(t => Number.isFinite(world.cost(t)) && !tilesInRings(s.cities[0].tile, 3).includes(t))!;
    foundAt(tile);
    const lost = s.cities.find(c => c.tile === tile)!;
    lost.size = 3;
    const fighter = s.units.spawn('fighter', tile, world, 0);
    know(r.research.known, 'iron');
    const beside = tilesInRings(tile, 1).find(t => t !== tile && Number.isFinite(world.cost(t)))!;
    for (let k = 0; k < 3; k++) r.units.push({ id: 900 + k, kind: 'swordsman', tile: beside, path: [], wait: 0, home: 0, site: null });
    r.war.setTarget(tile);
    r.war.marching = true;
    day(run);
    expect(s.cities.includes(lost)).toBe(false);
    expect(s.units.units).not.toContain(fighter);
  });
});
