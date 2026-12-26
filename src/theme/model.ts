import { luminance, contrast, mix } from './color.ts'
import { validOrder } from './rows.ts'
export const colors = {
  page: 'Страница',
  card: 'Карточки',
  header: 'Шапка профиля',
  text: 'Текст',
  muted: 'Подписи',
  accent: 'Акцент',
  positive: 'Просмотрено',
  alt: 'В планах',
  alert: 'Брошено',
  score: 'Оценки',
}
export type Color = keyof typeof colors
export const keys = Object.keys(colors) as Color[]
export const blocks = {
  about: 'Обо мне',
  comments: 'Комментарии',
  homeHot: 'Темы дня',
  homeShows: 'Сейчас на экранах',
  homeSections: 'Навигация и список',
  homeNews: 'Новости',
  homeCommunity: 'Контент и обсуждения',
  homeUpdates: 'Обновления аниме',
  stats: 'Статистика списков',
  history: 'История',
  activity: 'График активности',
  lifetime: 'Время за аниме и мангой',
  friends: 'Друзья',
  clubs: 'Клубы',
  favorites: 'Избранное',
  achievements: 'Достижения',
  listScores: 'Оценки',
  listNotes: 'Заметки',
  titleDescription: 'Описание',
  titleCast: 'Персонажи',
  titleReviews: 'Отзывы',
  recoGenres: 'Фильтр жанров',
  recoHints: 'Подсказки к действиям',
  horizon: 'Пейзаж Nagi',
  motion: 'Анимации',
  sticky: 'Закрепить меню на компьютере',
}
export const ranges = {
  radius: [0, 24],
  avatarSize: [56, 112],
  height: [96, 300],
  position: [0, 100],
  mobileY: [0, 100],
  coverGradient: [0, 100],
  coverDim: [0, 100],
  gap: [8, 28],
  feedHeight: [320, 1200],
  hideAnime: [0, 31],
  hideManga: [0, 31],
} as const
export const options = {
  font: [
    'Manrope',
    'Onest',
    'Golos Text',
    'Inter',
    'Commissioner',
    'Nunito Sans',
    'Source Serif 4',
    'Системный',
    'Georgia',
  ],
  coverFit: ['Заполнить', 'Вместить'],
  homeSize: ['Мелкие', 'Средние', 'Крупные'],
  shape: ['Круг', 'Квадрат'],
  listMode: ['Авто', 'Таблица', 'Плитки'],
  historyMode: ['С обложками', 'Только текст', 'Хронология'],
  contacts: ['Вместе', 'Раздельно'],
  socialMode: ['С именами', 'Аватары', 'Портреты', 'Список'],
  clubMode: ['Как друзья', 'С именами', 'Аватары', 'Портреты', 'Список'],
  extrasMode: ['По шаблону', 'Ссылки', 'Карточки'],
  menuLabels: ['Подложка', 'Линия'],
  searchMode: ['Сбоку', 'В меню'],
  grouping: ['Вкладки', 'Два списка'],
} as const
export type Settings = Record<Color, string> &
  Record<keyof typeof ranges, number> &
  Record<keyof typeof blocks, boolean> & {
    [K in keyof typeof options]: (typeof options)[K][number]
  } & {
    scheme: string
    cover: string
    coverData: string
    order: string
    mobileOrder: string
    generated: string
    partner: string
  }

