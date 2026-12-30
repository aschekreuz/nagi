// Nagi Shio. A 24-unit grid, one ink colour. The roofs, folded corners,
// waves and small sun use solid shapes so they survive CSS alpha masks.
const line = (d: string) => '<path d="' + d + '"/>'
const ink = (d: string, opacity = 1) =>
  '<path stroke="none" fill="currentColor" opacity="' + opacity + '" d="' + d + '"/>'
const sun = (x: number, y: number, r: number) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="currentColor" stroke="none"/>'
const halo = (x: number, y: number, r: number) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>'
const star = 'M12 1.7Q13.8 10.1 22.3 12Q13.8 13.9 12 22.3Q10.3 14 1.7 12Q10.2 10.1 12 1.7Z'
const crest = 'M2.4 4.1Q12 7.6 21.6 4.1'
const square = 'M6.3 3.4H17L21 7.5V17Q21 20.6 17.5 20.6H6.3Q3 20.6 3 17V7Q3 3.4 6.3 3.4Z'
const paper =
  'M7 2.4H14L19.8 8.3V19Q19.8 21.6 17 21.6H7Q4.2 21.6 4.2 19V5Q4.2 2.4 7 2.4ZM13.8 2.9V6.4Q13.8 8.7 16 8.7H19.3'
const portrait = 'M2 20C2.7 11 15.1 11 15.8 20Q9 21.3 2 20Z'
const friend = halo(8.9, 7.1, 3.9) + line(portrait) + ink(portrait, 0.16)
const pupil = 'M2.1 12C7 3 17 3 21.9 12C17 21 7 21 2.1 12Z'
const iris = 'M14.8 9.4A3.84 3.84 0 1 1 11.3 8.2A2.28 2.28 0 0 0 14.8 9.4Z'
const pane = 'M6 4H18Q21.6 4 21.6 7.7V16.3Q21.6 20 18 20H6Q2.4 20 2.4 16.3V7.7Q2.4 4 6 4Z'
const peak = 'M3 16.8 8 11.2Q8.7 10.4 9.5 11.3L14 16M12.1 14 14.8 11.4Q15.8 10.4 16.8 11.4L21 15.8'
const medal = 'M12 2.6Q17.8 2.6 19 8L17.4 13.6 12 16.2 6.6 13.6 5 8Q6.2 2.6 12 2.6Z'
const mirror = (shape: string) => '<g transform="translate(24 0) scale(-1 1)">' + shape + '</g>'
const turn = (shape: string, a: number) =>
  '<g transform="rotate(' + a + ' 12 12)">' + shape + '</g>'
const shrink = (shape: string, x: number, y: number, s: number) =>
  '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + shape + '</g>'
