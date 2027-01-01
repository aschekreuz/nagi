import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  fromSeed,
  withBase,
  options,
  customColors,
  schemeOf,
  schemes,
  defaults,
  normalizeURL,
  parseSettings,
  restoreSettings,
} from '../src/theme/model.ts'
import { frostScale } from '../userscripts/frost/editor.ts'
import { sceneKey, scenes, sceneNames } from '../src/theme/landscapes.ts'
import { contrast, mix, overrides } from '../src/theme/compile.ts'

test('All palettes have complete, readable surfaces', () => {
  for (const palette of schemes) {
    const t = { ...defaults, ...palette }
    assert.deepEqual(parseSettings(JSON.stringify(t)), t)
    assert.equal(customColors(t), false)
    assert.deepEqual(schemeOf({ ...t, accent: '#672bac' }), palette)
    for (const bg of [t.card, t.header, t.page])
      for (const color of [t.text, t.accent, t.muted, t.positive, t.alt, t.alert, t.score])
        assert.ok(contrast(bg, color) >= 4.5, [t.scheme, bg, color].join(' '))
    for (const [a, b] of [
      [t.text, t.header],
      [t.accent, t.card],
      [t.muted, t.card],
      [t.text, t.page],
      [t.score, t.card],
    ])
      assert.ok(contrast(a, b) > 4.5, [t.scheme, a, b].join(' '))
  }
})
test('Base stylesheet has no embedded photography, gradients, or user poster mappings', () => {
  const css = readFileSync('src/theme/core.css', 'utf8')
  assert.doesNotMatch(
    css,
    /gradient\(|data:image\/(jpeg|webp|png)|shikimori\.io|data-user-id="\d+"|data-rate_url\$="\/\d+"/,
  )
  assert.equal(css.split('{').length, css.split('}').length)
})
test('Accent changes are independent of background and status colors', () => {
  const css = overrides({ ...defaults, accent: '#123456' })
  for (const value of [
    defaults.page,
    defaults.card,
    defaults.header,
    defaults.alert,
    defaults.alt,
    '#123456',
  ])
    assert.ok(css.includes(value))
})
test('HTTPS addresses are escaped and unsupported inputs rejected', () => {
  for (const url of [
    'data:image/png;base64,abc',
    'http://img.example/a',
    'https://user:pass@img.example/a',
    '/image',
  ])
    assert.throws(() => normalizeURL(url))
  const url = normalizeURL('https://img.example/file*/a"b.webp?x=3&y=4')
  assert.ok(!url.includes('*/') && !url.includes('"'))
  assert.ok(overrides({ ...defaults, cover: url }).includes('url("' + url + '")'))
  assert.equal(normalizeURL(url), url)
})
test('Imports only read validated settings', () => {
  const raw = JSON.stringify(defaults)
  assert.deepEqual(restoreSettings('body{color:red}/* Mori:1 ' + raw + ' */'), defaults)
  for (const bad of [
    { header: 'red;}' },
    { shape: 'Неизвестная' },
    { stats: 'false' },
    { height: -1 },
    { coverTone: 'url(x)' },
    { cover: 'javascript:void(0)' },
  ])
    assert.throws(() => parseSettings(JSON.stringify({ ...defaults, ...bad })))
})

test('Paired accents have neutral surfaces and readable links', () => {
  for (const seed of ['#ffffff', '#000000', '#00ff99', '#0023ff'])
    for (const light of [true, false]) {
      const p = fromSeed(seed, light)
      assert.ok(contrast(p.accent, p.header) >= 4.5)
      assert.equal(p.partner.length, 60)
      assert.deepEqual(parseSettings(JSON.stringify({ ...defaults, ...p })), { ...defaults, ...p })
    }
})
test('Saved Mori 1 projects keep the palette and thumbnail rows', () => {
  const old = {
    ...defaults,
    template: 'Хвоя',
    scheme: undefined,
    statsMode: 'Карточки',
    listMode: 'Таблица',
  }
  const data = restoreSettings('/* Mori:1 ' + JSON.stringify(old) + ' */')
  assert.equal(data.scheme, 'Хвоя')
  assert.ok(!('template' in data))
  assert.equal(data.extrasMode, 'Карточки')
})
test('A legacy project can use a plain header or a cover instead of the Nagi stencil', () => {
  const { horizon, ...old } = defaults
  const restored = parseSettings(JSON.stringify(old))
  assert.equal(restored.horizon, true)
  const hidden = /header\.head::before \{ display:none !important;/
  assert.doesNotMatch(overrides(restored), hidden)
  assert.match(overrides({ ...restored, horizon: false }), hidden)
  assert.match(overrides({ ...restored, cover: 'https://demo.test/cover.png' }), hidden)
})

test('The default public theme ships without a profile cover', () => {
  assert.doesNotMatch(overrides(defaults), /--profile-cover:/)
})

import { extract } from '../src/theme/extract.ts'
import { move, orderFor, visibleGroups, layoutGroups, groupInfo } from '../src/theme/rows.ts'

test('Both generated schemes keep text and links readable on neutral and saturated covers', () => {
  for (const light of [true, false])
    for (const sample of [
      [0, 0, 0],
      [255, 255, 255],
      [255, 0, 90],
      [0, 255, 0],
      [15, 200, 210],
      [128, 128, 128],
    ]) {
      const palette = extract(
        new Uint8ClampedArray([...sample, 255, ...sample, 255, 0, 0, 0, 0]),
        light,
      )
      for (const bg of [palette.page, palette.header, palette.card])
        for (const fg of [
          palette.text,
          palette.muted,
          palette.accent,
          palette.score,
          palette.positive,
          palette.alert,
          palette.alt,
        ])
          assert.ok(contrast(bg, fg) >= 4.5)
      const project = { ...defaults, ...palette }
      assert.deepEqual(restoreSettings('/* Mori:3 ' + JSON.stringify(project) + ' */'), project)
    }
  assert.throws(() => extract(new Uint8ClampedArray([100, 0, 20, 0]), false))
})
test('Desktop and phone orders are independent even before the first phone edit', () => {
  const desktop = { ...defaults, ...move(defaults, false, 'badges', 'banner') }
  assert.deepEqual(orderFor(desktop, true), orderFor(defaults, true))
  assert.equal(orderFor(desktop, false)[0], 'badges')
  const s = { ...desktop, ...move(desktop, true, 'friends', 'banner'), stats: false }
  assert.equal(visibleGroups(s, true)[0], 'friends')
  assert.equal(visibleGroups(s, false)[0], 'badges')
  assert.ok(!visibleGroups(s, true).includes('stats'))
  assert.deepEqual(parseSettings(JSON.stringify(s)), s)
  for (const bad of [
    { order: 'history,history' },
    { mobileOrder: 'banner,other' },
    { generated: '00x' },
    { order: [] },
  ])
    assert.throws(() => parseSettings(JSON.stringify({ ...s, ...bad })))
})
test('Existing compact projects retain settings without exposing the retired template', () => {
  assert.equal(schemes.length, 30)
  const old = {
    ...defaults,
    template: 'Компактный',
    height: 116,
    historyMode: 'Компактно',
    order: undefined,
    mobileOrder: undefined,
    generated: undefined,
  }
  const s = restoreSettings('/* Mori:2 ' + JSON.stringify(old) + ' */')
  assert.ok(!('template' in s))
  assert.equal(s.height, 116)
  assert.equal(s.historyMode, defaults.historyMode)
})
import { desktopRows, groups, layouts, applyLayout, selectedLayout } from '../src/theme/rows.ts'
test('Every combination of hidden profile widgets preserves order and full rows', () => {
  const flags = [
    'stats',
    'history',
    'activity',
    'friends',
    'clubs',
    'favorites',
    'achievements',
    'comments',
  ] as const
  const ids = Object.keys(groups)
  for (let mask = 0; mask < 2 ** flags.length; mask++)
    for (let offset = 0; offset < ids.length; offset++) {
      const s = {
        ...defaults,
        order: offset ? [...ids.slice(offset), ...ids.slice(0, offset)].join() : '',
      }
      flags.forEach((key, i) => (s[key] = !!(mask & (1 << i))))
      const rows = desktopRows(s)
      assert.deepEqual(rows.flat(), visibleGroups(s, false))
      for (const row of rows) {
        assert.ok(row.length === 1 || row.length === 2)
        if (row.includes('stats') || row.includes('banner') || row.includes('comments'))
          assert.equal(row.length, 1)
        if (row.length === 2 && (row.includes('friends') || row.includes('clubs')))
          assert.deepEqual([...row].sort(), ['clubs', 'friends'])
      }
    }
})
test('Legacy settings import without exposing old labels or actions', () => {
  const s = restoreSettings(
    '/* Mori:3 ' +
      JSON.stringify({
        ...defaults,
        template: 'Оригинал v45',
        scheme: 'Перигей',
        statsLabel: 'Как в v45',
        listMode: 'Как в v45',
        signature: undefined,
        headerMode: 'Справа',
        message: true,
      }) +
      ' */',
  )
  assert.deepEqual(s, defaults)
  assert.doesNotMatch(JSON.stringify(s), /v45|headerMode|message/)
})
test('Embedded cover is restored from the actual image rule and remains validated', () => {
  const s = {
    ...defaults,
    cover: 'https://demo.test/banner.jpg',
    coverData: 'data:image/jpeg;base64,/9j/AAAA',
  }
  const meta = '/* Nagi:1 ' + JSON.stringify({ ...s, coverData: '@embedded' }) + ' */'
  const css = overrides(s) + meta
  assert.deepEqual(restoreSettings(css), s)
  assert.match(css, /linear-gradient\(90deg,#17141bef 0%,#17141bca 36%,#17141b55 74%\)/)
  assert.deepEqual(
    restoreSettings('body{background-image:url("' + s.coverData + '")!important;}' + meta),
    s,
  )
  assert.throws(() => restoreSettings(meta))
  assert.throws(() =>
    parseSettings(JSON.stringify({ ...s, coverData: 'data:text/html;base64,YQ==' })),
  )
})
test('Legacy projects append comments and ignore the old signature switch', () => {
  const old = {
    ...defaults,
    order: 'banner,stats,social,history,activity,favorites,badges',
    comments: undefined,
    signature: false,
    statsLabel: 'Кандзи',
  }
  const saved = restoreSettings('/* Mori:4 ' + JSON.stringify(old) + ' */')
  assert.equal(saved.order, old.order.replace('social', 'friends,clubs') + ',comments')
  assert.equal(saved.comments, true)
  assert.equal('signature' in saved, false)
  assert.equal('statsLabel' in saved, false)
})

test('Desktop lists and contacts remain separate, including in imported projects', () => {
  assert.equal(defaults.searchMode, 'Сбоку')
  assert.ok(!('grouping' in defaults))
  assert.deepEqual(desktopRows(defaults).slice(0, 4), [
    ['banner'],
    ['stats'],
    ['friends', 'clubs'],
    ['history', 'activity'],
  ])
  const old = parseSettings(
    JSON.stringify({
      ...defaults,
      grouping: 'Вкладки',
      feedHeight: undefined,
      searchMode: 'В меню',
    }),
  )
  assert.ok(!('grouping' in old))
  assert.deepEqual(desktopRows(old)[1], ['stats'])
  assert.equal(old.searchMode, 'В меню')
  assert.equal(old.feedHeight, 820)
  assert.match(overrides({ ...old, feedHeight: 472 }), /--n-feed-height:472px/)
  for (const bad of [{ feedHeight: 1300 }, { feedHeight: 310 }]) {
    assert.throws(() => parseSettings(JSON.stringify({ ...defaults, ...bad })))
  }
})

test('Legacy social slots preserve separate keys on desktop and touch', () => {
  const legacy = {
    ...defaults,
    mobileHeight: undefined,
    contacts: undefined,
    order: 'banner,stats,social,history,activity,favorites,badges,comments',
    feedHeight: 540,
  }
  const parsed = parseSettings(JSON.stringify(legacy))
  assert.equal(parsed.feedHeight, 820)
  assert.ok(!('contacts' in parsed))
  const split = parsed
  assert.deepEqual(orderFor(split, false).slice(2, 4), ['friends', 'clubs'])
  const desktop = { ...split, ...move(split, false, 'clubs', 'activity') }
  const both = { ...desktop, ...move(desktop, true, 'friends', 'banner') }
  assert.equal(orderFor(both, false)[5], 'clubs')
  assert.equal(orderFor(both, true)[0], 'friends')
  assert.deepEqual(parseSettings(JSON.stringify(both)), both)
  const merged = { ...both, contacts: 'Вместе' as const }
  assert.deepEqual(orderFor(merged, false), orderFor(both, false))
  assert.equal(orderFor(merged, true)[0], 'friends')
  assert.ok(!visibleGroups({ ...both, clubs: false }, true).includes('clubs'))
  assert.throws(() => parseSettings(JSON.stringify({ ...both, order: legacy.order + ',friends' })))
})

test('Each desktop and phone preset survives export, split contacts and individual resets', () => {
  assert.equal(selectedLayout(defaults, false)?.id, 'classic')
  assert.equal(selectedLayout(defaults, true)?.id, 'time')
  assert.deepEqual(orderFor(defaults, true).slice(0, 2), ['banner', 'activity'])
  for (const contacts of ['Вместе', 'Раздельно'] as const)
    for (const desktop of layouts)
      for (const mobile of layouts) {
        const s = { ...defaults, contacts }
        const saved = parseSettings(
          JSON.stringify({
            ...s,
            ...applyLayout(false, desktop),
            ...applyLayout(true, mobile),
          }),
        )
        assert.equal(selectedLayout(saved, false), desktop)
        assert.equal(selectedLayout(saved, true), mobile)
        assert.equal(selectedLayout({ ...saved, order: '' }, true), mobile)
        assert.equal(selectedLayout({ ...saved, mobileOrder: '' }, false), desktop)
        assert.deepEqual(
          visibleGroups({ ...saved, activity: false }, true),
          orderFor(saved, true).filter((id) => id !== 'activity'),
        )
      }
})

test('Dropdown headings use a tint by default and keep explicitly imported lines', () => {
  const prior = { ...defaults, menuLabels: 'Линия' }
  assert.equal(defaults.menuLabels, 'Подложка')
  assert.equal(
    parseSettings(JSON.stringify({ ...defaults, menuLabels: undefined })).menuLabels,
    'Подложка',
  )
  const restored = parseSettings(JSON.stringify(prior))
  assert.equal(restored.menuLabels, 'Линия')
  assert.match(overrides(restored), /--n-legend-line:var\(--m-line\)/)
  assert.doesNotMatch(overrides(defaults), /--n-legend-bg:transparent/)
})
test('Cover shading can be switched off, made uniform or restored from old settings', () => {
  const { coverDim, coverGradient, ...old } = defaults
  assert.deepEqual(parseSettings(JSON.stringify(old)), defaults)
  const cover = 'https://demo.test/banner.jpg'
  const overlay = (coverDim: number, coverGradient: number) =>
    overrides({ ...defaults, cover, coverDim, coverGradient }).match(
      /linear-gradient\(90deg,#17141b[^)]+\)/,
    )?.[0]
  assert.equal(overlay(0, 0), 'linear-gradient(90deg,#17141b00 0%,#17141b00 36%,#17141b00 74%)')
  assert.equal(overlay(50, 0), 'linear-gradient(90deg,#17141b80 0%,#17141b80 36%,#17141b80 74%)')
  assert.equal(overlay(0, 100), 'linear-gradient(90deg,#17141bff 0%,#17141bc1 36%,#17141b00 74%)')
  assert.equal(overlay(100, 100), overlay(100, 0))
  const prior = {
    ...defaults,
    contacts: 'Вместе',
    socialMode: 'Портреты',
    listMode: 'Плитки',
    extrasMode: 'По шаблону',
    homeSize: 'Мелкие',
    font: 'Inter',
    gradientEnabled: undefined,
    coverTone: undefined,
    coverGradient: 0,
    coverDim: 100,
  }
  const migrated = parseSettings(JSON.stringify(prior))
  assert.equal(migrated.gradientEnabled, false)
  assert.equal(migrated.coverDim, 55)
  assert.equal(migrated.socialMode, 'С именами')
  for (const key of ['font', 'homeSize', 'listMode', 'contacts']) assert.ok(!(key in migrated))
  assert.throws(() => parseSettings(JSON.stringify({ ...defaults, coverGradient: 10 })))
  assert.throws(() => parseSettings(JSON.stringify({ ...defaults, coverDim: 56 })))
  assert.throws(() => parseSettings(JSON.stringify({ ...defaults, coverDim: 101 })))
})

test('The four surfaces retain all accents and survive export in both modes', () => {
  for (const base of options.base)
    for (const scheme of schemes) {
      const t = { ...defaults, ...withBase(scheme, base), base }
      assert.deepEqual(parseSettings(JSON.stringify(t)), t)
      assert.equal(customColors(t), false)
      for (const key of ['accent', 'alt', 'positive', 'alert', 'score'] as const) {
        assert.equal(t[key], scheme[key])
        for (const bg of [t.card, t.header, t.page]) assert.ok(contrast(bg, t[key]) >= 4.5)
      }
    }
})
test('Old avatar, status and contact controls cannot leak into new exports', () => {
  assert.deepEqual(options.shape, ['Круг', 'Скруглённый квадрат', 'Квадрат'])
  for (const shape of ['Арка', 'Лепесток', 'Капля'])
    for (const activity of [true, false])
      for (const lifetime of [true, false]) {
        const source = {
          ...defaults,
          shape,
          avatarSize: 60,
          hideAnime: 3,
          hideManga: 31,
          grouping: 'Вкладки',
          socialLayout: 'Вместе',
          activity,
          lifetime,
        }
        const saved = parseSettings(JSON.stringify(source))
        assert.deepEqual(saved, { ...defaults, activity: activity || lifetime })
        assert.deepEqual(parseSettings(JSON.stringify(saved)), saved)
        for (const mobile of [true, false]) {
          const ids = visibleGroups(saved, mobile)
          assert.equal(ids.includes('activity'), activity || lifetime)
          assert.ok(ids.includes('friends') && ids.includes('clubs'))
        }
      }
})
test('Achievement styles keep only palette rules and category counters', () => {
  const css = readFileSync('src/theme/achievements.css', 'utf8')
  assert.match(css, /b-options-floated/)
  assert.doesNotMatch(
    css,
    /header\.head|data-progress|data-title|line-clamp|\.b-badge|\.subheadline-buttons|\.cc-achievements/,
  )
})

import { charts } from '../src/theme/charts.ts'
test('Existing profiles use orbit, and the second timeline survives export and restore', () => {
  const { activityMode, ...old } = defaults
  assert.equal(parseSettings(JSON.stringify(old)).activityMode, 'Орбитальная траектория')
  const saved = { ...defaults, activityMode: options.activityMode[1] }
  const restored = restoreSettings('/* Mori:1 ' + JSON.stringify(saved) + ' */')
  assert.equal(restored.activityMode, 'Двойной контур')
  assert.match(overrides(restored), /--n-mirror:""/)
  assert.doesNotMatch(overrides(defaults), /--n-mirror:/)
})
test('Chart rules scale with the ten grades and never enumerate title counts', () => {
  assert.ok((charts.match(/:has\(/g) || []).length <= 10)
  assert.ok(charts.length < 24000)
  assert.doesNotMatch(charts, /\[title=/)
})

import { assets, plan } from '../src/theme/publish.ts'
test('Published charts survive Shikimori CSS rewriting', () => {
  const read = (name: string) => readFileSync('src/theme/' + name + '.css', 'utf8')
  const css = assets(read, (file) => readFileSync('public/' + file).toString('base64'))['theme.css']
  assert.doesNotMatch(css, /<|data:font\/|data:image\/svg\+xml,%/)
  for (const name of ['axis', 'total']) {
    const file = 'nagi-' + name + '.woff'
    assert.ok(!css.includes('//aschekreuz.github.io/nagi/' + file))
    assert.ok(
      css.includes(
        'data:application/octet-stream;base64,' + readFileSync('public/' + file).toString('base64'),
      ),
    )
    assert.equal(readFileSync('public/' + file).toString('ascii', 0, 4), 'wOFF')
  }
})

test('Mobile contacts occupy one movable slot without losing either visibility toggle', () => {
  const saved = {
    ...defaults,
    mobileOrder: 'banner,clubs,activity,friends,stats,history,badges,comments,favorites',
  }
  assert.deepEqual(layoutGroups(saved, true).slice(0, 4), ['banner', 'clubs', 'activity', 'stats'])
  assert.equal(groupInfo(saved, true, 'clubs')[0], 'Друзья и клубы')
  assert.equal(groupInfo({ ...saved, friends: false }, true, 'clubs')[0], 'Клубы')
  assert.equal(layoutGroups({ ...saved, clubs: false }, true)[2], 'friends')
  const moved = { ...saved, ...move(saved, true, 'clubs', 'history') }
  assert.deepEqual(orderFor(moved, true).slice(0, 6), [
    'banner',
    'activity',
    'stats',
    'history',
    'friends',
    'clubs',
  ])
  assert.equal(orderFor(moved, false).join(), orderFor(defaults, false).join())
  assert.deepEqual(parseSettings(JSON.stringify(moved)), moved)
  assert.match(overrides(moved), /cc-2a \{order:/)
})
test('Upgrade unmodified Sumi paper and ink without overwriting custom surfaces', () => {
  const old = {
    ...defaults,
    base: 'Суми',
    page: '#0c0c0e',
    card: '#1b1b1f',
    header: mix('#27272d', defaults.accent, 0.045),
    text: '#fafafc',
    muted: '#bebec6',
  }
  const next = parseSettings(JSON.stringify(old))
  assert.equal(next.card, withBase(schemes[0], 'Суми').card)
  assert.equal(next.accent, old.accent)
  const custom = { ...old, card: '#152830' }
  assert.deepEqual(parseSettings(JSON.stringify(custom)), custom)
})

test('Landscape follows the base until selected; local artwork still wins', () => {
  const { landscape, ...old } = defaults
  assert.equal(parseSettings(JSON.stringify(old)).landscape, landscape)
  assert.deepEqual(
    options.base.map((base) => sceneKey({ ...defaults, base })),
    ['torii', 'fuji', 'skyline', 'coast'],
  )
  for (const base of options.base) {
    const settings = parseSettings(JSON.stringify({ ...defaults, base, landscape: 'Маяк' }))
    assert.equal(settings.landscape, 'Волна')
    assert.equal(
      parseSettings(JSON.stringify({ ...settings, landscape: 'Ночной город' })).landscape,
      'Пагода',
    )
    assert.match(overrides(settings), /--n-horizon:var\(--n-scene-coast\)/)
    assert.doesNotMatch(
      overrides({ ...settings, cover: 'https://img.test/example.jpg' }),
      /--n-scene-coast/,
    )
    assert.doesNotMatch(overrides({ ...settings, horizon: false }), /--n-scene-coast/)
  }
})

test('Frost clamps progress and responds independently to score, completion and rewatches', () => {
  const regular = frostScale(7, 8, 12, 0)
  assert.equal(regular.completion, 8 / 12)
  assert.equal(frostScale(7, 8, 0, 0).completion, 0)
  assert.deepEqual(frostScale(-1, -2, 12, -4), frostScale(0, 0, 12, 0))
  assert.deepEqual(frostScale(12, 18, 12, 1), frostScale(10, 12, 12, 1))
  for (const other of [
    frostScale(3, 8, 12, 0),
    frostScale(7, 12, 12, 0),
    frostScale(7, 8, 12, 3),
  ]) {
    assert.notEqual(regular.start, other.start)
    assert.notEqual(regular.end, other.end)
  }
})

test('Sumi decoration and cover treatment are independent from the colour base', () => {
  const sumi = { ...defaults, base: 'Суми' as const }
  const auto = plan(sumi).files
  assert.ok(
    auto.includes('sumi.css') && !auto.includes('ink.css') && !auto.includes('inkcover.css'),
  )
  const off = plan({ ...sumi, sumiCover: 'Выключить', sumiDecor: 'Выключить' }).files
  assert.ok(
    off.includes('sumibase.css') && !off.includes('ink.css') && !off.includes('inkcover.css'),
  )
  const decor = plan({ ...defaults, sumiDecor: 'Включить' }).files
  assert.ok(
    decor.includes('ink.css') && !decor.includes('sumi.css') && !decor.includes('inkcover.css'),
  )
  const photo = plan({ ...defaults, sumiCover: 'Включить', cover: 'https://example.org/photo.jpg' })
  assert.ok(photo.files.includes('inkcover.css') && !photo.files.includes('ink.css'))
  assert.match(photo.custom, /background-blend-mode:normal,luminosity,normal/)
  const { sumiCover, sumiDecor, ...legacy } = sumi
  assert.deepEqual(parseSettings(JSON.stringify(legacy)), sumi)
})

test('Glass is shared by all bases and every optional print is exported independently', () => {
  const theme = assets(
    (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
    () => '',
  )['theme.css']
  assert.ok(theme.includes('--n-glass:') && theme.includes('mask-composite: exclude'))
  const settings = { ...defaults, base: 'Суми' as const }
  const { ornament, ...legacy } = settings
  assert.deepEqual(parseSettings(JSON.stringify(legacy)), settings)
  const prints = options.ornament.map((ornament) => plan({ ...settings, ornament }).custom)
  assert.equal(new Set(prints).size, options.ornament.length)
  for (const css of prints) {
    assert.match(css, /--n-foam:url\("data:image\/svg\+xml;base64,/)
    assert.ok(!css.includes('--n-glass-radius'))
  }
  assert.ok(!plan({ ...settings, sumiDecor: 'Выключить' }).custom.includes('--n-foam:'))
})

test('Banner actions migrate to Tanzaku and only import the Hanko stamps when selected', () => {
  const { profileActions, ...old } = defaults
  assert.equal(parseSettings(JSON.stringify(old)).profileActions, 'Тандзаку')
  assert.equal(plan(defaults).files.includes('hanko.css'), false)
  const stamped = parseSettings(JSON.stringify({ ...old, profileActions: 'Ханко', motion: false }))
  assert.ok(plan(stamped).files.includes('hanko.css'))
  assert.ok(!plan(stamped).files.includes('motion.css'))
  assert.throws(() => parseSettings(JSON.stringify({ ...old, profileActions: 'Unknown' })))
})

test('Older presets adopt the Nagi pair and independent font settings survive export', () => {
  const { textFace, titleFace, titleWeight, ...legacy } = defaults
  assert.deepEqual(parseSettings(JSON.stringify(legacy)), defaults)
  assert.equal(textFace, 'Nagi Sora')
  assert.equal(titleFace, 'Nagi Kaku')
  const saved = { ...defaults, textFace: 'Nagi Nami', titleFace: 'Nagi Tsuki' }
  assert.deepEqual(parseSettings(JSON.stringify(saved)), saved)
  assert.throws(() => parseSettings(JSON.stringify({ ...defaults, titleWeight: 801 })))
  assert.throws(() => parseSettings(JSON.stringify({ ...defaults, textFace: 'unknown' })))
  const choice = parseSettings(
    JSON.stringify({ ...defaults, textFace: 'Manrope', titleFace: 'Nagi Nami', titleWeight: 680 }),
  )
  const { custom } = plan(choice)
  assert.ok(custom.includes('--font-main:"Manrope"'))
  assert.ok(custom.includes('--n-heading:"Nagi Nami"'))
  assert.ok(custom.includes('--n-heading-weight:680'))
  const css = assets(
    (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
    (name) => readFileSync('public/' + name).toString('base64'),
  )['theme.css']
  assert.ok(css.includes('--n-heading-weight:' + titleWeight))
  for (const name of ['sora', 'kaku', 'nami', 'tsuki']) {
    const bytes = readFileSync('public/nagi-' + name + '.woff2')
    assert.equal(bytes.toString('ascii', 0, 4), 'wOF2')
    assert.ok(css.includes('data:application/octet-stream;base64,' + bytes.toString('base64')))
  }
})

import { shio, shioCSS, svg, type Glyph } from '../src/theme/shio.ts'

test('Shio covers every theme mask, background and mobile tab without external files', () => {
  const all = assets(
    (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
    (file) => readFileSync('public/' + file).toString('base64'),
  )
  const css = Object.values(all).join('\n')
  for (const [, name] of css.matchAll(/var\((--(?:pg-(?:i|bg)|n-pair)-[\w-]+)/g))
    assert.ok(shioCSS.includes(name + ':url("data:image/svg+xml;base64,'), name)
  const glyphs = Object.keys(shio) as Glyph[]
  assert.equal(glyphs.length, 90)
  assert.equal(new Set(glyphs.map(svg)).size, glyphs.length)
  for (const key of glyphs) {
    const icon = svg(key)
    assert.ok(icon.includes('viewBox="0 0 24 24"'))
    assert.doesNotMatch(icon, /<script|<image|undefined|NaN/)
    assert.ok(css.includes('--pg-i-' + key + ':url("data:image/svg+xml;base64,' + btoa(icon)))
  }
})

import { matsuri } from '../src/theme/matsuri.ts'
import { render } from '../src/theme/shio.ts'

test('Matsuri is independent from text and heading faces and has no fallback to Shio', () => {
  const { iconSet, ...old } = defaults
  assert.equal(parseSettings(JSON.stringify(old)).iconSet, 'Shio')
  assert.throws(() => parseSettings(JSON.stringify({ ...old, iconSet: 'unknown' })))
  const styles = assets(
    (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
    (file) => readFileSync('public/' + file).toString('base64'),
  )
  assert.deepEqual(Object.keys(matsuri).sort(), Object.keys(shio).sort())
  assert.equal(new Set(Object.values(matsuri)).size, 90)
  for (const key of Object.keys(shio) as Glyph[]) {
    assert.notEqual(matsuri[key], shio[key])
    assert.ok(
      styles['matsuri.css'].includes(
        '--pg-i-' + key + ':url("data:image/svg+xml;base64,' + btoa(render(matsuri, key)),
      ),
    )
  }
  const modules = (patch: Partial<typeof defaults>) =>
    plan({ ...defaults, ...patch }).files.filter((name) =>
      ['matsuri.css', 'mochi.css', 'raijin.css'].includes(name),
    )
  assert.deepEqual(modules({}), [])
  assert.deepEqual(modules({ iconSet: 'Matsuri' }), ['matsuri.css'])
  assert.deepEqual(modules({ textFace: 'Nagi Mochi', titleFace: 'Nagi Mochi' }), ['mochi.css'])
  assert.deepEqual(modules({ titleFace: 'Nagi Raijin' }), ['raijin.css'])
  for (const family of ['mochi', 'raijin'] as const) {
    const bytes = readFileSync('public/nagi-' + family + '.woff2')
    assert.equal(bytes.toString('ascii', 0, 4), 'wOF2')
    assert.ok(
      styles[(family + '.css') as 'mochi.css' | 'raijin.css'].includes(bytes.toString('base64')),
    )
  }
})

import { yomi } from '../src/theme/yomi.ts'
import { kiriko } from '../src/theme/kiriko.ts'
test('Kiriko has a unique cut for each symbol and ships as a separate module', () => {
  const styles = assets(
    (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
    (file) => readFileSync('public/' + file).toString('base64'),
  )
  const keys = Object.keys(shio) as Glyph[]
  assert.deepEqual(Object.keys(kiriko).sort(), keys.slice().sort())
  assert.equal(
    new Set([shio, matsuri, yomi, kiriko].flatMap((pack) => Object.values(pack))).size,
    360,
  )
  assert.ok(!plan(defaults).files.includes('kiriko.css'))
  assert.ok(plan({ ...defaults, iconSet: 'Kiriko' }).files.includes('kiriko.css'))
  for (const key of keys) {
    const data = render(kiriko, key)
    assert.doesNotMatch(data, /<script|<image|undefined|NaN/)
    assert.ok(
      styles['kiriko.css'].includes(
        '--pg-i-' + key + ':url("data:image/svg+xml;base64,' + btoa(data),
      ),
    )
  }
})

test('Yomi has distinct mask artwork and both new faces are opt-in', () => {
  const styles = assets(
    (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
    (file) => readFileSync('public/' + file).toString('base64'),
  )
  const keys = Object.keys(shio) as Glyph[]
  assert.deepEqual(Object.keys(yomi).sort(), keys.slice().sort())
  assert.equal(
    new Set([...Object.values(yomi), ...Object.values(matsuri), ...Object.values(shio)]).size,
    270,
  )
  for (const k of keys) {
    const data = render(yomi, k)
    assert.doesNotMatch(data, /<script|<image|undefined|NaN/)
    assert.ok(
      styles['yomi.css'].includes('--pg-i-' + k + ':url("data:image/svg+xml;base64,' + btoa(data)),
    )
  }
  const base = plan(defaults).files
  assert.ok(!base.some((x) => ['yomi.css', 'kairo.css', 'fude.css'].includes(x)))
  const custom = parseSettings(
    JSON.stringify({
      ...defaults,
      titleFace: 'Nagi Fude',
      textFace: 'Nagi Kairo',
      iconSet: 'Yomi',
    }),
  )
  assert.deepEqual(
    plan(custom).files.filter((f) => !base.includes(f)),
    ['yomi.css', 'kairo.css', 'fude.css'],
  )
  for (const name of ['fude', 'kairo'] as const) {
    const font = readFileSync('public/nagi-' + name + '.woff2')
    assert.ok(styles[(name + '.css') as 'kairo.css' | 'fude.css'].includes(font.toString('base64')))
  }
  for (const id of [
    'club',
    'forum',
    'contest',
    'ranking',
    'novel',
    'article',
    'critique',
    'tierlist',
    'collection',
  ])
    assert.ok(styles['theme.css'].includes('var(--pg-i-' + id + ')'))
  assert.doesNotMatch(
    styles['theme.css'],
    /background(?:-image)?:[^;{}]*var\(--(?:pg-i-|pg-glyph|pg25-art)/,
  )
})

test('All eight banner masks are standalone SVG with independent motion', () => {
  const sheets = assets(
    (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
    () => '',
  )
  assert.equal(Object.keys(scenes).length, 8)
  assert.equal(new Set(Object.values(scenes)).size, 8)
  for (const landscape of Object.keys(sceneNames) as (keyof typeof sceneNames)[]) {
    const id = sceneNames[landscape]
    const vector = scenes[id]
    const group = ['torii', 'fuji', 'coast', 'skyline'].includes(id) ? 'landscapes' : 'urban'
    assert.equal(readFileSync('covers/' + group + '/' + id + '.svg', 'utf8'), vector + '\n')
    assert.match(vector, /^<svg /)
    assert.doesNotMatch(vector, /<image|<text|data:image|href="(?!#)/)
    assert.ok(
      sheets['shio.css'].includes(
        '--n-scene-' + id + ':url("data:image/svg+xml;base64,' + btoa(vector),
      ),
    )
    assert.ok(sheets['breeze.css'].includes('--n-drift-' + id + ':'))
    for (const base of options.base) {
      const s = parseSettings(JSON.stringify({ ...defaults, base, landscape }))
      assert.equal(sceneKey(s), id)
      assert.ok(plan(s).files.includes('breeze.css'))
      for (const patch of [{ coverMotion: false }, { motion: false }, { horizon: false }])
        assert.ok(!plan({ ...s, ...patch }).files.includes('breeze.css'))
      for (const patch of [
        { cover: 'https://img.test/a.jpg' },
        { coverData: 'data:image/jpeg;base64,/9j/AAAA' },
      ]) {
        const photo = plan({ ...s, ...patch })
        assert.ok(!photo.custom.includes('--n-scene-' + id))
        assert.ok(photo.custom.includes('nagi-light'))
      }
    }
  }
  for (const landscape of ['Энсо', 'Кицунэ', 'Письмо весны', 'Чайный дух']) {
    const { coverMotion, ...old } = defaults
    const migrated = parseSettings(JSON.stringify({ ...old, landscape }))
    assert.equal(migrated.coverMotion, coverMotion)
    assert.ok(sceneKey(migrated) in scenes)
  }
})

test('Glass and contact modes round trip old and new settings', () => {
  const { glass, ...old } = defaults
  assert.equal(glass, true)
  const restored = parseSettings(
    JSON.stringify({ ...old, socialMode: 'Аватары', clubMode: 'Список' }),
  )
  assert.equal(restored.glass, true)
  assert.equal(restored.socialMode, 'Аватары')
  assert.equal('clubMode' in restored, false)
  const clubOnly = parseSettings(
    JSON.stringify({ ...old, friends: false, clubs: true, clubMode: 'Список', glass: false }),
  )
  assert.equal(clubOnly.socialMode, 'Список')
  assert.equal(clubOnly.glass, false)
  assert.match(plan(clubOnly).custom, /--n-glass-content:none/)
  assert.match(plan(clubOnly).custom, /--n-glass-blur:none/)
})
