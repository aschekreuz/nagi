import swipeContacts from './swipeContacts.css?raw'
import grouped from './grouped.css?raw'
import social from './social.css?raw'
import splitContacts from './splitContacts.css?raw'
import menu from './menu.css?raw'
import motion from './motion.css?raw'
import recommendations from './recommendations.css?raw'
import clubs from './clubs.css?raw'
import forum from './forum.css?raw'
import community from './community.css?raw'
import fonts from '../fonts/urls.json'
import detail from './profile.css?raw'
import dashboard from './home.css?raw'
import sections from './sections.css?raw'
import fixes from './fixes.css?raw'
import base from './core.css?raw'
import { surfaces } from './surfaces'
const core = surfaces(base)
import design from './design.css?raw'
import cards from './cards.css?raw'
import dock from './dock.css?raw'
import expanded from './expanded.css?raw'
import { overrides } from './compile'
import type { Settings } from './model'

// Only the embedded SVGs used as non-mask backgrounds require recoloring.
const icons = Array.from(
  core.matchAll(/(--pg-bg-[\w-]+):url\("data:image\/svg\+xml;base64,([^"]+)"\)/g),
  ([, key, src]) => [key, atob(src)],
)
function iconRules(accent: string) {
  return (
    'body{' +
    icons
      .map(
        ([key, svg]) =>
          key +
          ':url("data:image/svg+xml;base64,' +
          btoa(svg.replaceAll('#eea5b1', accent)) +
          '");',
      )
      .join('') +
    '}\n'
  )
}
export const previewBase = core.replace(/^@font-face.*$/gm, '') + design
export function changes(s: Settings) {
  return (
    fixes +
    dashboard +
    sections +
    detail +
    community +
    clubs +
    forum +
    (s.searchMode === 'В меню' ? dock : '') +
    (s.extrasMode === 'Карточки' ? expanded : '') +
    (s.accent === '#eea5b1' ? '' : iconRules(s.accent)) +
    cards +
    social +
    (s.contacts === 'Раздельно' ? splitContacts : s.friends && s.clubs ? swipeContacts : '') +
    menu +
    recommendations +
    (s.motion ? motion : '') +
    (s.grouping === 'Вкладки' && s.hideAnime !== 31 && s.hideManga !== 31 ? grouped : '') +
    overrides(s)
  )
}
function fontCSS(s: Settings) {
  if (s.font === 'Manrope' || !(s.font in fonts)) return ''
  return (
    Object.entries(fonts[s.font as keyof typeof fonts])
      .map(
        ([weight, url]) =>
          '@font-face{font-family:"' +
          s.font +
          '";font-weight:' +
          weight +
          ';font-display:swap;src:url("' +
          url +
          '") format("truetype")}',
      )
      .join('\n') + '\n'
  )
}
export function buildTheme(s: Settings) {
  return (
    fontCSS(s) +
    core +
    design +
    changes(s) +
    '\n/* Nagi:2 ' +
    JSON.stringify(s.coverData ? { ...s, coverData: '@embedded' } : s).replaceAll('*', '\\u002a') +
    ' */\n'
  )
}
