import { coverEffects } from './printEffects.ts'
import { charts } from './charts.ts'
import { release } from './release.ts'
import { landscapes } from './landscapes.ts'
import { defaults, normalizeURL, sumiEnabled, type Settings } from './model.ts'
import { settingRules } from './compile.ts'
import { expanded, profileRows } from './rows.ts'
import { kiriko } from './kiriko.ts'
import { yomi } from './yomi.ts'
import { matsuri } from './matsuri.ts'
import { iconSheet, shioCSS } from './shio.ts'
import { surfaces } from './surfaces.ts'

// These paths are part of the installed CSS. Keep them stable across releases.
// Shikimori fetches top-level imports only, so every file must be self-contained.
export const site = 'https://aschekreuz.github.io/nagi/'
const baseRules = new Set(settingRules(defaults).filter(Boolean))
const standardLayout = profileRows(defaults)
export function fontFaces(
  font: (file: string) => string,
  names = ['Sora', 'Kaku', 'Nami', 'Tsuki'],
) {
  return names
    .map(
      (name) =>
        `@font-face{font-family:"Nagi ${name}";font-weight:350 800;font-display:swap;src:url("data:application/octet-stream;base64,${font('nagi-' + name.toLowerCase() + '.woff2')}") format("woff2");}`,
    )
    .join('\n')
}
export function assets(read: (name: string) => string, binary: (file: string) => string) {
  const common = [
    surfaces(read('core')),
    shioCSS,
    fontFaces(binary),
    `:root{--n-companion:url("data:image/png;base64,${binary('nagi-mascot.png')}")}`,
    landscapes,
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
      'archives',
      'mail',
      'achievements',
      'characters',
      'components',
      'navigation',
      'glass',
      'interactions',
      'feedback',
      'typography',
    ].map(read),
    charts,
    ...baseRules,
  ]
  // Shikimori proxies remote font URLs as images. Its stylesheet compiler
  // accepts base64 application/octet-stream for binary assets.
  // Only process the bundled sources, never user CSS or uploaded images.
  // Keep newlines between tokens and preserve licence comments.
  const theme = common
    .join('\n')
    .replace(/\/\*(?!!)[\s\S]*?\*\//g, ' ')
    .replace(/^[ \t]+/gm, '')
    .replace(/\n{2,}/g, '\n')
    .replace(
      /\/\/aschekreuz\.github\.io\/nagi\/(nagi-\w+\.woff)/g,
      (_, file) => 'data:application/octet-stream;base64,' + binary(file),
    )
  // Shikimori can serve an older theme.css even with a new query string.
  // Keep old installations working and give Shio a distinct import path.
  return {
    // Imports saved with Nagi 2.23 still resolve to a cover.
    'enso.css': ':root{--n-scene-enso:var(--n-scene-radio)}',
    'neko.css': ':root{--n-scene-neko:var(--n-scene-nekoNet)}',
    'tsuru.css': ':root{--n-scene-tsuru:var(--n-scene-koi)}',
    'kitsune.css': ':root{--n-scene-kitsune:var(--n-scene-yoru)}',
    'breeze.css': coverEffects + read('print'),
    'theme.css': theme,
    'shio.css': theme,
    'matsuri.css': iconSheet(matsuri),
    'yomi.css': iconSheet(yomi),
    'kiriko.css': iconSheet(kiriko),
    'fude.css': fontFaces(binary, ['Fude']),
    'kairo.css': fontFaces(binary, ['Kairo']),
    'mochi.css': fontFaces(binary, ['Mochi']),
    'raijin.css': fontFaces(binary, ['Raijin']),
    'search.css': read('dock'),
    'gallery.css': read('expanded'),
    'motion.css': read('motion'),
    // Keep the single import used by earlier Sumi installations complete.
    'sumi.css': ['sumi', 'ink', 'inkcover'].map(read).join('\n'),
    'sumibase.css': read('sumi'),
    'hanko.css': read('hanko'),
    'ink.css': read('ink'),
    'inkcover.css': read('inkcover'),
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
  const files: (keyof Stylesheets)[] = ['shio.css']
  if (s.iconSet === 'Kiriko') files.push('kiriko.css')
  if (s.iconSet === 'Yomi') files.push('yomi.css')
  if (s.textFace === 'Nagi Kairo' || s.titleFace === 'Nagi Kairo') files.push('kairo.css')
  if (s.titleFace === 'Nagi Fude') files.push('fude.css')
  if (s.iconSet === 'Matsuri') files.push('matsuri.css')
  if (s.textFace === 'Nagi Mochi' || s.titleFace === 'Nagi Mochi') files.push('mochi.css')
  if (s.titleFace === 'Nagi Raijin') files.push('raijin.css')
  if (s.searchMode === 'В меню') files.push('search.css')
  if (expanded(s)) files.push('gallery.css')
  if (s.profileActions === 'Ханко') files.push('hanko.css')
  if (s.motion) files.push('motion.css')
  const decor = sumiEnabled(s, 'sumiDecor')
  const cover = sumiEnabled(s, 'sumiCover')
  if (s.base === 'Суми' && decor && cover) files.push('sumi.css')
  else {
    if (s.base === 'Суми') files.push('sumibase.css')
    if (decor) files.push('ink.css')
    if (cover) files.push('inkcover.css')
  }
  if (s.motion && s.coverMotion && (s.horizon || s.coverData || normalizeURL(s.cover)))
    files.push('breeze.css')
  const layout = profileRows(s)
  const custom = settingRules(s).filter((rule) => rule && !baseRules.has(rule))
  if (layout === standardLayout) files.push('layout.css')
  else custom.push(layout)
  return { files, custom: custom.join('\n') }
}
