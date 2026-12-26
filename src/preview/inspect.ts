import { pageLabel, tools, type Page } from '../ui/tools'
const hints: Record<string, string> = {
  sticky: 'Меню',
  menuLabels: 'Заголовки меню',
  recoGenres: 'Жанры',
  recoHints: 'Подсказки к действиям',
  historyMode: 'История',
  lifetime: 'Время за аниме и мангой',
  activity: 'Активность',
  socialMode: 'Друзья',
  clubMode: 'Клубы',
  about: 'Обо мне',
  comments: 'Комментарии',
  achievements: 'Достижения',
  favorites: 'Избранное',
  statusCards: 'Карточки статусов',
  homeHot: 'Темы дня',
  homeShows: 'Сейчас на экранах',
  homeSections: 'Навигация и список',
  homeNews: 'Новости',
  homeCommunity: 'Контент и обсуждения',
  homeUpdates: 'Обновления аниме',
  titleDescription: 'Описание',
  titleCast: 'Персонажи',
  titleReviews: 'Отзывы',
}
export function actionFor(el: Element, editing: boolean) {
  const card = editing && el.closest('.stat_name')
  const link = !card && el.closest<HTMLElement>('[data-jump]')
  if (link) return { node: link, jump: link.dataset.jump as Page }
  const target = editing && el.closest<HTMLElement>('[data-edit]')
  if (!target) return
  const tool = target.dataset.edit as keyof typeof tools
  const field = target.dataset.field
  const node =
    card ||
    el.closest<HTMLElement>(
      '.b-comment,.b-club.detailed,.b-topic-preview,.b-forums,.b-message,.b-news_wall-topic,.b-catalog_entry,.user_rate,.b-stats_bar',
    ) ||
    target
  return { node, tool, field }
}
// The indicator lives outside the simulated site. It never changes layout or intercepts clicks.
export function installInspector(doc: Document) {
  const view = doc.defaultView!
  const hint = doc.createElement('div')
  hint.className = 'inspect-tip'
  hint.setAttribute('aria-hidden', 'true')
  hint.hidden = true
  doc.body.append(hint)
  let previous: Element | undefined,
    option: Element | null = null
  function clear() {
    previous?.removeAttribute('data-pointed')
    previous = undefined
    option?.removeAttribute('data-linked')
    option = null
    hint.hidden = true
  }
  function show(e: PointerEvent) {
    if (e.pointerType === 'touch' || !e.target) return clear()
    const el = e.target as Element
    if (el.closest('button,textarea,select,.order-control,.menu-dropdown .submenu')) return clear()
    const a = actionFor(el, true)
    if (!a) return clear()
    if (previous === a.node) return
    clear()
    const { node, field, tool, jump } = a
    const box = node.getBoundingClientRect()
    if (
      !box.width ||
      !box.height ||
      box.height > view.innerHeight * 1.1 ||
      node.closest('.l-top_menu-v2')
    )
      return
    previous = node
    node.setAttribute('data-pointed', jump ? 'open' : 'edit')
    if (tool) {
      const group = document.querySelector('[data-tool="' + tool + '"]')
      option =
        group?.querySelector('[data-option="' + field + '"]') ??
        group?.querySelector('.section') ??
        null
      option?.setAttribute('data-linked', '')
    }
    hint.textContent = jump
      ? '↗  ' + pageLabel(jump)
      : '✎  ' + (hints[field || ''] || tools[tool!][0])
    hint.hidden = false
    const left = Math.max(5, Math.min(box.left + 6, view.innerWidth - hint.offsetWidth - 6))
    const y = box.top - hint.offsetHeight - 4
    const top =
      y >= 44
        ? y
        : box.bottom + hint.offsetHeight + 6 < view.innerHeight
          ? box.bottom + 4
          : Math.max(46, box.top + 4)
    hint.style.transform =
      'translate(' + left + 'px,' + Math.min(top, view.innerHeight - hint.offsetHeight - 4) + 'px)'
  }
  const events = new AbortController()
  const opts = { signal: events.signal }
  doc.addEventListener('pointerover', show, opts)
  doc.documentElement.addEventListener('pointerleave', clear, opts)
  doc.addEventListener('scroll', clear, { ...opts, capture: true })
  doc.addEventListener('pointerdown', clear, opts)
  view.addEventListener('resize', clear, opts)
  return () => {
    events.abort()
    clear()
    hint.remove()
  }
}
