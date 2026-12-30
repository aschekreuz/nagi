// Matsuri · 24-unit festival stamps. Cutouts remain transparent in CSS masks.
import type { Glyph } from './shio.ts'

const stamp = (d: string, alpha = 1) =>
  '<path stroke="none" fill="currentColor" fill-rule="evenodd" opacity="' +
  alpha +
  '" d="' +
  d +
  '"/>'
const pen = (d: string, width = 2) => '<path stroke-width="' + width + '" d="' + d + '"/>'
const bead = (x: number, y: number, r = 1.15) =>
  '<circle fill="currentColor" stroke="none" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'
const rotate = (icon: string, deg: number) =>
  '<g transform="rotate(' + deg + ' 12 12)">' + icon + '</g>'
const mirror = (icon: string) => '<g transform="translate(24 0) scale(-1 1)">' + icon + '</g>'
const pop = (x: number, y: number, s: number) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ') scale(' +
  s +
  ')">' +
  stamp('M0-5Q.9-.8 4.5 0Q.8.8 0 5Q-.9.9-4.5 0Q-.9-.9 0-5Z') +
  '</g>'
const face = (x: number, y: number) =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ')">' +
  bead(-3.6, 0) +
  bead(3.6, 0) +
  pen('M-1.7 1.6Q0 4 1.7 1.6', 1.45) +
  '</g>'
const petal = stamp('M12 10C3 5 8 0 10 1L12 3L14 1C16 0 21 5 12 10Z')
const sakura = [0, 72, 144, 216, 288].map((deg) => rotate(petal, deg)).join('')
const bolt = stamp('M7 3L20 12L7 21L10 13L6 12L10 11Z')
// A single taper instead of fletching at the tail.
const brushArrow = stamp(
  'M2 11C7 10 13 10 16 10L11 5Q10 4 11.6 3L13 2.5 22 11Q23 12 22 13L13 21.5 11 20Q10.4 19.4 11 18.7L16 14Q8 14.4 2 13.3Z',
)
const paw =
  stamp('M3 17C3 14 7 9 10 9S17 14 17 17C17 22 12 19 10 19S3 22 3 17Z') +
  bead(3, 10, 2.2) +
  bead(8, 5.8, 2.4) +
  bead(14, 6.2, 2.3) +
  bead(18, 11, 2)
const cat = 'M3 12L3 4Q3 1 6 3L10 6Q12 5.5 14 6L18 3Q21 1 21 4V12C24 24 0 24 3 12Z'
const paper = 'M3 6Q3 3 6 3H21L20 18Q20 21 17 21H3Z'
const fan = 'M1.5 9Q12-4 22.5 9L12 21Z'
const swash = stamp('M2 11L22 9L20 14L2 14Z')
const pupil = stamp('M15 8A5 5 0 1 1 10 7A2.8 2.8 0 0 0 15 8Z')
const head = pen('M2 11Q11 0 21 9L22 6M3 12Q12 25 21 11', 2.2)
const roll = stamp('M5 2H22V15L17 21H2V18L5 15ZM7 5V16L5 18H16L19 14V5Z')
const rise = stamp('M5 11L12 2L19 11L14 10L13 16H10L10 10Z')
const tray = pen('M3 16Q3 20 7 20H17Q21 20 21 16', 2.7)
const turn = stamp('M2 11L11 2L10 7Q23 7 21 19L19 21Q19 10 10 11L11 15Z') + pop(12, 18, 0.8)
// Rounded portrait with a yukata collar. Keep a clear lane for the action.
const portrait = stamp(
  'M2.3 7.3Q2.3 2.6 7 2Q9 1.9 10.7.8L10.3 2.5Q13.7 3.5 13.7 7.3C13.7 14.5 2.3 14.5 2.3 7.3ZM5 7A1 1 0 0 1 7 7V8.4A1 1 0 0 1 5 8.4ZM9 7A1 1 0 0 1 11 7V8.4A1 1 0 0 1 9 8.4ZM1 19.5Q1.7 15 5.1 14L8 17.2 10.9 14Q14.3 15 15 19.5Q15.5 21.5 13.5 21.5H2.5Q.5 21.5 1 19.5Z',
)
const bow = stamp(
  'M11 10Q3 2 2 8Q0 16 4 16L11 13L7 21L12 18L17 21L13 13L20 16Q24 16 22 8Q21 2 13 10ZM5 9L9 11L5 13ZM19 9L15 11L19 13Z',
)
const door = stamp('M3 3L16 1V5H7V19H16V23L3 21Z')
const dango = bead(5, 12, 3.2) + bead(12, 12, 3.2) + bead(19, 12, 3.2)

