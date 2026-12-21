import { describe, expect, it } from 'vitest';
import { stateBuild } from '../../src/game/advisors';
import { BUILDS } from '../../src/game/cities';
import { validateSave } from '../../src/game/save';
import { ADVANCE_LIST, ADVANCES, type Advance } from '../../src/game/science';
import { TILE_COUNT } from '../../src/globe/hexTiles';
import { bestSoldier, eraNow, firstChoices, moodOf, cityYields, saveState } from '../../src/sim/game';
import { Run, type Advisors } from '../../src/sim/run';

/** The middle ages in a game (STORY-124): the same build check everywhere, the units' places, the save, and a wonder that lasts. */
const OWN: Advisors = { town: 'none', city: 'none', province: 'none', state: 'none', planet: 'none' };

function know(known: Set<Advance>, a: Advance) {
  for (const n of ADVANCES[a].needs) know(known, n);
  known.add(a);
}

function start(...advances: Advance[]): Run {
  const run = Run.play(42, OWN);
  for (const a of advances) know(run.state.research.known, a);
  return run;
}

describe('the middle ages in the game (STORY-124)', () => {
  it('the build command and the advance card keep to the one check', () => {
    const run = start('academia', 'gunpowder');
    const c = run.state.cities[0];
    expect(run.give({ kind: 'build', city: c.tile, build: 'university' })).toBe(false);
    expect(firstChoices('academia')).toEqual([]);
    c.buildings.push('library');
    expect(firstChoices('academia')).toEqual(['university']);
    expect(run.give({ kind: 'build', city: c.tile, build: 'university' })).toBe(true);
    // Gunpowder: the musketeer in the soldiers' place, and the era
    expect(run.give({ kind: 'build', city: c.tile, build: 'phalanx' })).toBe(false);
    expect(run.give({ kind: 'build', city: c.tile, build: 'musketeer' })).toBe(true);
    expect([bestSoldier(), eraNow()]).toEqual(['musketeer', 'medieval']);
  }, 60_000);

  it('the Oracle still calms after Religion, and the Great Wall stands after Gunpowder: no wonder grows obsolete (Sami 2026-12-21)', () => {
    const run = start('mysticism');
    const s = run.state;
    const c = s.cities[0];
    c.size = 12;
    c.buildings.push('temple', 'oracle', 'greatwall');
    const calmed = () => moodOf(c, cityYields()[0]).calmed;
    const before = calmed();
    expect(before).toBeGreaterThanOrEqual(4);
    for (const a of ADVANCE_LIST) s.research.known.add(a);
    expect(calmed()).toBe(before);
    expect(run.give({ kind: 'build', city: c.tile, build: 'oracle' })).toBe(false);
  }, 60_000);

  it('a save keeps the new buildings and units, and an unknown one is refused', () => {
    const run = start('gunpowder', 'religion');
    const c = run.state.cities[0];
    c.buildings.push('cathedral', 'bach');
    c.build = 'knight';
    const limits = { tiles: TILE_COUNT, cityAreas: 362 * 49 };
    const saved = JSON.parse(JSON.stringify({ ...saveState()!, savedAt: 0, speed: 1, paused: false, selected: 0 }));
    const back = validateSave(saved, limits)!;
    expect(back.cities[0].buildings).toEqual(expect.arrayContaining(['cathedral', 'bach']));
    expect(back.cities[0].build).toBe('knight');
    saved.cities[0].build = 'cannon';
    expect(validateSave(saved, limits)).toBeNull();
  }, 60_000);

  it('the state advisors build a university and a bank only when the treasury keeps them', () => {
    expect(stateBuild('science', ['university', 'bank'], true)).toBe('university');
    expect(stateBuild('expand', ['university', 'bank'], true)).toBe('bank');
    expect(stateBuild('science', ['university', 'bank'], false)).toBeNull();
    expect(stateBuild('none', ['bank'], true)).toBeNull();
    expect([BUILDS.cathedral.cost, BUILDS.university.cost, BUILDS.bank.cost, BUILDS.chapel.cost, BUILDS.bach.cost, BUILDS.theatre.cost, BUILDS.musketeer.cost, BUILDS.knight.cost]).toEqual([160, 160, 120, 300, 400, 400, 30, 40]);
  });
});
