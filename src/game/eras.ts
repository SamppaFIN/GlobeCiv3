/**
 * eras.ts — the seven eras and what opens them (STORY-120; Sami 2026-11-23: all the eras, each
 * opened by a key advance). Freeciv's civ1 rules have no eras, so the split, the order and the
 * keys are own (docs/design/tiede-ja-aikakaudet.md): the order is the common one of history,
 * joined to the two eras the game already had, and each key needs the one before it.
 *
 * A key is listed only once its advance is in the game: the iron age, gunpowder (STORY-124),
 * metallurgy and steel (STORY-122), and the automobile and nuclear fission (STORY-123).
 */
import type { Era } from './persons';
import { ERAS } from './persons';
import type { Advance } from './science';

/** The advance that opens each era; the early age is there from the start. */
export const ERA_KEYS: Partial<Record<Era, Advance>> = { iron: 'iron', medieval: 'gunpowder', renaissance: 'metallurgy', industrial: 'steel', modern: 'automobile', atomic: 'fission' };

/**
 * The era each advance in the game belongs to, for the science tree's order and the era's page
 * (own split by the design table). The era itself changes only by its key.
 */
export const ADVANCE_ERA: Record<Advance, Era> = {
  alphabet: 'early', bronze: 'early', ceremonial: 'early', pottery: 'early', masonry: 'early', horseback: 'early',
  wheel: 'early', writing: 'early', law: 'early', mapmaking: 'early', currency: 'early', mysticism: 'early',
  iron: 'iron', mathematics: 'iron', monarchy: 'iron', construction: 'iron',
  literacy: 'iron', trade: 'iron', philosophy: 'iron', astronomy: 'iron', bridges: 'iron', republic: 'iron',
  engineering: 'medieval', feudalism: 'medieval', religion: 'medieval', academia: 'medieval', banking: 'medieval', medicine: 'medieval', chivalry: 'medieval', invention: 'medieval', gunpowder: 'medieval',
  democracy: 'renaissance', navigation: 'renaissance', physics: 'renaissance', magnetism: 'renaissance', gravity: 'renaissance', chemistry: 'renaissance', metallurgy: 'renaissance',
  steam: 'industrial', railroad: 'industrial', industry: 'industrial', electricity: 'industrial', corporation: 'industrial', explosives: 'industrial', conscription: 'industrial', refining: 'industrial', communism: 'industrial', steel: 'industrial',
  combustion: 'modern', automobile: 'modern', flight: 'modern', advflight: 'modern', electronics: 'modern', atomic: 'modern', massproduction: 'modern', laborunion: 'modern', computers: 'modern', rocketry: 'modern',
  fission: 'atomic', nuclearpower: 'atomic', spaceflight: 'atomic', plastics: 'atomic', robotics: 'atomic', superconductors: 'atomic', recycling: 'atomic', genetics: 'atomic', fusion: 'atomic',
};

/** The era an advance opens: the one whose key it is, if any. */
export const eraOpenedBy = (a: Advance): Era | undefined => ERAS.find(e => ERA_KEYS[e] === a);

/**
 * The era now: the latest whose key is known. Own research follows the chain, but trade and a
 * resource building's reward may give an advance without what it needs, so an era can be
 * passed over: the chronicle then tells the new one, and the one between is never lived (own
 * rule). The keys are a parameter so that a test can run all seven eras.
 */
export function eraOf(known: { has(a: string): boolean }, keys: Partial<Record<Era, string>> = ERA_KEYS): Era {
  let era: Era = 'early';
  for (const e of ERAS) if (keys[e] && known.has(keys[e]!)) era = e;
  return era;
}
