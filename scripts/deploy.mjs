import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { assets, site } from '../src/theme/publish.ts'
import { revision } from '../src/theme/release.ts'
import { refresh } from './refresh.mjs'

const git = (args, input) => execFileSync('git', args, { input, encoding: 'utf8' }).trim()
const styles = assets(
  (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
  (file) => readFileSync('public/' + file).toString('base64'),
)
const addons = readdirSync('dist/userscripts').filter((file) => file.endsWith('.user.js'))
const files = [
  'index.html',
  'assets.html',
  'roadmap.css',
  'roadmap.txt',
  ...addons.map((file) => 'userscripts/' + file),
  '.nojekyll',
  'nagi-axis.woff',
  'nagi-activity.woff',
  'nagi-total.woff',
  'nagi-sora.woff2',
  'nagi-kaku.woff2',
  'nagi-nami.woff2',
  'nagi-tsuki.woff2',
  'nagi-mochi.woff2',
  'nagi-raijin.woff2',
  'nagi-fude.woff2',
  'nagi-kairo.woff2',
  ...Object.keys(styles),
]
const version = JSON.parse(readFileSync('package.json', 'utf8')).version
const bytes = (file) => readFileSync('dist/' + file)
git(['fetch', 'origin', 'gh-pages'])
const parent = git(['rev-parse', 'FETCH_HEAD'])
const existing = git(['ls-tree', '-r', '--name-only', parent]).split('\n')
if (existing.some((file) => !files.includes(file) && file !== 'nagi-frost.user.js'))
  throw Error('Refusing to remove existing Pages files')
function blobs(names, prefix = '') {
  return names
    .map((name) => {
      const hash = git(['hash-object', '-w', '--stdin'], bytes(prefix + name))
      return '100644 blob ' + hash + '\t' + name + '\n'
    })
    .join('')
}
const userscripts = git(['mktree'], blobs(addons, 'userscripts/'))
const tree = git(
  ['mktree'],
  blobs(files.filter((file) => !file.includes('/'))) +
    '040000 tree ' +
    userscripts +
    '\tuserscripts\n',
)
const changed = git(['diff', '--name-only', '--diff-filter=ACMRT', parent, tree])
  .split('\n')
  .filter(Boolean)
if (!changed.length) {
  console.log('Pages is up to date.')
  process.exit(0)
}
const commit = git([
  'commit-tree',
  tree,
  '-p',
  parent,
  '-m',
  'Deploy Nagi ' + version + ' to GitHub Pages',
])
git(['push', 'origin', commit + ':refs/heads/gh-pages'])

// Never invalidate an import while the previous bytes are served by Pages.
const pending = new Set(changed.filter((file) => file !== '.nojekyll'))
for (let attempt = 0; pending.size && attempt < 36; attempt++) {
  await wait(10000)
  for (const file of pending) {
    try {
      const response = await fetch(site + file, {
        cache: 'no-cache',
        signal: AbortSignal.timeout(12000),
      })
      if (!response.ok || !bytes(file).equals(Buffer.from(await response.arrayBuffer()))) break
      pending.delete(file)
      console.log('Verified', site + file)
    } catch {
      break
    }
  }
}
if (pending.size) throw Error('Publication not verified for ' + [...pending].join(', '))
const links = await refresh(
  changed
    .filter((file) => file.endsWith('.css') && existing.includes(file))
    .flatMap((file) => [
      file,
      file + '?v=2.29.0',
      file + '?v=2.28.0',
      file + '?v=2.8',
      file + '?v=2.8.0',
      file + '?v=2.9',
      file + '?v=2.9.1',
      file + '?v=2.9.2',
      file + '?v=2.9.3',
      file + '?v=2.9.5',
      file + '?v=2.18.1',
      file + '?v=2.18.0',
      file + '?v=2.17.0',
      file + '?v=2.16.0',
      file + '?v=2.15.0',
      file + '?v=2.14.0',
      file + '?v=2.13.2',
      file + '?v=2.13.1',
      file + '?v=2.13.0',
      file + '?v=2.12.0',
      file + '?v=2.11.0',
      file + '?v=2.10.1',
      file + '?v=2.10.0',
      file + '?v=2.9.6',
      file + revision,
    ]),
)
if (links.length) {
  console.warn(
    'Pages verified. Shikimori cache refresh unavailable for ' +
      links.length +
      ' URLs. The builder issues fresh imports with ' +
      revision +
      '.',
  )
  process.exitCode = 1
}
