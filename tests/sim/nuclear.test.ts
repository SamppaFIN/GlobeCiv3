import { describe, expect, it } from 'vitest';
import { stateBuild } from '../../src/game/advisors';
import { BUILDS, buildLock, foundCity, isWonder, UPKEEP } from '../../src/game/cities';
import { alive, canOrder, play, PLAYER, type Order, type War } from '../../src/game/nuclear';
import { PEOPLE, realmLeaders, saveWar, startWar, WAR_PAUSE, warCities, type WarSeat } from '../../src/game/realWar';
import { Rival } from '../../src/game/rivals';
import { validateSave } from '../../src/game/save';
import { NEEDS } from '../../src/game/science';
import { TILE_COUNT } from '../../src/globe/hexTiles';
import { finishScans, nuclearLock, prepareDay, saveState, startGame, stateOf, world } from '../../src/sim/game';
import { pending } from '../../src/sim/state';
import { Run, type Advisors } from '../../src/sim/run';

/** The nuclear war of the realms on the map (STORY-133). */
const OWN: Advisors = { town: 'none', city: 'none', province: 'none', state: 'none', planet: 'none' };
const LIMITS = { tiles: TILE_COUNT, cityAreas: 362 * 49 };
const savedNow = () => JSON.parse(JSON.stringify({ ...saveState()!, savedAt: 0, speed: 1, paused: false, selected: 0 }));

/** A game with the planet level open, the player's cities of these sizes and each rival's. */
function ready(own: number[], ...rivals: number[][]): Run {
  const run = Run.play(42, OWN);
  const s = run.state;
  s.progress.openLevel = 0;
  // Land tiles far enough apart, the first ones found
  const tiles: number[] = [];
  for (let t = 1000; tiles.length < 40; t += 997) if (Number.isFinite(world.cost(t))) tiles.push(t);
  s.cities[0].size = own[0];
  s.cities[0].buildings.push('manhattan');
  for (const size of own.slice(1)) foundCity(s.cities, tiles.pop()!).size = size;
  s.rivals.forEach(r => { while (r.cities.length) r.lose(r.cities[0]); });
  rivals.forEach((sizes, k) => { for (const size of sizes) s.rivals[k].found(tiles.pop()!).size = size; });
  return run;
}
const start = { kind: 'nuclear', order: { kind: 'start' } } as const;
/** An order that is always allowed: the player builds in turns, or watches when fallen. */
const plain = (w: War): Order => (!alive(w.leaders[PLAYER]) ? { kind: 'watch' } : w.round % 2 && canOrder(w, { kind: 'loadMissile', missile: 0 }) ? { kind: 'loadMissile', missile: 0 } : { kind: 'build' });
const fight = (run: Run, rounds = 200) => {
  for (let n = 0; n < rounds && run.state.nuclear; n++) expect(run.give({ kind: 'nuclear', order: plain(run.state.nuclear.war) })).toBe(true);
};

describe('the Manhattan Project and the SDI Defense (STORY-133, Freeciv civ1)', () => {
  it('cost, upkeep and advance are civ1\'s; the first is a wonder, and the general builds the shield last of the heavy ones', () => {
    expect([BUILDS.manhattan.cost, UPKEEP.manhattan, NEEDS.manhattan, isWonder('manhattan')]).toEqual([600, 0, 'fission', true]);
    expect([BUILDS.sdi.cost, UPKEEP.sdi, NEEDS.sdi, isWonder('sdi')]).toEqual([200, 4, 'superconductors', false]);
    const c = foundCity([], 500_000);
    expect(buildLock(c, 'manhattan', new Set(['fission']), [c])).toBeNull();
    expect([stateBuild('war', ['mfgplant', 'sdi', 'bank'], true), stateBuild('war', ['sdi', 'bank'], true), stateBuild('expand', ['sdi'], true)]).toEqual(['mfgplant', 'sdi', null]);
  });
});

