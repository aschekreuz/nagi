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
  activity: 'Время и график активности',
  friends: 'Друзья',
  clubs: 'Клубы',
  favorites: 'Избранное',
  achievements: 'Достижения',
  gradientEnabled: 'Градиент под именем',
  avatarFrame: 'Рамка аватара',
  horizon: 'Иллюстрация Nagi',
  coverMotion: 'Анимация обложки',
  glass: 'Эффект стекла',
  motion: 'Анимации',
  sticky: 'Закрепить меню на компьютере',
}
export const ranges = {
  titleWeight: [350, 800],
  radius: [0, 24],
  height: [96, 300],
  position: [0, 100],
  mobileY: [0, 100],
  mobileHeight: [128, 260],
  coverGradient: [68, 96],
  coverDim: [0, 55],
  gap: [8, 28],
  feedHeight: [320, 1200],
} as const
export const avatarShapes = {
  Круг: '50%',
  'Скруглённый квадрат': '27%',
  Квадрат: '5%',
} as const
export const sceneGroups = {
  Пейзажи: ['Тории', 'Фудзи', 'Волна', 'Пагода'],
  'Город и сеть': ['Ночной эфир', 'Нэко-сеть', 'Линия ночи', 'Кои'],
} as const
export const options = {
  iconSet: ['Shio', 'Kiriko', 'Matsuri', 'Yomi'],
  textFace: ['Nagi Sora', 'Nagi Kairo', 'Nagi Mochi', 'Nagi Nami', 'Nagi Kaku', 'Manrope'],
  titleFace: [
    'Nagi Kaku',
    'Nagi Fude',
    'Nagi Kairo',
    'Nagi Raijin',
    'Nagi Mochi',
    'Nagi Sora',
    'Nagi Tsuki',
    'Nagi Nami',
    'Manrope',
  ],
  shape: Object.keys(avatarShapes) as (keyof typeof avatarShapes)[],
  coverTone: ['Затемнение', 'Осветление'],
  activityMode: ['Орбитальная траектория', 'Двойной контур'],
  historyMode: ['С обложками', 'Только текст', 'Хронология'],
  socialMode: ['С именами', 'Аватары', 'Список'],
  extrasMode: ['Ссылки', 'Карточки'],
  menuLabels: ['Подложка', 'Линия'],
  searchMode: ['Сбоку', 'В меню'],
  sumiCover: ['По основе', 'Включить', 'Выключить'],
  profileActions: ['Тандзаку', 'Ханко'],
  ornament: ['Волны', 'Звёзды', 'Лепестки', 'Бамбук', 'Туман', 'Журавли'],
  sumiDecor: ['По основе', 'Включить', 'Выключить'],
  landscape: ['По основе', ...sceneGroups.Пейзажи, ...sceneGroups['Город и сеть']],
  base: ['Классика', 'Суми', 'Тушь', 'По схеме'],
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
type Scheme = Record<Color, string> & { scheme: string }
// Each pair specifies the three surfaces, ink, caption and all semantic accents.
const editions: Record<string, [string, string]> = {
  Сакура: [
    '101013 19191e 211b24 f2eeee b8b2ba eea5b1 b1ccbf c2b6d5 e7a2ad e7bfbb',
    'f3f4f6 ffffff f0e8ed 23232c 5b5e6d 983c58 286854 645192 993b51 80521f',
  ],
  Сумерки: [
    '13121c 1e1d2b 262438 f4f2ff b7b5ca bcaaf1 97d4eb fbb98b f79aa9 f6d79d',
    'f0eff9 fcfbff e5e2f4 201d33 57546b 6545a0 225d78 934724 9b2949 80501a',
  ],
  Лёд: [
    '030609 11171b 1c2429 ffffff bbc5cb f9fcff a7bac5 d1d9df e1b9be f1f4f5',
    'e8edf0 ffffff dce4e9 060b10 46515b 09131b 445567 303840 702d3f 252e37',
  ],
  Мята: [
    '0c1514 152422 1e302d edfff7 abc6be 87d5bc f2cd90 92c9fc f59c9d f7d4a2',
    'edf6f1 fbfffc dbeee4 142921 425c51 156551 83511e 325788 942c43 744621',
  ],
  Янтарь: [
    '181510 242019 322a20 fcf4e8 c2b9a8 f4bd64 9bd6ce ddc5fb f8a4a3 f1d389',
    'f8f2e8 fffefa eee3cf 302715 635741 875219 1a6055 5a4982 923e3b 76440e',
  ],
  Вишня: [
    '190e15 281822 361d27 fff1f4 d0b2bd ff839c b7da9c ffcc86 ffb1ab f6c490',
    'fff0f2 fffbfc f5dfe6 331322 674450 a62c46 455f20 8b490e 912634 83460f',
  ],
  Прибой: [
    '08131d 102331 142e3f e8f8ff adc9da 70d4ec a4ebbf ffaa91 fca6bf fdd195',
    'eaf3f9 f9fdff d8e8f4 122436 44586d 12627b 27623e 943d29 913555 75430d',
  ],
  Хвоя: [
    '101810 1a241b 233225 f4f8e9 b4c7b7 b9dd89 7ed7be f3bba4 f6aaa5 fadc90',
    'eff4e8 fcfff9 e3ecdb 202b18 4b5c45 43652f 16625d 8e4430 943337 72511b',
  ],
  Лён: [
    '171514 24201e 2d2a27 f8f3ed cabcb2 e9c6a3 accdb6 b1c5e1 f1a5a4 ebca94',
    'f4f0e9 fefdf9 eae3d8 261f19 605348 805236 355f49 375772 973e39 6e4a16',
  ],
  Графит: [
    '000000 101010 1b1b1b ffffff c7c7c7 ffffff d0d0d0 aaaaaa f2aeae e0e0e0',
    'f0f0f0 ffffff e4e4e4 000000 434343 000000 282828 555555 7c2538 202020',
  ],
  Ирис: [
    '18111c 241a2c 30213b fbf0ff cbb5d6 e8a5fc 94ddd6 f4cf78 f8a6b0 f7d9ae',
    'f7effa fffbff eedff4 271832 654c6e 843d89 1d605f 805316 93344e 755110',
  ],
  Терракота: [
    '1c1310 2b1d19 382720 fff2eb d3b5a8 ffab85 a9d5a4 aecbff ff989a f9cd84',
    'faf0eb fffbf9 f1e0d6 361f14 664d41 984327 405f34 335687 942f45 7b4514',
  ],
  Полюс: [
    '090e17 141d2a 19283c f5f8ff b6c3d7 6eebdb cedd70 a3b2ff ff989d f7cb89',
    'ecf2fa ffffff dfe8f3 111729 465572 00645e 506100 3d49a3 9f3045 754612',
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
const originals = Object.entries(editions).flatMap(([name, pair]) =>
  pair.map((value) => unpack(value.replaceAll(' ', ''), name)),
)
export const isLight = (s: Pick<Settings, 'page'>) => luminance(s.page) > 0.45
// Keep 2.9.1 surface tints independent of subsequent accent changes.
const classicSeeds = [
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
// A base controls surfaces and typography only. Accents remain the user's own.
export function surfacesFor(p: Scheme, base: Settings['base']) {
  const light = isLight(p)
  const { scheme, accent } = p
  const native = originals.find((t) => t.scheme === scheme && isLight(t) === light) ?? p
  const tint = classicSeeds.find(([name]) => name === scheme)?.[light ? 2 : 1] ?? accent
  const { page, card, header, text, muted } =
    base === 'По схеме' ? native : makeScheme(scheme, tint, light)
  if (base === 'Тушь')
    return light
      ? { page: '#eeeeee', card: '#ffffff', header: '#e5e5e5', text: '#000000', muted: '#4a4a4a' }
      : { page: '#000000', card: '#101010', header: '#1c1c1c', text: '#ffffff', muted: '#bcbcbc' }
  if (base === 'Суми')
    return light
      ? {
          page: '#ede8dc',
          card: '#fcf9f0',
          header: mix('#f6efdf', accent, 0.055),
          text: '#1a292a',
          muted: '#555951',
        }
      : {
          page: '#0c1316',
          card: '#192327',
          header: mix('#1c2a2e', accent, 0.045),
          text: '#faf3e4',
          muted: '#b9c4bf',
        }
  return { page, card, header, text, muted }
}
export function withBase<T extends Scheme>(p: T, base: Settings['base']) {
  return { ...p, ...surfacesFor(p, base) }
}
export const schemes = originals.map((p) => withBase(p, 'Классика'))
export const customName = 'Генератор'
export const pack = (theme: Record<Color, string>) => keys.map((k) => theme[k].slice(1)).join('')
export function fromSeed(seed: string, light: boolean) {
  const one = makeScheme(customName, seed, light),
    two = makeScheme(customName, seed, !light)
  return { ...one, generated: pack(one), partner: pack(two) }
}
const author = {
  iconSet: 'Shio',
  textFace: 'Nagi Sora',
  titleFace: 'Nagi Kaku',
  titleWeight: 610,
  searchMode: 'Сбоку',
  base: 'Классика',
  sumiCover: 'По основе',
  profileActions: 'Тандзаку',
  ornament: 'Волны',
  sumiDecor: 'По основе',
  landscape: 'По основе',
  menuLabels: 'Подложка',
  feedHeight: 820,
  height: 208,
  gap: 20,
  activityMode: 'Орбитальная траектория',
  historyMode: 'С обложками',
  socialMode: 'С именами',
  extrasMode: 'Ссылки',
} as const
export const defaults: Settings = {
  ...(Object.fromEntries(Object.keys(blocks).map((k) => [k, k !== 'sticky'])) as Record<
    keyof typeof blocks,
    boolean
  >),
  ...author,
  avatarFrame: false,
  ...schemes[0],
  shape: 'Круг',
  mobileHeight: 160,
  coverTone: 'Затемнение',
  radius: 15,
  cover: '',
  coverData: '',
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
    return withBase(unpack(s.generated, s.scheme), s.base)
  return withBase(
    schemes.find((t) => t.scheme === s.scheme && isLight(t) === isLight(s)) ?? schemes[0],
    s.base,
  )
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
  if (o.landscape === 'Энсо') o.landscape = 'Ночной эфир'
  if (o.landscape === 'Кицунэ') o.landscape = 'Линия ночи'
  if (o.landscape === 'Письмо весны') o.landscape = 'Кои'
  if (o.landscape === 'Чайный дух') o.landscape = 'Нэко-сеть'
  if (o.landscape === 'Маяк') o.landscape = 'Волна'
  if (o.landscape === 'Ночной город') o.landscape = 'Пагода'
  if (o.historyMode === 'Компактно') o.historyMode = defaults.historyMode
  if (o.socialMode === 'Компактно') o.socialMode = defaults.socialMode
  // Keep old saves usable without restoring retired presentation options.
  if (['Арка', 'Лепесток', 'Капля'].includes(o.shape)) o.shape = defaults.shape
  if (o.activity === false && o.lifetime === true) o.activity = true
  if (o.menuLabels === undefined) o.menuLabels = defaults.menuLabels
  if (
    o.feedHeight === undefined ||
    (o.contacts === undefined && o.mobileHeight === undefined && o.feedHeight === 540)
  )
    o.feedHeight = defaults.feedHeight
  if (o.extrasMode === 'По шаблону') o.extrasMode = 'Ссылки'
  if (o.socialMode === 'Портреты') o.socialMode = 'С именами'
  // Old saves had separate modes. Keep the visible collection's choice.
  if (o.friends === false && o.clubs && ['Аватары', 'Список', 'С именами'].includes(o.clubMode))
    o.socialMode = o.clubMode
  if (o.base === undefined || o.base === 'Стандартная') {
    // Old exports stored the actual colours, without a separate base name.
    const native = originals.find(
      (p) => p.scheme === o.scheme && p.page === o.page && p.card === o.card,
    )
    o.base =
      native && o.scheme !== 'Сакура'
        ? 'По схеме'
        : o.page === '#000000' || o.page === '#eeeeee'
          ? 'Тушь'
          : defaults.base
  }
  if (o.scheme === 'Маскот') o.scheme = 'Полюс'
  if (
    o.gradientEnabled === undefined &&
    Number.isInteger(o.coverGradient) &&
    o.coverGradient >= 0 &&
    o.coverGradient <= 100
  ) {
    o.gradientEnabled = o.coverGradient !== 0
    o.coverGradient = Math.min(96, Math.max(68, o.coverGradient || defaults.coverGradient))
  }
  if (o.coverTone === undefined && Number.isInteger(o.coverDim) && o.coverDim <= 100)
    o.coverDim = Math.min(55, o.coverDim)
  if (o.partner === undefined) o.partner = ''
  if (typeof o.partner !== 'string' || (o.partner && !/^[a-f0-9]{60}$/i.test(o.partner)))
    throw Error()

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
    'mobileHeight',
    'iconSet',
    'textFace',
    'titleFace',
    'titleWeight',
    'avatarFrame',
    'gradientEnabled',
    'horizon',
    'coverMotion',
    'glass',
    'landscape',
    'sumiCover',
    'sumiDecor',
    'profileActions',
    'ornament',
    'coverTone',
    'activityMode',
    'coverGradient',
    'coverDim',
  ] as const)
    if (o[key] === undefined) o[key] = defaults[key]
  for (const key of ['order', 'mobileOrder']) {
    if (
      typeof o[key] === 'string' &&
      o[key].split(',').length === 7 &&
      !o[key].includes('comments')
    )
      o[key] += ',comments'
    if (typeof o[key] === 'string') o[key] = o[key].replace(/(^|,)social(?=,|$)/, '$1friends,clubs')
  }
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
  // Only migrate the complete original Sumi surface set. Custom colours
  // and the five accent roles belong to the saved project.
  if (s.base === 'Суми') {
    const old = isLight(s)
      ? ['#e9e9eb', '#fdfdfd', mix('#e3e3e5', s.accent, 0.04), '#131316', '#4d4d56']
      : ['#0c0c0e', '#1b1b1f', mix('#27272d', s.accent, 0.045), '#fafafc', '#bebec6']
    if ([s.page, s.card, s.header, s.text, s.muted].every((c, i) => c === old[i]))
      Object.assign(s, surfacesFor(s, s.base))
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

export function sumiEnabled(s: Settings, key: 'sumiDecor' | 'sumiCover') {
  return s[key] === 'По основе' ? s.base === 'Суми' : s[key] === 'Включить'
}