export const statuses = [
  { type: 'planned', anime: 'Запланировано', manga: 'Запланировано' },
  { type: 'watching', anime: 'Смотрю', manga: 'Читаю' },
  { type: 'completed', anime: 'Просмотрено', manga: 'Прочитано' },
  { type: 'on_hold', anime: 'Отложено', manga: 'Отложено' },
  { type: 'dropped', anime: 'Брошено', manga: 'Брошено' },
] as const
export function statsShown(s: Settings) {
  return s.stats && (s.hideAnime !== 31 || s.hideManga !== 31)
}
type Scheme = Record<Color, string> & { scheme: string }
export const families = [
  ['Сакура', '#eea5b1', '#983c58'],
  ['Сумерки', '#bcaaf1', '#6545a0'],
  ['Лёд', '#97c3f4', '#295c99'],
  ['Мята', '#87d5bc', '#156551'],
  ['Янтарь', '#e6b778', '#875219'],
  ['Вишня', '#f18c9a', '#a62c46'],
  ['Прибой', '#75ccdf', '#12627b'],
  ['Хвоя', '#adc992', '#43652f'],
  ['Лён', '#d6bba1', '#805236'],
  ['Графит', '#bfc9d7', '#465767'],
  ['Ирис', '#dfaaf1', '#843d89'],
  ['Терракота', '#f3ac8e', '#984327'],
] as const
// Art-directed palettes use their own paper, ink and status colours.
const editions: Record<string, [string, string]> = {
  Маскот: [
    '0d0e10 1c1e22 24272d f7f8fb b6bbc5 64e6e2 bddacc b9bfe2 f2a9ac f5d3a0',
    'eff1f4 ffffff e0e7eb 17181d 4e5660 006865 35614e 534985 993550 7a4e1b',
  ],
  Киото: [
    '171314 251f20 312425 fff3e1 cab9ae ff9d87 b6d3ac cfb2e3 f29aa8 f9cf85',
    'f6f0e5 fffbf2 eee1ce 31231b 625448 9c372b 346044 5c5084 903354 77460d',
  ],
  Орбита: [
    '0c1020 161c31 202742 f4f6ff b4bdd5 adb6ff 81ddce e5b6ed f599ad f2d29a',
    'eff1fb fcfcff e0e4f6 151934 515773 494ba6 166261 773a82 963550 794720',
  ],
}
// Accents change, neutral surfaces and semantic status colors remain distinct.
export function makeScheme(scheme: string, seed: string, light: boolean): Scheme {
  const neutral = scheme === 'Сакура' || scheme === 'Из обложки' || scheme === 'Генератор'
  const page = light
    ? neutral
      ? '#f3f4f6'
      : mix('#f3f4f6', seed, 0.018)
    : neutral
      ? '#101013'
      : mix('#101013', seed, 0.012)
  const card = light ? '#ffffff' : neutral ? '#19191e' : mix('#19191e', seed, 0.024)
  const header =
    scheme === 'Сакура' && !light
      ? '#211b24'
      : mix(light ? '#eaebef' : '#1c1c22', seed, light ? 0.07 : 0.063)
  const text = light ? '#23232c' : '#f2eeee'
  let accent = seed
  for (let i = 1; i <= 100 && [page, card, header].some((bg) => contrast(accent, bg) < 4.7); i++)
    accent = mix(seed, text, i / 100)
  return {
    scheme,
    accent,
    page,
    card,
    header,
    text,
    ...(light
      ? {
          muted: '#5b5e6d',
          positive: '#286854',
          alt: '#645192',
          alert: '#993b51',
          score: '#80521f',
        }
      : {
          muted: '#b8b2ba',
          positive: '#b1ccbf',
          alt: '#c2b6d5',
          alert: '#e7a2ad',
          score: '#e7bfbb',
        }),
  }
}
export const schemes = [
  ...families.flatMap(([n, d, l]) => [makeScheme(n, d, false), makeScheme(n, l, true)]),
  ...Object.entries(editions).flatMap(([name, pair]) =>
    pair.map((value) => unpack(value.replaceAll(' ', ''), name)),
  ),
]
export const isLight = (s: Pick<Settings, 'page'>) => luminance(s.page) > 0.45
export const customName = 'Генератор'
export const pack = (theme: Record<Color, string>) => keys.map((k) => theme[k].slice(1)).join('')
export function fromSeed(seed: string, light: boolean) {
  const one = makeScheme(customName, seed, light),
    two = makeScheme(customName, seed, !light)
  return { ...one, generated: pack(one), partner: pack(two) }
}
const author = {
  hideAnime: 0,
  hideManga: 0,
  searchMode: 'Сбоку',
  grouping: 'Вкладки',
  menuLabels: 'Подложка',
  contacts: 'Вместе',
  feedHeight: 820,
  height: 208,
  avatarSize: 112,
  gap: 20,
  historyMode: 'С обложками',
  socialMode: 'С именами',
  clubMode: 'Как друзья',
  extrasMode: 'По шаблону',
} as const
export const defaults: Settings = {
  ...(Object.fromEntries(Object.keys(blocks).map((k) => [k, k !== 'sticky'])) as Record<
    keyof typeof blocks,
    boolean
  >),
  ...author,
  ...schemes[0],
  shape: 'Круг',
  font: 'Manrope',
  radius: 15,
  listMode: 'Авто',
  cover: '',
  coverData: '',
  coverFit: 'Заполнить',
  homeSize: 'Средние',
  order: '',
  mobileOrder: '',
  generated: '',
  partner: '',
  position: 50,
  mobileY: 50,
  coverGradient: 91,
  coverDim: 33,
}
export const generatedName = 'Из обложки'
export function unpack(generated: string, scheme = generatedName): Scheme {
  return {
    scheme,
    ...Object.fromEntries(keys.map((k, i) => [k, '#' + generated.slice(i * 6, i * 6 + 6)])),
  } as Scheme
}
export function schemeOf(s: Settings) {
  if ([generatedName, customName].includes(s.scheme) && s.generated)
    return unpack(s.generated, s.scheme)
  return schemes.find((t) => t.scheme === s.scheme && isLight(t) === isLight(s)) ?? schemes[0]
}
export function customColors(s: Settings) {
  const p = schemeOf(s)
  return keys.some((k) => s[k] !== p[k])
}

