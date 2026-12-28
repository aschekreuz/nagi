import type { Settings } from './model.ts'

// These are the grid items Shikimori actually exposes after the theme flattens its wrappers.
export const groups = {
  banner: ['Шапка', '.profile-head > .c-brief'],
  stats: ['Списки', '.profile-head > .c-info'],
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
const original = Object.keys(groups) as Group[]
// Keep full orders, including hidden blocks. A preset only changes one device.
export const layouts = [
  { id: 'classic', name: 'Классика', note: 'Сначала оба списка', order: original },
  {
    id: 'time',
    name: 'Время сверху',
    note: 'Время и график на всю ширину',
    order: [
      'banner',
      'activity',
      'stats',
      'friends',
      'clubs',
      'history',
      'favorites',
      'badges',
      'comments',
    ],
  },
  {
    id: 'history',
    name: 'Дневник',
    note: 'Последние записи в один ряд',
    order: [
      'banner',
      'history',
      'activity',
      'stats',
      'friends',
      'clubs',
      'favorites',
      'badges',
      'comments',
    ],
  },
] as const satisfies readonly { id: string; name: string; note: string; order: readonly Group[] }[]
type Layout = (typeof layouts)[number]
export const defaultLayout = (mobile: boolean) => (mobile ? layouts[1] : layouts[0])

function forDevice(mobile: boolean, value: string) {
  return mobile ? { mobileOrder: value } : { order: value }
}
export function applyLayout(mobile: boolean, layout: Layout) {
  return forDevice(mobile, layout === defaultLayout(mobile) ? '' : layout.order.join())
}
export function selectedLayout(s: Settings, mobile: boolean) {
  const current = orderFor(s, mobile).join()
  return layouts.find((layout) => layout.order.join() === current)
}
export function expanded(s: Settings) {
  return s.extrasMode === 'Карточки'
}

export function validOrder(raw: unknown) {
  return (
    typeof raw === 'string' &&
    (!raw || raw.split(',').sort().join() === [...original].sort().join())
  )
}
export function orderFor(s: Settings, mobile: boolean): Group[] {
  const custom = mobile ? s.mobileOrder : s.order
  if (custom) return custom.split(',') as Group[]
  return [...defaultLayout(mobile).order]
}
export function visibleGroups(s: Settings, mobile: boolean) {
  const visible = {
    banner: true,
    comments: s.comments,
    stats: s.stats,
    friends: s.friends,
    clubs: s.clubs,
    history: s.history,
    activity: s.activity,
    favorites: s.favorites,
    badges: s.achievements,
  }
  return orderFor(s, mobile).filter((id) => visible[id])
}
// Preserve both keys in saved projects. Phone layouts place the shared
// container at the first visible contact slot, even for older split layouts.
const contact = (id: Group) => id === 'friends' || id === 'clubs'
export function layoutGroups(s: Settings, mobile: boolean) {
  const ids = visibleGroups(s, mobile)
  const first = ids.find(contact)
  return mobile ? ids.filter((id) => !contact(id) || id === first) : ids
}
export function groupInfo(s: Settings, mobile: boolean, id: Group) {
  if (!mobile || !contact(id)) return groups[id]
  return [
    s.friends && s.clubs ? 'Друзья и клубы' : groups[id][0],
    '.profile-content .c-right > .cc-2a',
  ] as const
}
export function move(s: Settings, mobile: boolean, from: Group, to: Group) {
  const ordered = orderFor(s, mobile)
  const paired = mobile && s.friends && s.clubs
  const first = ordered.find(contact)
  const slots = paired ? ordered.filter((id) => !contact(id) || id === first) : ordered
  if (paired && first) {
    if (contact(from)) from = first
    if (contact(to)) to = first
  }
  const target = slots.indexOf(to)
  slots.splice(slots.indexOf(from), 1)
  slots.splice(target, 0, from)
  const next = paired ? slots.flatMap((id) => (contact(id) ? ['friends', 'clubs'] : id)) : slots
  return forDevice(mobile, next.join())
}
function position(id: Group, index: number, column: string, selector: string = groups[id][1]) {
  // Reserve the slot immediately before the feed for Shikimori's optional bio.
  const scope = 'body#profiles_show.p-profiles-show .l-page '
  const order = (index - 20) * 2
  return (
    (id === 'comments' ? scope + '.profile-content>.about{order:' + (order - 1) + '}' : '') +
    scope +
    selector +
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
  const showcase = expanded(s)
  const collection = showcase ? 'feature' : 'strip'
  const sizes: Record<Group, 'wide' | 'strip' | 'feature' | 'contact'> = {
    banner: 'wide',
    comments: 'wide',
    friends: 'contact',
    clubs: 'contact',
    stats: 'wide',
    history: preset === 'history' ? 'wide' : 'feature',
    activity: 'feature',
    favorites: collection,
    badges: collection,
  }
  const rows: Group[][] = []
  const ids = visibleGroups(s, false)
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i],
      next = ids[i + 1]
    const pair = next && sizes[id] !== 'wide' && sizes[id] === sizes[next]
    if (pair) {
      rows.push([id, next])
      i++
    } else rows.push([id])
  }
  return rows
}
// A full-width block reorganizes its own contents. Use only native selectors,
// including the fallback when the other card is absent on a private profile.
function full(id: Group) {
  const sel = groups[id][1]
  const area = 'grid-column:1 / -1;'
  const inner: Partial<Record<Group, string>> = {
    history: `
    &>div:has(>.entry){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,224px),1fr));gap:var(--m-gap);min-width:0}
    &>div>.entry{width:auto;min-width:0;padding:6px 0;margin:0;border-top:0;overflow-wrap:anywhere}
    & .entry :is(.title,.misc){white-space:normal;overflow-wrap:anywhere}
   `,
    activity: `
    display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:var(--m-gap);align-items:stretch;
    &>:is(.activity,.lifetime){border:0;border-radius:var(--pg-card-radius);width:auto;min-width:0;margin:0!important}
    &:not(:has(>.lifetime))>.activity,&:not(:has(>.activity))>.lifetime{grid-column:1/-1}
   `,
  }
  return '& ' + sel + '{' + area + (inner[id] ?? '') + '}'
}
// Avoid nesting :has() inside :has(). For paired cards look for their actual
// content, since Shikimori can omit a collection or an activity widget.
function presence(id: Group) {
  if (id === 'friends') return '.profile-content .c-right>.cc-2a>.c-column>.cc-friends'
  if (id === 'clubs') return '.profile-content .c-right>.cc-2a>.c-column>.b-clubs'
  if (id === 'favorites') return '.profile-content .c-right .cc-favourites'
  if (id === 'activity') return '.profile-content .cc-2>.c-left>:is(.lifetime,.activity)'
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
      if (other) rules.push('&:not(:has(' + presence(other) + ')){' + full(id) + '}')
      else rules.push(full(id))
      return position(id, index * 2 + col, other ? String(col + 1) : '1 / -1')
    }),
  )
  const phone = layoutGroups(s, true).map((id, i) =>
    position(id, i, '1 / -1', groupInfo(s, true, id)[1]),
  )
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
