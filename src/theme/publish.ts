import { release } from './release.ts'
import { horizon } from './horizon.ts'
import { defaults, type Settings } from './model.ts'
import { settingRules } from './compile.ts'
import { expanded, profileRows } from './rows.ts'
import { surfaces } from './surfaces.ts'

// These paths are part of the installed CSS. Keep them stable across releases.
// Shikimori fetches top-level imports only, so every file must be self-contained.
export const site = 'https://aschekreuz.github.io/nagi/'
const baseRules = new Set(settingRules(defaults).filter(Boolean))
const standardLayout = profileRows(defaults)
export function assets(read: (name: string) => string) {
  const common = [
    surfaces(read('core')),
    horizon,
    `:root{--n-signature:"Nagi  ${release}"}`,
    ...[
      'design',
      'fixes',
      'home',
      'sections',
      'profile',
      'community',
      'clubs',
      'forum',
      'cards',
      'social',
      'menu',
      'library',
      'statistics',
      'site',
      'recommendations',
      'conversation',
      'mail',
      'achievements',
      'characters',
      'components',
    ].map(read),
    // Typed attr() isn't available in all browsers. The site gives whole percentages.
    '.p-achievements .cc-achievements{' +
      Array.from(
        { length: 101 },
        (_, p) => '&>[data-progress="' + p + '"]{--completion:' + p + '%}',
      ).join('') +
      '}',
    ...baseRules,
  ]
  return {
    'theme.css': common.join('\n'),
    'search.css': read('dock'),
    'gallery.css': read('expanded'),
    'split.css': read('splitContacts'),
    // Previously installed layouts may still request this URL.
    'swipe.css': read('splitContacts'),
    'motion.css': read('motion'),
    'tabs.css': read('grouped'),
    'layout.css': standardLayout,
  }
}
export type Stylesheets = ReturnType<typeof assets>
export function plan(s: Settings) {
  const files: (keyof Stylesheets)[] = ['theme.css']
  if (s.searchMode === 'В меню') files.push('search.css')
  if (expanded(s)) files.push('gallery.css')
  files.push('split.css')
  if (s.motion) files.push('motion.css')
  if (s.grouping === 'Вкладки' && s.hideAnime !== 31 && s.hideManga !== 31) files.push('tabs.css')
  const layout = profileRows(s)
  const custom = settingRules(s).filter((rule) => rule && !baseRules.has(rule))
  if (layout === standardLayout) files.push('layout.css')
  else custom.push(layout)
  return { files, custom: custom.join('\n') }
}
