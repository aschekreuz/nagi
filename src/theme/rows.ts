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
  { id: 'classic', name: 'Классика', note: 'Сначала списки и контакты', order: original },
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
export function expanded(s: Settings) {
  return s.extrasMode === 'Карточки'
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
export function orderFor(s: Settings, mobile: boolean): Group[] {
  if (s.socialLayout !== 'Раздельно' && s.friends && s.clubs)
    return [
      ...new Set(
        savedOrder(s, mobile).map((id) => (id === 'friends' || id === 'clubs' ? 'social' : id)),
      ),
    ]
  return savedOrder(s, mobile).flatMap<Group>((id) =>
    id === 'social' ? ['friends', 'clubs'] : [id],
  )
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
  const showcase = expanded(s)
  const collection = showcase ? 'feature' : 'strip'
  const summary = s.grouping === 'Вкладки' || s.hideAnime === 31 || s.hideManga === 31
  const sizes: Record<Group, 'wide' | 'strip' | 'feature' | 'summary' | 'contact'> = {
    banner: 'wide',
    comments: 'wide',
    friends: 'contact',
    clubs: 'contact',
    stats: summary ? 'summary' : 'wide',
    social: summary ? 'summary' : 'wide',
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
function full(id: Group, s: Settings) {
  const sel = groups[id][1]
  const area = 'grid-column:1 / -1;'
  const inner: Partial<Record<Group, string>> = {
    history: `
    &>div:has(>.entry){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,224px),1fr));gap:var(--m-gap);min-width:0}
    &>div>.entry{width:auto;min-width:0;padding:6px 0;margin:0;border-top:0;overflow-wrap:anywhere}
    & .entry :is(.title,.misc){white-space:normal;overflow-wrap:anywhere}
   `,
    activity:
      s.lifetime && s.activity
        ? `
    display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:var(--m-gap);align-items:stretch;
    &>:is(.activity,.lifetime){border:0;border-radius:var(--pg-card-radius);width:auto;min-width:0;margin:0!important}
    &:not(:has(>.lifetime))>.activity,&:not(:has(>.activity))>.lifetime{grid-column:1/-1}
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

  // Native contact markers take one grid track before their scroller.
  // Reserve both tracks for the neighbouring panel, including reverse order.
  for (const [index, row] of layout.entries()) {
    if (row.includes('stats') && row.includes('social') && s.socialLayout === 'Вкладки') {
      const first = (index * 2 - 20) * 2
      rules.push(`@supports selector(::scroll-marker:target-current){
        &:has(${presence('friends', s)}):has(${presence('clubs', s)}):has(${presence('stats', s)}) {
          & ${groups.stats[1]}{grid-row:span 2}
          & ${groups.social[1]}{--n-marker-order:${first + (row[0] === 'social' ? -1 : 1)};order:${first + 3}}
        }
      }`)
    }
    const next = layout[index + 1]
    if (
      row.length === 1 &&
      row[0] === 'stats' &&
      s.grouping === 'Вкладки' &&
      next?.includes('friends') &&
      next.includes('clubs')
    ) {
      rules.push(`@media(min-width:920px){
        &:has(${presence('friends', s)}):has(${presence('clubs', s)}):has(${presence('stats', s)}) {
          & ${groups.stats[1]}{grid-column:1;grid-row:span 2}
          & ${groups.friends[1]}, & ${groups.clubs[1]} {grid-column:2;--n-inline-contact:row;--n-contact-pad:7px 14px}
        }
      }`)
    }
  }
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
