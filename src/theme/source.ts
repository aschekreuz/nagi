import { prints, printImage, sceneImages } from './landscapes'
import { revision } from './release'
import type { Settings } from './model'
import { assets, fontFaces, plan, site } from './publish'

const sources = import.meta.glob<string>('./*.css', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const resources = import.meta.glob<string>(
  ['../../public/nagi-*.woff*', '../../public/prints/*.png'],
  {
    eager: true,
    query: '?inline',
    import: 'default',
  },
)
const binary = (file: string) => resources['../../public/' + file].split(',')[1]
export const thumbnails: Record<string, string> = {
  ...sceneImages,
  ...Object.fromEntries(Object.values(prints).map((id) => [id, printImage(id, binary)])),
}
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
  Yomi: backgrounds(sheets['yomi.css']),
  Matsuri: backgrounds(sheets['matsuri.css']),
}
function iconRules(accent: string, set: Settings['iconSet']) {
  return (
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
  )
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
  return [...files.slice(1).map((file) => sheets[file]), overrides].join('\n')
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
