import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { defaults, parseSettings, restoreSettings, schemes, withBase } from '../src/theme/model.ts'
import { revision } from '../src/theme/release.ts'
import { site } from '../src/theme/publish.ts'

const read = (file) => readFileSync('dist/' + file, 'utf8')
assert.ok(read('shio.css') === read('theme.css'), 'Both import paths must contain the same theme')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
})
try {
  const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] })
  await page.route('**/*', (route) =>
    route.request().url() === site
      ? route.fulfill({ contentType: 'text/html', body: read('index.html') })
      : route.abort(),
  )
  await page.goto(site)
  const css = page.getByLabel('Код CSS', { exact: true })
  const format = page.getByLabel('Формат CSS')
  const profile = await browser.newPage({ viewport: { width: 390, height: 850 } })
  let release = 'first'
  await profile.route('**/*', (route) => {
    const url = route.request().url()
    if (!url.startsWith(site)) return route.abort()
    const file = url.slice(site.length).split('?')[0]
    const update = file === 'shio.css' ? 'body{--release:' + release + '}' : ''
    return route.fulfill({
      headers: { 'cache-control': 'no-store' },
      contentType: 'text/css',
      body: read(file) + update,
    })
  })
  for (const settings of [
    defaults,
    {
      ...defaults,
      iconSet: 'Kiriko',
      landscape: 'Нэко-сеть',
      textFace: 'Nagi Nami',
      titleFace: 'Nagi Tsuki',
      accent: '#aacfdb',
    },
    {
      ...defaults,
      iconSet: 'Yomi',
      landscape: 'Нэко-сеть',
      textFace: 'Nagi Kairo',
      titleFace: 'Nagi Fude',
      accent: '#ff624e',
    },
    {
      ...defaults,
      iconSet: 'Matsuri',
      textFace: 'Nagi Mochi',
      titleFace: 'Nagi Raijin',
      accent: '#ae564a',
    },
    {
      ...defaults,
      ...withBase(
        schemes.find((s) => s.scheme === 'Полюс'),
        'Суми',
      ),
      base: 'Суми',
      socialLayout: 'Вкладки',
      socialMode: 'Аватары',
      clubMode: 'Список',
      historyMode: 'Хронология',
      order: 'banner,social,comments,stats,history,activity,favorites,badges',
      mobileOrder: 'banner,favorites,badges,stats,social,history,activity,comments',
    },
    {
      ...defaults,
      ...schemes[5],
      profileActions: 'Ханко',
      sumiCover: 'Включить',
      sumiDecor: 'Включить',
      cover: 'https://demo.test/banner.jpg',
      coverDim: 10,
      coverGradient: 75,
      coverTone: 'Осветление',
      menuLabels: 'Линия',
      feedHeight: 720,
    },
    {
      ...defaults,
      searchMode: 'В меню',
      extrasMode: 'Карточки',
      motion: false,
      grouping: 'Два списка',
      hideManga: 31,
      comments: false,
      coverData: 'data:image/jpeg;base64,/9j/AAAA',
    },
  ]) {
    await page.locator('.file-menu input').setInputFiles({
      name: 'project.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(settings)),
    })
    await page.getByText('Настройки загружены').waitFor()
    await page.locator('[title="Код CSS"]').click()
    const linked = await css.inputValue()
    assert.ok(linked.startsWith('@import url("' + site + 'shio.css' + revision + '");'))
    assert.ok(linked.length < 19000)
    assert.equal(linked.includes('--n-legend-bg:transparent'), settings.menuLabels === 'Линия')
    const migrated = parseSettings(JSON.stringify(settings))
    assert.deepEqual(restoreSettings(linked), migrated)
    assert.doesNotMatch(linked, /(?:contacts|tabs|split|swipe)\.css/)
    const expanded = linked.replace(/^@import url\("(.+)"\);$/gm, (_, url) => {
      assert.ok(url.startsWith(site))
      assert.equal(new URL(url).search, revision)
      const file = url.slice(site.length, -revision.length)
      assert.match(file, /^[a-z]+\.css$/)
      const module = read(file)
      assert.doesNotMatch(module, /@import|Nagi:2 |demo\.test|data:image\/jpeg/)
      return module
    })
    await format.selectOption('snapshot')
    const snapshot = await css.inputValue()
    assert.ok(snapshot === expanded, 'Inlining all linked files must exactly match the snapshot')
    assert.deepEqual(restoreSettings(snapshot), migrated)
    await page.locator('.code-view button').last().click()
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())) === snapshot)
    await page.locator('[title="Просмотр"]').click()
    await page.locator('.copy').click()
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())) === linked)
    for (release of ['first', 'next']) {
      await profile.goto('about:blank')
      await profile.setContent(
        '<!doctype html><style>' +
          linked +
          '</style><body class="p-profiles-show" id="profiles_show"><div class="l-page"><div class="profile-head"><div class="c-brief"></div></div></div></body>',
      )
      const [version, accent, height, cover] = await profile.evaluate(() => {
        const value = (name) => getComputedStyle(document.body).getPropertyValue(name).trim()
        return [
          value('--release'),
          value('--m-accent'),
          value('--n-feed-height'),
          getComputedStyle(document.querySelector('.c-brief')).backgroundImage,
        ]
      })
      assert.equal(version, release)
      assert.equal(accent, settings.accent)
      assert.equal(height, settings.feedHeight + 'px')
      if (settings.cover || settings.coverData)
        assert.ok(cover.includes(settings.coverData || settings.cover))
    }
    await page.reload()
  }
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await page.locator('[title="Код CSS"]').click()
    const bar = page.locator('.code-view > div')
    assert.ok(
      await bar.evaluate((el) => el.scrollWidth <= el.clientWidth),
      'Toolbar overflow at ' + width,
    )
    await page.getByRole('button', { name: 'Скрипты', exact: true }).click()
    const addon = page.locator('.addon-library')
    assert.ok(await addon.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    assert.deepEqual(
      await addon.locator('.addon-install').evaluateAll((links) => links.map((a) => a.href)),
      [site + 'userscripts/nagi-frost.user.js', site + 'userscripts/nagi-friends.user.js'],
    )
    await page.keyboard.press('Escape')
    await page.getByTitle('Как установить', { exact: true }).click()
    assert.equal(await page.locator('dialog a[href$=".user.js"]').count(), 0)
    await page.locator('dialog .primary').click()
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).startsWith('@import'))
    await page.reload()
  }
  console.log('Linked CSS, snapshots, round trips, upgrades and mobile controls passed')
} finally {
  await browser.close()
}
