import { charts } from './charts.ts'
import { release } from './release.ts'
import { landscapes } from './landscapes.ts'
import { swipeMarks } from './swipeMarks.ts'
import { defaults, type Settings } from './model.ts'
import { settingRules } from './compile.ts'
import { expanded, profileRows } from './rows.ts'
import { surfaces } from './surfaces.ts'

// These paths are part of the installed CSS. Keep them stable across releases.
// Shikimori fetches top-level imports only, so every file must be self-contained.
export const site = 'https://aschekreuz.github.io/nagi/'
const baseRules = new Set(settingRules(defaults).filter(Boolean))
const standardLayout = profileRows(defaults)
export function assets(read: (name: string) => string, font: (file: string) => string) {
  const common = [
    surfaces(read('core')),
    landscapes,
    swipeMarks,
    `:root{--n-signature:"Nagi  ${release}"}`,
    ...[
      'design',
      'fixes',
      'home',
      'sections',
      'profile',
      'history',
      'community',
      'clubs',
      'forum',
      'cards',
      'social',
      'swipe',
      'menu',
      'totals',
      'library',
      'statistics',
      'rateEditor',
      'site',
      'recommendations',
      'conversation',
      'mail',
      'achievements',
      'characters',
      'components',
      'navigation',
    ].map(read),
    charts,
    ...baseRules,
  ]
  return {
    // Shikimori proxies remote font URLs as images. Its stylesheet compiler
    // accepts base64 application/octet-stream for binary assets.
    'theme.css': common
      .join('\n')
      .replace(
        /\/\/aschekreuz\.github\.io\/nagi\/(nagi-\w+\.woff)/g,
        (_, file) => 'data:application/octet-stream;base64,' + font(file),
      ),
    'search.css': read('dock'),
    'gallery.css': read('expanded'),
    'motion.css': read('motion'),
    'sumi.css': read('sumi'),
    // Old linked exports still import these URLs. The base now separates both pairs.
    'split.css': '/* Included in theme.css */',
    'swipe.css': '/* Included in theme.css */',
    'contacts.css': '/* Included in theme.css */',
    'tabs.css': '/* Included in theme.css */',
    'layout.css': standardLayout,
  }
}
export type Stylesheets = ReturnType<typeof assets>
export function plan(s: Settings) {
  const files: (keyof Stylesheets)[] = ['theme.css']
  if (s.searchMode === 'В меню') files.push('search.css')
  if (expanded(s)) files.push('gallery.css')
  if (s.motion) files.push('motion.css')
  if (s.base === 'Суми') files.push('sumi.css')
  const layout = profileRows(s)
  const custom = settingRules(s).filter((rule) => rule && !baseRules.has(rule))
  if (layout === standardLayout) files.push('layout.css')
  else custom.push(layout)
  return { files, custom: custom.join('\n') }
}
