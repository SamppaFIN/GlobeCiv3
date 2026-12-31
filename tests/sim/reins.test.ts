import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/game/save';
import { TILE_COUNT } from '../../src/globe/hexTiles';
import { game, play, saveState, startGame } from '../../src/sim/game';
import { Run, type Advisors } from '../../src/sim/run';
import { sha, simOf } from '../golden/hash';

/**
 * The reins for a visit (STORY-014, criterion 2): the own hand on a level below the top one keeps
 * the level's advisor, and the release command, which the view gives as it rises above the level,
 * lets the advisor go on. The reins are kept in the save, and a game with them comes again from
 * its command log.
 */
const FEED: Advisors = { town: 'feed', city: 'growth', province: 'settle', state: 'expand', planet: 'conquer' };
const LIMITS = { tiles: TILE_COUNT, cityAreas: 362 * 49 };
const asSaved = () => JSON.parse(JSON.stringify({ ...saveState()!, savedAt: 0, speed: 1, paused: false, selected: 0 }));

/** A game of seed 42 under the Feeder's advisors with the state level open (day 189). */
function stateOpen() {
  const run = Run.play(42, FEED);
  expect(run.until(200), run.error ?? '').toBe(true);
  expect(play!.progress.openLevel).toBe(1);
  return run;
}

describe('the reins for a visit (STORY-014)', () => {
  it('the own hand below the top keeps the advisor, and the release brings it back', () => {
    const run = stateOpen();
    const p = play!;
    const lately = p.advisorLog.length;
    expect(lately).toBeGreaterThan(0);

    // Taken: the city area in the player's hand, its advisor kept, its lately done too
    expect(run.give({ kind: 'advise', level: 'city', advisor: 'none' })).toBe(true);
    expect(p.cityAdvisor).toBe('none');
    expect(p.reins).toEqual({ city: 'growth' });
    expect(p.advisorLog.length).toBe(lately);
    // The own hand again does not put the own hand in its place
    run.give({ kind: 'advise', level: 'city', advisor: 'none' });
    expect(p.reins).toEqual({ city: 'growth' });

    // Released: the advisor goes on, and the release is the player's command in the log
    expect(run.give({ kind: 'release', level: 'city' })).toBe(true);
    expect(p.cityAdvisor).toBe('growth');
    expect(p.reins).toEqual({});
    expect(p.advisorLog.length).toBe(lately);
    const last = run.snapshot().commands.at(-1)!;
    expect([last.by, last.cmd]).toEqual(['player', { kind: 'release', level: 'city' }]);
    // A release with no reins held changes nothing, and is not logged
    const logged = run.snapshot().commands.length;
    expect(run.give({ kind: 'release', level: 'city' })).toBe(false);
    expect(run.snapshot().commands.length).toBe(logged);

    // Another advisor chosen during the visit stays, and the kept one is forgotten
    run.give({ kind: 'advise', level: 'city', advisor: 'none' });
    expect(run.give({ kind: 'advise', level: 'city', advisor: 'defend' })).toBe(true);
    expect(p.reins).toEqual({});
    expect(run.give({ kind: 'release', level: 'city' })).toBe(false);
    expect(p.cityAdvisor).toBe('defend');

    // The top level's own hand stays: no reins there
    expect(run.give({ kind: 'advise', level: 'state', advisor: 'none' })).toBe(true);
    expect(p.reins).toEqual({});
    expect(run.give({ kind: 'release', level: 'state' })).toBe(false);
    expect(p.stateAdvisor).toBe('none');
  }, 600_000);

  it('the reins are kept in the save, and a save from before or with false reins is handled', () => {
    const run = stateOpen();
    expect(run.give({ kind: 'advise', level: 'province', advisor: 'none' })).toBe(true);
    const saved = asSaved();
    expect(saved.reins).toEqual({ province: 'settle' });
    const back = validateSave(saved, LIMITS);
    expect(back).not.toBeNull();
    startGame(game!.startCity, back!, {});
    expect(play!.reins).toEqual({ province: 'settle' });
    expect(play!.provinceAdvisor).toBe('none');

    // A save from before has none
    const { reins: _, ...old } = saved;
    expect(validateSave(old, LIMITS)!.reins).toBeUndefined();
    // With nothing held, none is saved
    run.give({ kind: 'release', level: 'province' });
    expect(asSaved().reins).toBeUndefined();
    // False reins fail the save (security rule 5): the top level, an advisor still on, the own hand, an unknown level or advisor
    expect(validateSave({ ...saved, reins: { state: 'expand' } }, LIMITS)).toBeNull();
    expect(validateSave({ ...saved, reins: { city: 'growth' } }, LIMITS)).toBeNull();
    expect(validateSave({ ...saved, reins: { province: 'none' } }, LIMITS)).toBeNull();
    expect(validateSave({ ...saved, reins: { county: 'settle' } }, LIMITS)).toBeNull();
    expect(validateSave({ ...saved, reins: { province: 'conquer' } }, LIMITS)).toBeNull();
    expect(validateSave({ ...saved, reins: ['province'] }, LIMITS)).toBeNull();
  }, 600_000);

  it('a game whose reins were taken and given back comes again from its command log', () => {
    const run = stateOpen();
    expect(run.give({ kind: 'advise', level: 'city', advisor: 'none' })).toBe(true);
    expect(run.until(230), run.error ?? '').toBe(true);
    expect(run.give({ kind: 'release', level: 'city' })).toBe(true);
    expect(run.until(260), run.error ?? '').toBe(true);
    const played = run.snapshot();
    const save = validateSave(JSON.parse(JSON.stringify({ ...played, savedAt: 0, speed: 1, paused: false, selected: 0 })), LIMITS);
    expect(save).not.toBeNull();
    const again = Run.replay(run.seed, save!.commands!);
    expect(again.until(260), again.error ?? '').toBe(true);
    expect(sha(simOf(again.snapshot()))).toBe(sha(simOf(played)));
  }, 600_000);
});