const next = line('M8.4 4.9 15.6 11.3Q16.3 12 15.6 12.7L8.4 19.1')
const arrow = line('M3 12H21M14 5.3 21 12 14 18.7')
const backtrack = line('M8.5 4 2.7 9.3 8.5 14.6M3.8 9.3H14C23.8 9.3 23.3 20.2 14.4 20.2H10')
const doorway = line('M10 3.4H17Q20 3.4 20 6.5V17.5Q20 20.6 17 20.6H10')
const tray = line('M3 16.2V18.6Q3 21 5.4 21H18.6Q21 21 21 18.6V16.2')
const columns = line('M6.1 4.4V19.6M17.9 4.4V19.6M4 4.4H8.2M15.8 4.4H20M4 19.6H8.2M15.8 19.6H20')
const quote = ink(
  'M2.3 13Q2.4 6.4 10 5L10.5 7.4Q6.3 8.3 6.1 11H10V18H2.3ZM13.1 13Q13.2 6.4 20.8 5L21.3 7.4Q17.1 8.3 16.9 11H20.8V18H13.1Z',
)
const net = line('M3 7.3Q12 1.1 21 7.3L20.2 13.4Q19.6 18.6 12 21.4Q4.4 18.6 3.8 13.4Z')
const plus = line('M12 4.3V19.7M4.3 12H19.7')
const tile = 'M3 3H7.3Q10 3 10 5.7V10H5.7Q3 10 3 7.3Z'
const three = sun(3.4, 5.3, 1.45) + sun(3.4, 12, 1.45) + sun(3.4, 18.7, 1.45)
export const shio = {
  // Navigation. The sun floats between the posts of the torii.
  'shiki-gate':
    line(crest + 'M4 8Q12 10.2 20 8M7.5 6 6 21M16.5 6 18 21M3 12.3H21') + sun(12, 17, 2.45),
  home:
    line(
      'M2 10.6 10.6 3.9Q12 2.7 13.4 3.9L22 10.6M4.4 10V18Q4.4 20.6 7 20.6H17Q19.6 20.6 19.6 18V10M9.4 20V15A2.6 2.6 0 0 1 14.6 15V20',
    ) + sun(12, 9, 1.45),
  grid:
    line(tile) +
    turn(line(tile), 90) +
    turn(line(tile), 180) +
    turn(line(tile), 270) +
    ink(tile, 0.3),
  search: halo(10.4, 10.3, 7.4) + line('M16 16 21.2 21.2M6.9 10.1Q7.4 7.1 10.5 6.9'),
  panel: line(pane + 'M14.4 4V20M17.9 10V14') + ink('M14.5 4H19L21.5 6V18L19 20H14.5Z', 0.22),
  list: three + line('M8 5.3H20.7M8 12H17.6M8 18.7H20.7'),
  sort: line('M3 17 6.7 20.7 10.4 17M6.7 20V3.3M12.2 5H21M12.2 10H19M12.2 15H16.1'),
  compare:
    line('M12 2V22M8.5 4.9A7.6 7.6 0 0 0 8.5 19.1ZM15.5 4.9A7.6 7.6 0 0 1 15.5 19.1Z') +
    ink('M15 6V18Q21 17 21 12Q21 7 15 6Z', 0.32),
  swipe:
    line(
      'M2.3 7.3H21.7M6.4 3.2 2.3 7.3 6.4 11.4M17.6 3.2 21.7 7.3 17.6 11.4M4 17Q8 14 12 17T20 17',
    ) + sun(12, 20.9, 1.1),
  back: mirror(arrow),
  'arrow-up': turn(arrow, -90),
  'chevron-right': next,
  'chevron-left': mirror(next),
  'chevron-up': turn(next, -90),
  'chevron-down': turn(next, 90),
  external: line(
    'M12.8 3.6H20.4V11.2M20 4 10.7 13.3M8.3 4H6.8Q3.6 4 3.6 7.2V17.1Q3.6 20.4 7 20.4H16.8Q20 20.4 20 17.2V15.7',
  ),
  login: doorway + line('M2.5 12H14M9.5 7.5 14 12 9.5 16.5'),
  logout: mirror(doorway) + line('M10 12H21.5M17 7.5 21.5 12 17 16.5'),
  more: sun(4.7, 12, 1.9) + sun(19.3, 12, 1.9) + shrink(ink(star), 8.55, 8.55, 0.288),
  // Library. Animated frames, stitched pages, folded markers and a sun dial.
  screen:
    line(
      'M5.8 3.6Q12 2.7 18.2 3.6Q21.6 4 21.6 7.5V13.7Q21.6 17.3 18.2 17.6Q12 18.2 5.8 17.6Q2.4 17.3 2.4 13.7V7.5Q2.4 4 5.8 3.6ZM7 21Q12 20 17 21',
    ) + ink('M9.3 6.8Q9.4 6.2 10.1 6.6L16 10Q16.8 10.5 16 11L10.1 14.4Q9.3 14.8 9.3 14Z'),
  book:
    line(
      'M2.2 4.5Q7 3.5 12 6.7Q17 3.5 21.8 4.5V18.7Q17 17.7 12 20.7Q7 17.7 2.2 18.7ZM12 6.7V20.7',
    ) + ink('M15.8 5.2 19 4V12.2L17.4 11.2 15.8 13Z'),
  bookmark:
    line('M5 21.2V5.4Q5 2.8 7.6 2.8H16.4Q19 2.8 19 5.4V21.2L12 16.8Z') +
    sun(12, 8.6, 2.4) +
    ink('M5 13Q9 10.8 12 13T19 13V21L12 16.6 5 21Z', 0.21),
  play:
    line('M6.1 4.5Q6.1 2.3 8.2 3.5L20 10.8Q21.8 12 20 13.2L8.2 20.5Q6.1 21.7 6.1 19.5Z') +
    ink('M6.1 17.5 19.2 11 20.5 13 6.1 21Z', 0.3),
  pause: ink('M5 4H8L9.5 5.5V20H5ZM14.5 4H19V20H16L14.5 18.5Z'),
  repeat: line(
    'M3 10Q3.7 5.7 8.7 5.7H20.5M17 2.2 20.5 5.7 17 9.2M21 14Q20.3 18.3 15.3 18.3H3.5M7 14.8 3.5 18.3 7 21.8',
  ),
  check: line('M3 12.3 9 18.1Q9.5 18.6 10.1 17.9L21 5.4'),
  close: line('M5.5 5.5 18.5 18.5M5.5 18.5 18.5 5.5'),
  plus,
  minus: line('M4.3 12H19.7'),
  heart:
    line(
      'M12 20.8Q2.2 14.2 2.2 8.5C2.2 2.7 8.7 1.5 12 6.9C15.3 1.5 21.8 2.7 21.8 8.5Q21.8 14.2 12 20.8Z',
    ) + ink('M4.6 14Q8 11.6 12 14T19.5 14L12 21Z', 0.29),
  star:
    line('M12 2.1 15.2 8.1 22 9.4 17.3 14.6 18.2 21.2 12 18.3 5.8 21.2 6.7 14.6 2 9.4 8.8 8.1Z') +
    ink('M12 2.1V12L8.8 8.1ZM12 12 17.3 14.6 18.2 21.2ZM12 12 5.8 21.2 6.7 14.6Z', 0.46),
  sparkles:
    shrink(ink(star), -0.4, 2.4, 0.84) + shrink(ink(star), 14, 0.6, 0.39) + sun(18.7, 18.8, 1.66),
  clock: halo(12, 12, 9.45) + line('M12 6.1V12L16.6 14.6') + sun(12, 12, 1.6),
  history: line('M2.6 4V10H8.6M3.1 9.2A9.3 9.3 0 1 1 3.6 16M12 7.2V12L8.6 14.5'),
  chart: line('M3 20H21M5 16.2V11.5M11.8 16.2V7.6M18.8 16.2V9') + sun(18.8, 4.3, 2.1),
  calendar:
    line(pane + 'M7.3 2V6.7M16.7 2V6.7M2.4 9.5H21.6') + sun(8, 14.8, 2.25) + line('M13 14.8H17.4'),
  award: line(medal + 'M8 15 6 21.8 12 19 18 21.8 16 15') + shrink(ink(star), 7.35, 4.75, 0.39),
  archive:
    line(
      'M2.3 5.8 12 2.6 21.7 5.8V9.6H2.3ZM4.1 10V18.3Q4.1 21 7 21H17Q19.9 21 19.9 18.3V10M9 14Q12 16.2 15 14',
    ) + ink('M2.3 5.8 12 2.6 21.7 5.8V9.6H2.3Z', 0.17),
  // People and conversation. Kimono collars, fan-shaped envelopes, a folded flag.
  user: halo(12, 7, 4.35) + line('M3.6 20.6Q4.7 13.8 12 13.8T20.4 20.6ZM8.5 14.8 12 18 15.5 14.8'),
  users: friend + line('M15.8 4A3.7 3.7 0 0 1 15.8 11.2M17.7 14Q21.5 15.5 21.8 19.6H19.6'),
  'add-user': friend + line('M18.7 7.9V15.3M15 11.6H22.4'),
  'remove-user': friend + line('M15 11.6H22.4'),
  profile:
    line(pane + 'M5.5 16.3Q8.7 11 12 16.3M15.7 9.5H18.4M15.7 13.8H17.2') + sun(8.8, 9.6, 2.54),
  character:
    line(
      'M4 4 8.4 6Q12 4.3 15.6 6L20 4 19.4 12Q19.1 17 12 21Q4.9 17 4.6 12ZM8 10.6 10 12.1M16 10.6 14 12.1',
    ) + sun(12, 15.4, 1.15),
  bell: line(
    'M3 17C8 13.4 3 4.7 12 4.7S16 13.4 21 17Q12 18.6 3 17ZM12 2.2V4.7M10.3 20.8Q12 22 13.7 20.8',
  ),
  chat:
    line(
      'M7.5 18.8 3.9 21 4.6 16.4Q2.3 14.2 2.3 11C2.3 5.8 6.9 3 12 3S21.7 5.8 21.7 11S16.8 19.6 11.8 19.6Q9 19.6 7.5 18.8Z',
    ) + line('M7.3 11.2Q9.7 9 12 11.2T16.7 11.2'),
  mail:
    line(pane + 'M3 6.6 10.5 12.5Q12 13.8 13.5 12.5L21 6.6M3.9 18.4 9.3 12.8M20.1 18.4 14.7 12.8') +
    ink('M3 6.5 12 13 21 6.5 19.2 4H4.8Z', 0.15),
  reply: line('M10.5 4 2 11.5 10.5 18.6V14.2Q17.3 13.9 21.6 19.7Q20.7 8.6 10.5 8.6Z'),
  quote,
  flag:
    line('M4.5 21V4.4Q8 1.8 13 4.1T21 4.1L18.6 9 21 13.7Q17.7 16.1 13 13.9T4.5 14.2') +
    sun(10.3, 8.4, 2.08),
  shield: net + line('M12 8V12.3') + sun(12, 15.9, 1.25),
  ban: halo(12, 12, 9.3) + line('M5.4 5.4 18.6 18.6'),
  eye: line(pupil) + ink(iris),
  'eye-off': line(
    'M3 3 21 21M6.2 7.3Q3.9 8.7 2 12Q7.6 21 16.2 17.5M10.6 5.5Q17.3 4.6 22 12L19 15.5M9 9Q6.6 15.9 14 14.7',
  ),
  smile:
    halo(12, 12, 9.45) +
    line('M7.9 14.1Q12 19.6 16.1 14.1') +
    sun(8.5, 9.4, 1.28) +
    sun(15.5, 9.4, 1.28),
  info: halo(12, 12, 9.45) + sun(12, 7.1, 1.37) + line('M10.4 11H12V17H13.7'),
  help: halo(12, 12, 9.45) + line('M9 9A3 2.7 0 1 1 14.5 10.4Q12 12 12 13.5') + sun(12, 17, 1.4),
  // Tools and editor. A brush nib, folded paper and a small hand fan.
  settings:
    line(
      'M9.5 2.6H14.5L15.5 5.1 18 6.6 20.4 6.4 22 10.1 20.1 12 22 14 20.4 17.6 18 17.4 15.5 18.9 14.5 21.4H9.5L8.5 18.9 6 17.4 3.6 17.6 2 14 3.9 12 2 10.1 3.6 6.4 6 6.6 8.5 5.1Z',
    ) + halo(12, 12, 3.38),
  sliders: line('M3 7H6M11 7H21M3 17H13M18 17H21') + halo(8.5, 7, 2.5) + halo(15.5, 17, 2.5),
  pencil:
    line(
      'M4.5 14.3 15.7 3.1Q16.9 1.9 18.3 3.1L20.9 5.7Q22.1 7.1 20.9 8.3L9.7 19.5 2.6 21.4ZM13.7 5.5 18.5 10.3M4.5 14.3 9.7 19.5',
    ) + ink('M2.6 21.4 6.2 20.5 3.5 17.8Z'),
  trash: line(
    'M2.7 6.4Q12 5.4 21.3 6.4M8.6 5.4 9.6 2.8H14.4L15.4 5.4M5 6.8 6.2 18.6Q6.5 21.3 9.1 21.3H14.9Q17.5 21.3 17.8 18.6L19 6.8M9.7 10.1 10 17M14.3 10.1 14 17',
  ),
  pin: line('M10.5 4 14 2.3 21.7 10 20 13.5 16.8 12.3 12 17.3 6.7 12 11.7 7.2ZM9.2 14.8 2.8 21.2'),
  file: line(paper + 'M8.4 12.8H15.5M8.4 16.8H13.6'),
  'file-image': line(paper + 'M4.8 18.3 11 13.7 15.8 17.6 19.2 15.6') + sun(8.5, 9.5, 1.68),
  image:
    line(pane + peak) + sun(14.2, 8, 1.86) + ink('M3 16.8 9 11.2 12 14 15.8 11 21 16V19H3Z', 0.2),
  link: line(
    'M11.7 16.8 8.9 19.6A4.1 4.1 0 1 1 3.1 13.8L6.2 10.7Q8.7 8.2 11.3 9.9M12.3 7.2 15.1 4.4A4.1 4.1 0 0 1 20.9 10.2L17.8 13.3Q15.3 15.8 12.7 14.1M8.7 15.3 15.3 8.7',
  ),
  upload: tray + line('M12 16V2.7M6.6 8.1 12 2.7 17.4 8.1'),
  download: tray + line('M12 2.7V15.6M6.8 10.4 12 15.6 17.2 10.4'),
  undo: backtrack,
  redo: mirror(backtrack),
  code: line('M6.9 7.5 2 12 6.9 16.5M17.1 7.5 22 12 17.1 16.5M14 3 10 21'),
  'code-block': line(pane + 'M9.1 9 6.3 12 9.1 15M14.9 9 17.7 12 14.9 15'),
  spoiler: line(
    'M2.3 8.4C7.3 15.6 16.7 15.6 21.7 8.4M5.8 12 3.8 15M10.2 13.5 9.8 17M13.8 13.5 14.2 17M18.2 12 20.2 15',
  ),
  'spoiler-block': line(square + 'M6.5 12C9 8 15 8 17.5 12C15 16 9 16 6.5 12Z') + sun(12, 12, 1.7),
  font: line(
    'M2 19.8 7.4 4 12.8 19.8M4.3 14H10.5M14.2 12Q21.5 9 21.5 14.8V20M21.5 15C11.5 13 13.1 23.6 21.1 18',
  ),
  bold: ink(
    'M5.1 3.1H12.8Q18.3 3.1 18.3 7.6Q18.3 10.5 15.7 11.2Q19.6 11.8 19.6 15.8Q19.6 21 13.1 21H5.1ZM8.5 6V10.2H12.3Q15 10.2 15 8.1Q15 6 12.3 6ZM8.5 13V18H13Q16.1 18 16.1 15.5Q16.1 13 13 13Z',
  ).replace('<path', '<path fill-rule="evenodd"'),
  italic: line('M10.6 4.2H19.5M4.5 19.8H13.4M15.3 4.2 8.7 19.8'),
  underline: line('M6 3.5V10.5A6 6 0 0 0 18 10.5V3.5M4 20.5H20'),
  strike: line(
    'M17.6 6.1C14.6 2.4 6.5 2.8 6.5 7.2Q6.5 9.4 9.4 10.7M14.5 13.3Q18 14.5 18 16.7C18 21 9.5 22.4 5.7 17.8M3 12H21',
  ),
  color:
    line('M2 9Q12-1.2 22 9L12 20.5ZM8.5 5.7 12 18.7 15.5 5.7M7.5 14.2Q12 11.2 16.5 14.2') +
    ink('M7.5 14.2Q12 11.2 16.5 14.2L12 20.5Z', 0.38),
  heading: columns + line('M6.4 12H17.6'),
  // A separate sign for each Shikimori destination.
  club: line('M2 9Q12-2 22 9L12 19ZM8 6L12 19L16 6M8 21Q12 18 16 21') + sun(12, 9, 1.55),
  collection:
    line('M3 5L16 2M2 9L19 5M3 11H21V21H3Z') +
    ink('M3 16Q7 13 12 16T21 16V21H3Z', 0.26) +
    sun(15.8, 15.2, 1.7),
  novel: line(
    'M15 3H5Q3 3 3 6V18Q3 21 6 21H18V14M3 18Q4 16 6 16H8M12 12Q11 5 22 2Q21 10 12 12ZM10 15L17 8',
  ),
  critique:
    line('M2.7 21L6 10 14 5 19 10 14 18ZM14 5L17 2 22 7 19 10M3 21L9 15') + sun(10.5, 13.5, 2.2),
  article:
    line('M2 7V18Q2 21 5 21H19Q22 21 22 18V3H6V18Q6 21 4 21M10 7H18M10 12H13M10 16H17') +
    sun(17.8, 11.9, 1.55),
  forum: line('M3 17V6Q3 3 6 3H15Q18 3 18 6V10Q18 13 15 13H8ZM9 17H16L21 21V9M7 8H13'),
  contest:
    line('M6 3H18Q18 15 12 15T6 3ZM6 5H2Q2 11 7 11M18 5H22Q22 11 17 11M12 15V20M7 21Q12 19 17 21') +
    sun(12, 8, 2),
  ranking:
    line('M2 6L8 11 12 3 16 11 22 6 19 17H5ZM6 21H18') +
    ink('M4 13Q7 11 12 13T20 13L19 17H5Z', 0.33),
  tierlist:
    line('M3 3H21V21H3ZM3 9H21M3 15H21M9 3V21M13 6H18M13 12H16M13 18H14') +
    ink('M3 3H9V21H3Z', 0.25),
}

