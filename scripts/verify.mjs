import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync, readdirSync } from 'node:fs'
import { fingerprint, suites } from '../roadmap/checks.ts'
const suite = process.argv[2]
if (!suites.includes(suite)) throw Error('Unknown test suite')
const code = fingerprint()
const commands = {
  unit: [
    [
      '--experimental-strip-types',
      '--test',
      ...readdirSync('tests')
        .filter((name) => /\.test\.(ts|mjs)$/.test(name))
        .map((name) => 'tests/' + name),
    ],
  ],
  browser: ['browser', 'pages', 'touch', 'updates', 'profile'].map((key) => [
    'tests/' + key + '.mjs',
  ]),
  engines: ['engines', 'shikimori', 'frost', 'interactions', 'yomi', 'prints'].map((key) => [
    'tests/' + key + '.mjs',
  ]),
}
const ok = commands[suite].every(
  (args) => spawnSync(process.execPath, args, { stdio: 'inherit' }).status === 0,
)
mkdirSync('.checks', { recursive: true })
writeFileSync('.checks/' + suite + '.json', JSON.stringify({ code, ok }))
if (!ok) process.exitCode = 1
