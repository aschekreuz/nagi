import { statsShown, type Settings } from './model.ts'

// These are the grid items Shikimori actually exposes after the theme flattens its wrappers.
export const groups = {
  banner: ['Шапка', '.profile-head > .c-brief'],
  stats: ['Списки', '.profile-head > .c-info'],
  social: ['Друзья и клубы', '.profile-content .c-right > .cc-2a'],
  friends: ['Друзья', '.profile-content .c-right > .cc-2a > .c-column:has(>.cc-friends)'],
  clubs: ['Клубы', '.profile-content .c-right > .cc-2a > .c-column:has(>.b-clubs)'],
  history: ['История', '.profile-head > .c-history'],
  activity: ['Время и график', '.profile-content .cc-2 > .c-left'],
  favorites: ['Избранное', '.profile-content .c-right > .block:has(.cc-favourites)'],
  badges: ['Достижения', '.profile-content > .achievements'],
  comments: [
    'Комментарии',
    '.profile-content > :is(.block:has(>[data-dynamic="topic"],>.b-comments,>.b-topic,>#comments-head,>.subheadline a[href$="/feed"]),.b-comments,.b-topic,[data-dynamic="topic"])',
  ],
} as const
export type Group = keyof typeof groups
const original = (Object.keys(groups) as Group[]).filter(
  (id) => id !== 'friends' && id !== 'clubs',
) as Group[]
const separate = original.flatMap((id) => (id === 'social' ? ['friends', 'clubs'] : [id]))
// Keep full orders, including hidden blocks. A preset only changes one device.
export const layouts = [
  { id: 'classic', name: 'Классика', note: 'Списки рядом с общением', order: original },
  {
    id: 'time',
    name: 'Время сверху',
    note: 'Время и график на всю ширину',
    order: ['banner', 'activity', 'stats', 'social', 'history', 'favorites', 'badges', 'comments'],
  },
  {
    id: 'history',
    name: 'Дневник',
    note: 'Последние записи в один ряд',
    order: ['banner', 'history', 'activity', 'stats', 'social', 'favorites', 'badges', 'comments'],
  },
  {
    id: 'gallery',
    name: 'Коллекция',
    note: 'Витрина постеров и наград',
    order: ['banner', 'favorites', 'badges', 'stats', 'social', 'history', 'activity', 'comments'],
  },
  {
    id: 'circle',
    name: 'Свой круг',
    note: 'Друзья и клубы над лентой',
    order: ['banner', 'social', 'comments', 'stats', 'history', 'activity', 'favorites', 'badges'],
  },
] as const satisfies readonly { id: string; name: string; note: string; order: readonly Group[] }[]
type Layout = (typeof layouts)[number]
export const defaultLayout = (mobile: boolean) => (mobile ? layouts[1] : layouts[0])

function layoutOrder(layout: Layout, s: Settings, mobile: boolean): readonly Group[] {
  // In the original two-list desktop layout, history and activity share a row.
  if (layout.id === 'classic' && !mobile && s.grouping === 'Два списка')
    return ['banner', 'stats', 'history', 'activity', 'social', 'favorites', 'badges', 'comments']
  return layout.order
}
function forDevice(mobile: boolean, value: string) {
  return mobile ? { mobileOrder: value } : { order: value }
}
export function applyLayout(s: Settings, mobile: boolean, layout: Layout) {
  return forDevice(
    mobile,
    layout === defaultLayout(mobile) ? '' : layoutOrder(layout, s, mobile).join(),
  )
}
export function selectedLayout(s: Settings, mobile: boolean) {
  const current = orderFor(s, mobile).join()
  return layouts.find(
    (layout) => orderFor({ ...s, ...applyLayout(s, mobile, layout) }, mobile).join() === current,
  )
}
export function expanded(s: Settings, mobile: boolean) {
  return (
    s.extrasMode === 'Карточки' ||
    (s.extrasMode === 'По шаблону' && selectedLayout(s, mobile)?.id === 'gallery')
  )
}

