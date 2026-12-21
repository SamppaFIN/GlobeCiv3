/**
 * strategy.ts — a city's direction, and when its advisor suggests a new one (STORY-128; Sami
 * 2026-12-21: "neuvonantajat tulevat kertomaan, että täällä voisi nyt vaihtaa strategiaa, esim
 * kaupunki on jo kasvanut ja kaikki rakennukset on rakennettu … tarjoaa vaihtoehdot ja
 * suosituksen. Suositukset, jos on paljon ruokaa, kasva, paljon tuotantoa, siirry tuotantoon ja
 * jos kaikki, niin laajene"). Own rules and numbers.
 *
 *   Kasva     food focus; what growth needs: calm before disorder, an aqueduct, a granary
 *   Tuota     production focus while there is a day's food in store; the rest of the buildings, the cheapest first, then a wonder
 *             when no other city builds one, then gold
 *   Laajene   balanced focus; a settler and a new city each time a good site is known
 *
 * The advisor comes when a city has grown (GROWN_SIZE), its builds are done (it makes gold and the
 * advisor has nothing for it) and the land gives plenty of something. The land is measured with a
 * balanced focus, whatever the city's own is, so that a food focus does not itself make the
 * plenty. A city is asked about again after ASK_AGAIN_DAYS, and any city ASK_GAP_DAYS after the
 * last, only when the advisor would choose otherwise than the city does now. In the player's own
 * hand no advisor comes.
 */
import { cityAdvice, type CityNeeds } from './advisors';
import { BUILDS, FOOD_PER_CITIZEN, isBuilding, isSoldier, isWonder, UPKEEP, type Build, type City, type Focus } from './cities';

export type Strategy = 'grow' | 'produce' | 'expand';
export const STRATEGIES: readonly Strategy[] = ['grow', 'produce', 'expand'];
export const STRATEGY_NAMES: Record<Strategy, string> = { grow: 'Kasva', produce: 'Tuota', expand: 'Laajene' };

export const GROWN_SIZE = 4;
/** Food over what the citizens eat, and shields, a day: plenty. */
export const PLENTY_FOOD = 3;
export const PLENTY_SHIELD = 5;
/** Days before the same city is asked about again, and before any other: a minute of play at 1× (own; at 15 days a long game stopped 65 times). */
export const ASK_AGAIN_DAYS = 120;
export const ASK_GAP_DAYS = 40;
/** A city this large gives a citizen to a settler for its new city. */
export const EXPAND_SIZE = 3;

/** Food in store for each citizen below which Tuota works in balance (own: a day's food). */
export const STORE_PER_CITIZEN = FOOD_PER_CITIZEN;

/** What the advisor weighs: the land's surplus and shields, whether the city may still grow, and whether a site waits. */
export interface Outlook { surplus: number; shield: number; canGrow: boolean; canExpand: boolean }

/** What the advisor recommends, or null when the land gives plenty of nothing. */
export function recommend(o: Outlook): Strategy | null {
  const food = o.surplus >= PLENTY_FOOD, shield = o.shield >= PLENTY_SHIELD;
  if (food && shield && o.canExpand) return 'expand';
  if (food && o.canGrow) return 'grow';
  // A city that cannot feed itself is not turned to production
  if (shield && o.surplus >= 0) return 'produce';
  // Plenty of food at the size limit feeds settlers
  return food && o.canExpand ? 'expand' : null;
}

/** The direction a city has: the one chosen, else the one its focus amounts to. */
export const directionOf = (c: City): Strategy | null => c.strategy ?? ({ food: 'grow', production: 'produce', balanced: null } as const)[c.focus];

/** Whether the advisor may come about a city today; `idle` when its builds are done, `lastAsked` the last day any city was asked about. */
export function mayAsk(c: City, idle: boolean, day: number, lastAsked: number): boolean {
  return idle && c.size >= GROWN_SIZE && day - lastAsked >= ASK_GAP_DAYS && day - (c.asked ?? -Infinity) >= ASK_AGAIN_DAYS;
}

/**
 * The focus and the build of a city with a direction. The city area's advisor's soldier and walls
 * stay (`advised`), and calm comes before anything else. `wonderFree` when no other city of the
 * player's is building a wonder. The settlers of Laajene are ordered for their sites (sim/game.ts).
 */
export function strategyAdvice(strategy: Strategy, city: City, n: CityNeeds, advised: Build | null, wonderFree: boolean): { focus: Focus; build: Build | null } {
  // Tuota keeps a day's food in store, else works in balance, so that production does not starve the city
  const fed = city.food >= STORE_PER_CITIZEN * city.size;
  const focus: Focus = strategy === 'grow' ? 'food' : strategy === 'produce' && fed ? 'production' : 'balanced';
  if (advised && (isSoldier(advised) || advised === 'walls')) return { focus, build: advised };
  const grow = cityAdvice('growth', city, { ...n, settlers: 1 })!.build;
  if (strategy === 'grow' || grow === 'temple' || grow === 'cathedral' || grow === 'colosseum') return { focus, build: grow };
  if (strategy === 'expand') return { focus, build: null };
  // A building under way is finished before another is chosen
  const open = n.available.filter(b => isBuilding(b) && b !== 'walls' && (isWonder(b) ? wonderFree : UPKEEP[b] === 0 || !!n.affords));
  if (open.includes(city.build)) return { focus, build: city.build };
  const cheapest = (list: Build[]) => list.reduce<Build | null>((a, b) => (a === null || BUILDS[b].cost < BUILDS[a].cost ? b : a), null);
  return { focus, build: cheapest(open.filter(b => !isWonder(b))) ?? cheapest(open.filter(isWonder)) };
}