export function normalizeURL(raw: string) {
  if (!raw.trim()) return ''
  const url = new URL(raw.trim())
  if (url.protocol !== 'https:' || url.password || url.username || raw.length > 2048)
    throw Error('Нужна прямая HTTPS-ссылка')
  return url.href.replaceAll('*', '%2A').replaceAll("'", '%27')
}
export function parseSettings(raw: string): Settings {
  let o = JSON.parse(raw)
  // Mori 1 used the palette name as the layout identifier.
  if (o && !o.scheme && schemes.slice(1).some((p) => p.scheme === o.template)) {
    o = {
      ...defaults,
      ...o,
      scheme: o.template,
      extrasMode: 'Карточки',

      searchMode: 'В меню',
    }
  }
  if (!o) throw Error()
  if (typeof o !== 'object') throw Error()
  if (o.historyMode === 'Компактно') o.historyMode = defaults.historyMode
  if (o.socialMode === 'Компактно') o.socialMode = defaults.socialMode
  if (o.hideAnime === undefined) o.hideAnime = 0
  if (o.hideManga === undefined) o.hideManga = 0
  if (o.grouping === undefined) o.grouping = o.template === 'Оригинал' ? 'Вкладки' : 'Два списка'
  if (o.menuLabels === undefined) o.menuLabels = defaults.menuLabels
  if (o.feedHeight === undefined || (o.contacts === undefined && o.feedHeight === 540))
    o.feedHeight = defaults.feedHeight
  if (o.contacts === undefined) o.contacts = defaults.contacts
  if (o.partner === undefined) o.partner = ''
  if (typeof o.partner !== 'string' || (o.partner && !/^[a-f0-9]{60}$/i.test(o.partner)))
    throw Error()

  if (o.listMode === 'Как в v45') o.listMode = 'Авто'
  if (o.scheme === 'Перигей') o.scheme = 'Сакура'
  for (const key of [
    'about',
    'comments',
    'homeHot',
    'homeShows',
    'homeSections',
    'homeNews',
    'homeCommunity',
    'homeUpdates',
    'homeSize',
    'horizon',
    'coverFit',
    'clubMode',
    'coverGradient',
    'coverDim',
  ] as const)
    if (o[key] === undefined) o[key] = defaults[key]
  for (const key of ['order', 'mobileOrder'])
    if (
      typeof o[key] === 'string' &&
      o[key].split(',').length === 7 &&
      !o[key].includes('comments')
    )
      o[key] += ',comments'
  const { order = '', mobileOrder = '', generated = '' } = o
  if (
    !validOrder(order) ||
    !validOrder(mobileOrder) ||
    typeof generated !== 'string' ||
    (generated && !/^[a-f0-9]{60}$/i.test(generated))
  )
    throw Error()
  if (
    !(generated && [generatedName, customName].includes(o.scheme)) &&
    !schemes.some((p) => p.scheme === o.scheme)
  )
    throw Error()
  const s = { ...defaults, order, mobileOrder, generated, partner: o.partner, scheme: o.scheme }
  if (typeof o.cover !== 'string') throw Error()
  s.cover = normalizeURL(o.cover)
  if (o.coverData !== undefined) {
    if (
      typeof o.coverData !== 'string' ||
      (o.coverData &&
        (o.coverData.length > 245000 ||
          !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(o.coverData)))
    )
      throw Error()
    s.coverData = o.coverData
  }
  for (const k of keys) {
    if (typeof o[k] !== 'string' || !/^#[a-f0-9]{6}$/i.test(o[k])) throw Error()
    s[k] = o[k]
  }
  for (const k of Object.keys(blocks) as (keyof typeof blocks)[]) {
    if (typeof o[k] !== 'boolean') throw Error()
    s[k] = o[k]
  }
  for (const k of Object.keys(ranges) as (keyof typeof ranges)[]) {
    if (!Number.isInteger(o[k]) || o[k] < ranges[k][0] || o[k] > ranges[k][1]) throw Error()
    s[k] = o[k]
  }
  for (const k of Object.keys(options) as (keyof typeof options)[]) {
    if (!(options[k] as readonly string[]).includes(o[k])) throw Error()
    Object.assign(s, { [k]: o[k] })
  }
  return s
}
export function restoreSettings(text: string) {
  const raw = text.trim()
  const settings = raw.match(/\/\* (?:Mori:[1234]|Nagi:[12]) (\{[^\r\n]*\}) \*\/$/)?.[1]
  if (!settings) return parseSettings(raw)
  if (!settings.includes('"coverData":"@embedded"')) return parseSettings(settings)
  const jpeg = raw.match(
    /(?:background-image|--profile-cover):url\("(data:image\/jpeg;base64,[A-Za-z0-9+/]+=*)"\)(?:!important)?;/,
  )?.[1]
  if (!jpeg) throw Error()
  return parseSettings(settings.replace('"coverData":"@embedded"', '"coverData":"' + jpeg + '"'))
}
