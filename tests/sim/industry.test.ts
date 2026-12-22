import { describe, expect, it } from 'vitest';
import { cityMood, cityScience, cityYield, foundCity, shieldShare, type City } from '../../src/game/cities';
import { stateBuild } from '../../src/game/advisors';
import { GOVERNMENTS } from '../../src/game/government';
import { eraOf } from '../../src/game/eras';
import { defenseOf } from '../../src/game/raids';
import { validateSave } from '../../src/game/save';
import { ADVANCES, type Advance } from '../../src/game/science';
import { neighbors, TILE_COUNT } from '../../src/globe/hexTiles';
import { bestSoldier, cityYields, revolutionTargets, saveState, world, yieldOf } from '../../src/sim/game';
import { Run, type Advisors } from '../../src/sim/run';

/** The renaissance and the industrial age in a game (STORY-122): governments, wonders, the factory and the railroad. */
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
const day = (run: Run) => run.until(run.clock.day + 1);
/** A city too big to be content, with nobody it could take off the tiles to calm it. */
function unruly(run: Run): City {
  const c = run.state.cities[0];
  c.size = 12;
  c.food = 0;
  const [tile] = neighbors(c.tile);
  for (let k = 0; k < 14; k++) run.state.units.spawn('swordsman', tile, world, c.id);
  return c;
}

describe('Democracy and Communism (STORY-122, Freeciv civ1)', () => {
  it('have the numbers of civ1', () => {
    expect(GOVERNMENTS.democracy).toMatchObject({ penalty: false, trade: 1, freeUnits: 0, settlerFood: 2, empireBase: 14, martialLaw: 0, awayUnhappy: 2, falls: 2 });
    expect(GOVERNMENTS.communism).toMatchObject({ penalty: false, trade: 0, freeUnits: 0, settlerFood: 1, empireBase: 12, martialLaw: 100, awayUnhappy: 0 });
  });

  it('each unit away makes two unhappy, and one with Äänioikeus; under the Republic one and none', () => {
    const c = { ...foundCity([], 500_000), size: 4 };
    const unhappy = (gov: 'democracy' | 'republic', suffrage: boolean) => cityMood(c, 0, 1, { suffrage }, 0, gov, 1).unhappy;
    expect([unhappy('democracy', false), unhappy('democracy', true), unhappy('republic', false), unhappy('republic', true)]).toEqual([2, 1, 1, 0]);
  });

  it('Democracy falls into anarchy on the third day of disorder, then comes the Republic', () => {
    const run = start('democracy', 'republic');
    const s = run.state;
    s.gov = 'democracy';
    const c = unruly(run);
    day(run);
    expect([s.gov, c.riot]).toEqual(['democracy', 1]);
    const back = validateSave(savedNow(), LIMITS)!;
    expect([back.gov, back.cities[0].riot]).toEqual(['democracy', 1]);
    // The upkeep takes the units the city cannot pay for: new ones each day
    unruly(run); day(run);
    expect([s.gov, c.riot]).toEqual(['democracy', 2]);
    unruly(run); day(run);
    expect([s.gov, s.revolutionTo, c.riot]).toEqual(['anarchy', 'republic', undefined]);
    for (let k = 0; k < 8 && s.gov === 'anarchy'; k++) day(run);
    expect(s.gov).toBe('republic');
  }, 60_000);

  it('in peace Democracy stands: half the citizens entertaining is enough at any size', () => {
    const run = start('democracy');
    const s = run.state;
    s.gov = 'democracy';
    const c = s.cities[0];
    s.units.units.length = 0;
    for (let size = 1; size <= 24; size++) {
      c.size = size;
      c.food = 5;
      day(run);
      expect([size, c.riot]).toEqual([size, undefined]);
    }
  }, 60_000);

  it('Kansojen liitto turns to any government at once, and Democracy does not fall with it', () => {
    const run = start('philosophy');
    const s = run.state;
    expect(revolutionTargets()).toEqual([]);
    s.cities[0].buildings.push('nations');
    expect(revolutionTargets()).toEqual(['monarchy', 'republic', 'democracy', 'communism']);
    expect(run.give({ kind: 'revolution', to: 'democracy' })).toBe(true);
    expect(s.gov).toBe('democracy');
    const c = s.cities[0];
    for (let k = 0; k < 5; k++) { unruly(run); day(run); }
    expect(c.riot).toBe(5);
    expect(s.gov).toBe('democracy');
  }, 60_000);

  it('no advisor turns the player\'s Democracy or Communism back', () => {
    for (const gov of ['democracy', 'communism'] as const) for (const state of ['expand', 'science', 'war'] as const) {
      const run = start(gov, 'republic', 'monarchy');
      run.state.gov = gov;
      run.state.stateAdvisor = state;
      day(run);
      expect(run.state.gov).toBe(gov);
    }
  }, 60_000);
});

