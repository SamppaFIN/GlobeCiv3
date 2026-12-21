import { describe, expect, it } from 'vitest';
import type { CityNeeds } from './advisors';
import { foundCity, type Build } from './cities';
import { ASK_AGAIN_DAYS, ASK_GAP_DAYS, directionOf, GROWN_SIZE, mayAsk, recommend, strategyAdvice } from './strategy';

const city = (size: number) => { const c = foundCity([], 0); c.size = size; return c; };
const needs = (available: Build[], over: Partial<CityNeeds> = {}): CityNeeds => ({ available, soldiers: 1, unrestNear: false, disorder: false, threat: false, soldier: 'warrior', settlers: 0, affords: true, ...over });
const land = { surplus: 0, shield: 0, canGrow: true, canExpand: true };

describe('a city\'s direction (STORY-128, own rules)', () => {
  it('plenty of food: grow; plenty of shields: produce; plenty of both: expand; of neither: nothing', () => {
    expect(recommend({ ...land, surplus: 3 })).toBe('grow');
    expect(recommend({ ...land, shield: 5 })).toBe('produce');
    expect(recommend({ ...land, surplus: 3, shield: 5 })).toBe('expand');
    expect(recommend({ ...land, surplus: 2, shield: 4 })).toBeNull();
    // A hungry city is not turned to production
    expect(recommend({ ...land, surplus: -1, shield: 9 })).toBeNull();
  });

  it('never recommends what the city cannot do', () => {
    // No site: grow, and at the size limit produce
    expect(recommend({ surplus: 9, shield: 9, canGrow: true, canExpand: false })).toBe('grow');
    expect(recommend({ surplus: 9, shield: 9, canGrow: false, canExpand: false })).toBe('produce');
    // Food at the size limit feeds settlers
    expect(recommend({ surplus: 9, shield: 0, canGrow: false, canExpand: true })).toBe('expand');
    expect(recommend({ surplus: 9, shield: 0, canGrow: false, canExpand: false })).toBeNull();
  });

  it('the advisor comes to a grown city with its builds done, and not too often', () => {
    const c = city(GROWN_SIZE);
    expect(mayAsk(c, true, 100, -Infinity)).toBe(true);
    expect(mayAsk(c, false, 100, -Infinity)).toBe(false);
    expect(mayAsk(city(GROWN_SIZE - 1), true, 100, -Infinity)).toBe(false);
    expect(mayAsk(c, true, 100, 101 - ASK_GAP_DAYS)).toBe(false);
    c.asked = 100;
    expect(mayAsk(c, true, 99 + ASK_AGAIN_DAYS, 100)).toBe(false);
    expect(mayAsk(c, true, 100 + ASK_AGAIN_DAYS, 100)).toBe(true);
  });

  it('a city has the direction chosen, else the one of its focus', () => {
    const c = city(4);
    expect(directionOf(c)).toBeNull();
    c.focus = 'production';
    expect(directionOf(c)).toBe('produce');
    c.strategy = 'grow';
    expect(directionOf(c)).toBe('grow');
  });

  it('Tuota works in balance while the store holds less than a day\'s food', () => {
    const c = city(5);
    c.food = 9;
    expect(strategyAdvice('produce', c, needs([]), null, true).focus).toBe('balanced');
    c.food = 10;
    expect(strategyAdvice('produce', c, needs([]), null, true).focus).toBe('production');
  });

  it('Tuota builds the rest of the buildings, the cheapest first, then a wonder no other city builds, then gold', () => {
    const c = city(5);
    c.food = 20;
    expect(strategyAdvice('produce', c, needs(['library', 'market', 'bank', 'walls', 'colossus', 'warrior']), null, true)).toEqual({ focus: 'production', build: 'library' });
    expect(strategyAdvice('produce', c, needs(['colossus', 'gardens', 'walls']), null, true).build).toBe('colossus');
    expect(strategyAdvice('produce', c, needs(['colossus']), null, false).build).toBeNull();
    // One under way goes on, and none is begun the treasury cannot keep
    c.build = 'library';
    expect(strategyAdvice('produce', c, needs(['library', 'market']), null, true).build).toBe('library');
    c.build = 'coinage';
    expect(strategyAdvice('produce', c, needs(['library', 'sawmill'], { affords: false }), null, true).build).toBe('sawmill');
  });

  it('calm comes first in every direction, and the soldier the Vartija wants stays', () => {
    const c = city(5);
    for (const s of ['grow', 'produce', 'expand'] as const) {
      expect(strategyAdvice(s, c, needs(['temple', 'library'], { unrestNear: true }), null, true).build).toBe('temple');
      expect(strategyAdvice(s, c, needs(['temple'], { unrestNear: true }), 'warrior', true).build).toBe('warrior');
    }
    expect(strategyAdvice('expand', c, needs(['library']), null, true)).toEqual({ focus: 'balanced', build: null });
    expect(strategyAdvice('grow', c, needs(['granary']), null, true)).toEqual({ focus: 'food', build: 'granary' });
  });
});