describe('the war\'s realms (realWar.ts)', () => {
  const seat = (rival: number | null, ...sizes: number[]): WarSeat => ({ rival, shields: rival === null ? 2 : 0, cities: sizes.map((s, i) => ({ tile: 1000 * ((rival ?? 9) + 1) + i, name: `K${i}`, people: s * PEOPLE })) });

  it('the five biggest cities, the capital first, four millions a citizen', () => {
    const cities = [3, 9, 1, 7, 5, 8].map((size, i) => ({ tile: i, name: `K${i}`, size, capital: i === 0 }));
    expect(warCities(cities).map(c => [c.tile, c.people])).toEqual([[0, 12], [1, 36], [5, 32], [3, 28], [4, 20]]);
  });

  it('one, two or three rivals: the empty seats have fallen from the start, and no leader is there twice', () => {
    for (const n of [1, 2, 3]) {
      const w = startWar(42, 7, [...[0, 1, 2].slice(0, n).map(k => seat(k, 5, 4, 3)), seat(null, 6, 5)]);
      expect(w.war.leaders.map(alive)).toEqual([n > 0, n > 1, n > 2, false, true]);
      expect(w.war.leaders[PLAYER].defenses).toEqual([1, 2]);
      expect(new Set(w.war.leaders.map(l => l.persona)).size).toBe(5);
    }
    expect(realmLeaders(42, 3).slice(0, 2)).toEqual(realmLeaders(42, 2));
  });
});

