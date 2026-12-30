import { describe, expect, it } from 'vitest';
import { play, workedByCity, workedNow } from '../../src/sim/game';
import { tilesInRings } from '../../src/game/pathfinding';
import { Run, type Advisors } from '../../src/sim/run';
import { RESOURCE_KINDS } from '../../src/game/science';

/**
 * The idle settlers' and workers' search (STORY-135): the tiles each city works are worked out
 * once and kept until a city, a tile's improvements or the known kinds change.
 */
const FEED: Advisors = { town: 'feed', city: 'growth', province: 'settle', state: 'expand', planet: 'conquer' };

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
});
