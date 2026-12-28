import { revision } from './release'
import type { Settings } from './model'
import { assets, plan, site } from './publish'

const sources = import.meta.glob<string>('./*.css', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const sheets = assets((name) => sources['./' + name + '.css'])
const core = sheets['theme.css']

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
// The installed CSS uses hosted fonts because Shikimori removes font data URLs.
// Embed the same bytes in the offline editor.
const chartFonts = import.meta.glob<string>('../../public/nagi-*.woff', {
  eager: true,
  query: '?inline',
  import: 'default',
})

export const previewBase = core
  .replace(/^@font-face[^\n]*https:\/\/fonts\.gstatic\.com[^\n]*$/gm, '')
  .replace(
    /\/\/aschekreuz\.github\.io\/nagi\/(nagi-\w+\.woff)/g,
    (_, file) => chartFonts['../../public/' + file],
  )

function resolve(s: Settings) {
  const { files, custom } = plan(s)
  const icons = s.accent === '#eea5b1' ? '' : iconRules(s.accent)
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
