// A stale or missing run means review, never a successful check.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import type { Checks } from './build.ts'
export const suites = ['unit', 'browser', 'engines']
export function fingerprint() {
  const digest = createHash('sha256')
  function add(path: string) {
    if (statSync(path).isDirectory()) {
      for (const name of readdirSync(path).sort()) add(path + '/' + name)
    } else digest.update(path + '\0').update(readFileSync(path))
  }
  for (const key of [
    'src',
    'tests',
    'userscripts',
    'roadmap',
    'public',
    'package-lock.json',
    'package.json',
    'vite.config.ts',
    'scripts/verify.mjs',
  ])
    add(key)
  return digest.digest('hex')
}
export function loadChecks() {
  const result: Checks = {}
  const code = fingerprint()
  for (const suite of suites) {
    const path = '.checks/' + suite + '.json'
    if (!existsSync(path)) continue
    const run = JSON.parse(readFileSync(path, 'utf8'))
    if (run.code === code) result[suite] = run.ok ? 'passed' : 'failed'
  }
  return result
}
