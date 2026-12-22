import { beforeAll, describe, expect, it } from 'vitest';
import { ADVANCES, type Advance } from '../../src/game/science';
import { validateSave } from '../../src/game/save';
import { findPath, nearestTile, tilesInRings } from '../../src/game/pathfinding';
import { neighbors, TILE_COUNT } from '../../src/globe/hexTiles';
import { boardable, foundAt, harbour, nearForeign, reveal, saveState, terrainOf, world } from '../../src/sim/game';
import { Run, type Advisors } from '../../src/sim/run';
import type { Unit } from '../../src/game/units';

/** Ships in a game (STORY-122), on seed 42's own map: a city by the sea, and land no way leads to. */
const OWN: Advisors = { town: 'none', city: 'none', province: 'none', state: 'none', planet: 'none' };
const LIMITS = { tiles: TILE_COUNT, cityAreas: 362 * 49 };

function know(known: Set<Advance>, a: Advance) {
  for (const n of ADVANCES[a].needs) know(known, n);
  known.add(a);
}
const isOcean = (t: number) => terrainOf(t) === 'ocean';
const savedNow = () => JSON.parse(JSON.stringify({ ...saveState()!, savedAt: 0, speed: 1, paused: false, selected: 0 }));

/** The port founded and the shore over the sea, found once: the map is the seed's. */
let port = -1, over = -1;
function game(...advances: Advance[]): Run {
  const run = Run.play(42, OWN);
  for (const a of ['navigation', ...advances] as Advance[]) know(run.state.research.known, a);
  if (port < 0) {
    // The nearest sea with other land across it, whichever shore of ours it washes
    const tried = new Set<number>();
    for (let k = 0; k < 40 && over < 0; k++) {
      const p = nearestTile(run.state.cities[0].tile, id => world.cost(id), t => !isOcean(t) && !tried.has(t) && neighbors(t).some(isOcean) && harbour(t) && !nearForeign(t), 200_000);
      if (p === null) break;
      tilesInRings(p, 6).forEach(t => tried.add(t));
      const o = nearestTile(p, id => (isOcean(id) ? 1 : Infinity), t => !isOcean(t) && t !== p && harbour(t) && world.siteScore(t) >= 40 && !nearForeign(t) && findPath(t, p, id => world.cost(id), 3000) === null && landSize(t) < 2500, 60_000);
      if (o !== null) [port, over] = [p, o];
    }
  }
  foundAt(port);
  return run;
}
/** Tiles of a land, counted to 2500: an island is not the home land. */
function landSize(t: number): number {
  const seen = new Set([t]);
  for (const x of seen) {
    if (seen.size >= 2500) break;
    for (const n of neighbors(x)) if (Number.isFinite(world.cost(n))) seen.add(n);
  }
  return seen.size;
}
const spawn = (run: Run, kind: Unit['kind'], tile: number) => run.state.units.spawn(kind, tile, world, 1);

