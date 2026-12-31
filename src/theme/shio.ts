// Shio · lunar tide. Broad silhouettes, cut-out crescents and tapered
// crests. All gaps are transparent so the marks work as one-colour masks.
const ink = (d: string, a = 1) =>
  '<path stroke="none" fill="currentColor" fill-rule="evenodd"' +
  (a === 1 ? '' : ' opacity="' + a + '"') +
  ' d="' +
  d +
  '"/>'
const line = (d: string, w = 2) => '<path stroke-width="' + w + '" d="' + d + '"/>'
const pearl = (x: number, y: number, r = 1.5) =>
  '<circle stroke="none" fill="currentColor" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'
const turn = (g: string, a: number) => '<g transform="rotate(' + a + ' 12 12)">' + g + '</g>'
const mirror = (g: string) => '<g transform="translate(24 0) scale(-1 1)">' + g + '</g>'
const shrink = (shape: string, x: number, y: number, s: number) =>
  '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + shape + '</g>'
const tide = ink('M1 18C8 11 14 23 23 16C17 27 8 16 1 21Z')
const glint = ink('M0-5Q.7-.8 4.5 0Q1 .5 0 5Q-.8 1-4.5 0Q-.8-.8 0-5Z')
const lunar = ink('M3-6A6.7 6.7 0 1 0 6 3A5.2 5.2 0 0 1 3-6Z')
const fin = ink('M13 2C11 7 11 12 3 19C9 19 14 14 13 9L21 15Q20 9 13 2Z')
const shoal = ink('M1 12C6 10 8 5 10 3L9 10Q19 9 23 14Q16 12 9 14L11 21Q8 19 1 12Z')
const curl = ink('M5 2Q14 5 20 12Q15 19 5 22L13 12Z') + pearl(6, 12, 1.9)
const entry = ink('M8 3Q20 1 22 5V18Q20 23 10 21L9 19H17Q19 19 19 16V7Q19 5 16 5H11Z')
const sprout = ink('M2 3C10 1 12 3 11 11C4 11 2 9 2 3Z')
const buds = (shape: string, n: number) =>
  Array.from({ length: n }, (_, i) => turn(shape, (360 * i) / n)).join('')
const bow = ink('M1 9L10 2L8 7C22 5 28 20 14 22C20 18 21 10 8 11L10 16Z')
const cover = ink(
  'M4 5Q1 8 2 17Q2 21 7 21H16Q22 21 22 16V8Q22 3 15 3H9Q6 3 4 5ZM5 9Q5 6 10 6H16Q19 6 19 9V15Q19 18 15 18H8Q5 18 5 15Z',
)
const iris =
  ink('M1 13C4 3 19 1 23 11C19 21 6 23 1 13ZM4 13Q12 21 20 11Q12 3 4 13Z') +
  shrink(lunar, 12, 12, 0.54)
