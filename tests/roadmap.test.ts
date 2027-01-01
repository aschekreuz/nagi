import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildRoadmap, parse } from '../roadmap/build.ts'
import { release } from '../src/theme/release.ts'
test('Roadmap imports remain stable when release checks change', () => {
  const clean = buildRoadmap({})
  const ok = buildRoadmap({ unit: 'passed', browser: 'passed', engines: 'passed' })
  const fail = buildRoadmap({ unit: 'failed', browser: 'failed', engines: 'failed' })
  assert.equal(ok.bbcode, clean.bbcode)
  assert.equal(ok.bbcode, fail.bbcode)
  assert.ok(ok.percent > clean.percent && clean.percent > fail.percent)
  assert.ok(ok.css.includes(release) && !ok.bbcode.includes(release))
  assert.equal(new Set(ok.bbcode.match(/ng-t\d\d-\d{3}/g)).size, 160)
  assert.equal(ok.css.match(/:has\(/g)?.length, 6)
  assert.ok(!ok.css.includes('ng-state-') && !ok.bbcode.includes('ng-state-'))
  assert.equal(ok.bbcode.match(/\[div=/g)?.length, ok.bbcode.match(/\[\/div\]/g)?.length)
  assert.ok(
    ok.css.includes('Тесты прошли') &&
      fail.css.includes('Сбой тестов') &&
      !clean.css.includes('Тесты прошли'),
  )
})
test('Roadmap rejects duplicate IDs, unsafe markup and invalid states', () => {
  for (const row of [
    '00-001 unknown Повтор',
    '00-002 done <img>',
    '00-002 other Ошибка',
    '01-001 base Группа',
  ])
    assert.throws(() => parse('# Тема\n## Раздел\n00-001 base Текст\n' + row, {}))
})
