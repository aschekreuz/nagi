import { readFileSync } from 'node:fs'
import { release } from '../src/theme/release.ts'
export const states = {
  unknown: ['Нет оценки', 0, 'muted'],
  planned: ['В планах', 0, 'muted'],
  access: ['Нужен доступ', 0, 'muted'],
  base: ['Основа', 15, 'blue'],
  working: ['В работе', 35, 'blue'],
  polish: ['Доработка', 60, 'gold'],
  device: ['Нужен тест на устройстве', 65, 'gold'],
  review: ['На проверке', 70, 'gold'],
  failed: ['Сбой тестов', 45, 'rose'],
  passed: ['Тесты прошли', 85, 'sage'],
  done: ['Принято', 100, 'sage'],
} as const
type State = keyof typeof states
export type Checks = Record<string, 'passed' | 'failed' | 'review'>
type Task = { id: string; name: string; state: State }
type Group = { id: string; name: string; items: Task[] }
type Bucket = { name: string; groups: Group[] }
const avg = (items: Task[]) =>
  Math.round(items.reduce((v, t) => v + states[t.state][1], 0) / items.length)
export function parse(source: string, checks: Checks) {
  const seen = new Set<string>(),
    groups = new Set<string>()
  const sections: Bucket[] = []
  for (const text of source.split('\n')) {
    const line = text.trim()
    if (!line) continue
    if (/[<>\[\]&]/.test(line)) throw Error('Use plain text in roadmap: ' + line)
    if (line.startsWith('# ')) {
      sections.push({ name: line.slice(2), groups: [] })
      continue
    }
    const section = sections.at(-1)!
    if (line.startsWith('## ')) {
      section.groups.push({ name: line.slice(3), id: '', items: [] })
      continue
    }
    const match = /^(\d\d-\d{3})\s+([a-z:]+)\s+(.+)$/.exec(line)
    if (!match || seen.has(match[1])) throw Error('Invalid roadmap item: ' + line)
    const [, id, key, name] = match,
      group = section.groups.at(-1)!
    seen.add(id)
    const code = id.slice(0, 2)
    if (!group.id) {
      if (groups.has(code)) throw Error('Duplicate group ' + code)
      groups.add(code)
      group.id = code
    }
    let state = (
      /^(?:check|accepted):(unit|browser|engines)$/.test(key)
        ? (checks[key.split(':')[1]] ?? 'review')
        : key
    ) as State
    if (key.startsWith('accepted:') && state === 'passed') state = 'done'
    if (code !== group.id || !Object.hasOwn(states, state)) throw Error(line)
    group.items.push({ id, name, state })
  }
  if (
    !sections.length ||
    sections.some((s) => !s.groups.length || s.groups.some((g) => !g.items.length))
  )
    throw Error('Empty roadmap section')
  return sections
}
export function buildRoadmap(checks: Checks) {
  const sections = parse(readFileSync('roadmap/tasks.txt', 'utf8'), checks)
  const list = sections.flatMap((s) => s.groups.flatMap((g) => g.items))
  const count = (state: State) => list.filter((t) => t.state === state).length
  const percent = avg(list)
  const summary = [
    list.length + ' задач',
    'принято ' + count('done'),
    count('unknown') + ' без оценки',
  ].join('  ·  ')
  const css = [
    readFileSync('roadmap/profile.css', 'utf8'),
    '.nagi-roadmap{--ng-progress:' + percent + '%}',
    '.nagi-roadmap .ng-total-value::after{content:"' + percent + '%"}',
    '.nagi-roadmap .ng-meta::after{content:"' + release + '  /  Разработка темы"}',
    '.nagi-roadmap .ng-segments::after{content:"' + summary + '"}',
  ]
  for (const [name, [label, , color]] of Object.entries(states)) {
    const ids = list.filter((t) => t.state === name).map((t) => '.ng-t' + t.id)
    if (ids.length)
      css.push(
        '.nagi-roadmap .ng-page:is(' +
          ids.join(',') +
          '){--ng-label:"' +
          label +
          '";--ng-color:var(--ng-' +
          color +
          ')}',
      )
  }
  for (const section of sections) {
    css.push(
      '.nagi-roadmap .ng-category-block:has(.ng-g' +
        section.groups[0].id +
        '){--ng-score:"' +
        avg(section.groups.flatMap((g) => g.items)) +
        '%"}',
    )
    for (const group of section.groups)
      css.push('.nagi-roadmap .ng-g' + group.id + '{--ng-score:"' + avg(group.items) + '%"}')
  }
  function markup(bb: boolean) {
    const row = (name: string, content = ' ') =>
      bb
        ? '[div=' + name + ']' + content + '[/div]'
        : '<div class="' + name + '">' + content + '</div>'
    const action = (name: string, content: string) =>
      bb
        ? row('user-defined ' + name, content)
        : '<button type="button" class="user-defined ' +
          name +
          '" aria-expanded="false">' +
          content +
          '</button>'
    const head = row(
      'ng-head',
      row(
        'ng-brand',
        row('ng-logo') +
          row('ng-identity', row('ng-name', 'Nagi') + row('ng-meta', 'Разработка темы')),
      ) +
        row(
          'ng-total',
          row('ng-total-top', row('ng-total-label', 'Готовность') + row('ng-total-value')) +
            row('ng-segments', row('ng-segment ng-overall')),
        ) +
        row('ng-mascot'),
    )
    const body = sections
      .map((section) =>
        row(
          'ng-category-block',
          action('ng-category-title', section.name) +
            section.groups
              .map((group) =>
                row(
                  'ng-group ng-g' + group.id,
                  action('ng-heading', group.name) +
                    row(
                      'ng-pages',
                      group.items
                        .map((t) => row('ng-page ng-t' + t.id, row('ng-page-name', t.name)))
                        .join('\n'),
                    ),
                ),
              )
              .join('\n'),
        ),
      )
      .join('\n')
    return row(
      'nagi-roadmap',
      head + row('ng-main-spoiler', action('ng-toggle', 'Разделы темы') + row('ng-groups', body)),
    )
  }
  return { css: css.join('\n'), html: markup(false), bbcode: markup(true), summary, percent }
}