const fisher = ink(
  'M3 19C5 13 11 11 14 15L17 20Q11 18 2 22ZM11 2C18 3 16 11 10 12C3 12 3 2 11 2ZM8 5Q6 9 11 10Q9 8 11 5Z',
)
const scoop = ink('M12 1C13 6 18 8 18 13A6 6 0 1 1 6 13Q6 9 12 1ZM9 11Q6 15 12 17Q10 15 9 11Z')
const paper = ink('M4 2Q11 1 15 2L21 9Q21 20 18 22H3ZM7 5L6 19H17L18 11Q12 12 13 5Z')
const ridge = ink('M3 17Q6 14 9 10L13 14L17 11L21 16Q12 20 3 17Z')
const rod = ink('M2 4H10L7 7V17L10 20H2L4 17V7ZM14 4H22L20 7V17L22 20H14L17 17V7Z')
const seal = ink('M12 1C29 1 24 22 11 22C-4 22 0 1 12 1ZM12 4C3 4 1 19 11 19C20 19 24 4 12 4Z')
const chain = ink('M1 13Q1 10 5 8L10 4Q15 1 19 5L16 7Q15 5 12 7L6 11Q3 13 6 16L4 18Z')
export const shio = {
  'shiki-gate':
    ink('M1 2Q12 6 23 2L22 6Q12 8 2 6ZM6 7L9 8L8 18L4 21ZM15 8L18 7L20 21L16 18Z') +
    line('M3 10Q12 12 21 10', 2.4) +
    pearl(12, 15.8, 2.4) +
    ink('M8 21Q12 17 17 21Z', 0.58),
  home:
    ink(
      'M1 12C7 8 9 6 12 1Q18 9 23 10Q21 12 20 12L19 19C13 20 9 13 4 18V12ZM9 11A3 3 0 1 0 15 11A3 3 0 1 0 9 11Z',
    ) + ink('M2 21Q6 16 12 19T22 20Q18 24 12 22T2 21Z'),
  grid: buds(sprout, 4),
  search:
    line('M15 5A7.6 7.6 0 1 0 17 11', 2.6) +
    ink('M14 16L17 14Q24 19 22 22Q20 24 14 16Z') +
    shrink(lunar, 10, 10, 0.64) +
    pearl(18, 7, 1.5),
  panel: cover + ink('M14 4Q11 11 13 20H16V4Z') + line('M8 9H11M8 13H10', 1.8),
  list:
    ink('M8 4Q17 2 23 5L20 7H8ZM8 11Q17 9 20 12L17 14H8ZM8 18Q17 16 22 19L19 21H8Z') +
    pearl(4, 5, 2) +
    pearl(4, 12, 2) +
    pearl(4, 19, 2),
  sort:
    ink(
      'M4 3L8 2L7 15L12 12Q10 19 5 22L1 14L4 16ZM11 4Q17 2 23 4L21 7H11ZM11 9H20L18 12H11ZM14 14H18L16 17H14Z',
    ) + pearl(19, 19),
  compare: ink(
    'M12 2C-1 0-3 20 9 22Q6 18 11 12Q17 5 12 2ZM15 2Q18 7 13 13Q8 18 12 22C26 22 26 5 15 2ZM5 8A2 2 0 1 1 9 8A2 2 0 1 1 5 8ZM15 16A2 2 0 1 1 19 16A2 2 0 1 1 15 16Z',
  ),
  swipe: ink(
    'M1 8L9 1L8 6C15 3 21 6 23 11Q14 7 8 10L9 13ZM23 16L15 23L16 18C9 21 3 18 1 13Q10 17 16 14L15 11Z',
  ),
  back: shoal + pearl(17, 17.4, 1.5),
  'arrow-up': turn(shoal, 90) + ink('M4 19Q9 23 14 20L19 18Q15 26 4 21Z', 0.7),
  'chevron-right': curl,
  'chevron-left': mirror(curl),
  'chevron-up': turn(curl, -90),
  'chevron-down': turn(curl, 90),
  external:
    line('M9 5Q3 5 3 11V16Q3 21 9 21H15Q20 21 20 15', 2.6) +
    ink('M11 3L22 2L20 13L18 8L10 16L8 13L16 6Z'),
  login: entry + shrink(mirror(shoal), -0.3, 3.8, 0.68),
  logout: mirror(entry) + shrink(mirror(shoal), 7.7, 3.8, 0.68),
  more: shrink(glint, 12, 12, 1.13) + pearl(3.6, 12, 2.25) + pearl(20.4, 12, 2.25),
  screen: cover + ink('M10 7Q15 9 17 12L9 17ZM4 23Q12 19 20 23Z'),
  book:
    ink(
      'M1 4Q8 2 12 6Q16 2 23 4L22 19Q15 18 12 22Q7 18 2 19ZM4 7L5 16L10 17V8ZM14 8V17Q16 16 19 16L20 7Z',
    ) + line('M7 10L8 11M16 11L17 10', 1.5),
  bookmark: ink(
    'M4 6Q4 2 10 2H17Q20 2 20 6L18 22L11 17L4 22ZM8 9A4.3 4.3 0 0 0 16 10Q12 11 12 6Q9 6 8 9Z',
  ),
  play: ink('M5 3Q6 1 10 3L21 10Q24 13 19 16L8 22Q4 23 4 19ZM8 7Q5 14 8 18L10 9Z'),
  pause: ink('M5 3Q9 0 10 5L9 19Q9 22 4 21ZM15 5Q15 1 20 3L19 20Q14 23 14 18Z'),
  repeat:
    ink('M2 12Q2 4 14 4V1L22 6L14 11V7Q7 6 2 12ZM22 12Q22 20 10 20V23L2 18L10 13V17Q17 18 22 12Z') +
    pearl(12, 12, 1.4),
  check: ink('M1 11Q6 11 10 16Q16 6 23 3Q17 11 12 20L9 21Z'),
  close: ink('M4 3Q9 6 12 10Q17 4 21 3L14 12Q20 17 21 21Q17 20 12 14L3 22Q4 17 10 12Q4 7 4 3Z'),
  plus: ink('M11 2L14 3L14 10L22 11L21 14H14L13 22L10 21V14L2 13L3 10H10Z'),
  minus: ink('M2 11Q13 8 22 11L20 14Q12 13 2 15Z'),
  heart:
    ink('M12 6C2-6-7 12 12 22C31 10 20-5 12 6ZM4 13C8 8 13 17 20 10Q16 17 11 15T4 13Z') +
    pearl(7, 8, 1),
  star: ink('M12 1L15 8L23 9L17 14L19 22L12 18L5 22L7 14L1 9L9 8ZM8 11Q11 18 16 12Q13 13 12 8Z'),
  sparkles: shrink(glint, 9, 13, 1.85) + shrink(glint, 18.3, 5, 0.95) + pearl(18, 18.5, 2),
  clock: seal + ink('M11 6H14L13 11L17 15L15 16L10 13Z') + pearl(7.2, 12, 1),
  history: line('M4 9A9 9 0 1 1 4.7 17', 2.4) + ink('M1 4L4 8L9 6L4 13ZM11 6H14L13 13L8 15Z'),
  chart: ink('M2 17V12L6 10V16ZM9 16V7L13 5V17ZM16 17V4L21 1V15Z') + tide,
  calendar: cover + line('M8 2V7M16 2V7M4 9H20', 2.4) + pearl(9, 13.3, 1.8) + pearl(15, 13.3, 1.25),
  award:
    shrink(seal, 2.6, 0.3, 0.78) +
    shrink(glint, 12, 9, 1) +
    ink('M5 14L3 23L10 19L12 15L14 19L21 23L19 14L12 16Z'),
  archive: ink('M2 4Q12 1 22 4L23 9H1ZM3 11H21L19 20Q10 23 5 20ZM8 13Q12 18 16 13Z'),
  user:
    shrink(fisher, 0.5, -0.4, 1.1) +
    shrink(glint, 19.5, 11, 0.85) +
    ink('M2 22Q10 17 22 20Q15 23 2 22Z', 0.53),
  users:
    shrink(fisher, -0.7, 1, 0.97) +
    ink('M14 3C24 0 25 12 17 12Q20 7 14 3ZM17 14Q22 13 23 20H18Z', 0.72),
  'add-user': shrink(fisher, 0, 2, 0.89) + line('M15 9H22M18.5 5.5V12.5', 2.6),
  'remove-user': shrink(fisher, 0, 2, 0.89) + line('M15 9H22', 2.6),
  profile: cover + shrink(fisher, 4.4, 5.5, 0.57) + line('M15 9H17M15 13H16.5', 1.7),
  character:
    ink(
      'M1 5L8 7Q12 4 16 7L23 5L21 14Q18 21 12 22Q6 21 3 14ZM5 11Q6 16 10 14ZM19 11Q18 16 14 14ZM10 17L12 19L14 17ZM12 7L10 10L12 13L14 10Z',
    ) + shrink(lunar, 12, 2.9, 0.38),
  bell: ink(
    'M2 17C8 13 2 5 11 4L12 1L14 4C22 5 16 11 22 16Q13 20 2 17ZM9 8Q6 10 8 14L11 7ZM9 20Q13 25 16 19Z',
  ),
  chat:
    ink('M5 17C-4 11 4 1 13 2C28 3 23 20 11 19L4 23ZM4 13C10 7 14 17 20 10Q17 16 11 14T4 13Z') +
    pearl(8.5, 8, 1.25) +
    pearl(14, 7, 1.6),
  mail: ink('M1 6Q9 2 23 5L22 18Q12 22 2 19ZM3 7L12 15L21 6L12 11Z') + shrink(glint, 12, 6, 0.87),
  reply: ink('M1 12L11 2L10 8Q23 6 23 20Q17 12 10 14L12 20Z') + pearl(16, 18, 1.6),
  quote: ink(
    'M1 14Q1 5 11 4Q6 7 6 11A4.4 4.4 0 1 1 1 14ZM12 14Q12 5 22 4Q17 7 17 11A4.4 4.4 0 1 1 12 14Z',
  ),
  flag:
    line('M5 4L4 22', 2.5) +
    ink('M6 4C11 0 16 8 23 3L20 14C14 17 10 10 5 15ZM10 6A4 4 0 0 0 17 11Q12 11 13 6Z'),
  shield:
    ink('M12 1Q17 5 22 5Q21 18 12 23Q3 18 2 5Q7 5 12 1ZM6 8Q7 18 16 15Q9 14 12 6Z') +
    shrink(glint, 16, 10, 0.76),
  ban: seal + line('M6 18Q12 9 19 6', 3),
  eye: iris,
  'eye-off': iris + line('M5 21L19 3', 2.8),
  smile:
    seal + pearl(8.8, 10.3, 1.4) + pearl(15.6, 10.3, 1.4) + ink('M7 13Q12 16 17 13Q12 21 7 13Z'),
  info: seal + pearl(12.6, 8, 1.6) + ink('M10 11L14 10L13 15L15 16L10 17Z'),
  help: seal + line('M9 9C10 4 19 8 13 11L12 12.6', 2.35) + pearl(11.9, 16, 1.35),
  settings:
    buds(ink('M8 7Q8 1 14 1L16 6L12 8Z'), 6) +
    line('M12 7A5 5 0 1 0 12.1 7', 2.4) +
    pearl(12, 12, 1.7),
  sliders:
    ink('M1 6L7 5L8 9H1ZM12 5L23 6L22 9H12ZM2 15H12V18L2 19ZM17 15H23L22 18H17Z') +
    line('M9 4A3 3 0 1 0 9.1 4M15 13.5A3 3 0 1 0 15.1 13.5', 2.4),
  pencil:
    ink('M9 13Q13 5 21 1L23 4Q19 11 13 16ZM11 17Q11 23 1 22C5 19 2 12 8 14Z') +
    shrink(glint, 5.8, 7.3, 0.8),
  trash: ink(
    'M2 6L9 4L10 2H15L16 4L22 5V8H2ZM4 10H20L18 21Q12 23 6 21ZM8 12L9 19H11L10 12ZM14 12L13 19H15L16 12Z',
  ),
  pin: turn(ink('M5 3Q12 1 19 3L16 6V12L21 16H13L12 23L10 16H3L8 12V6ZM10 6V12L13 6Z'), 34),
  file: paper + line('M9 15H14'),
  'file-image': paper + shrink(ridge, 4, 8, 0.62) + pearl(10, 11, 1.65),
  image: cover + ridge + pearl(14.5, 8.5, 1.85),
  link: chain + turn(chain, 180) + line('M9 14L15 10', 2.4),
  upload: shrink(turn(shoal, 90), 2, 0, 0.83) + tide,
  download: shrink(turn(shoal, -90), 2, 0, 0.83) + tide,
  undo: bow + pearl(10, 20, 1.6),
  redo: mirror(bow + pearl(10, 20, 1.6)),
  code: ink('M9 5L1 12L8 19L9 16L5 12L10 8ZM16 5L23 12L15 19L14 16L19 12L15 8ZM13 3H15L11 21H9Z'),
  'code-block': cover + line('M10 9L7 12L10 15M14 9L17 12L14 15', 2.2),
  spoiler: shrink(iris, 1.7, 0, 0.86) + tide,
  'spoiler-block': cover + shrink(iris, 5, 5, 0.58),
  font: ink('M1 20L8 3H12L18 21H14L12 16H6L4 20ZM7 13H11L9 8Z') + shrink(glint, 18.5, 7, 1),
  bold: ink('M5 3Q22-1 18 10C25 16 19 24 4 21ZM9 6V10Q18 8 9 6ZM9 13V18C18 18 18 11 9 13Z'),
  italic: ink('M9 3Q15 2 21 3L16 6L11 18L15 21Q8 22 3 21L7 18L12 6Z'),
  underline: ink('M4 3H8V10C8 14 16 14 16 9V3L20 2V9C20 18 4 18 4 10Z') + tide,
  strike: ink(
    'M6 10C1 1 18-2 20 6L17 8Q13 2 9 6L10 10ZM3 17L7 15Q10 21 15 17L14 14L18 13C24 21 8 26 3 17ZM1 11L23 9L22 12L2 14Z',
  ),
  color:
    shrink(scoop, -1, -1, 1.04) + shrink(glint, 19, 6, 0.85) + ink('M5 21Q12 23 19 20Q15 25 5 21Z'),
  heading: rod + line('M6 13Q11 10 18 12', 2.7),
  club:
    ink(
      'M1 14Q1 5 12 2Q23 5 23 14L15 17L12 22L9 17ZM5 10L10 15L7 8ZM11 6L12 14L14 6ZM14 15L20 10L17 8Z',
    ) + pearl(12, 17, 1.6),
  collection: ink(
    'M2 7L12 2L22 7L12 12ZM1 12L4 10L12 14L20 10L23 12L12 18ZM1 17L4 16L12 20L20 16L23 17L12 23Z',
  ),
  novel: paper + shrink(lunar, 11, 13, 0.63) + shrink(glint, 14.4, 12, 0.48),
  critique:
    ink('M2 3L17 1L13 6H5V18L10 19L5 23L6 21H2Z') +
    shrink(fin, 4, 3, 0.91) +
    line('M10 20L19 11', 2.2),
  article: paper + line('M9 9H11M9 12H15M9 15H13', 1.7),
  forum: ink(
    'M3 15C-4 10 4 1 12 2C24 4 17 16 9 15L2 19ZM6 7L5 10L14 9L15 7ZM20 8C27 12 22 18 20 18L21 23L14 20L8 19Q19 17 20 8Z',
  ),
  contest:
    ink('M1 2L6 4L20 19L18 21L3 7ZM23 2L21 7L15 12L13 10L18 4ZM10 15L5 21L3 19L8 13Z') +
    line('M14 19L20 13M4 13L10 19', 2.25) +
    pearl(12, 4, 2),
  ranking: ink(
    'M1 7L7 12L12 2L17 12L23 7L20 17Q12 15 4 17ZM5 19Q12 17 19 19V22H5ZM12 9L10 12L12 14L14 12Z',
  ),
  tierlist: ink(
    'M2 3H22V8H2ZM2 10H18L16 15H2ZM2 17H13L10 22H2ZM5 5V7H7V5ZM5 12V14H7V12ZM5 19V21H7V19Z',
  ),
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
