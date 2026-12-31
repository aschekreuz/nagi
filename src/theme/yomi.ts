// Yomi · a procession after dark. The second value is diluted ink.
// All detail is either ink or a transparent cut. No page-colour knockouts.
import type { Glyph } from './shio.ts'

const ink = (d: string, a = 1) =>
  '<path fill="currentColor" fill-rule="evenodd" stroke="none" opacity="' + a + '" d="' + d + '"/>'
const thread = (d: string, w = 1.75) => '<path stroke-width="' + w + '" d="' + d + '"/>'
const dot = (x: number, y: number, r = 1.25) =>
  '<circle fill="currentColor" stroke="none" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'
const turn = (g: string, a: number) => '<g transform="rotate(' + a + ' 12 12)">' + g + '</g>'
const flip = (g: string) => '<g transform="translate(24) scale(-1 1)">' + g + '</g>'
const at = (g: string, x: number, y: number, s: number) =>
  '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + g + '</g>'
const jewel = ink('M0-4L2.65 0 0 4-2.65 0Z')
const moon = ink('M4-5A6.45 6.45 0 1 0 6 3Q-3 4 4-5Z')
const flame = ink('M1-6C-5-3-5 3 0 5Q-1 2 1 1L2 4C6 1 1-1 1-6Z')
const fan = (g: string, n: number) =>
  Array.from({ length: n }, (_, i) => turn(g, (i * 360) / n)).join('')
const shide = ink('M0 0H3L2 3H4L1 7 1 5H-1L.5 2H-1Z')
// A horned theatre mask, with eye slits and a broken fang.
const oni = ink(
  'M2 1L8 6L12 4L16 6L22 1L20 9L23 10L20 18L15 22L12 21L9 22L4 18L1 10L4 9ZM4 10Q6 16 11 13ZM20 10Q18 16 13 13ZM9 8L12 12L15 8L12 9ZM6 15L9 20L10 17L14 17L15 20L18 15Q12 18 6 15Z',
)
// Three comma-shaped flames around a clear centre.
const tomoe = ink('M4.8 9C5 3 12 0 17 3.3C14 3.1 11 3.9 11 6.6C11 11 6 12 4.8 9Z')
const wind = ink('M1.5 11Q9 8 13 9L11 11Q17 10 22 12Q13 12 10 15L11 13Z', 0.42)
const dart = ink('M5 3Q12 5 19 12Q12 19 5 21L11.5 12Z') + at(jewel, 6, 12, 0.66)
const arrow = ink('M1 12L12 2L10 9L23 10L19 13L9 14L11 21Z') + ink('M11 16L22 14L17 18Z', 0.58)
const wave = ink('M2 18Q7 14 13 17T23 17Q18 23 11 20T2 18Z', 0.5)
// Sliding screen with a half-lit inner panel.
const portal = ink('M10 2L22 1V22L10 21L12 18H19V5H12Z') + ink('M14 6H18V17H14L18 11Z', 0.5)
const pass = ink('M1 10H9L7 6L16 12L7 18L9 14L2 15Z')
// A travelling shinobi with asymmetric bangs, a high scarf and trailing knot.
const masked =
  ink(
    'M1 10L4 5L2 4L10 1L15 4L19 11L16 10L15 14L10 17L4 14L3 10ZM4 9L9 6L8 9L13 7L16 10L10 13ZM1 22L5 16L10 19L15 16L19 22L10 21Z',
  ) + ink('M2 13L0 19L6 15Z', 0.55)
const butterfly = ink(
  'M12 11Q1 0 3 9L6 13Q3 21 12 15Q21 21 18 13L21 9Q23 0 12 11ZM7 9L8 12 11 12ZM17 9L16 12 13 12Z',
)
const soot = ink(
  'M0-6L2-4 5-4 5-1 6 1 4 3 3 5 0 4-3 5-4 3-6 1-5-1-5-4-2-4ZM-3-1V1H-1V-1ZM1-1V1H3V-1Z',
)
const spirit = ink(
  'M12 1C12 5 2 6 2 14C2 25 22 25 22 14Q22 9 18 7L18 10Q16 4 12 1ZM7 11L9 13 7 15 6 13ZM17 11L18 13 17 15 15 13ZM8 16Q12 23 16 16Q12 18 8 16Z',
)
const eyelid = ink('M1 13Q7 1 20 7L23 5 21 10Q19 20 7 18Q19 17 19 10Q11 5 1 13Z')
const eye = eyelid + at(fan(tomoe, 3), 5.4, 6.8, 0.45) + dot(10.8, 12.2, 0.86)
const note = ink('M4 1L19 3 21 22 3 20ZM7 4L6 17 18 19 16.5 5Z')
const nib = ink('M2 22C6 17 1 13 9 11L13 15C12 20 8 21 2 22ZM10 9L18 2Q21 0 22 4L15 14Z')
const returnStroke =
  ink('M1 8L11 1L9 6C27 3 27 23 12 22Q5 21 5 15Q11 22 17 16C21 11 15 8 9 10L11 14Z') +
  at(jewel, 13, 14, 0.68)
