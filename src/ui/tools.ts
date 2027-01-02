import {
  House,
  LayoutTemplate,
  Palette,
  Image,
  UserRound,
  PanelsTopLeft,
  ALargeSmall,
  Library,
  Menu,
  Clapperboard,
  Sparkles,
  ListVideo,
} from 'lucide-react'
export const tools = {
  palette: ['Цветовая схема', Palette],
  typography: ['Шрифты и иконки', ALargeSmall],
  appearance: ['Карточки и анимации', PanelsTopLeft],
  decor: ['Узоры Суми', Sparkles],
  layouts: ['Макет и отступы', LayoutTemplate],
  cover: ['Обложка', Image],
  avatar: ['Аватар и действия', UserRound],
  blocks: ['Блоки профиля', PanelsTopLeft],
  interface: ['Меню и поиск', Menu],
  home: ['Главная страница', House],
} as const
export type Tool = keyof typeof tools | 'closed'
export const primary = {
  profile: ['Профиль', UserRound, 'p-profiles p-profiles-show', 'profiles_show'],
  list: ['Список', ListVideo, 'p-profiles p-user_rates p-user_rates-index', 'user_rates_index'],
  title: ['Тайтл', Clapperboard, 'p-db_entries-show p-animes-show', 'animes_show'],
  reco: ['Рекомендации', Sparkles, 'p-recommendations', 'recommendations_index'],
  home: ['Главная', House, 'p-dashboards p-dashboards-show', 'dashboards_show'],
} as const
function section(label: string, body: string, id = body.replaceAll('-', '_')) {
  return [label, Library, 'p-' + body, id] as const
}
export const pages = {
  ...primary,
  anime: section('Аниме', 'animes-index'),
  top: section('Топ', 'animes-top'),
  manga: section('Манга', 'mangas-index'),
  ranobe: section('Ранобэ', 'ranobe-index'),
  forum: section('Форум', 'forums-show'),
  clubs: section('Клубы', 'clubs-index'),
  collections: section('Коллекции', 'collections-index'),
  tierlists: section('Тирлисты', 'tierlists-index'),
  critiques: section('Рецензии', 'critiques-index'),
  articles: section('Статьи', 'articles-index'),
  users: section('Пользователи', 'users-index'),
  contests: section('Турниры', 'contests-index'),
  calendar: section('Календарь', 'animes-calendar'),
  info: section('О сайте', 'pages-about'),
  moderation: section('Модерация', 'moderations-show'),
  socials: section('Мы в соц. сетях', 'topics-show'),
  faq: section('FAQ', 'topics-show'),
  site_rules: section('Правила сайта', 'topics-show'),
  mangaList: section('Список манги', 'profiles p-user_rates-index', 'user_rates_index'),
  mangaTitle: section('Тайтл манги', 'db_entries-show p-mangas-show', 'mangas_show'),
  novelTitle: section('Тайтл ранобэ', 'db_entries-show p-ranobe-show', 'ranobe_show'),
  favourites: section('Избранное', 'profiles-favorites'),
  reviews: section('Отзывы', 'profiles p-profiles-reviews', 'profiles_reviews'),
  achievements: section('Достижения', 'profiles-achievements'),
  comments: section('Комментарии', 'profiles-comments'),
  history: section('История', 'user_histories p-user_histories-index', 'user_histories_index'),
  profileModeration: section(
    'Модерация профиля',
    'profiles p-profiles-moderation',
    'profiles_moderation',
  ),
  versions: section('Правки контента', 'profiles p-profiles-versions', 'profiles_versions'),
  friends: section('Друзья', 'profiles-friends'),
  myClubs: section('Мои клубы', 'profiles-clubs'),
  mail: section('Почта', 'messages-index'),
  settings: section('Настройки', 'profiles-edit'),
  characters: section('Персонажи', 'characters-index'),
  people: section('Люди', 'people-index'),
  franchise: section('Франшиза', 'db_entries-franchise'),
  related: section('Связанное', 'db_entries-related'),
  staff: section('Команда', 'db_entries-staff'),
  chronology: section('Хронология', 'db_entries-chronology'),
} as const
export type Page = keyof typeof pages
export const sections: [string, Page[]][] = [
  ['База данных', ['anime', 'top', 'manga', 'ranobe']],
  ['Сообщество', ['forum', 'clubs', 'collections', 'tierlists', 'critiques', 'articles', 'users']],
  ['Разное', ['reco', 'contests', 'calendar']],
  ['Информация', ['info', 'socials']],
  ['Сайт', ['site_rules']],
]
export const account: Page[] = [
  'profile',
  'list',
  'mangaList',
  'favourites',
  'achievements',
  'history',
  'friends',
  'myClubs',
  'collections',
  'critiques',
  'mail',
  'settings',
]
export const directory: [string, Page[]][] = [
  [
    'Профиль',
    [
      ...account.filter((id) => !['collections', 'critiques'].includes(id)),
      'comments',
      'reviews',
      'profileModeration',
      'versions',
    ],
  ],
  ['Каталог', ['home', 'anime', 'top', 'manga', 'ranobe', 'reco', 'calendar', 'contests']],
  [
    'Тайтл',
    [
      'title',
      'mangaTitle',
      'novelTitle',
      'characters',
      'people',
      'franchise',
      'related',
      'staff',
      'chronology',
    ],
  ],
  ['Сообщество', [...sections[1][1], 'info', 'moderation', 'socials', 'site_rules', 'faq']],
]
export const pageLabel = (id: Page) =>
  id === 'list' ? 'Список аниме' : id === 'title' ? 'Тайтл аниме' : pages[id][0]