describe('ships in the game (STORY-122)', () => {
  beforeAll(() => { game(); }, 120_000);

  it('are built by the sea only, and a newer one takes the place of the old', () => {
    const run = game();
    expect(over).toBeGreaterThanOrEqual(0);
    const [capital, city] = run.state.cities;
    expect(harbour(city.tile)).toBe(true);
    if (!harbour(capital.tile)) expect(run.give({ kind: 'build', city: capital.tile, build: 'sail' })).toBe(false);
    expect(run.give({ kind: 'build', city: city.tile, build: 'sail' })).toBe(true);
    know(run.state.research.known, 'magnetism');
    expect(run.give({ kind: 'build', city: city.tile, build: 'sail' })).toBe(false);
    expect(run.give({ kind: 'build', city: city.tile, build: 'frigate' })).toBe(true);
    know(run.state.research.known, 'industry');
    expect(['sail', 'frigate', 'transport'].map(build => run.give({ kind: 'build', city: city.tile, build: build as 'sail' }))).toEqual([false, false, true]);
  }, 120_000);

  it('a settler sails to another land, and a save in the middle keeps the voyage', () => {
    const run = game();
    const s = run.state;
    s.units.units.length = 0;
    const ship = spawn(run, 'sail', port);
    const settler = spawn(run, 'settler', port);
    expect(boardable(ship)).toEqual([settler]);
    expect(run.give({ kind: 'voyage', ship: ship.id, units: [settler.id], to: over })).toBe(true);
    // Booked: no other ship takes it
    const other = spawn(run, 'sail', port);
    expect(run.give({ kind: 'voyage', ship: other.id, units: [settler.id], to: over })).toBe(false);
    for (let k = 0; k < 3; k++) run.until(run.clock.day + 1);
    expect(settler.aboard).toBe(ship.id);
    const saved = savedNow();
    const back = validateSave(saved, LIMITS)!;
    expect(back.units.units).toEqual(saved.units.units);
    expect(back.commands!.find(c => c.cmd.kind === 'voyage')!.cmd).toEqual({ kind: 'voyage', ship: ship.id, units: [settler.id], to: over });
    for (let k = 0; k < 200 && ship.voyage; k++) run.until(run.clock.day + 1);
    expect([settler.tile, settler.aboard]).toEqual([over, undefined]);
  }, 120_000);

  it('a settler sent over the sea takes an idle ship by itself and founds a city there', () => {
    const run = game();
    const s = run.state;
    s.units.units.length = 0;
    spawn(run, 'sail', port);
    spawn(run, 'settler', port);
    expect(run.give({ kind: 'settle', tile: over })).toBe(true);
    for (let k = 0; k < 250 && !s.cities.some(c => c.tile === over); k++) run.until(run.clock.day + 1);
    expect(s.cities.some(c => c.tile === over)).toBe(true);
  }, 120_000);

  it('refuses more than it holds, a ship as cargo, and a warship\'s load', () => {
    const run = game('steam');
    const s = run.state;
    s.units.units.length = 0;
    const ship = spawn(run, 'sail', port);
    const iron = spawn(run, 'ironclad', port);
    const crowd = Array.from({ length: 4 }, () => spawn(run, 'warrior', port));
    const go = (id: number, units: Unit[]) => run.give({ kind: 'voyage', ship: id, units: units.map(u => u.id), to: over });
    expect(go(ship.id, crowd)).toBe(false);
    expect(go(ship.id, [iron])).toBe(false);
    expect(go(iron.id, [crowd[0]])).toBe(false);
    expect(go(crowd[0].id, [])).toBe(false);
    expect(go(ship.id, crowd.slice(1))).toBe(true);
    expect(go(iron.id, [])).toBe(true);
  }, 120_000);

  it('goes down with its cargo at sea, and its cargo steps ashore in a city', () => {
    const run = game();
    const s = run.state;
    s.units.units.length = 0;
    const ship = spawn(run, 'sail', port);
    const soldier = spawn(run, 'warrior', port);
    soldier.aboard = ship.id;
    s.units.disband(ship, world);
    expect(s.units.units).toEqual([soldier]);
    expect(soldier.aboard).toBeUndefined();
    const second = spawn(run, 'sail', port);
    soldier.aboard = second.id;
    second.tile = soldier.tile = neighbors(port).find(isOcean)!;
    s.units.disband(second, world);
    expect(s.units.units).toEqual([]);
  }, 120_000);

  it('a save with a false voyage or cargo is refused', () => {
    const run = game();
    run.state.units.units.length = 0;
    const ship = spawn(run, 'sail', port);
    const soldier = spawn(run, 'warrior', port);
    const base = savedNow();
    expect(validateSave(base, LIMITS)).not.toBeNull();
    const change = (f: (units: Record<string, unknown>[]) => void) => { const x = JSON.parse(JSON.stringify(base)); f(x.units.units); return validateSave(x, LIMITS); };
    expect(change(u => { u[1].aboard = 999; })).toBeNull();
    expect(change(u => { u[1].aboard = ship.id; u[1].tile = over; })).toBeNull();
    expect(change(u => { u[1].voyage = { units: [], from: null, to: over }; })).toBeNull();
    expect(change(u => { u[0].voyage = { units: [1, 2, 3, 4], from: port, to: over }; })).toBeNull();
    expect(change(u => { u[0].voyage = { units: [soldier.id], from: port, to: TILE_COUNT }; })).toBeNull();
    expect(change(u => { u[0].voyage = { units: [soldier.id], from: port, to: over }; })).not.toBeNull();
  }, 120_000);

  it('a ship set to explore maps the sea on its own', () => {
    const run = game();
    run.state.units.units.length = 0;
    const ship = spawn(run, 'sail', port);
    const before = savedNow().mapped.length;
    expect(run.give({ kind: 'mode', unit: ship.id, mode: 'explore' })).toBe(true);
    for (let k = 0; k < 20; k++) run.until(run.clock.day + 1);
    expect(savedNow().mapped.length).toBeGreaterThan(before);
    expect(isOcean(ship.tile) || ship.tile === port).toBe(true);
  }, 120_000);

  it('the Kenraali takes an army over the sea in loads, bombards from a warship and takes the city', () => {
    const run = game('metallurgy', 'steel');
    const s = run.state;
    s.progress.openLevel = 1;
    s.stateAdvisor = 'war';
    s.units.units.length = 0;
    // A rival's city on the island, at war with the player
    const r = s.rivals[0];
    r.cities.length = 0;
    r.units.length = 0;
    r.found(over).size = 3;
    Object.assign(s.ties[0], { met: true, state: 'war', since: run.clock.day });
    reveal(tilesInRings(over, 3));
    spawn(run, 'transport', port);
    const warship = spawn(run, 'battleship', port);
    const army = Array.from({ length: 10 }, () => spawn(run, 'cannon', port));
    let aboard = 0;
    let bombarded = false;
    for (let k = 0; k < 250 && !s.cities.some(c => c.tile === over); k++) {
      run.until(run.clock.day + 1);
      aboard = Math.max(aboard, army.filter(u => u.aboard !== undefined).length);
      bombarded ||= neighbors(over).includes(warship.tile);
    }
    expect(aboard).toBeGreaterThan(0);
    expect(aboard).toBeLessThanOrEqual(8);
    expect(bombarded).toBe(true);
    expect(s.cities.some(c => c.tile === over)).toBe(true);
    expect(s.commands.entries.some(e => e.by === 'state' && e.cmd.kind === 'voyage')).toBe(true);
  }, 240_000);

  it('a city lost takes the ships in its port with it', () => {
    const run = game();
    const s = run.state;
    s.units.units.length = 0;
    const ship = s.units.spawn('sail', port, world, 0);
    const soldier = s.units.spawn('swordsman', port, world, 0);
    soldier.aboard = ship.id;
    const rival = s.rivals[0];
    s.progress.openLevel = 1;
    Object.assign(s.ties[0], { met: true, state: 'war', since: run.clock.day });
    // Its army beside the city, which has no soldiers
    const beside = neighbors(port).find(t => !isOcean(t))!;
    s.cities[1].size = 3;
    know(rival.research.known, 'iron');
    rival.found(beside);
    for (let k = 0; k < 3; k++) rival.units.push({ id: 900 + k, kind: 'swordsman', tile: beside, path: [], wait: 0, home: rival.cities.at(-1)!.id, site: null });
    rival.war.setTarget(port);
    rival.war.marching = true;
    run.until(run.clock.day + 1);
    expect(s.cities.some(c => c.tile === port)).toBe(false);
    expect(s.units.units.filter(u => u === ship || u === soldier)).toEqual([]);
  }, 120_000);
});
