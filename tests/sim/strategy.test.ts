import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/game/save';
import { TILE_COUNT } from '../../src/globe/hexTiles';
import { saveState, strategyOutlook } from '../../src/sim/game';
import { pending } from '../../src/sim/state';
import { Run, type Advisors } from '../../src/sim/run';
import { broken } from './autopilot';

/** The advisor's suggestion of a city's direction in a game (STORY-128). */
const ROAM: Advisors = { town: 'roam', city: 'explore', province: 'explore', state: 'science', planet: 'explore' };
const limits = { tiles: TILE_COUNT, cityAreas: 362 * 49 };
const saved = () => JSON.parse(JSON.stringify({ ...saveState()!, savedAt: 0, speed: 1, paused: false, selected: 0 }));

/** Plays until the advisor's card waits, the other cards answered as the advisors would. */
function untilAsked(run: Run, last = 400) {
  while (run.state.proposal === null && run.clock.day < last) if (!run.step()) expect(run.decide()).toBe(true);
  // A card before it in the order is answered first
  while (pending(run.state)[0].kind !== 'strategy') expect(run.decide()).toBe(true);
}

describe('the advisor suggests a direction (STORY-128)', () => {
  it('comes to a grown city, the game waits, and the choice takes effect and is kept over a save', () => {
    const run = Run.play(42, ROAM);
    untilAsked(run);
    const s = run.state;
    const c = s.cities.find(x => x.tile === s.proposal)!;
    expect(c.size).toBeGreaterThanOrEqual(4);
    expect(c.build).toBe('coinage');
    expect(strategyOutlook(c.tile)!.recommended).not.toBeNull();
    // No day passes while the card waits
    const day = run.clock.day;
    expect(run.step()).toBe(false);
    expect(run.clock.day).toBe(day);
    // The card waits in a save too; a save without it has none, and a bad one is refused
    const back = validateSave(saved(), limits)!;
    expect(back.proposal).toBe(c.tile);
    const old = saved();
    delete old.proposal;
    expect(validateSave(old, limits)!.proposal).toBeUndefined();
    expect(validateSave({ ...saved(), proposal: -1 }, limits)).toBeNull();
    const bad = saved();
    bad.cities[0].strategy = 'conquer';
    expect(validateSave(bad, limits)).toBeNull();
    expect(run.give({ kind: 'strategy', city: c.tile, strategy: 'grow' })).toBe(true);
    expect([s.proposal, c.strategy, c.asked]).toEqual([null, 'grow', day]);
    expect(run.until(day + 2)).toBe(true);
    expect(c.focus).toBe('food');
    expect(validateSave(saved(), limits)!.cities.find(x => x.tile === c.tile)).toMatchObject({ strategy: 'grow', asked: day });
    expect(s.commands.entries.some(e => e.by === 'player' && e.cmd.kind === 'strategy')).toBe(true);
  }, 120_000);

  it('going on as before changes nothing, and in the player\'s own hand no card waits', () => {
    const run = Run.play(42, ROAM);
    untilAsked(run);
    const s = run.state;
    const c = s.cities.find(x => x.tile === s.proposal)!;
    expect(run.give({ kind: 'strategy', city: c.tile, strategy: null })).toBe(true);
    expect([s.proposal, c.strategy]).toEqual([null, undefined]);
    s.proposal = c.tile;
    expect(run.give({ kind: 'advise', level: 'city', advisor: 'none' })).toBe(true);
    expect(s.proposal).toBeNull();
    expect(run.give({ kind: 'strategy', city: c.tile, strategy: 'grow' })).toBe(false);
  }, 120_000);

  it('Laajene founds a city, built in the city told to expand', () => {
    const run = Run.play(42, ROAM);
    untilAsked(run);
    const s = run.state;
    const c = s.cities.find(x => x.tile === s.proposal)!;
    const had = s.cities.length;
    expect(run.give({ kind: 'strategy', city: c.tile, strategy: 'expand' })).toBe(true);
    let built = false;
    const end = run.clock.day + 80;
    while (run.clock.day < end && s.cities.length === had) {
      if (!run.step()) expect(run.decide()).toBe(true);
      built ||= c.build === 'settler';
    }
    expect(built).toBe(true);
    expect(s.cities.length).toBeGreaterThan(had);
  }, 120_000);
});

describe('a long game reaches the middle ages (STORY-124)', () => {
  it('seed 1 under the Oppinut learns Gunpowder by day 600, and nothing breaks', () => {
    const run = Run.play(1, ROAM);
    for (let day = 50; day <= 600; day += 50) {
      expect(run.until(day), `day ${day}: ${run.error}`).toBe(true);
      expect(broken(run.state, 4)).toBeNull();
    }
    expect(run.state.research.known.has('gunpowder')).toBe(true);
    // The save of so late a game is whole
    expect(validateSave(saved(), limits)).not.toBeNull();
  }, 300_000);

  it('a land without horses reaches it too, as a rival knows The Wheel (seed 42, STORY-129)', () => {
    const run = Run.play(42, ROAM);
    expect(run.until(500), String(run.error)).toBe(true);
    expect(run.state.research.kinds.has('horses')).toBe(false);
    expect(run.state.research.known.has('gunpowder')).toBe(true);
  }, 300_000);
});

describe('the Kenraali\'s realm learns too (STORY-130)', () => {
  it('seed 42, a home of forest without trade: Monarchy by day 300 and ten advances more by day 500', () => {
    const run = Run.play(42, { town: 'build', city: 'defend', province: 'defend', state: 'war', planet: 'fortify' });
    expect(run.until(300), String(run.error)).toBe(true);
    expect(run.state.gov).toBe('monarchy');
    const known = run.state.research.known.size;
    expect(run.until(500), String(run.error)).toBe(true);
    expect(run.state.research.known.size).toBeGreaterThanOrEqual(known + 10);
    expect(broken(run.state, 4)).toBeNull();
  }, 300_000);
});
