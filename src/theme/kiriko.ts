// Kiriko · a cut-glass vocabulary for a single ink. Short facets are
// translucent, never white. The long diagonals meet on a 24-unit grid.
import type { Glyph } from './shio.ts'

const solid = (d: string, a = 1) =>
  '<path stroke="none" fill="currentColor" fill-rule="evenodd"' +
  (a === 1 ? '' : ' opacity="' + a + '"') +
  ' d="' +
  d +
  '"/>'
const cut = (d: string, w = 2) =>
  '<path stroke-width="' + w + '" stroke-linecap="square" stroke-linejoin="miter" d="' + d + '"/>'
const face = (d: string) => solid(d, 0.49)
const turn = (g: string, deg: number) => '<g transform="rotate(' + deg + ' 12 12)">' + g + '</g>'
const flip = (g: string) => '<g transform="translate(24 0) scale(-1 1)">' + g + '</g>'
const facet = (x: number, y: number, r: number) =>
  solid(
    'M' + x + ' ' + (y - r) + 'l' + r + ' ' + r + ' -' + r + ' ' + r + ' -' + r + ' -' + r + 'Z',
  )
const prism = solid(
  'M12 1L20 5L23 12L19 20L12 23L4 19L1 12L5 4ZM12 3.6L6.6 6L3.5 12L6 17.4L12 20.5L17.4 18L20.5 12L18 6.6Z',
)
const hinge = solid('M6 3H21V18L17 22H6L8 19H17L18 18V6H8Z')
const blade = solid('M2 12L12 2V7L8.5 10.5H22V13.5H8.5L12 17V22Z')
const vane = solid('M7 3L17 12L7 21V16L11.5 12L7 8Z') + face('M7 3L17 12L18 8Z')
const stream = solid('M2 11L10 3V7H16L22 13V21L15 14H10V18ZM10 10V12H15L19 15L15 10Z')
const screen = solid('M2 4H18L22 8V20H6L2 16ZM4.5 6.5V15L7 17.5H19.5V9L17 6.5Z')
const sheet = solid('M4 2H15L21 8V22H4ZM6.5 4.5V19.5H18.5V10H13V4.5Z')
const slit =
  solid('M1 12L8 5H16L23 12L16 19H8ZM4.5 12L9 16.5H15L19.5 12L15 7.5H9Z') + facet(12, 12, 3.8)
const person = solid(
  'M9 2L15 5V11L9 14L3 11V5ZM6 6.5V9.5L9 11L12 9.5V6.5L9 5ZM1 22V17L4 14L9 17L14 14L17 17V22H14V18.5L9 21.5L4 18.5V22Z',
)
const binding = solid('M2 2H9V5H7V19H9V22H2V19H4V5H2ZM15 2H22V5H20V19H22V22H15V19H17V5H15Z')
const stroke = solid('M3 19L5 13L16 2L22 8L11 19L5 21ZM8 14L10 16L18 8L16 6Z')
const undo =
  solid('M1 9L9 1V7H18L23 12V17L18 22H9L12 19H17L20 16V13L17 10H9V16Z') + face('M3 19H10L7 22H3Z')