export type Glyph = keyof typeof shio
export const strokeAttrs =
  'fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"'
type Artwork = Record<Glyph, string>
export const render = (icons: Artwork, name: Glyph) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ' +
  strokeAttrs +
  '>' +
  icons[name] +
  '</svg>'
export const svg = (name: Glyph) => render(shio, name)
const url = (src: string) => 'url("data:image/svg+xml;base64,' + btoa(src) + '")'
const backgroundIcons: Record<string, Glyph> = {
  'shiki-gate': 'shiki-gate',
  'carousel-prev': 'chevron-left',
  'carousel-next': 'chevron-right',
  search: 'search',
  screen: 'screen',
  book: 'book',
  swipe: 'swipe',
  bookmark: 'bookmark',
  award: 'award',
  chat: 'chat',
}
export function iconSheet(icons: Artwork) {
  const tabs = (a: Glyph, b: Glyph) =>
    url(
      (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 30"><path fill-opacity=".16" d="M0 0H24V30L12 24 0 30ZM28 0H52V30L40 24 28 30Z"/><g ' +
        strokeAttrs +
        '>' +
        shrink(icons[a], 2.4, 2, 0.8) +
        shrink(icons[b], 30.4, 2, 0.8) +
        '</g></svg>'
      ).replaceAll('currentColor', 'black'),
    )
  return (
    'body{' +
    [
      ...(Object.keys(icons) as Glyph[]).map(
        (name) => '--pg-i-' + name + ':' + url(render(icons, name)),
      ),
      ...Object.entries(backgroundIcons).map(
        ([name, id]) =>
          '--pg-bg-' + name + ':' + url(render(icons, id).replaceAll('currentColor', '#eea5b1')),
      ),
      '--n-pair-lists:' + tabs('screen', 'book'),
      '--n-pair-people:' + tabs('users', 'club'),
      '--n-pair-time:' + tabs('clock', 'chart'),
    ].join(';') +
    '}'
  )
}
export const shioCSS = iconSheet(shio)