describe('the factory, the railroad and the wonders (STORY-122)', () => {
  it('a factory adds half the shields and a power plant half more, before the units\' upkeep', () => {
    const c = { ...foundCity([], 500_000), size: 3 };
    const y = () => cityYield(c, () => ({ food: 1, shield: 3, trade: 0 }), undefined, { units: 5, settlers: 0 }, 'monarchy').shield;
    expect([shieldShare(c), y()]).toEqual([1, 12 - 5]);
    c.buildings.push('factory');
    expect([shieldShare(c), y()]).toEqual([1.5, 18 - 5]);
    c.buildings.push('powerplant');
    expect([shieldShare(c), y()]).toEqual([2, 24 - 5]);
  });

  it('the power plant needs a factory in its city', () => {
    const run = start('refining');
    const c = run.state.cities[0];
    expect(run.give({ kind: 'build', city: c.tile, build: 'powerplant' })).toBe(false);
    c.buildings.push('factory');
    expect(run.give({ kind: 'build', city: c.tile, build: 'powerplant' })).toBe(true);
  }, 60_000);

  it('a railroad brings half the tile more, but none on the city\'s centre', () => {
    const run = start('railroad');
    const s = run.state;
    const c = s.cities[0];
    const tile = neighbors(c.tile).find(t => Number.isFinite(world.cost(t)) && yieldOf(t, false).food > 0)!;
    s.improvements.add(tile, 'road');
    const before = yieldOf(tile, false);
    s.improvements.add(tile, 'rail');
    expect(yieldOf(tile, false)).toEqual({ food: before.food + Math.floor(before.food / 2), shield: before.shield + Math.floor(before.shield / 2), trade: before.trade + Math.floor(before.trade / 2) });
    const centre = yieldOf(c.tile, true);
    s.improvements.add(c.tile, 'rail');
    expect(yieldOf(c.tile, true)).toEqual(centre);
    expect(validateSave(savedNow(), LIMITS)!.improvements).toEqual(savedNow().improvements);
  }, 60_000);

  it('Darwin\'s voyage gives two advances the day it is done', () => {
    const run = start('railroad');
    const s = run.state;
    const c = s.cities[0];
    delete c.chain;
    c.build = 'darwin';
    c.shields = 300;
    s.research.target = 'banking' as Advance;
    s.research.known.add('republic').add('trade');
    const known = s.research.known.size;
    s.research.bulbs = 0;
    day(run);
    expect(c.buildings).toContain('darwin');
    expect(s.research.known.has('banking')).toBe(true);
    expect(s.research.known.size).toBe(known + 2);
  }, 60_000);

  it('Newton\'s school: half more with its city\'s library, and half more in every city with a university', () => {
    const y = { food: 0, shield: 0, trade: 10 };
    const c = foundCity([], 500_000);
    c.buildings.push('library', 'university');
    expect([cityScience(c, y, 0), cityScience(c, y, 0, 0, true)]).toEqual([20, 25]);
    c.buildings.push('newton');
    expect(cityScience(c, y, 0, 0, true)).toBe(30);
  });

  it('the riflemen and the cannon take the old ones\' places, and the eras begin with Metallurgy and Steel', () => {
    const run = start('metallurgy', 'conscription');
    const c = run.state.cities[0];
    const can = (build: 'catapult' | 'cannon' | 'warrior' | 'musketeer' | 'rifleman') => run.give({ kind: 'build', city: c.tile, build });
    expect([can('catapult'), can('cannon'), can('warrior'), can('musketeer'), can('rifleman')]).toEqual([false, true, false, false, true]);
    expect([bestSoldier(), defenseOf('rifleman')]).toEqual(['rifleman', 5]);
    expect([eraOf(run.state.research.known), eraOf(new Set([...run.state.research.known, 'steel']))]).toEqual(['renaissance', 'industrial']);
    expect(cityYields().length).toBe(1);
  }, 60_000);

  it('the state advisors build the factory when the treasury keeps it, the Kenraali first', () => {
    expect(stateBuild('war', ['bank', 'factory'], true)).toBe('factory');
    expect(stateBuild('expand', ['bank', 'factory'], true)).toBe('bank');
    expect(stateBuild('expand', ['factory', 'powerplant'], true)).toBe('factory');
    expect(stateBuild('science', ['powerplant'], false)).toBeNull();
  });
});