export function validOrder(raw: unknown) {
  return (
    typeof raw === 'string' &&
    (!raw ||
      [original, separate].some(
        (layout) => raw.split(',').sort().join() === [...layout].sort().join(),
      ))
  )
}
function savedOrder(s: Settings, mobile: boolean): Group[] {
  const custom = mobile ? s.mobileOrder : s.order
  if (custom) return custom.split(',') as Group[]
  return [...layoutOrder(defaultLayout(mobile), s, mobile)]
}
// A legacy order stores a single social slot. A split order stores both cards.
// Switching modes keeps each saved layout intact until the next drag.
export function orderFor(s: Settings, mobile: boolean): Group[] {
  const saved = savedOrder(s, mobile)
  if (s.contacts === 'Раздельно')
    return saved.flatMap<Group>((id) => (id === 'social' ? ['friends', 'clubs'] : [id]))
  const joined = saved.map((id) => (id === 'friends' || id === 'clubs' ? 'social' : id))
  return [...new Set(joined)]
}
export function visibleGroups(s: Settings, mobile: boolean) {
  const visible = {
    banner: true,
    comments: s.comments,
    stats: statsShown(s),
    social: s.clubs || s.friends,
    friends: s.friends,
    clubs: s.clubs,
    history: s.history,
    activity: s.lifetime || s.activity,
    favorites: s.favorites,
    badges: s.achievements,
  }
  return orderFor(s, mobile).filter((id) => visible[id])
}
export function move(s: Settings, mobile: boolean, from: Group, to: Group) {
  const ordered = orderFor(s, mobile)
  const target = ordered.indexOf(to)
  ordered.splice(ordered.indexOf(from), 1)
  ordered.splice(target, 0, from)
  return forDevice(mobile, ordered.join())
}
function position(id: Group, index: number, column: string) {
  // Reserve the slot immediately before the feed for Shikimori's optional bio.
  const scope = 'body#profiles_show.p-profiles-show .l-page '
  const order = (index - 20) * 2
  return (
    (id === 'comments' ? scope + '.profile-content>.about{order:' + (order - 1) + '}' : '') +
    scope +
    groups[id][1] +
    ' {order:' +
    order +
    ';grid-row:auto;grid-column:' +
    column +
    ';min-width:0;}'
  )
}
// Merge adjacent items only if their natural heights are compatible. In particular
// a single link should never share a row with an entire timeline.
export function desktopRows(s: Settings) {
  const preset = selectedLayout(s, false)?.id
  const paired = s.grouping === 'Вкладки'
  const showcase = expanded(s, false)
  const collection = showcase ? (preset === 'gallery' ? 'wide' : 'collection') : 'strip'
  const sizes: Record<
    Group,
    'wide' | 'strip' | 'panel' | 'feature' | 'collection' | 'summary' | 'contact'
  > = {
    banner: 'wide',
    comments: 'wide',
    friends: 'contact',
    clubs: 'contact',
    stats: paired ? 'summary' : 'wide',
    social: paired ? 'summary' : s.clubs && s.friends ? 'wide' : 'strip',
    history: preset === 'history' ? 'wide' : 'feature',
    activity: s.lifetime && s.activity ? 'feature' : 'panel',
    favorites: collection,
    badges: collection,
  }
  const rows: Group[][] = []
  const ids = visibleGroups(s, false)
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i],
      next = ids[i + 1]
    const pair = next && sizes[id] !== 'wide' && sizes[id] === sizes[next]
    // Give a pair of collection links priority over an isolated contact row.
    if (pair && !(id === 'social' && sizes[id] === 'strip' && sizes[ids[i + 2]] === 'strip')) {
      rows.push([id, next])
      i++
    } else rows.push([id])
  }
  return rows
}
// A full-width block reorganizes its own contents. Use only native selectors,
// including the fallback when the other card is absent on a private profile.
function full(id: Group, s: Settings) {
  const sel = groups[id][1]
  const area = 'grid-column:1 / -1;'
  const inner: Partial<Record<Group, string>> = {
    history: `
    &>div:has(>.entry){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,205px),1fr));gap:var(--m-gap);min-width:0}
    &>div>.entry{width:auto;min-width:0;padding:6px 0;margin:0;border-top:0;overflow-wrap:anywhere}
    & .entry :is(.title,.misc){white-space:normal;overflow-wrap:anywhere}
   `,
    activity:
      s.lifetime && s.activity
        ? `
    display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--m-gap);align-items:stretch;
    &>:is(.activity,.lifetime){border:0;border-radius:var(--pg-card-radius);width:auto;min-width:0;margin:0!important}
    &:not(:has(>.lifetime))>.activity,&:not(:has(>.activity))>.lifetime{grid-column:1/-1}
   `
        : '',
    social:
      s.friends && s.clubs
        ? `
    grid-template-columns:repeat(2,minmax(0,1fr));
    &>.c-column:has(:is(.cc-friends,.b-clubs)){grid-area:auto;min-width:0;}
    ${selectedLayout(s, false)?.id === 'circle' ? '&>.c-column:has(:is(.cc-friends,.b-clubs)){grid-template-columns:minmax(0,1fr);gap:10px;padding-block:17px;&>:is(.cc-friends,.b-clubs){grid-area:2/1;justify-content:start;}}' : ''}
    &>.c-column:only-child{grid-column:1/-1}
   `
        : '',
  }
  return '& ' + sel + '{' + area + (inner[id] ?? '') + '}'
}
// Avoid nesting :has() inside :has(). For paired cards look for their actual
// content, since Shikimori can omit a collection or an activity widget.
function presence(id: Group, s: Settings) {
  if (id === 'stats')
    return (
      '.profile-head>.c-info .b-nothing_here,.profile-head>.c-info>.c-lists-info>' +
      (s.hideAnime === 31 ? '.manga' : s.hideManga === 31 ? '.anime' : ':is(.anime,.manga)')
    )
  if (id === 'friends') return '.profile-content .c-right>.cc-2a>.c-column>.cc-friends'
  if (id === 'clubs') return '.profile-content .c-right>.cc-2a>.c-column>.b-clubs'
  if (id === 'favorites') return '.profile-content .c-right .cc-favourites'
  if (id === 'activity')
    return (
      '.profile-content .cc-2>.c-left>' +
      (s.lifetime && s.activity
        ? ':is(.lifetime,.activity)'
        : s.activity
          ? '.activity'
          : '.lifetime')
    )
  if (id === 'social')
    return (
      '.profile-content .c-right>.cc-2a ' +
      (s.friends && s.clubs ? ':is(.cc-friends,.b-clubs)' : s.friends ? '.cc-friends' : '.b-clubs')
    )
  if (id === 'history') return '.profile-head>.c-history :is(.entry,.b-nothing_here)'
  return groups[id][1]
}
export function profileRows(s: Settings) {
  const layout = desktopRows(s)
  const wrapper =
    'body#profiles_show.p-profiles-show .l-page>div:has(>.profile-head + .profile-content)'
  const rules: string[] = []

  const desktop = layout.flatMap((row, index) =>
    row.map((id, col) => {
      const other = row[1 - col]
      if (other) rules.push('&:not(:has(' + presence(other, s) + ')){' + full(id, s) + '}')
      else rules.push(full(id, s))
      return position(id, index * 2 + col, other ? String(col + 1) : '1 / -1')
    }),
  )
  const phone = visibleGroups(s, true).map((id, i) => position(id, i, '1 / -1'))
  return (
    '@media (min-width:768px){\n' +
    desktop.join('\n') +
    '\n' +
    wrapper +
    '{' +
    rules.join('\n') +
    '}}\n@media (max-width:767px){\n' +
    phone.join('\n') +
    '\n}'
  )
}
