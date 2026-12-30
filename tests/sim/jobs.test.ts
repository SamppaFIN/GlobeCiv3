import { describe, expect, it } from 'vitest';
import { play, setPlay, workedByCity, workedNow, world } from '../../src/sim/game';
import { tilesInRings } from '../../src/game/pathfinding';
import { Run, type Advisors } from '../../src/sim/run';
import { RESOURCE_KINDS } from '../../src/game/science';

/**
 * The idle settlers' and workers' search (STORY-135): the tiles each city works are worked out
 * once and kept until a city, a tile's improvements or the known kinds change.
 */
const FEED: Advisors = { town: 'feed', city: 'growth', province: 'settle', state: 'expand', planet: 'conquer' };
const BUILD: Advisors = { town: 'build', city: 'defend', province: 'defend', state: 'war', planet: 'fortify' };

describe('the tiles the cities work, kept between asks (STORY-135)', () => {
  it('kept while nothing changes, and worked out anew when a city, an improvement or a known kind changes', () => {
    const run = Run.play(42, FEED);
    expect(run.until(300), run.error ?? '').toBe(true);
    const p = play!;
    expect(p.cities.length).toBeGreaterThan(3);
    for (const extra of [0, 2]) {
      const kept = workedNow(extra);
      expect(kept).toEqual(workedByCity(extra));
      expect(workedNow(extra)).toBe(kept);
    }
    const c = p.cities[0];
    const changes: [string, () => void][] = [
      ['an improvement', () => {
        const tile = tilesInRings(c.tile, 2).find(t => t !== c.tile && !p.improvements.has(t, 'road'))!;
        p.improvements.add(tile, 'road');
      }],
      ['a city grows', () => { c.size++; }],
      ['an entertainer', () => { c.entertainers = (c.entertainers ?? 0) + 1; }],
      ['a focus', () => { c.focus = c.focus === 'food' ? 'production' : 'food'; }],
      ['a known kind', () => { p.research.kinds.add(RESOURCE_KINDS.find(k => !p.research.kinds.has(k))!); }],
      ['a city founded', () => { p.cities.push({ ...p.cities[p.cities.length - 1], id: 999_999, tile: tilesInRings(c.tile, 6).find(t => !p.cities.some(x => x.tile === t))!, capital: false }); }],
    ];
    // Another game with the same key (a game loaded, Utu's review): worked out for that game
    {
      const kept = workedNow(0);
      setPlay({ ...p });
      const other = workedNow(0);
      expect(other).not.toBe(kept);
      expect(other).toEqual(workedByCity(0));
      setPlay(p);
    }
    for (const [what, change] of changes) {
      const before = [workedNow(0), workedNow(2)];
      change();
      for (const [k, extra] of [0, 2].entries()) {
        const now = workedNow(extra);
        expect(now, what).not.toBe(before[k]);
        expect(now, what).toEqual(workedByCity(extra));
      }
    }
  }, 600_000);

  it('scouts kept to their provinces with nothing left to map there make no search, and go where the search would send them', () => {
    const run = Run.play(42, BUILD);
    expect(run.until(400), run.error ?? '').toBe(true);
    const units = play!.units;
    const scouts = units.units.filter(u => u.kind === 'scout' && u.mode !== 'defend');
    expect(scouts.length).toBeGreaterThan(0);
    const searched = { ...world, provinceTiles: undefined };
    const plan = (u: (typeof scouts)[number], w: typeof world) => (units as unknown as { plan(u: unknown, w: unknown): number[] }).plan(u, w);
    let none = 0;
    let looked = 0;
    const counted = { ...world, provinceTiles: (p: number) => (looked++, world.provinceTiles!(p)) };
    for (const u of scouts) {
      const quick = plan(u, counted);
      expect(quick).toEqual(plan(u, searched));
      if (!quick.length) none++;
    }
    // Under Puolustus the home province is mapped by day 400: the look-ahead is what answers
    expect(none).toBeGreaterThan(0);
    expect(looked).toBeGreaterThan(0);
  }, 600_000);
});
