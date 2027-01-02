import { revision } from './release'
import type { Settings } from './model'
import { assets, fontFaces, plan, site } from './publish'

const sources = import.meta.glob<string>('./*.css', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const resources = import.meta.glob<string>(
  ['../../public/nagi-*.woff*', '../../public/nagi-mascot.png'],
  {
    eager: true,
    query: '?inline',
    import: 'default',
  },
)
const binary = (file: string) => resources['../../public/' + file].split(',')[1]
const sheets = assets((name) => sources['./' + name + '.css'], binary)
const core = sheets['theme.css']
export const nagiFonts =
  fontFaces(binary) +
  sheets['mochi.css'] +
  sheets['raijin.css'] +
  sheets['fude.css'] +
  sheets['kairo.css']

// Only the embedded SVGs used as non-mask backgrounds require recoloring.
const backgrounds = (css: string) =>
  Array.from(
    css.matchAll(/(--pg-bg-[\w-]+):url\("data:image\/svg\+xml;base64,([^"]+)"\)/g),
    ([, key, src]) => [key, atob(src)],
  )
const sets = {
  Shio: backgrounds(core),
  Kiriko: backgrounds(sheets['kiriko.css']),
  Yomi: backgrounds(sheets['yomi.css']),
  Matsuri: backgrounds(sheets['matsuri.css']),
}
let lastInk: { accent: string; set: Settings['iconSet']; css: string } | undefined
function iconRules(accent: string, set: Settings['iconSet']) {
  if (lastInk?.accent === accent && lastInk.set === set) return lastInk.css
  const css =
    'body{' +
    sets[set]
      .map(
        ([key, svg]) =>
          key +
          ':url("data:image/svg+xml;base64,' +
          btoa(svg.replaceAll('#eea5b1', accent)) +
          '");',
      )
      .join('') +
    '}\n'
  lastInk = { accent, set, css }
  return css
}
export const previewBase = core.replace(
  /^@font-face[^\n]*https:\/\/fonts\.gstatic\.com[^\n]*$/gm,
  '',
)

function resolve(s: Settings) {
  const { files, custom } = plan(s)
  const icons = s.accent === '#eea5b1' ? '' : iconRules(s.accent, s.iconSet)
  return { files, overrides: icons + custom }
}
export function changes(s: Settings) {
  const { files, overrides } = resolve(s)
  // Keep large static sheets mounted while colours or sliders change.
  return [
    ...files.slice(1).map((file) => [file, sheets[file]] as const),
    ['overrides', overrides] as const,
  ]
}

export type Format = 'linked' | 'snapshot'
export function buildTheme(s: Settings, format: Format = 'linked') {
  const { files, overrides } = resolve(s)
  const css = files.map((file) =>
    format === 'linked' ? '@import url("' + site + file + revision + '");' : sheets[file],
  )
  // Without a media rule Shikimori wraps the local CSS in a desktop-only query.
  const local = overrides
  if (local) css.push('@media all {\n' + local + '\n}')
  const meta = JSON.stringify(s.coverData ? { ...s, coverData: '@embedded' } : s)
  css.push('/* Nagi:2 ' + meta.replaceAll('*', '\\u002a') + ' */\n')
  return css.join('\n')
}
