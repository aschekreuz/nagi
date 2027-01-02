import type { Glyph } from './shio.ts'

// Kiriko • a hairline engraved into glass, with a single bright cut.
// Marks are drawn on a 24-unit grid and survive recolouring as alpha masks.
const draw = (d: string, width = 1.5) =>
  '<path stroke-width="' +
  width +
  '" stroke-linejoin="round" stroke-linecap="round" d="' +
  d +
  '"/>'
const edge = (d: string) => '<path fill="currentColor" stroke="none" d="' + d + '"/>'
const seed = (x: number, y: number, r = 1.25) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" stroke="none" fill="currentColor"/>'
const glint = (x: number, y: number, r = 2.6) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ') scale(' +
  r / 4 +
  ')">' +
  edge('M-4 0Q-.6-.6 0-4Q.6-.6 4 0Q.6.6 0 4Q-.6.6-4 0') +
  '</g>'
const rotate = (a: number, art: string) => '<g transform="rotate(' + a + ' 12 12)">' + art + '</g>'
const mirror = (art: string) => '<g transform="translate(24 0) scale(-1 1)">' + art + '</g>'
const flower = (n: number, petal: string) =>
  Array.from({ length: n }, (_, i) => rotate((i * 360) / n, petal)).join('')
const vane = draw('M8 4Q10 9 16 12Q10 15 8 20', 1.65)
const arrow = draw('M3 12C9 9 14 15 21 12M10 4Q8 10 3 12Q8 14 10 20')
const tier = draw('M2 19H22M5 19V12H9V9H15V19M9 12V19M15 14H19V19') + glint(12, 4, 3.8)
const fold = draw('M6 3Q12 6 18 3V21L12 17L6 21ZM9 9L12 12L15 9')
const robe = draw(
  'M4 21Q5 14 12 14Q19 14 20 21M8 15L13 20M16 15L11 21M8 6C9 2 15 2 16 6C17 13 7 13 8 6Z',
)
const halfRobe = '<g transform="translate(-1 2) scale(.91)">' + robe + '</g>'
const slash = draw('M4 20L20 4')
const doorway = draw('M14 3Q21 4 21 10V21H14M17 7V17', 1.4)
const textLeaf = draw('M5 3H14L19 8V21H5ZM13 3V9H19')
const eye = draw('M2 13Q11 0 22 13Q12 23 2 13ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12')
const returnStroke = draw('M2 10Q6 8 9 3M2 10L8 15M3 10C23 5 25 20 14 20Q11 20 10 18')
const link = draw('M10 7L13 4C18-1 25 6 20 11L17 14M7 10L4 13C-1 18 6 25 11 20L14 17M8 16L16 8')
const ink = draw('M6 20C3 15 11 14 15 4L20 3L19 8C11 11 8 22 3 21M13 9L16 12')
const bracket = draw('M9 5L3 12L9 19M15 5L21 12L15 19')
const plum = flower(5, draw('M10 9C5 2 19 2 14 9', 1.35)) + seed(12, 12)
const glyphs: Record<Glyph, string> = {
  // Wayfinding. A bridge, moon gate, shoji, paper slips and a tied cord.
  'shiki-gate':
    draw('M2 4Q12 8 22 4M4 10H20M8 6L6 21M16 6L18 21M12 6V10M3 18Q12 14 21 18') + seed(12, 13, 1),
  home: draw('M2 12Q8 10 12 3Q16 10 22 12M5 11V19Q12 21 19 19V11M12 10V19') + glint(9, 14, 2),
  grid: draw('M12 2Q14 10 22 12Q14 14 12 22Q10 14 2 12Q10 10 12 2ZM5 5L19 19M5 19L19 5', 1.35),
  search: draw('M4 14A7.3 7.3 0 1 1 14 16Q8 19 4 14ZM15 15L21 21M6 12Q9 15 12 12') + seed(9, 8, 1),
  panel: draw('M4 4H20V20H4ZM10 4V20M5 10H10M14 9H17M14 13H17'),
  list: draw('M3 5H18M6 12H21M3 19H18') + seed(21, 5, 1) + seed(3, 12, 1) + seed(21, 19, 1),
  sort: draw('M3 7L7 3L11 7M7 4V17M13 17L17 21L21 17M17 20V7') + glint(12, 12, 2.1),
  compare: draw('M10 6L3 4V18L10 20ZM14 6L21 4V18L14 20ZM6.5 8V12M17.5 12V16'),
  swipe: draw('M6 4L2 8L6 12M2 8C13 8 17 17 22 16L18 12M22 16L18 20M4 17L8 16M20 7L16 8'),
  back: arrow,
  'arrow-up': rotate(90, arrow),
  'chevron-right': vane,
  'chevron-left': mirror(vane),
  'chevron-up': rotate(-90, vane),
  'chevron-down': rotate(90, vane),
  external: draw('M10 5H4V20H19V14M14 4H20V10M20 4Q13 7 10 14'),
  login: doorway + draw('M2 12H14M9 7Q11 11 14 12Q11 13 9 17'),
  logout: doorway + draw('M14 12H2M7 7Q6 10 2 12Q6 14 7 17'),
  more: glint(4, 12, 2.5) + glint(12, 12, 4) + glint(20, 12, 2.5),
  // Library. A projection cloth, hanging poem, sundial and folded keepsake.
  screen: draw('M2 4H22M4 5V17H20V5M12 17V21M9 21H15M10 8L15 11L10 14Z'),
  book: draw('M2 6Q6 5 12 9Q17 5 22 6V18Q17 17 12 21Q6 17 2 18ZM12 9V21M6 10L9 12M16 8L18 3'),
  bookmark: fold,
  play: draw('M6 3Q14 7 21 12Q14 17 6 21Q9 12 6 3Z') + seed(12, 12, 1.15),
  pause: draw('M7 4Q9 12 7 20M17 4Q15 12 17 20', 1.85),
  repeat: draw('M3 10Q4 5 9 5H20L16 2M21 14Q20 19 15 19H4L8 22') + glint(12, 12, 3.2),
  check: draw('M3 12Q7 15 9 20Q13 9 21 4', 1.85),
  close: draw('M5 5Q13 10 19 19M19 5Q11 10 5 19', 1.75),
  plus: draw('M3 12H21M12 3V21', 1.75) + glint(12, 12, 3.3),
  minus: draw('M3 12H21', 1.75) + seed(12, 12, 1.5),
  heart: draw('M12 21C-5 11 4-2 12 8C20-2 29 11 12 21ZM12 8Q15 13 10 15'),
  star: draw('M12 2L15 9L22 10L16 14L18 21L12 17L6 21L8 14L2 10L9 9ZM12 2V11', 1.4),
  sparkles:
    draw('M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4Z') +
    glint(18, 5, 3.8) +
    seed(19, 19, 1),
  clock: draw('M12 3A9 9 0 1 0 21 12M12 6V12L7 15M19 4L14 10') + seed(12, 12),
  history: draw('M3 4V10Q8 9 10 7M4 9A9 9 0 1 1 5 18M12 7V13L16 15'),
  chart: draw('M3 20Q9 19 21 20M5 16V13M11 16V10M17 16V7M3 9Q10 9 15 3') + glint(19, 4, 2.8),
  calendar: draw('M4 6H20V20H4ZM8 3V8M16 3V8M4 11H20') + glint(12, 15.5, 3.6),
  award: draw('M8 15L6 22L12 19L18 22L16 15M5 9A7 7 0 1 0 19 9A7 7 0 1 0 5 9') + glint(12, 9, 4),
  archive: draw('M3 5H21V9H3ZM5 9V20H19V9M9 9V13Q12 16 15 13V9'),
  // People. Crossed collars, an ema tablet, a noh mask, wind chimes and folded letters.
  user: robe,
  users: halfRobe + draw('M17 3Q23 6 18 10M18 13Q22 14 22 19'),
  'add-user': halfRobe + draw('M16 6H23M19.5 2.5V9.5'),
  'remove-user': halfRobe + draw('M16 6H23'),
  profile: draw(
    'M3 7L12 2L21 7V19H3ZM7 15Q10 11 13 15M8.5 9A1.5 1.5 0 1 0 11.5 9A1.5 1.5 0 1 0 8.5 9M16 10V15',
    1.35,
  ),
  character: draw(
    'M5 5Q12 0 19 5L18 14Q16 21 12 21Q8 21 6 14ZM8 10L10 11M16 10L14 11M10 16Q12 17 14 16M12 4V7',
    1.35,
  ),
  bell: draw('M12 2V4M4 14Q4 4 12 4Q20 4 20 14ZM12 14V17L16 18L15 22L11 21L12 17M8 10Q8 8 10 8'),
  chat: draw('M4 16C-4 3 20-3 22 10Q23 20 10 19L5 22L6 18M7 10H16M7 14H12'),
  mail: draw('M2 5H22V19H2ZM2 5L12 14L22 5M2 19L9 12M22 19L15 12') + seed(12, 13, 1.8),
  reply: draw('M10 3L2 11L10 18V13Q17 12 22 20Q21 8 10 8Z'),
  quote: draw('M10 5Q2 9 4 17H10V11H5M21 5Q13 9 15 17H21V11H16'),
  flag: draw('M5 21V4C10 1 13 9 21 4L19 14C15 18 10 9 5 14M2 21H9'),
  shield: draw('M12 2Q16 5 20 5Q21 17 12 22Q3 17 4 5Q8 5 12 2ZM12 2V16') + glint(12, 11, 3.4),
  ban: draw('M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12M6 6Q14 10 18 18'),
  eye,
  'eye-off': draw('M3 14Q6 19 12 18M2 13Q7 5 14 7M17 8Q21 10 22 13Q20 16 17 17') + slash,
  smile: draw('M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12M7 11L9 10M15 10L17 11M9 15Q12 18 15 15'),
  info: draw('M3 10A9 9 0 1 1 4 17M10 11H12V17M10 17H14') + seed(12, 7),
  help: draw('M4 15Q0 4 12 3Q22 3 21 13Q20 22 6 21L8 18M9 9C10 4 18 9 13 12L12 13') + seed(12, 16),
  settings:
    flower(6, draw('M9.4 7L10.4 2L13.6 2L14.6 7', 1.3)) +
    draw('M9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12'),
  sliders: draw('M3 7H7L10 4L13 7L10 10L7 7M13 7H21M3 17H12L15 14L18 17L15 20L12 17M18 17H21'),
  // Writing tools. A split nib, poem sheets, cord and hanging scroll.
  pencil: ink,
  trash: draw('M3 6H21M8 6L10 3H14L16 6M5 6L7 21H17L19 6M10 10L11 17M15 10L14 17'),
  pin: draw('M12 3L21 12M14 5L8 9L4 9L15 20L15 16L19 10M10 14L3 21'),
  file: textLeaf + draw('M9 13H15M9 17H12'),
  'file-image': textLeaf + draw('M6 18L10 13L14 17L16 15L19 18') + seed(15, 12, 1),
  image: draw('M3 5H21V19H3ZM3 17L10 10L16 17M14 15L17 12L21 16') + seed(16, 9, 1.4),
  link,
  upload: draw('M3 16V20H21V16M12 15V3M6 9L12 3L18 9'),
  download: draw('M3 16V20H21V16M12 3V15M6 9L12 15L18 9'),
  undo: returnStroke,
  redo: mirror(returnStroke),
  code: bracket + draw('M14 3L10 21'),
  'code-block': draw('M2 4H22V20H2ZM9 8L5 12L9 16M15 8L19 12L15 16'),
  spoiler: draw('M2 9Q12 19 22 9M6 12L4 16M10 14L9 18M14 14L15 18M18 12L20 16'),
  'spoiler-block': draw('M3 4H21V20H3ZM6 10Q12 17 18 10M12 14V16'),
  font: draw('M3 20L10 4L17 20M6 14H14M16 6H22M19 6V13'),
  bold: draw('M5 4H13C20 4 20 11 13 11H7M7 4V20M13 11C21 11 21 20 13 20H5', 2.1),
  italic: draw('M10 4H20M15 4L9 20M4 20H14', 1.8),
  underline: draw('M6 3V11C6 19 18 19 18 11V3M4 21H20', 1.65),
  strike: draw('M17 6C14 1 5 3 7 8L10 10M14 14C21 18 12 24 6 18M3 12H21'),
  color: draw('M12 2C11 6 5 10 5 14A7 7 0 1 0 19 14C19 10 13 6 12 2ZM9 14Q9 17 12 17'),
  heading: draw('M4 4H9M6.5 4V20M4 20H9M15 4H20M17.5 4V20M15 20H20M7 12H17'),
  // Community emblems.
  club: plum,
  collection: draw('M4 5Q8 3 12 5Q16 3 20 5V17Q16 15 12 17Q8 15 4 17ZM12 5V17M4 20Q12 18 20 20'),
  novel: draw('M4 3H8V21H4ZM8 5H20V19H8M16 9V15M12 9V12'),
  critique: draw('M3 20Q5 6 21 3Q19 19 6 18M3 21L16 8M10 14L10 9M12 12L17 12'),
  article: draw(
    'M6 4H20V18Q20 21 17 21H5Q2 21 2 17V15H6ZM6 15V18Q6 21 4 21M10 8H16M10 12H16M10 16H13',
  ),
  forum: draw('M3 4H17V14H9L5 18V14H3ZM20 9H22V19H18V22L14 19H10M7 9H13'),
  contest: draw('M3 3L7 4L20 21M14 18L20 14M21 3L17 4L4 21M4 14L10 18'),
  ranking: tier,
  tierlist: draw('M3 3H21L17 8H3ZM3 11H16L12 16H3ZM3 19H11L9 22H3Z', 1.38),
}
export const kiriko = glyphs