const crescentTray = ink('M1 14Q12 24 23 14L21 20Q12 24 3 20Z', 0.65)
const sword = ink('M1 13L6 11 15 11 15 8H17V11H22V14H17V17H15V14Q6 16 1 13Z')
const torn = ink('M2 7Q10 6 18 2L22 5Q13 10 5 10ZM4 20Q12 17 22 18L19 21Q12 20 3 23Z', 0.5)

export const yomi: Record<Glyph, string> = {
  // The rope, folded paper and crescent reappear throughout the set.
  'shiki-gate':
    ink('M0 2Q12 6 24 2L22 6L16 7L17 9H21V11H3V9H7L8 7L2 6ZM5 11H9L7 22H2ZM15 11H19L22 22H17Z') +
    at(flame, 12, 16.7, 0.74),
  home:
    ink('M1 12Q9 8 12 1Q15 8 23 12L19 13 20 21H4L5 13ZM9 20V16Q12 11 15 16V20ZM12 7L10 10H14Z') +
    thread('M2 7L6 6M18 6L22 7'),
  grid: fan(tomoe, 3) + at(jewel, 12, 12, 0.62),
  search:
    thread('M15 14A7 7 0 1 1 16.8 11', 2.25) +
    ink('M13 16L17 13 23 20 20 23Z') +
    at(flame, 10, 10, 0.9),
  panel:
    ink('M2 4L14 2 13 21 2 19ZM5 6V17L10 18 11 5ZM16 2L22 4V19L15 21ZM18 10V14H20V10Z') +
    at(jewel, 8, 11, 0.7),
  list: [5, 12, 19]
    .map(
      (y, i) =>
        at(jewel, 4, y, 0.8) +
        ink(
          'M8 ' + (y - 1) + 'l' + (i === 1 ? '11' : '15') + ' -1 -3 3 -12 1Z',
          i === 1 ? 0.62 : 1,
        ),
    )
    .join(''),
  sort:
    ink('M3 3L7 1 6 16 11 14 5 23 1 15 4 16ZM10 5L23 3 20 7 10 8ZM11 11L20 10 17 14H11Z') +
    at(jewel, 14, 19, 0.7),
  compare:
    ink(
      'M11 2Q1 5 1 13Q2 21 11 22L8 12ZM13 2Q23 5 23 13Q22 21 13 22L16 12ZM17 7L19 16Q23 11 17 7Z',
    ) + at(jewel, 12, 12, 0.9),
  swipe:
    ink('M1 8L9 1 8 5Q18 3 22 11Q16 7 8 9L10 12Z') +
    turn(ink('M1 8L9 1 8 5Q18 3 22 11Q16 7 8 9L10 12Z', 0.65), 180),
  back: arrow,
  'arrow-up':
    ink('M12 1L22 12L14 9L13 21L10 17L9 9L2 12Z') +
    ink('M4 13L8 12L9 21ZM16 12L20 13L15 21Z', 0.52),
  'chevron-right': dart,
  'chevron-left': flip(dart),
  'chevron-up': turn(dart, -90),
  'chevron-down': turn(dart, 90),
  external: ink(
    'M2 5L10 4 8 7 5 8V19L16 18 17 15 20 13 19 21 2 22ZM10 3L23 1 20 14 17 9 10 16 8 14 15 6Z',
  ),
  login: portal + pass,
  logout: flip(portal) + at(pass, 7, 0, 1),
  more: at(soot, 4, 13, 0.62) + at(soot, 12, 10, 0.83) + at(soot, 20, 13, 0.62),
  // Midnight TV, a death journal and a bookmark sealed with an ofuda.
  screen:
    ink(
      'M2 5L9 6 5 1 12 5 19 1 15 6 22 5 23 19 16 20 18 23 12 21 6 23 8 20 1 19ZM5 8L4 16Q12 18 20 16L19 8Z',
    ) + ink('M10 9L16 12 10 15Z'),
  book:
    ink(
      'M1 4Q7 3 12 7Q17 3 23 4L22 20Q16 18 12 22Q8 18 2 20ZM13 10V19Q17 16 20 17L21 7Q17 7 13 10ZM5 10L7 11V9H9V11L10 12V14L9 13 8 17 6 16 7 13 5 12Z',
    ) + thread('M15.5 12L18 10.7M15.5 15L18 14'),
  bookmark:
    ink('M4 2L20 1 19 22 12 17 5 23ZM7 5L6.5 16 12 14 17 16 17 4Z') + at(butterfly, 6, 3.8, 0.5),
  play: ink('M5 1Q16 6 23 12Q15 19 5 23L8 12ZM11 8V16L17 12Z') + ink('M2 4L5 12 2 20Z', 0.48),
  pause: ink('M3 4L10 1 8 20 4 22ZM15 4L21 1 20 20 14 22Z') + wind,
  repeat:
    ink('M1 11Q4 1 15 5L14 1 22 8 12 11 14 8Q8 5 1 11Z') +
    turn(ink('M1 11Q4 1 15 5L14 1 22 8 12 11 14 8Q8 5 1 11Z'), 180) +
    dot(12, 12, 1.45),
  check: ink('M1 12L5 10 9 15Q16 5 23 2L15 12 9 22Z') + ink('M14 18L21 11 17 17Z', 0.5),
  close: turn(sword, 45) + turn(sword, 135),
  plus: ink('M10 4L15 1 13 20 10 23Z') + ink('M2 11L22 9 20 13 3 14Z'),
  minus: ink('M1 13Q8 10 20 9L23 12Q12 12 4 15Z') + ink('M6 16L20 13 15 16Z', 0.47),
  heart:
    ink('M12 6C6-6-9 7 12 22C32 8 20-5 12 6ZM4 10L9 10L13 6L12 10L18 11L13 13L11 18L10 13Z') +
    at(jewel, 19, 4, 0.74),
  star: ink(
    'M12 1L15 8 23 9 17 14 19 22 12 18 5 22 7 14 1 9 9 8ZM12 6L11 11 6 11 10 13 9 17 12 14 15 17 14 13 18 11 13 11Z',
  ),
  sparkles:
    ink('M1 15L7 12 10 6 11 12 16 14 10 16 7 23 6 17ZM11 10Q16 3 23 1L15 8Z') +
    ink('M15 11L22 6 18 11Z', 0.55) +
    at(jewel, 19, 18, 0.96),
  clock:
    thread('M19 6A9 9 0 1 1 10 3', 2.65) +
    ink('M11 6H14L13 13L6 16L10 11Z') +
    at(flame, 16, 4, 0.73),
  history:
    ink('M1 6L5 9A9 9 0 1 1 5 19L8 17A6.3 6.3 0 1 0 8 11L11 14 1 15Z') +
    thread('M14 8V13L17 15M12 1H16M14 2V4', 2),
  chart:
    ink('M1 21L4 13 7 11V21ZM9 21L10 9 15 5 14 21ZM16 21L17 13 20 10 23 21Z') +
    at(moon, 19, 5, 0.56),
  calendar:
    ink('M2 5L22 4 21 20 3 22ZM5 10V19L19 18V9Z') +
    thread('M7 2V6M17 2V6', 2.4) +
    at(moon, 12, 13.7, 0.62),
  award:
    ink('M4 2H20L22 9 16 16 8 16 2 9ZM7 5L6 10 12 15 18 10 17 5ZM7 17L4 23 12 20 20 23 17 17Z') +
    at(flame, 12, 9, 0.77),
  archive:
    ink(
      'M2 11Q0 1 9 2H15Q23 1 22 11H15L12 8 9 11ZM5 9H7V5H5ZM17 9H19V5H17ZM2 13H9L12 17 15 13H22L20 21H4ZM6 15L7 19H9L8 15ZM16 15L15 19H17L18 15Z',
    ) + dot(12, 12.5, 1.5),
  // Travellers and masked guests in the night parade.
  user: at(masked, 1, 0, 1) + ink('M16 15L23 10L21 16L17 17L23 20L20 22Z'),
  users:
    at(masked, 0, 4, 0.81) +
    ink(
      'M10 4L16 1L23 4L21 5L23 11L20 10L19 14L17 14L15 9L20 8L15 6L14 8ZM16 16L20 14L23 20H17Z',
      0.68,
    ),
  'add-user': at(masked, 0.1, 4, 0.78) + thread('M15 7H22M18.5 3.5V10.5', 2.75),
  'remove-user': at(masked, 0.1, 4, 0.78) + thread('M15 7H22', 2.75),
  profile:
    ink('M2 5L7 1H22V19L18 23H2ZM5 6V20H17L19 18V4H7Z') +
    at(masked, 6.1, 5.6, 0.57) +
    at(jewel, 18.3, 17.2, 0.95),
  character: oni,
  bell:
    ink(
      'M2 16L5 12Q4 5 10 4V2L14 1V4Q20 4 19 12L23 16Q12 21 2 16ZM11 6L8 12L12 10L11 16L16 8L13 9L14 6ZM9 20Q12 25 16 19Z',
    ) + ink('M1 10L1 5L6 3ZM18 2L23 4V9Z', 0.63),
  chat: ink(
    'M1 12C1 1 21-2 23 10Q23 19 13 19L6 23 7 18Q1 17 1 12ZM5 12L10 14 8 10ZM14 14L19 12 16 10ZM10 7L12 11 14 7Z',
  ),
  mail:
    ink('M1 4L23 3 22 20 2 21ZM4 7L12 15 20 6 12 11ZM4 17L9 14 7 13ZM20 17L17 13 15 14Z') +
    at(jewel, 12, 14, 0.92),
  reply: ink('M1 11L11 1V7Q23 6 23 21L17 16L18 19L10 13L11 19Z') + at(jewel, 6.5, 19, 0.68),
  quote: ink('M3 18Q0 9 11 3Q6 10 8 11L11 12 9 19ZM14 20Q10 11 23 4Q18 9 19 12L22 13 20 20Z'),
  flag:
    thread('M4 22L5 3', 2.4) +
    ink('M5 5Q11 0 23 4L20 10 22 16Q13 13 5 17ZM10 10L11 11V13H16V11C22 5 7 2 10 10Z') +
    dot(12, 8.8, 0.95) +
    dot(15.3, 8.8, 0.95),
  shield:
    ink('M12 1L22 5L20 15L12 23L4 16L2 5ZM12 5L6 8L9 15L12 19L16 14L18 8Z') +
    at(flame, 12, 11, 0.85),
  ban: thread('M18 5A9 9 0 1 0 21 10', 2.1) + ink('M3 19L22 1 19 8 4 22Z') + dot(15.5, 15.5, 1.4),
  eye,
  'eye-off': ink(
    'M1 13Q6 4 14 6L11 9Q6 9 1 13ZM12 18Q19 15 18 10L23 6Q21 18 12 18ZM2 21L20 2 22 4 7 20Z',
  ),
  smile: spirit,
  info:
    ink('M10 3L13 1 16 4 13 7ZM6 10L15 8 12 18 17 17 16 20 6 22 10 12Z') +
    ink('M7 3Q-3 9 4 18Q2 9 7 3ZM18 5Q23 12 17 22Q27 13 18 5Z', 0.53),
  help:
    ink('M2 9C1-1 21-2 21 7C21 13 13 12 12 16L9 15C8 10 18 10 16 6Q12 1 7 9Z') +
    at(jewel, 10, 20, 0.9),
  settings:
    fan(ink('M6 4L9 1L14 1L13 6L16 8L10 7Z'), 5) +
    thread('M12 6A6 6 0 1 0 12.1 6', 2.45) +
    at(jewel, 12, 12, 0.95),
  sliders: thread('M2 8L22 6M2 18L22 16') + at(jewel, 8, 7, 1.48) + at(jewel, 16, 16.5, 1.48),
  pencil: nib + ink('M11 22Q19 20 23 16L21 20Z', 0.46),
  trash: ink(
    'M1 6L9 4 10 1H15L16 4 23 5 21 8 2 9ZM4 11L20 10 18 22H6ZM8 13L10 20V13ZM14 12V20L16 12Z',
  ),
  pin:
    ink('M9 4L14 1 23 10 20 14 17 12 14 16 14 20 5 11 9 11 12 7ZM1 23L7 15 9 17Z') +
    at(jewel, 5, 5, 0.83),
  file: note + thread('M9 8L14 9M9 12L12 13') + at(shide, 19, 2, 0.95),
  'file-image': note + dot(13, 9, 1.85) + ink('M6 15L10 9 17 17Z'),
  image: ink('M2 5L22 2 21 21 3 22ZM5 7V17L11 9 15 14 17 12 19 15V5Z') + dot(15.7, 8.7, 1.75),
  link:
    thread('M14 14C4 12 12 22 18 16S18 3 12 9L9 13M12 9C1 2-2 24 10 16L13 12', 2.15) +
    at(jewel, 20, 4, 0.86),
  upload: crescentTray + ink('M5 10L12 1 19 10 14 8 13 16H10L10 8Z'),
  download: crescentTray + ink('M5 8L12 17 19 8 14 10 13 1H10L10 10Z'),
  undo: returnStroke,
  redo: flip(returnStroke),
  code: ink('M1 12L8 5 5 12 8 19ZM23 12L16 5 19 12 16 19ZM8 23L13 2 16 1 11 21Z'),
  'code-block': ink(
    'M1 4L22 3 23 20 2 21ZM4 7V18L20 17 19 6ZM6 12L10 8 9 12 10 16ZM18 12L14 8 15 12 14 16Z',
  ),
  spoiler: ink(
    'M1 7L9 10 7 6 10 4 14 4 17 6 15 10 23 7 21 12 17 14 20 18 14 15 12 21 10 15 4 18 7 14 3 12ZM10 7V9H14V7Z',
  ),
  'spoiler-block': ink('M1 5L22 3 23 19 2 21ZM4 8V18L20 16 19 6Z') + at(eye, 4, 4, 0.65),
  // Brush-written 文. The formatting marks have split bamboo tips.
  font:
    ink('M9 1L15 3 13 6 9 4ZM1 7L23 5 21 8 2 10ZM15 10L19 9Q15 21 1 23Q12 17 15 10Z') +
    ink('M6 11Q14 18 23 19L20 23Q9 18 6 11Z'),
  bold: ink('M5 3C19-2 23 6 16 11C26 16 17 23 4 22ZM10 6L9 10Q18 8 14 5ZM9 14L8 19Q19 17 14 13Z'),
  italic: torn + ink('M13 6L18 5 11 20H6Z'),
  underline: ink(
    'M5 3L10 1 8 11Q9 16 15 12L16 3 21 1 19 12C17 19 3 20 4 10ZM2 20L21 18 19 21 3 23Z',
  ),
  strike: ink(
    'M5 10C1 4 13-1 20 4L18 7Q8 3 9 9ZM14 15H19C21 20 10 25 4 20L6 17Q15 21 14 15ZM1 12L23 9 20 12 3 15Z',
  ),
  color:
    ink('M12 1Q16 8 20 12C25 25 0 27 4 12ZM8 13Q6 19 13 19Q9 17 10 10Z') + at(jewel, 20, 5, 0.78),
  heading: ink('M4 3L9 1 6 21 2 23ZM17 3L22 1 19 21 15 23Z') + ink('M6 11L19 8 18 12 6 15Z'),
  // Places in the catalogue. School, card deck, pocket novel, tournament…
  club:
    ink(
      'M2 7L7 2L12 4L17 2L22 7L20 17L12 22L4 17ZM4 8L10 11L7 6ZM20 8L14 11L17 6ZM6 13L11 19L10 14ZM18 13L13 19L14 14ZM12 5L10 8L12 11L14 8Z',
    ) + ink('M1 15L7 23L1 20ZM23 15L17 23L23 20Z', 0.6),
  collection:
    ink('M1 6L13 1 15 4 4 8 6 17 3 18ZM6 8L21 5 23 20 9 23ZM9 10L11 20 20 18 19 8Z') +
    at(moon, 14, 13.5, 0.63),
  novel: ink(
    'M4 4L20 1V18L6 20Q4 21 7 21H20V23H5Q2 23 2 20V7ZM6 7L8 6V17L6 18ZM13 5V14L15 11 18 13V4Z',
  ),
  critique: at(nib, 3, -1, 0.89) + wave + at(jewel, 5, 5, 0.92),
  article: ink(
    'M1 6L18 2V16L2 20ZM5 8V12L9 11V7ZM11 7V9L16 8V6ZM5 14V16L16 13V11ZM5 22L20 18V6L23 4 22 21Z',
  ),
  forum:
    ink('M1 5L18 2 17 13 10 14 4 19 5 14 2 14ZM4 8L7 11 8 7ZM11 7L12 10 15 6Z') +
    ink('M8 18L11 16 19 15 20 7 23 8 22 19H20L21 23 15 19Z', 0.68),
  contest:
    ink('M1 3L6 5 20 20 22 23 17 20 3 8Z') +
    ink('M23 3L18 5 4 20 2 23 7 20 21 8Z') +
    thread('M2 15L9 22M15 22L22 15', 2.4) +
    at(jewel, 12, 4, 1),
  ranking:
    ink('M1 5L8 10 12 1 16 10 23 5 19 18Q12 15 5 18ZM10 12L12 15 14 12 12 9Z') +
    thread('M6 21Q12 19 18 21'),
  tierlist: ink(
    'M1 5L12 1 23 5 12 10ZM1 9L12 13 23 9 21 14 12 17 3 14ZM2 16L12 20 22 16 20 20 12 23 4 20Z',
  ),
}