const tooth = solid('M10 1H14L15 6L12 7L9 6Z')
const point = solid('M3 6V3H6V6Z')
const door = solid('M1 10.5H9V7L15 12L9 17V13.5H1Z')
const seal = solid('M3 8L12 2L21 8V16L12 22L3 16ZM6 9.5V14.5L12 18.5L18 14.5V9.5L12 5.5Z')
const mountain = solid('M3 16L9 10L13 14L16 11L21 16V18H6Z')
const fork = solid('M2 12L9 5V9L6 12L9 15V19ZM22 12L15 5V9L18 12L15 15V19Z')
export const kiriko: Record<Glyph, string> = {
  // Posts and roof are separated by a sliver of sky, like a torii at low tide.
  'shiki-gate':
    solid('M0 2L8 3H16L24 2L21 5H3ZM2 7H22V9H18L21 22H17L15 9H9L7 22H3L6 9H2Z') +
    solid('M8 10L12 13L16 10L15 14L12 17L9 14Z') +
    face('M9 22L12 18L15 22Z'),
  home:
    solid('M1 12L12 1L23 12H19L12 5L5 12ZM4 13H7V19H10V13L14 9V19H17V13H20V22H4Z') +
    face('M9 12L12 9V12Z'),
  grid: solid(
    'M12 1L17 6L12 11L7 6ZM6 7L11 12L6 17L1 12ZM18 7L23 12L18 17L13 12ZM12 13L17 18L12 23L7 18ZM12 4L10 6L12 8L14 6Z',
  ),
  search:
    solid('M6 2H14L18 6V14L23 19L19 23L14 18H6L2 14V6ZM7 5L5 7V13L7 15H13L15 13V7L13 5Z') +
    face('M7 8L9 6H13L7 12Z'),
  panel: screen + cut('M10 6V18M14 10H17M14 14H15') + face('M4 6H9V17L4 12Z'),
  list:
    facet(4, 5, 2.3) +
    facet(4, 12, 2.3) +
    facet(4, 19, 2.3) +
    solid('M9 4H23L21 6H9ZM9 11H20L18 13H9ZM9 18H23L21 20H9Z'),
  sort: solid(
    'M4 3H7V16L11 12V16L5.5 22L1 17V13L4 16ZM10 3H23L20 6H10ZM10 8H20L17 11H10ZM14 13H18L15 16H13Z',
  ),
  compare:
    solid('M1 8L9 2V6L4 10V14L9 18V22L1 16ZM23 8L15 2V6L20 10V14L15 18V22L23 16Z') +
    facet(12, 12, 4) +
    face('M12 1L14 4L12 7L10 4ZM12 17L14 20L12 23L10 20Z'),
  swipe: solid('M1 8L8 1V6H17L20 9H8V13ZM23 16L16 23V18H7L4 15H16V11Z'),
  back: blade + face('M13 8L18 3H22L17 8Z'),
  'arrow-up': turn(blade, 90) + face('M4 15L8 19V23L4 19Z'),
  'chevron-right': vane,
  'chevron-left': flip(vane),
  'chevron-up': turn(vane, -90),
  'chevron-down': turn(vane, 90),
  external: cut('M9 5H3V17L7 21H19V15M13 3H21V11M20 4L10 14', 2.4) + face('M14 3L21 10V3Z'),
  login: hinge + door,
  logout: flip(hinge) + '<g transform="translate(7 0)">' + door + '</g>',
  more: facet(4, 12, 3) + facet(12, 12, 3.8) + facet(20, 12, 3),
  // Bound volumes, a film leader and controls with mitred corners.
  screen: solid('M1 3H19L23 7V18H1ZM4 6V15H20V8L18 6ZM8 20H20L17 23H5ZM10 7L16 10.5L10 14Z'),
  book:
    solid(
      'M1 3H7L12 6L17 3H23V19H17L12 22L7 19H1ZM4 6V16H7L10.5 18V8L7 6ZM20 6H17L13.5 8V18L17 16H20Z',
    ) + face('M17 7V15L14 17V9Z'),
  bookmark:
    solid('M4 2H20V23L12 18L4 23ZM7 5V18L12 14.5L17 18V5ZM9 5H15L12 10Z') + face('M12 11L16 7V15Z'),
  play: solid('M4 2L22 12L4 22ZM7 7V17L16 12Z') + face('M7 7L16 12L7 12Z'),
  pause: solid('M4 5L10 2V19L4 22ZM14 5L20 2V19L14 22Z') + face('M10 7L14 5V9L10 11Z'),
  repeat:
    solid('M2 13V8L6 4H15V1L22 6L15 11V7H7L5 9V11ZM22 11V16L18 20H9V23L2 18L9 13V17H17L19 15V13Z') +
    facet(12, 12, 1.8),
  check: solid('M1 12L4 9L10 15L20 5H24L10 21Z') + face('M12 11L16 4H19Z'),
  close: solid('M3 2L12 10L20 2L22 4L14 12L22 20L20 22L12 14L4 22L2 20L10 12L2 4Z'),
  plus: solid('M10.5 4L13.5 1V10.5H23L20 13.5H13.5V20L10.5 23V13.5H1L4 10.5H10.5Z'),
  minus: solid('M1 14L5 10H23L19 14Z'),
  heart:
    solid('M1 7L5 3H9L12 6L15 3H19L23 7V12L12 23L1 12ZM4 8V11L12 19L20 11V8L18 6H16L12 10L8 6H6Z') +
    face('M4 10L12 19L9 11ZM20 10L12 19L15 11Z'),
  star: solid(
    'M12 1L15 8L23 9L17 14L19 22L12 18L5 22L7 14L1 9L9 8ZM12 7L10.5 10L7 11L9.5 13L9 17L12 15L15 17L14.5 13L17 11L13.5 10Z',
  ),
  sparkles:
    solid('M9 3L12 10L19 13L12 16L9 23L6 16L0 13L6 10ZM9 10L6 13L9 16L12 13Z') +
    facet(18, 5, 3.7) +
    facet(20, 19, 2.5),
  clock: prism + solid('M11 5H13V11L17 14L15 16L10 13Z') + face('M6 15L10 15L14 18L9 18Z'),
  history: cut('M4 8L9 3H16L21 8V16L16 21H8L4 17M3 4V10H9M12 8V13L16 15', 2.3),
  chart: solid('M2 14L7 10V21H2ZM10 9L15 5V21H10ZM18 5L23 1V21H18Z') + face('M2 9L7 5V8L2 12Z'),
  calendar:
    solid('M2 4H22V18L18 22H2ZM5 10V19H17L19 17V10ZM6 1H9V7H6ZM15 1H18V7H15Z') +
    facet(9, 14.5, 2.6) +
    face('M14 13H17V16H14Z'),
  award:
    solid('M12 1L20 5V13L16 15V23L12 20L8 23V15L4 13V5ZM12 4L7 6.5V11.5L12 14L17 11.5V6.5Z') +
    facet(12, 9, 3),
  archive:
    solid('M1 4L5 1H23V9H1ZM4 4V6H20V4ZM3 11H21V19L18 22H3ZM6 14V19H17L18 18V14Z') +
    cut('M10 14H14'),
  // Folded collars, a Noh silhouette and the ribs of a fan.
  user: '<g transform="translate(3 0)">' + person + '</g>' + face('M9 6L12 5V11L9 10Z'),
  users: person + solid('M14 2H18L22 5V11L18 14L16 12L19 10V6ZM17 14H20L23 17V22H20V18Z'),
  'add-user': person + cut('M19.5 5.5V10.5M17 8H22', 2.4),
  'remove-user': person + cut('M17 8H22', 2.6),
  profile:
    screen +
    solid(
      'M6 15V13L9 11L12 13V16H10L9 14L8 15ZM7 8L9 7L11 8V10L9 11L7 10ZM14 9H18V11H14ZM14 13H17V15H14Z',
    ),
  character:
    solid(
      'M4 6L12 1L20 6V16L15 22H9L4 16ZM6.5 7L8 12L9 16L12 20L15 16L16 12L18 7L12 9ZM7 10L11 12L10 14L7 13ZM17 10L13 12L14 14L17 13Z',
    ) + face('M12 9L17 7L15 16L12 20Z'),
  bell:
    solid(
      'M2 18L5 13V8L10 4V1H14V4L19 8V13L22 18ZM7 15H17L16 13V9L12 6L8 9V13ZM8 20H16L13 23H11Z',
    ) + face('M12 6L16 9V15Z'),
  chat: solid('M2 3H18L22 7V18H12L5 23V18H2ZM5 6V15H8V18L11 15H19V8L17 6Z') + cut('M8 10H15'),
  mail:
    solid('M1 4H23V20H1ZM5 7L12 13L19 7ZM4 10V17H20V10L12 16Z') +
    face('M4 17L9 12L12 16L15 12L20 17Z'),
  reply: stream,
  quote: solid(
    'M2 10L8 4H12L6 10H10V19H2ZM13 10L19 4H23L17 10H21V19H13ZM4 13H7V16H4ZM15 13H18V16H15Z',
  ),
  flag:
    cut('M4 3V22M5 5L11 3L16 5H22L19 10L22 15H16L11 13L5 15', 2.1) + face('M11 3L16 5V15L11 13Z'),
  shield:
    solid('M2 5L12 1L22 5L20 15L12 23L4 15ZM5 7L7 14L12 19L17 14L19 7L12 4Z') +
    solid('M12 5L12 17L16 13L17 8Z'),
  ban: prism + cut('M6 18L18 6', 2.6),
  eye: slit,
  'eye-off': slit + cut('M5 21L19 3', 2.4),
  smile: prism + solid('M6 9H10V11H6ZM14 9H18V11H14ZM7 13L12 15L17 13L14 17H10Z'),
  info: prism + facet(12, 8, 2) + solid('M10 11H13.5V17H10.5Z'),
  help: prism + cut('M9 8L10 7H14L15 8V10L12 12V13', 2.1) + facet(12, 16.5, 1.6),
  settings:
    [0, 60, 120, 180, 240, 300].map((a) => turn(tooth, a)).join('') +
    solid('M5 8L12 4L19 8V16L12 20L5 16ZM8 10V14L12 16L16 14V10L12 8Z') +
    facet(12, 12, 2.1),
  sliders:
    cut('M2 7H5M13 7H22M2 17H11M19 17H22') +
    solid(
      'M4 7L9 2L14 7L9 12ZM7 7L9 9L11 7L9 5ZM10 17L15 12L20 17L15 22ZM13 17L15 19L17 17L15 15Z',
    ),
  pencil: stroke + face('M2 22H12L9 19Z'),
  trash: solid('M2 5H8L10 2H14L16 5H22V8H2ZM4 10H20L18 22H6ZM7 12L8 19H11V12ZM13 12V19H16L17 12Z'),
  pin: turn(solid('M5 3H19L17 6V11L21 15H14L12 23L10 15H3L7 11V6ZM9 6L10 12H14L15 6Z'), 45),
  file: sheet + cut('M10 15H14'),
  'file-image': sheet + solid('M7 18L10 14L13 16L15 14L18 18Z') + facet(9.5, 10, 1.6),
  image: screen + mountain + facet(14, 9, 1.8),
  link: cut('M9 17L6 20L2 16V13L9 6H12L15 9M15 7L18 4L22 8V11L15 18H12L9 15M9 15L15 9', 2.1),
  upload: solid('M4 10L12 2L20 10H16L13.5 7.5V17H10.5V7.5L8 10ZM2 15H5V19H19V15H22V22H2Z'),
  download: solid('M4 9H8L10.5 12V2H13.5V12L16 9H20L12 17ZM2 15H5V19H19V15H22V22H2Z'),
  undo,
  redo: flip(undo),
  code: fork + solid('M13 3H16L11 21H8Z'),
  'code-block': screen + cut('M10 9L7 12L10 15M14 9L17 12L14 15', 1.8),
  spoiler: seal + solid('M8 8L12 10L16 8L14 12L16 16L12 14L8 16L10 12Z'),
  'spoiler-block': screen + solid('M6 12L12 8L18 12L12 16ZM10 12L12 14L14 12L12 10Z'),
  font: solid(
    'M1 21L8 3H12L19 21H15L13 16H6L4 21ZM7 13H12L10 7ZM16 3H23L20 6H16ZM18 8H22L20 11H18Z',
  ),
  bold: solid(
    'M5 2H16L20 6V10L17 12L21 15V18L17 22H5ZM9 5V10H15L17 8L14 5ZM9 14V19H15L17 17L15 14Z',
  ),
  italic: solid('M10 2H22L19 5H17L11 19H15L12 22H1L4 19H7L13 5H7Z'),
  underline: solid('M4 2H8V12L10 14H14L16 12V2H20V13L16 17H8L4 13ZM4 19H22L19 22H1Z'),
  strike: solid(
    'M5 9V6L9 2H17L20 5L18 8L15 5H10L8 7L11 9ZM1 11H23L21 13H1ZM13 15H18L20 18L16 22H8L4 19L6 16L9 19H15L16 18Z',
  ),
  color: solid('M12 1L21 13V17L16 22H8L3 17V13ZM12 5L6 14V16L9 19H15L18 16V14ZM12 9V17H9L8 15Z'),
  heading: binding + cut('M6 13L18 11', 2.7),
  club: solid(
    'M1 9L6 4L12 2L18 4L23 9L14 18L16 21H8L10 18ZM5 9L9 14L7 7ZM10 6L12 14L14 6L12 5ZM17 7L15 14L19 9Z',
  ),
  collection: solid(
    'M1 7L12 1L23 7L12 13ZM6 7L12 10L18 7L12 4ZM1 11L12 16L23 11V14L12 19L1 14ZM3 17L12 21L21 17V20L12 24L3 20Z',
  ),
  novel: sheet + solid('M8 13L12 10L16 13L12 18Z') + face('M7 7H11V10H7Z'),
  critique: solid('M2 3H16L13 6H5V18H10L7 21H2ZM9 18L10 13L19 4L23 8L14 17ZM12 21L15 18H22V21Z'),
  article: sheet + cut('M9 9H10M9 13H16M9 16H13', 1.65),
  forum:
    solid('M1 2H18V13H11L5 18V13H1ZM4 5V10H15V5ZM20 7H23V18H20V23L13 18H9L12 15H20Z') +
    face('M4 10L15 5V10Z'),
  contest:
    solid('M2 2L7 4L21 20L19 22L4 7ZM22 2L20 7L15 12L13 9L17 4ZM3 19L8 13L11 16L5 22Z') +
    cut('M5 12L11 18M13 18L19 12') +
    facet(12, 4, 2.1),
  ranking: solid('M1 6L7 11L12 2L17 11L23 6L20 17H4ZM6 19H20L17 22H4ZM9 13L12 15L15 13L12 8Z'),
  tierlist:
    solid('M7 3H23L20 7H7ZM7 10H20L17 14H7ZM7 17H17L14 21H7Z') +
    point +
    turn(point, -90) +
    facet(4.5, 12, 2),
}