describe('a war in the game', () => {
  it('needs the planet level, the wonder and a rival, and the days stand while it is fought', () => {
    const run = ready([8, 6], [5, 4]);
    const s = run.state;
    expect(nuclearLock()).toBeNull();
    s.progress.openLevel = 1;
    expect([nuclearLock(), run.give(start)]).toEqual(['Avautuu planeettatasolla', false]);
    s.progress.openLevel = 0;
    s.cities[0].buildings = s.cities[0].buildings.filter(b => b !== 'manhattan');
    expect([nuclearLock(), run.give(start)]).toEqual(['Vaatii Manhattan-projektin', false]);
    s.cities[0].buildings.push('manhattan');
    expect(run.give(start)).toBe(true);
    expect(pending(s).map(d => d.kind)).toEqual(['nuclear']);
    expect([nuclearLock(), run.give(start)]).toEqual(['Käynnissä', false]);
    const day = run.clock.day;
    run.step();
    expect(run.clock.day).toBe(day);
  });

  it.each([1, 2, 3])('against %i rivals the map\'s cities follow the war round by round', n => {
    const run = ready([9, 7, 6, 5, 4, 3], ...Array.from({ length: Math.min(n, Run.play(42, OWN).state.rivals.length) }, () => [6, 5, 4]));
    const s = run.state;
    const small = s.cities[5];
    expect(run.give(start)).toBe(true);
    const w = s.nuclear!.war;
    const own = new Map(s.cities.map(c => [c.tile, c]));
    for (let k = 0; k < 200 && s.nuclear; k++) {
      expect(run.give({ kind: 'nuclear', order: plain(w) })).toBe(true);
      w.leaders.forEach((l, i) => l.cities.forEach(c => {
        if (c.state < 0) return;
        const on = [...s.cities, ...s.rivals.flatMap(r => r.cities)].find(x => x.tile === c.state);
        expect(on?.size ?? 0, `round ${w.round}, seat ${i}`).toBe(Math.ceil(c.people / PEOPLE));
      }));
      expect([...s.cities.map((c, i) => c.id === i), ...s.rivals.flatMap(r => r.cities.map((c, i) => c.id === i))].every(Boolean)).toBe(true);
    }
    expect(s.nuclear).toBeNull();
    expect(s.over).toBe(false);
    // The sixth city took no part and is as it was
    expect([s.cities.includes(small), small.size]).toEqual([true, 3]);
    expect(s.cities.filter(c => c.capital)).toHaveLength(1);
    // Units of a city gone are gone with it
    for (const u of s.units.units) expect(u.home === null || u.home < s.cities.length).toBe(true);
    for (const t of [...own.keys()].filter(t => !s.cities.some(c => c.tile === t))) expect(s.units.units.some(u => u.tile === t)).toBe(false);
    expect(validateSave(savedNow(), LIMITS)).not.toBeNull();
    // The next one after WAR_PAUSE days
    if (nuclearLock() !== 'Vaatii Manhattan-projektin' && nuclearLock() !== 'Ei vastustajia jäljellä') expect(nuclearLock()).toBe(`Uusi sota aikaisintaan ${WAR_PAUSE} päivän päästä`);
  });

  it('the capital lost moves to the biggest city left, and the last city lost ends the game', () => {
    const run = ready([2, 3, 4], [9, 9, 9, 9, 9]);
    const s = run.state;
    run.give(start);
    const w = s.nuclear!.war;
    const old = s.cities[0];
    expect(w.leaders[PLAYER].cities[0].state).toBe(old.tile);
    w.leaders[PLAYER].cities[0].people = 0;
    run.give({ kind: 'nuclear', order: { kind: 'build' } });
    expect(s.cities.includes(old)).toBe(false);
    if (s.cities.length) expect(s.cities.filter(c => c.capital)).toHaveLength(1);
    for (const c of w.leaders[PLAYER].cities) c.people = 0;
    if (s.nuclear) run.give({ kind: 'nuclear', order: { kind: 'watch' } });
    expect([s.cities.length, s.over, s.nuclear]).toEqual([0, true, null]);
  });

  it('a fallen rival is gone, and the player who stands last wins without the game ending', () => {
    const run = ready([9, 9, 9, 9, 9], [1]);
    const s = run.state;
    run.give(start);
    s.nuclear!.war.leaders[0].cities[0].people = 0;
    run.give({ kind: 'nuclear', order: { kind: 'build' } });
    expect([s.nuclear, s.rivals[0].cities.length, s.over, s.nuclearDay]).toEqual([null, 0, false, run.clock.day]);
    expect(run.notices.map(String)).toContain('Ydinsota päättyi: voitit');
    expect(nuclearLock()).toBe('Ei vastustajia jäljellä');
  });

  it('a fallen rival does not begin again when the save is loaded', () => {
    const run = ready([9], [2], [3]);
    const r = run.state.rivals[0];
    r.lose(r.cities[0]);
    const read = validateSave(savedNow(), LIMITS)!;
    expect(read.rivals!.map(x => x.fallen)).toEqual(run.state.rivals.map((_, k) => (k === 0 ? true : undefined)));
    startGame(read.startCity, read, {});
    prepareDay();
    finishScans();
    expect(stateOf()!.rivals!.map(x => x.cities.length)).toEqual(run.state.rivals.map((_, k) => (k === 1 ? 1 : 0)));
    // One from before the mark is told by the units it once had
    expect(new Rival(0, { id: 0, cities: [], units: [], nextId: 4 }).fallen).toBe(true);
    expect(new Rival(0, { id: 0, cities: [], units: [], nextId: 0 }).fallen).toBe(false);
  });

  it('a save in the middle goes on as the same war, and a changed one is refused', () => {
    const run = ready([9, 7, 6], [6, 5, 4], [8, 3]);
    run.give(start);
    fight(run, 5);
    const w = run.state.nuclear!;
    expect(w.war.round).toBe(5);
    const save = savedNow();
    const read = validateSave(save, LIMITS)!;
    expect(read.nuclear).toEqual(saveWar(w));
    const again = startWar(42, read.nuclear!.seed, read.nuclear!.seats);
    for (const o of read.nuclear!.orders) expect(play(again.war, o)).not.toBeNull();
    expect(again.war).toEqual(w.war);
    // Not trusted: an order the rules forbid, a stranger's seat, a field out of range (rule 8)
    const bad = (change: (n: any) => void) => { const x = structuredClone(save); change(x.nuclear); return validateSave(x, LIMITS); };
    expect(bad(n => n.orders.push({ kind: 'loadMissile', missile: 3 }))).toBeNull();
    expect(bad(n => n.orders.push({ kind: 'defend', defense: 7 }))).toBeNull();
    expect(bad(n => { n.seats[0].rival = 9; })).toBeNull();
    expect(bad(n => { n.seats.at(-1).rival = 0; })).toBeNull();
    expect(bad(n => { n.seats[0].cities[0].people = 1e9; })).toBeNull();
    expect(bad(n => { n.seats = []; })).toBeNull();
    // A save from before has no war
    const old = structuredClone(save);
    delete old.nuclear;
    expect(validateSave(old, LIMITS)).not.toBeNull();
    // The log keeps the commands and validates too
    expect(read.commands!.filter(e => e.cmd.kind === 'nuclear')).toHaveLength(6);
  });
});