export const matsuri: Record<Glyph, string> = {
  // A lantern under the torii, a tiled roof, sakura and a paw-print lens.
  'shiki-gate':
    stamp('M1 1Q12 5 23 1L21 6H3ZM2 8H22V11H19L21 22H17L16 11H8L7 22H3L5 11H2Z') +
    pen('M12 6V9M6 5V9M18 5V9M12 11V13M12 18V20') +
    bead(12, 15.5, 2.7),
  home: stamp(
    'M1 11Q6 10 11 2H13Q18 10 23 11L22 14L19 13V21H5V13L2 14ZM8 12V18H11V12ZM13 12V18H16V12ZM10 8H14L12 6Z',
  ),
  grid: sakura,
  search:
    pen('M15.7 15.7L21 21', 3.8) +
    pen('M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10Z', 2.3) +
    '<g transform="translate(4 3) scale(.57)">' +
    paw +
    '</g>',
  panel: stamp('M2 3H22V21H2ZM5 6V18H12V6ZM15 6V11H19V6ZM15 13V18H19V13Z') + pop(8.5, 12, 0.8),
  list: stamp(
    'M1 5L4 2L7 5L4 8ZM9 4L22 3L20 6H9ZM1 12L4 9L7 12L4 15ZM9 11L19 10L17 13H9ZM1 19L4 16L7 19L4 22ZM9 18L22 17L20 20H9Z',
  ),
  sort: stamp('M2 14L5 15V3H9V15L12 14L7 22ZM12 3H23L20 7H12ZM12 9H20L17 13H12ZM14 15H18L14 20Z'),
  compare: stamp(
    'M2 10Q2 3 10 2V21Q2 19 2 10ZM5 11A1.4 1.4 0 1 1 7.8 11A1.4 1.4 0 1 1 5 11ZM14 2Q22 3 22 12T14 21ZM16.5 6V17Q23 11 16.5 6Z',
  ),
  swipe: stamp('M1 8L8 2V6H19L22 10H8V14ZM23 16L16 22V18H5L2 14H16V10Z'),
  back: mirror(brushArrow),
  'arrow-up': rotate(brushArrow, -90),
  'chevron-right': bolt,
  'chevron-left': mirror(bolt),
  'chevron-up': rotate(bolt, -90),
  'chevron-down': rotate(bolt, 90),
  external: stamp('M2 6H10L8 9H5V19H15V16L18 14V22H2ZM10 2H22V14L18 9L11 16L8 13L15 6Z'),
  login: mirror(door) + stamp('M1 10H9V6L16 12L9 18V14H1Z'),
  logout: door + stamp('M9 10H16V6L23 12L16 18V14H9Z'),
  more: dango + pen('M1 12H23', 1.5),
  // Neko TV, a manga spread with speed lines and a wish tag.
  screen:
    stamp(
      'M2 8L2 2Q2 0 4 2L9 5H15L20 2Q22 0 22 2V16Q22 20 18 20H6Q2 20 2 16ZM5 10V15Q5 17 7 17H17Q19 17 19 15V10Q19 8 17 8H7Q5 8 5 10Z',
    ) +
    stamp('M10 9L16 12.5L10 16Z') +
    pen('M7 19L6 21M17 19L18 21'),
  book:
    stamp('M1 3L11 5L12 7L13 5L23 3V19L13 21L12 22L11 21L1 19ZM4 7V16L10 18V8ZM14 8V18L20 16V7Z') +
    stamp('M5 9L9 10V14L5 15ZM15 10L19 8V11L15 12ZM15 14L19 13V15L15 16Z'),
  bookmark:
    stamp('M4 6L9 2H15L20 6V22L12 18L4 22ZM8 9L12 14L16 9L14 7L12 8L10 7Z') +
    pen('M12 5L16 1', 1.7),
  play: stamp('M4 2L22 12L4 22L6 15L3 12L6 9ZM9 8V16L16 12Z'),
  pause: stamp('M4 5L10 2L9 19L4 22ZM15 5L21 2L20 19L15 22Z'),
  repeat:
    stamp(
      'M1 13Q0 3 13 4V1L21 6L13 11V8Q5 7 1 13ZM23 11Q24 21 11 20V23L3 18L11 13V16Q19 17 23 11Z',
    ) + pop(12, 12, 0.5),
  check: stamp('M1 12L4 9L9 14L23 3L10 21Z'),
  close: stamp('M2 5L6 2L12 10L19 2L22 6L15 12L22 19L18 22L12 15L5 22L2 18L9 12Z'),
  plus: swash + rotate(swash, 90),
  minus: swash,
  heart: stamp(
    'M12 22Q1 15 1 8C1 1 9 1 12 6C15 1 23 1 23 8Q23 15 12 22ZM4 9L7 10L8 13L9 10L12 9L9 8L8 5L7 8Z',
  ),
  star: stamp(
    'M12 1L15.7 7L23 9L18 15L18.5 22L12 19L5.5 22L6 15L1 9L8.3 7ZM8 10L9 14L10.5 13V10ZM16 10L15 14L13.5 13V10Z',
  ),
  sparkles: pop(9, 13, 1.95) + pop(18, 5, 0.9) + pop(19, 18, 0.65),
  clock:
    pen('M20 13A8 8 0 1 1 4 13A8 8 0 1 1 20 13Z', 2.6) +
    stamp('M1 7Q1 0 8 1ZM23 7Q23 0 16 1ZM11 7H13L14 14L8 16L7 14L11 12Z'),
  history:
    stamp('M2 2L6 5Q21-4 22 12Q22 22 11 22Q4 22 2 15L7 16A6.5 6.5 0 1 0 9 8L12 11L2 12Z') +
    pen('M13 9V13L10 15'),
  chart: stamp('M2 21V14L7 12V21ZM9 21V9L14 7V21ZM16 21V12L21 10V21Z') + pop(19, 5, 0.95),
  calendar:
    stamp('M2 4H22V19L19 22H2ZM5 9V19H17L19 17V9Z') + pen('M7 2V6M17 2V6', 3) + pop(12, 14, 1),
  // Daruma with a painted brow and a wish on the belly.
  award:
    stamp(
      'M2 15C2 8 5 2 12 2S22 8 22 15Q22 22 12 22T2 15ZM5 11Q5 5 12 6Q19 5 19 11Q19 14 12 14T5 11ZM8 16L12 20L16 16Z',
    ) +
    pen('M7 8L10 9M17 8L14 9', 1.5) +
    bead(8.6, 11, 1) +
    bead(15.4, 11, 1),
  archive: stamp('M2 7L6 2H18L22 7V11H2ZM3 13H21V21H3ZM9 15L10 18H14L15 15ZM6 6V8H18V6Z'),
  // Yukata, a pair of rice cakes, a little ghost and a summer wind bell.
  user: '<g transform="translate(4 0)">' + portrait + '</g>',
  users: stamp(
    'M1 15Q1 8 8 8Q15 8 15 15Q15 20 8 20Q1 20 1 15ZM4 12V15H6V12ZM10 12V15H12V12ZM9 6Q11 3 16 3Q23 3 23 11Q23 16 17 16Q17 9 9 6ZM17 7V10H19V7Z',
  ),
  'add-user': portrait + pen('M18.6 6.8V13.2M15.4 10H21.8', 2.55),
  'remove-user': portrait + pen('M15.4 10H21.8', 2.55),
  profile:
    stamp(paper + 'M6 6V18H17L18 6Z') +
    bead(10, 10, 2.3) +
    stamp('M7 16Q10 9 13 16ZM14 8H16V13H14Z'),
  character:
    stamp(
      'M2 12C2 6 5 2 10.5 2S19 6 19 11Q19 16 22 15Q23.4 14.5 22.5 16.5C19 24 2 24.5 2 12ZM6 9.5A1.3 1.3 0 1 1 8.6 9.5V11.4A1.3 1.3 0 1 1 6 11.4ZM12.4 9.5A1.3 1.3 0 1 1 15 9.5V11.4A1.3 1.3 0 1 1 12.4 11.4ZM8 14Q10.5 18 13 14Z',
    ) + pop(20.5, 3.7, 0.65),
  bell:
    stamp('M3 13Q3 3 12 3Q21 3 21 13Q12 16 3 13ZM7 10L10 7V5Q7 6 7 10ZM10 16L16 15L14 22L9 23Z') +
    pen('M12 1V4M12 13V16'),
  chat: stamp(
    'M1 11Q1 2 12 2T23 11T12 20L5 23L6 19Q1 17 1 11ZM5 8V13L7.5 12V8ZM19 8V13L16.5 12V8ZM9 12Q12 19 15 12Z',
  ),
  mail: stamp('M2 5H22L15 11L12 9L9 11ZM1 7L8 13L11 17H13L16 13L23 7V20H1Z') + bead(12, 13, 2),
  reply: stamp('M1 12L12 2V7Q23 7 23 21Q19 14 12 15V20ZM5 12L9 14V9Z'),
  quote: stamp(
    'M2 13Q2 5 11 4L10 7Q6 8 6 11L11 10L10 18L2 19ZM13 13Q13 5 22 4L21 7Q17 8 17 11L22 10L21 18L13 19Z',
  ),
  flag: stamp(
    'M3 2L8 4Q15 1 22 5L18 10L22 16Q16 13 7 16V22H3ZM9 9L12 10L13 13L14 10L17 9L14 8L13 5L12 8Z',
  ),
  shield: stamp('M2 6L12 1L22 6L20 16L12 23L4 16ZM10 6H14L13 13H11ZM10 16L12 19L14 16L12 14Z'),
  ban: stamp('M1 12A11 11 0 1 0 23 12A11 11 0 1 0 1 12ZM5 9Q3 20 15 19ZM19 15Q21 4 9 5Z'),
  eye: head + pupil + pop(18, 5, 0.8),
  'eye-off': pen('M3 3L21 21M3 12Q9 20 15 17M9 6Q16 4 21 10L19 13', 2.5) + bead(11, 12, 3),
  smile: pen(cat) + face(12, 12) + pen('M2 15L6 14M22 15L18 14', 1.5),
  info: stamp('M2 7L7 2H17L22 7V17L17 22H7L2 17ZM10 7L12 9L14 7L12 5ZM10 11H14V18H10Z'),
  help: pen('M7 8Q7 3 12 3T17 8Q17 10 13 12L12 14', 3.5) + pop(12, 19, 0.85) + pop(4, 13, 0.65),
  // The editor shares the lettering's wedge cuts, ink splashes and ribbons.
  settings: stamp(
    'M12 5C17-2 23 5 19 10C27 13 21 21 16 18C15 25 6 24 7 17C0 20-1 10 5 9C2 3 9-1 12 5ZM8.5 12A3.5 3.5 0 1 0 15.5 12A3.5 3.5 0 1 0 8.5 12Z',
  ),
  sliders: pen('M2 7H22M2 17H22', 2.4) + stamp('M3 7L8 2L13 7L8 12ZM11 17L16 12L21 17L16 22Z'),
  pencil:
    stamp('M9 12L19 1L23 5L12 15ZM8 14L11 17Q10 23 1 22Q4 20 4 17Q4 14 8 14Z') + pop(5, 7, 0.9),
  trash: stamp(
    'M1 5L9 4L10 2H14L15 4L23 5V8H1ZM4 10H20L18 22H6ZM8 12L9 19H11L10 12ZM14 12L13 19H15L16 12Z',
  ),
  pin: stamp('M9 5L14 1L23 10L19 15L16 13L12 17L12 21L3 12H7L11 8ZM8 14L1 23L10 16Z'),
  file: roll + pen('M10 9H16M10 12H14') + stamp('M8 2H19V6H8Z'),
  'file-image': roll + stamp('M8 15L12 9L17 15Z') + bead(16, 8, 1.7),
  image: stamp('M2 3H22V21H2ZM4 6V16L10 9L14 14L17 12L20 16V6ZM7 17H13L10 14Z') + bead(16, 9, 2),
  link: rotate(bow, -42),
  upload: tray + rise,
  download: tray + '<g transform="translate(0 -5)">' + rotate(rise, 180) + '</g>',
  undo: turn,
  redo: mirror(turn),
  code: stamp(
    'M1 12L9 5L7 11L4 12L7 13L9 19ZM23 12L15 5L17 11L20 12L17 13L15 19ZM9 22L12 2H15L11 22Z',
  ),
  'code-block': stamp('M1 4H23V20H1ZM4 7V17H20V7ZM6 12L11 8L10 12L11 16ZM18 12L13 8L14 12L13 16Z'),
  spoiler: stamp('M1 6Q12 16 23 6L21 12L23 16L18 14L16 19L14 15H10L8 19L6 14L1 16L3 12Z'),
  'spoiler-block': stamp('M1 4L12 6L23 4V18L12 21L1 18ZM4 10Q12 20 20 10L17 9Q12 13 7 9Z'),
  // The kana-like stroke order of あ stands for the type menu.
  font: pen('M4 7L19 5M11 2Q7 14 12 20M16 9C6 9 0 18 5 20Q11 22 17 8M16 9C23 10 22 19 16 21', 2.35),
  bold: stamp(
    'M4 3L14 2Q24 4 17 11Q26 19 14 22H3ZM9 6V10L13 9Q16 8 13 6ZM9 14V18L14 17Q17 15 14 14Z',
  ),
  italic: stamp('M8 4L22 2L20 6L16 7L11 17H16L14 20L1 22L3 18L6 17L11 7H6Z'),
  underline: stamp(
    'M4 3L9 2L8 11Q12 17 16 11L15 3L20 2V11Q19 17 12 17Q5 17 4 11ZM2 20L22 18V22H2Z',
  ),
  strike: stamp(
    'M5 9Q4 1 18 2L20 6Q9 4 9 9ZM15 15L20 14Q21 23 5 22L3 18Q15 20 15 15ZM1 11L23 9L21 13L1 14Z',
  ),
  color: pen(fan, 2.4) + stamp('M5 6L12 20L10 4ZM14 4L12 20L19 6Z') + bead(12, 20, 2.7),
  heading: stamp('M3 4L9 2L8 11L16 9V4L21 2L20 20L15 22V13L8 15V20L3 22Z'),
  club: stamp(
    'M1 7Q12-2 23 7L14 17H10ZM7 7L11 14 10 6ZM14 6L13 14 17 7ZM5 18L12 19 19 18 17 23 12 21 7 23Z',
  ),
  collection: stamp(
    'M2 6L15 1 16 4 2 9ZM2 11L20 5 21 8 2 14ZM3 16L22 10 21 22H3ZM8 17L12 20 15 15Z',
  ),
  novel: stamp(
    'M6 2H19Q22 2 22 5V16H6Q3 18 6 19H22V22H5Q1 22 1 18V7Q1 2 6 2ZM6 5V13H8V5ZM11 5V13L15 10 19 13V5Z',
  ),
  critique:
    stamp('M1 22L5 9 14 5 19 10 15 19ZM6 18L10 15A3 3 0 1 0 9 14ZM16 4L19 1 23 5 20 8Z') +
    pop(5, 4, 0.82),
  article:
    stamp('M2 7H5V17H7V2H22V19Q22 22 19 22H5Q2 22 2 19ZM10 5V12H18V5ZM10 15V18H18V15Z') +
    bead(14, 8.5, 2),
  forum: stamp(
    'M2 3H15Q20 3 19 8Q18 14 8 14L3 18 4 13Q0 10 2 3ZM6 7V10H8V7ZM12 7V10H14V7ZM8 16Q18 16 21 9Q25 14 21 18L22 23 16 20Q9 21 8 16Z',
  ),
  contest:
    stamp('M4 3H20L17 13 12 17 7 13ZM9 7L12 12 15 7ZM9 18H15L19 22H5Z') +
    pen('M5 5H1.5Q2 11 7 12M19 5H22.5Q22 11 17 12', 2.2),
  ranking: stamp('M1 6L8 10 12 1 16 10 23 6 20 17H4ZM10 12L12 15 14 12 12 9ZM4 19H20L19 22H5Z'),
  tierlist:
    stamp(
      'M2 2H22L20 8H2ZM5 4V6H7V4ZM2 10H18L16 15H2ZM5 11.5V13.5H7V11.5ZM2 17H13L11 22H2ZM5 18.5V20.5H7V18.5Z',
    ) + pop(19, 19, 0.9),
}
