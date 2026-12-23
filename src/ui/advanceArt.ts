/**
 * advanceArt.ts — a picture for each advance (STORY-109; Sami 2026-11-22: the sciences get an
 * image). Own drawing in the Kartografi look: an ink-lined object on a round plate of the night
 * blue, with the colour of its stuff (clay, bronze, iron, gold, stone). The strings are built
 * only from the constants below, never from text a save or a player gave.
 */
import type { Advance } from '../game/science';

const INK = '#d8cbab';
const DARK = '#2a2620';
const PLATE = '#232532';
const CLAY = '#b8693f';
const SAND = '#c99a6a';
const PARCH = '#efe9d8';
const BRONZE = '#c08a4a';
const IRON = '#9aa3ad';
const GOLD = '#e2c27a';
const STONE = '#a59a86';
const GRASS = '#6f9a5a';
const SEA = '#4a7fa6';
const FIRE = '#e0873a';
const WOOD = '#8c5a32';
const ACCENT = '#b5abfc';

/** Each advance's object, drawn in a 64 × 64 box over the plate. */
const ART: Record<Advance, string> = {
  // A clay tablet with rows of invented signs
  alphabet: `<rect x="18" y="13" width="28" height="38" rx="4" fill="${SAND}" stroke="${INK}" stroke-width="1.2"/>
    <path d="M23 20 L26 25 L29 20 M33 20 V25 M31 22.5 H35 M39 20 A2.5 2.5 0 1 0 39.01 20" stroke="${DARK}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M23 31 L25 34 L27 31 L29 34 M33 31 H38 M35.5 31 V36 M41 31 L41 36 L39 36" stroke="${DARK}" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M23 42 H28 M25.5 42 V46 M32 41 A2.2 2.2 0 1 1 32.01 41 M37 46 L39 42 L41 46 Z" stroke="${DARK}" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  // A scroll with lines and a reed pen
  writing: `<path d="M14 20 H44 V46 H14 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.1"/>
    <rect x="12" y="17" width="4" height="32" rx="2" fill="${WOOD}"/><rect x="42" y="17" width="4" height="32" rx="2" fill="${WOOD}"/>
    <path d="M19 26 H38 M19 31 H36 M19 36 H38 M19 41 H30" stroke="${DARK}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M52 12 L34 40" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/><path d="M34 40 L33 43.5 L35.6 41.2 Z" fill="${DARK}"/>`,
  // An ingot of the bronze age's oxhide shape and a hammer
  bronze: `<path d="M16 34 Q22 36 22 30 Q32 33 42 30 Q42 36 48 34 L46 46 Q40 44 40 49 Q32 46 24 49 Q24 44 18 46 Z" fill="${BRONZE}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M22 38 Q32 40 42 38" stroke="${GOLD}" stroke-width="1" fill="none" opacity="0.8"/>
    <path d="M24 26 L44 12" stroke="${WOOD}" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="38" y="7" width="12" height="7" rx="1.2" transform="rotate(-35 44 10.5)" fill="${IRON}" stroke="${INK}" stroke-width="0.8"/>`,
  // A sword over the bloom's fire
  iron: `<path d="M20 50 Q18 40 25 34 Q24 42 29 44 Q28 36 33 30 Q34 38 38 40 Q40 35 44 34 Q46 42 44 50 Z" fill="${FIRE}" opacity="0.9"/>
    <path d="M32 9 L35 13 V40 H29 V13 Z" fill="${IRON}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M32 13 V39" stroke="${PARCH}" stroke-width="0.8" opacity="0.7"/>
    <rect x="23" y="40" width="18" height="3.4" rx="1.2" fill="${GOLD}"/><rect x="30.4" y="43.4" width="3.2" height="8" fill="${WOOD}"/><circle cx="32" cy="53.2" r="2" fill="${GOLD}"/>`,
  // A burial mound, a standing stone and a flame under the stars
  ceremonial: `<path d="M8 48 Q32 22 56 48 Z" fill="${GRASS}" stroke="${INK}" stroke-width="1.1"/>
    <path d="M28 48 V36 Q32 32 36 36 V48" fill="${DARK}" stroke="${INK}" stroke-width="1"/>
    <path d="M45 48 L46 30 L50 29 L51 48 Z" fill="${STONE}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M17 48 V43 M17 43 Q15 40 17 37 Q19 40 17 43" stroke="${FIRE}" stroke-width="1.2" fill="${FIRE}"/>
    <circle cx="20" cy="16" r="1.2" fill="${INK}"/><circle cx="31" cy="12" r="1" fill="${INK}"/><circle cx="43" cy="17" r="1.3" fill="${INK}"/>`,
  // An amphora with a painted band
  pottery: `<path d="M27 12 H37 V16 Q37 19 40 21 Q48 27 46 38 Q44 48 35 52 H29 Q20 48 18 38 Q16 27 24 21 Q27 19 27 16 Z" fill="${CLAY}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M24 21 Q16 22 19 30 M40 21 Q48 22 45 30" stroke="${INK}" stroke-width="1.4" fill="none"/>
    <path d="M18.6 32 H45.4 M18.4 38 H45.6" stroke="${DARK}" stroke-width="1.2"/>
    <path d="M21 35 L23 33 L25 35 L27 33 L29 35 L31 33 L33 35 L35 33 L37 35 L39 33 L41 35 L43 33" stroke="${DARK}" stroke-width="0.9" fill="none"/>`,
  // A wall of stones laid in courses and a trowel
  masonry: `<g fill="${STONE}" stroke="${INK}" stroke-width="0.9">
      <rect x="12" y="38" width="12" height="7"/><rect x="24" y="38" width="12" height="7"/><rect x="36" y="38" width="12" height="7"/>
      <rect x="18" y="31" width="12" height="7"/><rect x="30" y="31" width="12" height="7"/><rect x="12" y="31" width="6" height="7"/><rect x="42" y="31" width="6" height="7"/>
      <rect x="12" y="24" width="12" height="7"/><rect x="24" y="24" width="12" height="7"/><rect x="36" y="24" width="12" height="7"/></g>
    <path d="M12 45 H52" stroke="${INK}" stroke-width="1.2"/>
    <path d="M40 18 L54 10 L50 22 Z" fill="${IRON}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/><path d="M40 18 L35 21" stroke="${WOOD}" stroke-width="2.4" stroke-linecap="round"/>`,
  // A stack of coins and a coin with a stamped star
  currency: `<g fill="${GOLD}" stroke="${DARK}" stroke-width="0.9">
      <ellipse cx="24" cy="46" rx="10" ry="3.4"/><ellipse cx="24" cy="42" rx="10" ry="3.4"/><ellipse cx="24" cy="38" rx="10" ry="3.4"/><ellipse cx="24" cy="34" rx="10" ry="3.4"/></g>
    <circle cx="41" cy="26" r="11" fill="${GOLD}" stroke="${INK}" stroke-width="1.1"/><circle cx="41" cy="26" r="8.4" fill="none" stroke="${DARK}" stroke-width="0.8" stroke-dasharray="1.2 1.2"/>
    <path d="M41 20 L42.6 24.6 L47 24.8 L43.5 27.6 L44.8 32 L41 29.4 L37.2 32 L38.5 27.6 L35 24.8 L39.4 24.6 Z" fill="${DARK}"/>`,
  // A stone of laws with a sun disc and lines of text
  law: `<path d="M20 52 V18 Q20 9 32 9 Q44 9 44 18 V52 Z" fill="${STONE}" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="32" cy="18" r="4.4" fill="${GOLD}" stroke="${DARK}" stroke-width="0.8"/>
    <path d="M32 11.8 V13 M32 23 V24.2 M25.8 18 H27 M37 18 H38.2" stroke="${DARK}" stroke-width="0.8"/>
    <path d="M24 28 H40 M24 32 H40 M24 36 H38 M24 40 H40 M24 44 H36" stroke="${DARK}" stroke-width="1" stroke-linecap="round"/>
    <path d="M16 52 H48" stroke="${INK}" stroke-width="1.4"/>`,
  // A crown on a cushion
  monarchy: `<path d="M12 46 Q32 54 52 46 L50 40 Q32 46 14 40 Z" fill="${ACCENT}" opacity="0.85" stroke="${INK}" stroke-width="0.9"/>
    <path d="M17 38 L14 20 L23 28 L32 14 L41 28 L50 20 L47 38 Q32 42 17 38 Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="14" cy="20" r="2" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/><circle cx="32" cy="14" r="2.2" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/><circle cx="50" cy="20" r="2" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/>
    <circle cx="32" cy="32" r="2.4" fill="#b0532c"/><circle cx="23" cy="34" r="1.6" fill="${SEA}"/><circle cx="41" cy="34" r="1.6" fill="${SEA}"/>`,
  // An aqueduct of two tiers of arches with its water
  construction: `<path d="M8 20 H56" stroke="${SEA}" stroke-width="2.6"/>
    <path d="M8 22 H56 V30 H52 Q52 26 48 26 Q44 26 44 30 H40 Q40 26 36 26 Q32 26 32 30 H28 Q28 26 24 26 Q20 26 20 30 H16 Q16 26 12 26 Q8 26 8 30 Z" fill="${STONE}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M8 30 H56 V52 H50 V42 Q50 36 44 36 Q38 36 38 42 V52 H26 V42 Q26 36 20 36 Q14 36 14 42 V52 H8 Z" fill="${STONE}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M6 52 H58" stroke="${INK}" stroke-width="1.3"/>`,
  // A map with a coast, a sea and a wind rose
  mapmaking: `<path d="M10 16 L22 12 L34 16 L46 12 L54 15 V50 L42 54 L30 50 L18 54 L10 51 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M22 12 V50 M34 16 V54" stroke="${SAND}" stroke-width="0.7"/>
    <path d="M10 34 Q16 30 20 34 Q24 40 30 36 Q34 32 32 26 Q30 20 36 18 L46 14 L54 15 V50 L42 54 L30 50 L18 54 L10 51 Z" fill="${SEA}" opacity="0.75"/>
    <path d="M20 26 L20.9 28.6 L23.6 29.5 L20.9 30.4 L20 33 L19.1 30.4 L16.4 29.5 L19.1 28.6 Z" fill="${DARK}"/>
    <path d="M38 34 Q42 30 46 34 Q48 38 44 42" stroke="${PARCH}" stroke-width="0.9" fill="none" stroke-dasharray="1.6 1.6"/>`,
  // A horse's head
  horseback: `<path d="M22 52 Q20 40 24 32 Q26 26 24 20 L28 14 L30 18 Q36 14 42 20 Q48 26 50 34 Q51 38 47 39 Q43 39 40 35 Q37 33 36 36 Q36 44 40 52 Z" fill="${SAND}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M28 14 Q22 22 22 30 Q20 38 22 46" stroke="${WOOD}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="38" cy="24" r="1.4" fill="${DARK}"/><path d="M46 34 Q47.6 35 47 36.6" stroke="${DARK}" stroke-width="0.9" fill="none"/>
    <path d="M36 30 L44 36 M40 26 L46 32" stroke="${DARK}" stroke-width="0.9" opacity="0.7"/>`,
  // A spoked wheel
  wheel: `<circle cx="32" cy="32" r="19" fill="none" stroke="${WOOD}" stroke-width="4.4"/><circle cx="32" cy="32" r="21.2" fill="none" stroke="${INK}" stroke-width="0.9"/>
    <circle cx="32" cy="32" r="16.8" fill="none" stroke="${INK}" stroke-width="0.7"/>
    <path d="M32 15 V49 M17.3 23.5 L46.7 40.5 M17.3 40.5 L46.7 23.5" stroke="${WOOD}" stroke-width="2.2"/>
    <circle cx="32" cy="32" r="4.6" fill="${IRON}" stroke="${INK}" stroke-width="0.9"/><circle cx="32" cy="32" r="1.4" fill="${DARK}"/>`,
  // A pair of compasses over a triangle and a circle
  mathematics: `<path d="M12 50 H50 L12 20 Z" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 45 H17 V50" fill="none" stroke="${INK}" stroke-width="0.9"/>
    <circle cx="28" cy="40" r="7" fill="none" stroke="${ACCENT}" stroke-width="1" stroke-dasharray="2 1.6"/>
    <path d="M40 10 L30 40 M40 10 L50 40" stroke="${IRON}" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="10" r="2.4" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/>
    <path d="M34 28 Q40 31 46 28" stroke="${IRON}" stroke-width="1" fill="none"/>`,
  // An eye in a triangle of rays over a smoking bowl (STORY-121)
  mysticism: `<path d="M32 10 L52 44 H12 Z" fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M20 32 Q32 22 44 32 Q32 42 20 32 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="32" cy="32" r="4.4" fill="${ACCENT}" stroke="${DARK}" stroke-width="0.8"/><circle cx="32" cy="32" r="1.6" fill="${DARK}"/>
    <path d="M24 48 H40 L37 54 H27 Z" fill="${BRONZE}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M29 47 Q27 44 29 41 M35 47 Q37 44 35 41" stroke="${STONE}" stroke-width="1" fill="none" opacity="0.8"/>`,
  // An open book with lines on both pages and a bookmark
  literacy: `<path d="M8 20 Q20 16 32 21 Q44 16 56 20 V48 Q44 44 32 49 Q20 44 8 48 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M32 21 V49" stroke="${INK}" stroke-width="1"/>
    <path d="M13 26 Q20 24 28 27 M13 31 Q20 29 28 32 M13 36 Q20 34 28 37 M13 41 Q20 39 26 41.5" stroke="${DARK}" stroke-width="1" fill="none" stroke-linecap="round"/>
    <path d="M36 27 Q44 24 51 26 M36 32 Q44 29 51 31 M36 37 Q44 34 51 36" stroke="${DARK}" stroke-width="1" fill="none" stroke-linecap="round"/>
    <path d="M44 18 V30 L46.5 27.5 L49 30 V17.2" fill="#b0532c" stroke="${INK}" stroke-width="0.6"/>`,
  // A pack animal with two bales and its rope
  trade: `<path d="M14 40 Q14 30 26 30 H40 Q46 30 48 24 L52 20 L55 22 L52 30 Q50 36 46 38 V40 Z" fill="${SAND}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M18 40 V52 M24 40 V52 M38 40 V52 M44 40 V52" stroke="${SAND}" stroke-width="3" stroke-linecap="round"/>
    <rect x="18" y="20" width="10" height="12" rx="1.6" fill="${CLAY}" stroke="${INK}" stroke-width="0.9"/><rect x="29" y="18" width="10" height="14" rx="1.6" fill="${WOOD}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M18 26 H39" stroke="${DARK}" stroke-width="0.9"/><path d="M53 22 Q60 30 58 40" stroke="${INK}" stroke-width="0.9" fill="none"/>
    <circle cx="51" cy="23" r="0.9" fill="${DARK}"/>`,
  // A column, a scroll at its foot and a lamp of thought
  philosophy: `<path d="M22 14 H42 V18 H22 Z M24 18 H40 V48 H24 Z M20 48 H44 V52 H20 Z" fill="${STONE}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M28 20 V46 M32 20 V46 M36 20 V46" stroke="${DARK}" stroke-width="0.8" opacity="0.6"/>
    <path d="M46 40 Q48 36 52 38 Q56 40 54 44 Q50 46 46 44 Z" fill="${BRONZE}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M54 38 Q56 33 53 30 Q51 34 54 38" fill="${FIRE}"/>
    <path d="M8 50 H20 V54 H8 Z" fill="${PARCH}" stroke="${INK}" stroke-width="0.8"/>`,
  // An armillary of rings round a sun, and a star
  astronomy: `<circle cx="32" cy="32" r="18" fill="none" stroke="${BRONZE}" stroke-width="2"/>
    <ellipse cx="32" cy="32" rx="18" ry="6.4" fill="none" stroke="${GOLD}" stroke-width="1.4" transform="rotate(-24 32 32)"/>
    <ellipse cx="32" cy="32" rx="6.4" ry="18" fill="none" stroke="${INK}" stroke-width="0.9" transform="rotate(-24 32 32)"/>
    <circle cx="32" cy="32" r="4.4" fill="${GOLD}" stroke="${DARK}" stroke-width="0.8"/>
    <path d="M32 50 V56 M24 56 H40" stroke="${BRONZE}" stroke-width="2" stroke-linecap="round"/>
    <path d="M50 10 L51 13 L54 14 L51 15 L50 18 L49 15 L46 14 L49 13 Z" fill="${PARCH}"/>`,
  // A stone arch over a river with a road on it
  bridges: `<path d="M6 44 Q20 40 32 46 Q44 52 58 46 V56 H6 Z" fill="${SEA}" opacity="0.8"/>
    <path d="M6 28 H58 V34 H50 Q50 46 40 46 Q32 46 32 36 Q32 46 24 46 Q14 46 14 34 H6 Z" fill="${STONE}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M6 28 H58" stroke="${SAND}" stroke-width="2.4"/>
    <path d="M10 31 H14 M22 31 H26 M38 31 H42 M50 31 H54" stroke="${DARK}" stroke-width="0.8" opacity="0.7"/>`,
  // A ballot urn with a tablet dropping in, under a columned roof
  republic: `<path d="M14 22 L32 12 L50 22 Z" fill="${STONE}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M16 22 H48 V25 H16 Z" fill="${STONE}" stroke="${INK}" stroke-width="0.8"/>
    <path d="M18 25 V50 M46 25 V50" stroke="${STONE}" stroke-width="3.2"/>
    <path d="M24 34 Q24 30 32 30 Q40 30 40 34 L38 50 H26 Z" fill="${CLAY}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M28 33 H36" stroke="${DARK}" stroke-width="1.4" stroke-linecap="round"/>
    <rect x="30" y="24" width="4" height="7" rx="0.6" fill="${PARCH}" stroke="${INK}" stroke-width="0.6"/>
    <path d="M14 50 H50 V53 H14 Z" fill="${STONE}" stroke="${INK}" stroke-width="0.8"/>`,
  // A treadwheel crane lifting a stone (STORY-124)
  engineering: `<path d="M14 52 H50" stroke="${INK}" stroke-width="1.4"/>
    <path d="M22 52 L28 14 L34 52 M25 34 H31" stroke="${WOOD}" stroke-width="3" fill="none" stroke-linejoin="round"/>
    <path d="M20 22 L50 12" stroke="${WOOD}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="28" cy="42" r="8" fill="none" stroke="${BRONZE}" stroke-width="2.4"/><path d="M28 34 V50 M20 42 H36 M22.4 36.4 L33.6 47.6 M22.4 47.6 L33.6 36.4" stroke="${BRONZE}" stroke-width="1"/>
    <path d="M48 13 V34" stroke="${INK}" stroke-width="1.1"/><path d="M42 36 H54 V45 H42 Z M42 36 L48 32 L54 36" fill="${STONE}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`,
  // A keep on its mound with a banner
  feudalism: `<path d="M8 52 Q32 34 56 52 Z" fill="${GRASS}" stroke="${INK}" stroke-width="1"/>
    <path d="M20 44 V22 H24 V26 H28 V22 H36 V26 H40 V22 H44 V44 Z" fill="${STONE}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M28 44 V37 Q32 32 36 37 V44 Z" fill="${DARK}"/><path d="M25 30 V34 M39 30 V34" stroke="${DARK}" stroke-width="1.6"/>
    <path d="M32 22 V9" stroke="${WOOD}" stroke-width="1.6"/><path d="M32 9 L45 12 L32 16 Z" fill="${ACCENT}" stroke="${INK}" stroke-width="0.7"/>`,
  // A rose window over a row of candles
  religion: `<circle cx="32" cy="27" r="16" fill="${SEA}" stroke="${STONE}" stroke-width="3"/><circle cx="32" cy="27" r="17.6" fill="none" stroke="${INK}" stroke-width="0.8"/>
    <path d="M32 11 V43 M16 27 H48 M20.7 15.7 L43.3 38.3 M20.7 38.3 L43.3 15.7" stroke="${STONE}" stroke-width="1.8"/>
    <circle cx="32" cy="27" r="5" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/>
    <g fill="#b0532c"><circle cx="32" cy="16.6" r="2"/><circle cx="32" cy="37.4" r="2"/><circle cx="21.6" cy="27" r="2"/><circle cx="42.4" cy="27" r="2"/></g>
    <path d="M20 56 V50 M32 56 V49 M44 56 V50" stroke="${PARCH}" stroke-width="3"/><path d="M20 49 V46.6 M32 48 V45.6 M44 49 V46.6" stroke="${FIRE}" stroke-width="2" stroke-linecap="round"/>`,
  // A lectern with an open book and a doctor's cap
  academia: `<path d="M30 34 H34 V52 H30 Z M22 52 H42 V55 H22 Z" fill="${WOOD}" stroke="${INK}" stroke-width="0.8"/>
    <path d="M12 30 Q22 26 32 31 Q42 26 52 30 L50 38 Q41 34 32 39 Q23 34 14 38 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M32 31 V39 M18 32 Q24 31 29 33.4 M35 33.4 Q40 31 46 32" stroke="${DARK}" stroke-width="0.9" fill="none"/>
    <path d="M32 8 L50 15 L32 22 L14 15 Z" fill="${ACCENT}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><path d="M47 16 V24" stroke="${GOLD}" stroke-width="1.4"/><circle cx="47" cy="25" r="1.6" fill="${GOLD}"/>`,
  // A strongbox with coins and a pair of scales
  banking: `<path d="M14 36 H50 V52 H14 Z" fill="${WOOD}" stroke="${INK}" stroke-width="1.1"/><path d="M14 41 H50 M22 36 V52 M42 36 V52" stroke="${IRON}" stroke-width="1.8"/>
    <rect x="29" y="41" width="6" height="6" rx="1" fill="${GOLD}" stroke="${DARK}" stroke-width="0.8"/>
    <path d="M32 10 V30 M18 14 H46" stroke="${BRONZE}" stroke-width="2" stroke-linecap="round"/>
    <path d="M18 14 L13 25 H23 Z M46 14 L41 25 H51 Z" fill="none" stroke="${INK}" stroke-width="0.9"/>
    <path d="M12 25 H24 Q18 31 12 25 Z M40 25 H52 Q46 31 40 25 Z" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/>`,
  // A mortar with herbs and a flask
  medicine: `<path d="M12 34 H38 L34 50 H16 Z" fill="${STONE}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M14 50 H36 V54 H14 Z" fill="${STONE}" stroke="${INK}" stroke-width="0.8"/>
    <path d="M26 34 L38 16" stroke="${WOOD}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M18 34 Q12 24 18 16 Q24 24 20 34 M24 34 Q22 24 28 20" fill="${GRASS}" stroke="${INK}" stroke-width="0.8"/>
    <path d="M46 24 H52 V32 L57 48 Q57 53 49 53 Q41 53 41 48 L46 32 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><path d="M43 43 H55 L57 48 Q57 53 49 53 Q41 53 41 48 Z" fill="${CLAY}"/>`,
  // A knight's helm with a plume
  chivalry: `<path d="M34 14 Q50 4 56 18 Q48 14 40 22 Z" fill="#b0532c" stroke="${INK}" stroke-width="0.8"/>
    <path d="M18 50 V28 Q18 13 32 13 Q46 13 46 28 V50 Q32 57 18 50 Z" fill="${IRON}" stroke="${INK}" stroke-width="1.2"/>
    <path d="M18 29 H46" stroke="${DARK}" stroke-width="3.4"/><path d="M32 13 V54" stroke="${INK}" stroke-width="1.2"/>
    <path d="M23 38 V46 M27 38 V47 M37 38 V47 M41 38 V46" stroke="${DARK}" stroke-width="1.4" stroke-linecap="round"/>`,
  // A sketch of a winged machine on a sheet
  invention: `<path d="M12 12 H52 V52 H12 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.1"/>
    <path d="M32 24 Q20 16 16 28 Q24 25 32 32 Q40 25 48 28 Q44 16 32 24 Z" fill="none" stroke="${CLAY}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M32 22 V40 M27 40 H37 M22 22 L26 28 M42 22 L38 28" stroke="${CLAY}" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="22" cy="42" r="4" fill="none" stroke="${DARK}" stroke-width="0.9"/><path d="M22 38 V46 M18 42 H26" stroke="${DARK}" stroke-width="0.7"/>
    <path d="M32 46 H48 M36 49 H46 M42 36 H48" stroke="${DARK}" stroke-width="0.8"/>`,
  // A keg of powder with a burning fuse
  gunpowder: `<path d="M18 28 Q32 22 46 28 Q50 40 46 52 Q32 57 18 52 Q14 40 18 28 Z" fill="${WOOD}" stroke="${INK}" stroke-width="1.1"/>
    <path d="M16.6 34 Q32 29 47.4 34 M16.6 46 Q32 51 47.4 46" stroke="${IRON}" stroke-width="2" fill="none"/>
    <ellipse cx="32" cy="28" rx="14" ry="4" fill="${DARK}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M32 28 Q30 18 38 17 Q44 16 45 12" stroke="${SAND}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M45 4 L46.6 9 L52 8.4 L48 12 L51 17 L45.6 14.4 L41 17.4 L42.6 12 L38.6 8.6 L44 9 Z" fill="${FIRE}" stroke="${GOLD}" stroke-width="0.7"/>`,
  // A box with a slot and a hand's ballot, and marks of a count (STORY-122)
  democracy: `<path d="M14 32 H50 V52 H14 Z" fill="${WOOD}" stroke="${INK}" stroke-width="1.2"/><path d="M12 28 H52 V33 H12 Z" fill="${WOOD}" stroke="${INK}" stroke-width="1"/>
    <path d="M24 30.5 H40" stroke="${DARK}" stroke-width="2.4" stroke-linecap="round"/><path d="M25 10 H39 V29 H25 Z" fill="${PARCH}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M28 17 L31 21 L36 14" stroke="${GRASS}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M22 39 V46 M26 39 V46 M30 39 V46 M34 39 V46 M20 45 L36 40" stroke="${PARCH}" stroke-width="1.3" stroke-linecap="round"/>`,
  // A sailing ship on the waves
  navigation: `<path d="M10 44 Q16 40 22 44 T34 44 T46 44 T56 44 V54 H10 Z" fill="${SEA}" stroke="${INK}" stroke-width="0.8"/><path d="M14 36 H50 L44 46 H20 Z" fill="${WOOD}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M32 36 V9 M22 36 V16" stroke="${WOOD}" stroke-width="2"/><path d="M33 11 Q48 20 47 33 H33 Z" fill="${PARCH}" stroke="${INK}" stroke-width="0.9"/><path d="M31 13 Q22 22 23 33 H31 Z" fill="${PARCH}" stroke="${INK}" stroke-width="0.9"/><path d="M32 9 L40 7 L32 5 Z" fill="${ACCENT}"/>`,
  // A pendulum's swing over a scale
  physics: `<path d="M14 12 H50" stroke="${WOOD}" stroke-width="3.4" stroke-linecap="round"/><path d="M32 12 L46 42" stroke="${INK}" stroke-width="1.3"/><path d="M32 12 V46 M32 12 L18 42" stroke="${INK}" stroke-width="0.7" stroke-dasharray="2 2"/>
    <path d="M15 46 Q32 56 49 46" stroke="${GOLD}" stroke-width="1.2" fill="none"/><path d="M20 49 V46.4 M26 51 V48.4 M32 52 V49 M38 51 V48.4 M44 49 V46.4" stroke="${GOLD}" stroke-width="1"/><circle cx="46" cy="42" r="5" fill="${BRONZE}" stroke="${INK}" stroke-width="1"/>`,
  // A horseshoe magnet and its field
  magnetism: `<path d="M18 14 H27 V32 Q27 38 32 38 Q37 38 37 32 V14 H46 V32 Q46 47 32 47 Q18 47 18 32 Z" fill="#b0532c" stroke="${INK}" stroke-width="1.2"/><path d="M18 14 H27 V21 H18 Z M37 14 H46 V21 H37 Z" fill="${IRON}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M22 10 Q32 2 42 10 M14 14 Q8 32 20 50 M50 14 Q56 32 44 50" stroke="${ACCENT}" stroke-width="1.1" fill="none" stroke-dasharray="2.4 2"/>`,
  // An apple falling toward the ground, and the moon's orbit
  gravity: `<path d="M8 50 Q32 42 56 50 V56 H8 Z" fill="${GRASS}" stroke="${INK}" stroke-width="0.9"/><circle cx="26" cy="33" r="7" fill="#b0532c" stroke="${INK}" stroke-width="1"/><path d="M26 27 Q27 23 30 22" stroke="${WOOD}" stroke-width="1.6" fill="none"/><path d="M28 25 Q34 21 35 26 Q31 29 28 25" fill="${GRASS}"/>
    <path d="M22 12 V20 M26 9 V18 M30 12 V19" stroke="${INK}" stroke-width="0.8" stroke-dasharray="2 1.6"/><path d="M38 40 Q56 34 52 14" stroke="${GOLD}" stroke-width="0.9" fill="none" stroke-dasharray="2 2"/><circle cx="50" cy="15" r="4.6" fill="${PARCH}" stroke="${INK}" stroke-width="0.8"/>`,
  // A retort over a flame, dripping into a flask
  chemistry: `<path d="M17 21 A10 10 0 1 0 31 27 L50 36 L51.6 33 L30 19 A10 10 0 0 0 17 21 Z" fill="${SEA}" fill-opacity="0.75" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M15 30 Q22 34 31 29 Q29 38 22 38 Q16 37 15 30 Z" fill="${GRASS}"/>
    <path d="M22 54 Q15 50 20 43 Q22 47 24 42 Q30 49 22 54 Z" fill="${FIRE}"/><path d="M46 42 H54 V46 L58 54 H42 L46 46 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><circle cx="50.6" cy="39" r="1.3" fill="${GRASS}"/>`,
  // A crucible pouring into a mould
  metallurgy: `<path d="M12 16 H34 L31 32 H15 Z" transform="rotate(24 23 24)" fill="${CLAY}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M33 23 Q38 26 37 42" stroke="${FIRE}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <path d="M22 42 H54 V54 H22 Z" fill="${STONE}" stroke="${INK}" stroke-width="1.1"/><path d="M27 42 H49 V48 H27 Z" fill="${FIRE}" stroke="${GOLD}" stroke-width="0.8"/><path d="M42 34 L45 31 M44 38 L48 36" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/>`,
  // A beam engine: its boiler, beam and flywheel
  steam: `<path d="M12 54 H54" stroke="${INK}" stroke-width="1.4"/><path d="M13 36 Q20 30 27 36 V54 H13 Z" fill="${BRONZE}" stroke="${INK}" stroke-width="1.1"/><path d="M30 54 L34 24 L38 54" stroke="${WOOD}" stroke-width="2.8" fill="none"/>
    <path d="M18 26 L50 20" stroke="${IRON}" stroke-width="3.4" stroke-linecap="round"/><path d="M20 26 V34 M48 21 V43" stroke="${IRON}" stroke-width="1.6"/><circle cx="48" cy="44" r="9" fill="none" stroke="${IRON}" stroke-width="2.4"/><path d="M48 35 V53 M39 44 H57" stroke="${IRON}" stroke-width="1"/>
    <path d="M15 28 Q9 24 14 20 Q9 16 15 11" stroke="${PARCH}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  // A steam locomotive on its rails
  railroad: `<path d="M8 50 H56 M12 53 V50 M20 53 V50 M28 53 V50 M36 53 V50 M44 53 V50 M52 53 V50" stroke="${IRON}" stroke-width="1.8"/><path d="M16 28 H40 V41 H16 Z" fill="${SEA}" stroke="${INK}" stroke-width="1.1"/><path d="M40 21 H52 V41 H40 Z" fill="#b0532c" stroke="${INK}" stroke-width="1.1"/><path d="M43 25 H49 V31 H43 Z" fill="${PARCH}"/>
    <path d="M20 28 L18.6 18 H26.4 L25 28 Z" fill="${DARK}" stroke="${INK}" stroke-width="0.9"/><circle cx="21" cy="44" r="5" fill="${IRON}" stroke="${INK}" stroke-width="1"/><circle cx="33" cy="44" r="5" fill="${IRON}" stroke="${INK}" stroke-width="1"/><circle cx="46" cy="44" r="5" fill="${IRON}" stroke="${INK}" stroke-width="1"/><path d="M22 15 Q28 9 36 12 Q42 8 48 11" stroke="${PARCH}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  // A mill with a saw-tooth roof and two stacks
  industry: `<path d="M10 52 V34 L20 27 V34 L30 27 V34 L40 27 V52 Z" fill="${CLAY}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M42 52 V18 H47 V52 M49 52 V24 H54 V52" fill="${STONE}" stroke="${INK}" stroke-width="1"/><path d="M14 40 H18 V45 H14 Z M23 40 H27 V45 H23 Z M32 40 H36 V45 H32 Z" fill="${GOLD}"/>
    <path d="M44.5 15 Q40 11 44 8 Q38 6 32 9 M51.5 21 Q56 17 52 13" stroke="${STONE}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M8 52 H56" stroke="${INK}" stroke-width="1.4"/>`,
  // A lamp's bulb with its glowing thread
  electricity: `<path d="M32 9 Q46 9 46 23 Q46 31 39 37 V42 H25 V37 Q18 31 18 23 Q18 9 32 9 Z" fill="${PARCH}" fill-opacity="0.85" stroke="${INK}" stroke-width="1.2"/><path d="M27 41 V29 L30 24 L32 29 L34 24 L37 29 V41" stroke="${FIRE}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>
    <path d="M25 43 H39 V52 Q32 57 25 52 Z" fill="${IRON}" stroke="${INK}" stroke-width="1"/><path d="M25 46.4 H39 M25 49.6 H39" stroke="${DARK}" stroke-width="0.9"/><path d="M11 23 H7 M57 23 H53 M15 9 L12 6 M49 9 L52 6" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round"/>`,
  // A share certificate with its seal
  corporation: `<path d="M10 16 H54 V46 H10 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.2"/><path d="M13 19 H51 V43 H13 Z" fill="none" stroke="${GRASS}" stroke-width="1.2" stroke-dasharray="2 1.2"/><path d="M22 25 H42 M18 31 H40 M18 35 H36" stroke="${DARK}" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M42 42 L39 54 L44 51 L49 54 L46 42" fill="#b0532c" stroke="${INK}" stroke-width="0.8"/><circle cx="44" cy="39" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="1"/><circle cx="44" cy="39" r="3.2" fill="none" stroke="${DARK}" stroke-width="0.8"/>`,
  // A burst in the rock
  explosives: `<path d="M8 54 L12 36 L22 42 L28 34 L38 42 L48 34 L56 54 Z" fill="${STONE}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M32 6 L36 17 L47 11 L43 22 L55 25 L44 30 L50 39 L38 35 L32 45 L27 35 L15 39 L21 30 L10 25 L22 22 L18 11 L28 17 Z" fill="${FIRE}" stroke="${GOLD}" stroke-width="1"/>
    <circle cx="32" cy="26" r="6" fill="${PARCH}"/><path d="M10 14 L13 17 M54 13 L51 16 M8 34 L11 33" stroke="${STONE}" stroke-width="2.4" stroke-linecap="round"/>`,
  // A drum and a call to the colours
  conscription: `<path d="M14 32 V47 Q30 55 46 47 V32 Z" fill="#b0532c" stroke="${INK}" stroke-width="1.1"/><ellipse cx="30" cy="32" rx="16" ry="5" fill="${PARCH}" stroke="${INK}" stroke-width="1"/><path d="M14 34 L22 50 L30 37 L38 50 L46 34" stroke="${GOLD}" stroke-width="1.3" fill="none"/>
    <path d="M22 31 L42 12 M34 32 L54 20" stroke="${WOOD}" stroke-width="2.6" stroke-linecap="round"/><circle cx="22" cy="31" r="2.2" fill="${WOOD}"/><circle cx="34" cy="32" r="2.2" fill="${WOOD}"/><path d="M14 26 V8 L28 11 L14 15" fill="${ACCENT}" stroke="${INK}" stroke-width="0.8"/>`,
  // A still's column with its pipes and a drop of oil
  refining: `<path d="M20 12 Q26 7 32 12 V52 H20 Z" fill="${IRON}" stroke="${INK}" stroke-width="1.1"/><path d="M20 22 H32 M20 32 H32 M20 42 H32" stroke="${DARK}" stroke-width="1"/><path d="M32 17 H46 V52 M32 27 H40 V52" stroke="${BRONZE}" stroke-width="2.6" fill="none"/><path d="M12 52 H54" stroke="${INK}" stroke-width="1.4"/>
    <path d="M52 28 Q46 38 52 40 Q58 38 52 28 Z" fill="${DARK}" stroke="${INK}" stroke-width="0.9"/><path d="M13 48 Q8 43 13 37 Q18 43 13 48" fill="${FIRE}"/>`,
  // Many hands on one gear
  communism: `<circle cx="32" cy="32" r="13" fill="${IRON}" stroke="${INK}" stroke-width="1.2"/><path d="M32 14 V19 M32 45 V50 M14 32 H19 M45 32 H50 M19.3 19.3 L22.8 22.8 M41.2 41.2 L44.7 44.7 M19.3 44.7 L22.8 41.2 M41.2 22.8 L44.7 19.3" stroke="${IRON}" stroke-width="5"/><circle cx="32" cy="32" r="5" fill="${PLATE}" stroke="${INK}" stroke-width="1"/>
    <path d="M8 12 L22 24 M56 12 L42 24 M8 52 L22 40 M56 52 L42 40" stroke="${SAND}" stroke-width="5" stroke-linecap="round"/><path d="M8 12 L14 17 M56 12 L50 17 M8 52 L14 47 M56 52 L50 47" stroke="#b0532c" stroke-width="6" stroke-linecap="round"/>`,
  // A converter blowing sparks over a beam
  steel: `<path d="M20 20 L26 14 H36 L42 20 Q46 34 40 42 H22 Q16 34 20 20 Z" fill="${DARK}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 30 H18 M44 30 H52" stroke="${IRON}" stroke-width="3.6"/><path d="M27 14 Q24 8 29 4 Q30 8 32 3 Q38 8 35 14 Z" fill="${FIRE}" stroke="${GOLD}" stroke-width="0.7"/>
    <path d="M42 8 L45 6 M44 13 L49 11 M20 9 L17 6 M18 14 L13 12" stroke="${GOLD}" stroke-width="1.4" stroke-linecap="round"/><path d="M12 46 H52 V48.4 H34 V52 H52 V54.4 H12 V52 H30 V48.4 H12 Z" fill="${IRON}" stroke="${INK}" stroke-width="0.8"/>`,
  // A cylinder cut open: its piston, rod and crank, and the spark (STORY-123)
  combustion: `<path d="M20 12 H44 V38 H20 Z" fill="${IRON}" stroke="${INK}" stroke-width="1.2"/><path d="M24 15 H40 V38 H24 Z" fill="${DARK}"/><path d="M24.5 25 H39.5 V32 H24.5 Z" fill="${PARCH}" stroke="${INK}" stroke-width="0.8"/><path d="M32 17 L34 20 L38 19.4 L35 22 L37 24.6 L32 23.4 L27 24.6 L29 22 L26 19.4 L30 20 Z" fill="${FIRE}"/>
    <path d="M32 29 L40 48" stroke="${BRONZE}" stroke-width="3.4" stroke-linecap="round"/><circle cx="33" cy="49" r="8" fill="none" stroke="${IRON}" stroke-width="2.6"/><circle cx="33" cy="49" r="2" fill="${INK}"/><circle cx="40" cy="48" r="2" fill="${GOLD}"/><path d="M32 12 V7 M29 7 H35" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
  // An early motor car from its side
  automobile: `<path d="M8 40 Q9 32 18 31 H46 Q55 32 56 40 V44 H8 Z" fill="#b0532c" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M20 31 L23 18 H42 L45 31 Z" fill="${DARK}" stroke="${INK}" stroke-width="1.1"/><path d="M24 29 L26 21 H31 V29 Z M34 29 V21 H39.5 L41.5 29 Z" fill="${PARCH}"/>
    <circle cx="18" cy="45" r="7" fill="${DARK}" stroke="${INK}" stroke-width="1.2"/><circle cx="46" cy="45" r="7" fill="${DARK}" stroke="${INK}" stroke-width="1.2"/><circle cx="18" cy="45" r="2.6" fill="${IRON}"/><circle cx="46" cy="45" r="2.6" fill="${IRON}"/><circle cx="54" cy="36" r="2.2" fill="${GOLD}" stroke="${INK}" stroke-width="0.7"/>`,
  // A biplane against the sky
  flight: `<path d="M8 24 H50 V28 H8 Z M12 40 H54 V44 H12 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1"/><path d="M16 28 L18 40 M28 28 L30 40 M40 28 L42 40 M16 28 L30 40 M28 28 L42 40" stroke="${WOOD}" stroke-width="1.4"/><path d="M22 34 H48 L56 32 V38 L48 38 H22 Q18 36 22 34 Z" fill="${WOOD}" stroke="${INK}" stroke-width="1"/>
    <path d="M18 27 V45" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/><path d="M52 26 V35 H57 V28 Z" fill="${ACCENT}" stroke="${INK}" stroke-width="0.8"/><path d="M12 14 Q18 10 24 14 M40 15 Q46 11 52 15" stroke="${INK}" stroke-width="1.1" fill="none"/>`,
  // A metal aircraft seen from above
  advflight: `<path d="M32 7 Q36 11 36 18 V25 L57 36 V41 L36 36 V48 L43 53 V56 L32 53.6 L21 56 V53 L28 48 V36 L7 41 V36 L28 25 V18 Q28 11 32 7 Z" fill="${IRON}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M30 14 H34 L35 19 H29 Z" fill="${SEA}"/>
    <path d="M17 29 V37 M47 29 V37 M23 26 V35 M41 26 V35" stroke="${DARK}" stroke-width="2.8" stroke-linecap="round"/><path d="M32 22 V50" stroke="${DARK}" stroke-width="0.8" opacity="0.6"/>`,
  // A valve with its glowing plates, and waves around it
  electronics: `<path d="M24 42 V22 Q24 11 32 11 Q40 11 40 22 V42 Z" fill="${PARCH}" fill-opacity="0.35" stroke="${INK}" stroke-width="1.2"/><path d="M28 20 H36 V35 H28 Z" fill="${IRON}" stroke="${INK}" stroke-width="0.8"/><path d="M30 23 V33 M34 23 V33" stroke="${FIRE}" stroke-width="1.3"/><path d="M22 42 H42 V49 H22 Z" fill="${DARK}" stroke="${INK}" stroke-width="1"/><path d="M26 49 V55 M32 49 V55 M38 49 V55" stroke="${GOLD}" stroke-width="1.8"/>
    <path d="M18 20 Q14 27 18 34 M12 16 Q6 27 12 38 M46 20 Q50 27 46 34 M52 16 Q58 27 52 38" stroke="${ACCENT}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
  // A nucleus and its electrons' orbits
  atomic: `<g fill="none" stroke="${ACCENT}" stroke-width="1.4"><ellipse cx="32" cy="32" rx="24" ry="9"/><ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="24" ry="9" transform="rotate(120 32 32)"/></g>
    <circle cx="30" cy="31" r="3.6" fill="#b0532c" stroke="${INK}" stroke-width="0.7"/><circle cx="34.4" cy="30.4" r="3.6" fill="${PARCH}" stroke="${INK}" stroke-width="0.7"/><circle cx="32.4" cy="34.6" r="3.6" fill="#b0532c" stroke="${INK}" stroke-width="0.7"/><circle cx="56" cy="32" r="2.4" fill="${GOLD}"/><circle cx="20" cy="11.2" r="2.4" fill="${GOLD}"/><circle cx="20" cy="52.8" r="2.4" fill="${GOLD}"/>`,
  // A belt that carries the same thing again and again under an arm
  massproduction: `<path d="M8 42 H56" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/><path d="M8 42 H56" stroke="${IRON}" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 3"/><g fill="${CLAY}" stroke="${INK}" stroke-width="1"><path d="M10 28 H20 V38 H10 Z M27 28 H37 V38 H27 Z M44 28 H54 V38 H44 Z"/></g>
    <path d="M32 8 V22 M27 22 H37 M27 22 V26 M37 22 V26" stroke="${GOLD}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M20 8 H44" stroke="${IRON}" stroke-width="3"/><circle cx="14" cy="52" r="3" fill="${IRON}" stroke="${INK}" stroke-width="0.8"/><circle cx="32" cy="52" r="3" fill="${IRON}" stroke="${INK}" stroke-width="0.8"/><circle cx="50" cy="52" r="3" fill="${IRON}" stroke="${INK}" stroke-width="0.8"/>`,
  // Two hands clasped before a banner
  laborunion: `<path d="M14 9 H50 V34 L32 29 L14 34 Z" fill="#b0532c" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 9 H52" stroke="${WOOD}" stroke-width="2.6" stroke-linecap="round"/><path d="M22 16 H42 M25 21 H39" stroke="${GOLD}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M6 46 L20 38 L32 41 L30 47 L18 52 Z" fill="${SAND}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M58 46 L44 38 L31 42 Q30 46 35 46 L38 51 L46 52 Z" fill="${CLAY}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M34 47 L37 50 M37 45.6 L41 49.6" stroke="${DARK}" stroke-width="1" stroke-linecap="round"/>`,
  // A cabinet with its tape reels and lights
  computers: `<path d="M12 9 H52 V54 H12 Z" fill="${IRON}" stroke="${INK}" stroke-width="1.2"/><path d="M15 12 H49 V31 H15 Z" fill="${DARK}"/><circle cx="24" cy="21.5" r="6.4" fill="${PARCH}" stroke="${INK}" stroke-width="0.9"/><circle cx="40" cy="21.5" r="6.4" fill="${PARCH}" stroke="${INK}" stroke-width="0.9"/><circle cx="24" cy="21.5" r="2" fill="${DARK}"/><circle cx="40" cy="21.5" r="2" fill="${DARK}"/><path d="M24 28 Q32 33 40 28" stroke="${CLAY}" stroke-width="1.3" fill="none"/>
    <g fill="${GOLD}"><circle cx="18" cy="37" r="1.5"/><circle cx="23" cy="37" r="1.5"/><circle cx="33" cy="37" r="1.5"/><circle cx="43" cy="37" r="1.5"/></g><g fill="#7fc08a"><circle cx="28" cy="37" r="1.5"/><circle cx="38" cy="37" r="1.5"/><circle cx="48" cy="37" r="1.5"/></g><path d="M17 43 H47 M17 47 H47 M17 51 H36" stroke="${DARK}" stroke-width="1.4"/>`,
  // A rocket rising from its flame
  rocketry: `<path d="M32 6 Q40 14 40 26 V40 H24 V26 Q24 14 32 6 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M27 13 Q32 6 37 13 Z" fill="#b0532c"/><path d="M24 30 L16 42 V46 L24 41 Z M40 30 L48 42 V46 L40 41 Z" fill="#b0532c" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><circle cx="32" cy="22" r="3.4" fill="${SEA}" stroke="${INK}" stroke-width="0.9"/>
    <path d="M27 41 H37 Q38 50 32 59 Q26 50 27 41 Z" fill="${FIRE}"/><path d="M30 41 H34 Q34.6 47 32 52 Q29.4 47 30 41 Z" fill="${GOLD}"/>`,
  // A nucleus split in two by a neutron
  fission: `<circle cx="21" cy="25" r="9" fill="#b0532c" stroke="${INK}" stroke-width="1.1"/><circle cx="43" cy="39" r="9" fill="#b0532c" stroke="${INK}" stroke-width="1.1"/><path d="M34 18 L31 28 L37 30 L29 46" stroke="${GOLD}" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="18" cy="23" r="2.4" fill="${PARCH}"/><circle cx="24" cy="27" r="2.4" fill="${PARCH}"/><circle cx="41" cy="36" r="2.4" fill="${PARCH}"/><circle cx="46" cy="41" r="2.4" fill="${PARCH}"/><g stroke="${ACCENT}" stroke-width="1.3"><path d="M44 24 L52 15 M22 42 L13 51 M32 50 V57"/></g><g fill="${ACCENT}"><circle cx="53" cy="14" r="2.4"/><circle cx="12" cy="52" r="2.4"/><circle cx="32" cy="58" r="2.2"/><circle cx="11" cy="11" r="2.4"/></g>`,
  // Two cooling towers and their steam
  nuclearpower: `<path d="M10 52 Q17 38 14 26 H30 Q27 38 34 52 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M36 52 Q41 42 39 33 H51 Q49 42 55 52 Z" fill="${STONE}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 52 H57" stroke="${INK}" stroke-width="1.4"/>
    <path d="M18 24 Q12 19 18 15 Q14 9 22 8 Q30 6 30 13 Q34 19 27 24 Z" fill="${INK}" opacity="0.75"/><path d="M42 31 Q38 27 42 24 Q41 19 47 20 Q52 22 49 27 Q50 30 47 31 Z" fill="${INK}" opacity="0.6"/><path d="M13 44 H31 M38.6 44 H52" stroke="${CLAY}" stroke-width="2.4"/>`,
  // A capsule over the curve of a planet
  spaceflight: `<path d="M4 50 Q32 30 60 50 Q50 61 32 62 Q14 61 4 50 Z" fill="${SEA}" stroke="${INK}" stroke-width="1"/><path d="M16 47 Q24 41 31 44 Q27 50 18 51 Z M38 43 Q46 43 51 48 Q44 51 39 48 Z" fill="${GRASS}"/><path d="M26 28 L30 13 H36 L40 28 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M25 28 H41 L39 32 H27 Z" fill="${CLAY}" stroke="${INK}" stroke-width="0.9"/><circle cx="33" cy="21.6" r="2.4" fill="${SEA}" stroke="${INK}" stroke-width="0.7"/>
    <path d="M10 18 H23 V25 H10 Z M43 18 H56 V25 H43 Z" fill="${ACCENT}" stroke="${INK}" stroke-width="0.9"/><path d="M16.5 18 V25 M49.5 18 V25" stroke="${INK}" stroke-width="0.7"/><g fill="${INK}"><circle cx="14" cy="10" r="1"/><circle cx="46" cy="9" r="1.2"/><circle cx="54" cy="33" r="1"/><circle cx="10" cy="34" r="1"/></g>`,
  // A chain of rings, and a bottle made of it
  plastics: `<g fill="none" stroke="${ACCENT}" stroke-width="1.8" stroke-linejoin="round"><path d="M12 14 L18 10.5 L24 14 V21 L18 24.5 L12 21 Z M24 21 L30 24.5 V31.5 L24 35 L18 31.5 V24.5 M18 31.5 L12 35 V42 L18 45.5 L24 42 V35"/></g><g fill="${GOLD}"><circle cx="12" cy="14" r="1.8"/><circle cx="24" cy="14" r="1.8"/><circle cx="30" cy="31.5" r="1.8"/><circle cx="12" cy="42" r="1.8"/><circle cx="18" cy="45.5" r="1.8"/></g>
    <path d="M40 12 H48 V19 Q54 23 54 30 V50 Q54 54 50 54 H38 Q34 54 34 50 V30 Q34 23 40 19 Z" fill="${CLAY}" stroke="${INK}" stroke-width="1.2"/><path d="M39 9 H49 V13 H39 Z" fill="${PARCH}" stroke="${INK}" stroke-width="0.9"/><path d="M38 29 V48" stroke="${PARCH}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`,
  // A jointed arm holding a gear
  robotics: `<path d="M12 48 H32 V54 H12 Z" fill="${IRON}" stroke="${INK}" stroke-width="1.1"/><path d="M22 47 L18 28 L38 16" stroke="${FIRE}" stroke-width="6.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/><g fill="${PARCH}" stroke="${INK}" stroke-width="1"><circle cx="22" cy="46" r="4"/><circle cx="18" cy="28" r="4"/><circle cx="38" cy="16" r="3.6"/></g>
    <path d="M39 18 L43 25 M43 25 L38 30 M43 25 L50 27" stroke="${IRON}" stroke-width="2.8" stroke-linecap="round" fill="none"/><circle cx="44" cy="37" r="7" fill="${GOLD}" stroke="${INK}" stroke-width="1.1"/><path d="M44 28 V31 M44 43 V46 M35 37 H38 M50 37 H53 M37.6 30.6 L39.8 32.8 M48.2 41.2 L50.4 43.4 M37.6 43.4 L39.8 41.2 M48.2 32.8 L50.4 30.6" stroke="${GOLD}" stroke-width="2.6"/><circle cx="44" cy="37" r="2.4" fill="${PLATE}"/>`,
  // A magnet floating over a cold dish
  superconductors: `<path d="M14 42 H50 L46 53 H18 Z" fill="${IRON}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="32" cy="42" rx="18" ry="4.6" fill="${DARK}" stroke="${INK}" stroke-width="1"/><path d="M22 20 H42 V28 H22 Z" fill="${ACCENT}" stroke="${INK}" stroke-width="1.2"/><path d="M22 20 L26 16 H46 L42 20 Z M42 20 L46 16 V24 L42 28 Z" fill="${PARCH}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M26 31 V37 M32 31 V38 M38 31 V37" stroke="${GOLD}" stroke-width="1.4" stroke-dasharray="1.6 1.6"/><path d="M12 38 Q6 34 11 30 Q7 25 13 22 M52 38 Q58 34 53 30 Q57 25 51 23" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.7"/>`,
  // Three arrows that follow each other in a ring
  recycling: `<g fill="none" stroke="${GRASS}" stroke-width="6.4" stroke-linecap="butt"><path d="M21 21 A17 17 0 0 1 43 19"/><path d="M48.8 31 A17 17 0 0 1 39 47.6"/><path d="M27 48.4 A17 17 0 0 1 15 34"/></g><g fill="${GRASS}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"><path d="M41 11 L53 24 L38 27 Z"/><path d="M44 54.6 L29 50 L38 39.6 Z"/><path d="M7 36 L15 22.6 L23 36 Z"/></g>
    <path d="M28 27 H36 V38 H28 Z" fill="${CLAY}" stroke="${INK}" stroke-width="1"/><path d="M28 30 H36 M28 35 H36" stroke="${INK}" stroke-width="0.7"/>`,
  // A double helix
  genetics: `<path d="M22 8 Q22 20 32 26 Q42 32 42 44 Q42 50 40 56" fill="none" stroke="${SEA}" stroke-width="3.6" stroke-linecap="round"/><path d="M42 8 Q42 20 32 26 Q22 32 22 44 Q22 50 24 56" fill="none" stroke="#b0532c" stroke-width="3.6" stroke-linecap="round"/>
    <g stroke-width="2.2"><path d="M23 11 H32" stroke="${GOLD}"/><path d="M32 11 H41" stroke="${GRASS}"/><path d="M25 17.4 H32" stroke="${GRASS}"/><path d="M32 17.4 H39" stroke="${GOLD}"/><path d="M26 35 H32" stroke="${GOLD}"/><path d="M32 35 H38" stroke="${GRASS}"/><path d="M23 42 H32" stroke="${GRASS}"/><path d="M32 42 H41" stroke="${GOLD}"/><path d="M23.4 49.6 H32" stroke="${GOLD}"/><path d="M32 49.6 H40.6" stroke="${GRASS}"/></g>`,
  // A small sun held in a ring of magnets
  fusion: `<circle cx="32" cy="32" r="20" fill="none" stroke="${IRON}" stroke-width="5"/><circle cx="32" cy="32" r="20" fill="none" stroke="${DARK}" stroke-width="5" stroke-dasharray="3 12.7"/><circle cx="32" cy="32" r="12" fill="${FIRE}" opacity="0.45"/><circle cx="32" cy="32" r="8.6" fill="${FIRE}"/><circle cx="32" cy="32" r="5" fill="${PARCH}"/>
    <path d="M32 16 V20 M32 44 V48 M16 32 H20 M44 32 H48 M20.7 20.7 L23.5 23.5 M40.5 40.5 L43.3 43.3 M20.7 43.3 L23.5 40.5 M40.5 23.5 L43.3 20.7" stroke="${GOLD}" stroke-width="1.8" stroke-linecap="round"/>`,
};

/** The advance's picture as an SVG of `size` pixels: its object on the round plate. */
export function advanceSvg(a: Advance, size: number): string {
  return `<svg class="advance-art" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <circle cx="32" cy="32" r="31" fill="${PLATE}" stroke="${INK}" stroke-width="1" opacity="0.95"/>
    <g>${ART[a]}</g></svg>`;
}
