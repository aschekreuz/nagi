import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const html = await readFile('dist/index.html', 'utf8')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 940 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  page.setDefaultTimeout(16000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url === 'https://mori.test/') return route.fulfill({ body: html, contentType: 'text/html' })
    if (url.endsWith('blocked.svg') && route.request().headers().origin) return route.abort()
    if (url.startsWith('https://img.test/'))
      return route.fulfill({
        headers: url.endsWith('blocked.svg') ? {} : { 'Access-Control-Allow-Origin': '*' },
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect fill="navy" width="640" height="360"/></svg>',
      })
    errors.push(url)
    return route.abort()
  })
  await page.goto('https://mori.test/')
  const frame = page.frameLocator('iframe')
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  const go = (i) => page.locator('.pages button').nth(i).click()
  const css = (sel, prop) =>
    frame
      .locator(sel)
      .first()
      .evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop)
  const tool = (id) => page.locator('[data-tool="' + id + '"] .section').click()
  const getFile = async (name) => {
    await page.locator('.download').click()
    const promise = page.waitForEvent('download')
    await click(name)
    return readFile(await (await promise).path(), 'utf8')
  }
  await frame.locator('.c-brief').waitFor()

  await go(4)
  const rail = frame.locator('.fc-ongoings>.inner')
  await rail.waitFor()
  const posters = await rail
    .locator('.c-column')
    .evaluateAll((nodes) => nodes.map((el) => el.offsetTop))
  assert.equal(posters.length, 8)
  assert.equal(new Set(posters).size, 1)
  assert.equal(
    await frame
      .locator('.news_wall .poster')
      .first()
      .evaluate((el) => getComputedStyle(el).maxHeight),
    'none',
  )
  await page.locator('[data-option=homeShows] input').click()
  assert.equal(await rail.isVisible(), false)
  await page.locator('[data-option=homeShows] input').click()
  await go(0)
  await tool('palette')
  const banner = '.c-brief'
  const height = () => frame.locator(banner).evaluate((e) => e.offsetHeight)
  const originalHeight = await height()
  const originalAvatar = await css('.c-brief .avatar img', 'width')
  assert.equal(await css('body', '--rose'), '#eea5b1')
  assert.equal(await css('.cc-favourites', 'display'), 'none')
  const actions = frame.locator('.c-brief .profile-actions')
  assert.equal(await actions.locator('> :visible').count(), 4)
  assert.equal(await actions.locator('.history-action').count(), 0)
  assert.equal(await actions.locator('.ban').getAttribute('title'), 'История банов')
  const selections = new Set(),
    bars = new Set()
  const snapshots = new Set()
  for (const mode of ['Светлая', 'Тёмная']) {
    await click(mode)
    for (const name of await page.locator('.color-pairs button').allTextContents()) {
      await click(name)
      assert.equal(await page.locator('.color-pairs [aria-pressed=true]').textContent(), name)
      snapshots.add((await css('body', '--rose')) + (await css('body', '--m-page')))
      const [highlight, bar, accent] = await frame.locator('body').evaluate((el) => {
        const doc = el.ownerDocument
        const probe = doc.createElement('span')
        probe.style.color = 'var(--m-accent)'
        el.append(probe)
        const value = getComputedStyle(probe).color
        probe.remove()
        return [
          getComputedStyle(doc.querySelector('h1'), '::selection').backgroundColor,
          getComputedStyle(doc.querySelector('.activity .graph .bar')).backgroundColor,
          value,
        ]
      })
      assert.equal(highlight, accent)
      assert.equal(bar, accent)
      selections.add(highlight)
      bars.add(await css('body', '--pg-stat-fill2'))
      assert.equal(await frame.locator('.stat_name:visible').count(), 10)
    }
  }
  assert.equal(snapshots.size, 30)
  assert.equal(selections.size, 30)
  assert.equal(bars.size, 30)
  const beforeLogo = await page.locator('.brand img').getAttribute('src')
  await click('Полюс')
  assert.notEqual(await page.locator('.brand img').getAttribute('src'), beforeLogo)
  assert.equal(await css('body', '--n-disc'), await css('body', '--m-accent'))
  const surface = await css('body', '--m-page')
  const wave = await css('body', '--n-glint')
  await click('Основа · Суми')
  await click('Янтарь')
  assert.notEqual(await css('body', '--n-glint'), wave)
  assert.equal(
    await page.getByRole('button', { name: 'Основа · Суми' }).getAttribute('aria-pressed'),
    'true',
  )
  await click('Полюс')
  const ink = await css('body', '--m-accent')
  await click('Основа · Тушь')
  assert.equal(await css('body', '--m-page'), '#000000')
  assert.equal(await css('body', '--m-accent'), ink)
  await click('Основа · По схеме')
  assert.equal(await css('body', '--m-page'), '#090e17')
  await click('Основа · Классика')
  assert.equal(await css('body', '--m-page'), surface)
  await page.locator('.seed-box summary').click()
  await page.getByLabel('HEX для генератора').fill('446688')
  await page.getByLabel('Цвет для генератора').fill('#27bb87')
  const one = await css('body', '--rose')
  await click('Светлая')
  assert.notEqual(await css('body', '--rose'), one)
  await click('Тёмная')
  assert.equal(await css('body', '--rose'), one)
  await click('Сакура')
  const held = frame.locator('.anime .stat_name[data-type=on_hold] a')
  await held.hover()
  assert.match(await frame.locator('.inspect-tip').innerText(), /Статистика списков/)
  await held.click()
  assert.equal(
    await page
      .locator('[data-option=statusCards], [data-option=grouping], [data-option=socialLayout]')
      .count(),
    0,
  )
  const stats = page.getByRole('switch', { name: 'Статистика списков' })
  await stats.click()
  assert.equal(await frame.locator('.stat_name:visible').count(), 0)
  await stats.click()
  assert.equal(await frame.locator('.stat_name:visible').count(), 10)
  await page.locator('.pick').click()
  await held.hover()
  assert.equal(await frame.locator('.inspect-tip').count(), 0)
  await held.click()
  assert.equal(await frame.locator('.list-groups header').count(), 6)
  await frame.locator('.collapse button').first().click()
  assert.equal(await frame.locator('.list-lines').count(), 5)
  assert.equal(await frame.locator('.list-groups .collapsed.tiny:visible').count(), 0)
  await go(0)
  await page.locator('.pick').click()
  const about = frame.locator('.profile-content>.about')
  const bioToggle = page.getByRole('switch', { name: 'Обо мне', exact: true })
  if ((await page.locator('[data-tool=blocks] .section').getAttribute('aria-expanded')) === 'false')
    await tool('blocks')
  const gallery = page.locator('[data-option=extrasMode] select')
  await gallery.selectOption('Карточки')
  const postersVisible = async () => {
    const sizes = await frame
      .locator('.cc-favourites picture img:visible')
      .evaluateAll((nodes) =>
        nodes.map((img) => [img.clientWidth, img.clientHeight, img.naturalWidth]),
      )
    assert.ok(
      sizes.length >= 3 && sizes.every(([w, h, n]) => n > 0 && w > 0 && Math.abs(h - w * 1.4) < 2),
      JSON.stringify(sizes),
    )
  }
  await postersVisible()
  await gallery.selectOption('Ссылки')
  const beforeFeed = async () => {
    assert.ok(
      await about.evaluate((el) => {
        const feed = el.parentElement.querySelector('#comments-head').closest('.block')
        return (
          el.offsetWidth === feed.offsetWidth &&
          el.getBoundingClientRect().bottom <= feed.getBoundingClientRect().top &&
          Number(getComputedStyle(el).order) === Number(getComputedStyle(feed).order) - 1
        )
      }),
    )
  }
  await beforeFeed()
  const clubLogo = '.cc-2a .b-club a img'
  assert.equal(await css(clubLogo, 'filter'), 'grayscale(1)')
  assert.equal(
    await css(clubLogo, 'transition-duration'),
    await css('.cc-2a .b-user a img', 'transition-duration'),
  )
  await frame.locator(clubLogo).first().hover()
  await frame
    .locator(clubLogo)
    .first()
    .evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((animation) => animation.finished))
    })
  assert.equal(await css(clubLogo, 'filter'), 'none')
  await bioToggle.click()
  assert.equal(await about.isVisible(), false)
  await bioToggle.click()
  const toggle = page.getByRole('switch', { name: 'Комментарии', exact: true })
  await toggle.click()
  assert.equal(await frame.locator('.b-comments:visible').count(), 0)
  assert.equal(await about.isVisible(), true)
  await toggle.click()
  assert.equal(await frame.locator('.b-comments:visible').count(), 1)
  console.log('30 color variants, custom seed, linked hover and status visibility passed')
  const cards = frame.locator('.stat_names>.stat_name[data-type]>a')
  const sizes = await cards.evaluateAll((links) =>
    links.map((a) => [a.offsetWidth, a.offsetHeight]),
  )
  assert.equal(sizes.length, 10)
  for (const [w, h] of sizes) {
    assert.ok(Math.abs(w - sizes[0][0]) <= 1 && h === sizes[0][1] && h >= 60)
  }
  assert.equal(await frame.locator('.compatibility:visible').count(), 2)
  await frame
    .locator('.compatibility')
    .first()
    .evaluate((el) => {
      const sample = el.cloneNode(false)
      sample.innerHTML = '<a href="/users/similar">Похожие пользователи</a>'
      el.after(sample)
      if (getComputedStyle(sample).display !== 'none') throw Error('Own profile shortcut visible')
      sample.innerHTML =
        '<span class="link-replacement"><span class="text zero">Нет совместимости</span></span>'
      if (!sample.clientWidth) throw Error('Private list compatibility lost')
      sample.remove()
    })
  assert.ok(
    await frame.locator('.c-lists-info').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  )
  const checkFeed = async () => {
    const result = await frame.locator('.profile-content .b-comments').evaluate(async (list) => {
      const card = list.closest('.block')
      const positions = () =>
        ['#comments-head', 'textarea', '.b-buttons'].map(
          (sel) => card.querySelector(sel).getBoundingClientRect().top,
        )
      const before = positions()
      const y = list.firstElementChild.getBoundingClientRect().top
      list.scrollTop = list.scrollHeight
      await new Promise((resolve) => requestAnimationFrame(resolve))
      const moved = y - list.firstElementChild.getBoundingClientRect().top
      const after = positions()
      list.scrollTop = 0
      return { before, after, moved, height: card.offsetHeight, listHeight: list.clientHeight }
    })
    assert.deepEqual(result.before, result.after)
    assert.ok(
      result.moved > 50 && result.height <= 820 && result.listHeight > 58,
      JSON.stringify(result),
    )
  }
  await checkFeed()
  await page.locator('#feedHeight').fill('320')
  await checkFeed()
  await page.locator('#feedHeight').fill('820')
  console.log('Status geometry, separate lists, compatibility and comment scroll passed')
  await frame.locator('.c-brief .avatar img').click()
  const imageSel = '.c-brief .avatar img'
  assert.equal(await css(imageSel, 'box-shadow'), 'none')
  await page.getByRole('switch', { name: 'Рамка аватара' }).click()
  assert.notEqual(await css(imageSel, 'box-shadow'), 'none')
  const radii = new Set()
  for (const shape of await page.locator('.shape-grid button').all()) {
    await shape.click()
    radii.add(await css(imageSel, 'border-radius'))
  }
  assert.equal(radii.size, 3)
  assert.equal(await page.locator('#avatarSize').count(), 0)
  assert.equal(await css(imageSel, 'width'), originalAvatar)
  await page.locator('.comparison').click()
  assert.equal(await css('.c-brief .avatar img', 'width'), originalAvatar)
  await page.locator('.comparison').click()
  await tool('cover')
  const picker = page.locator('.scene-picker')
  const art = async () =>
    frame.locator('.c-brief header.head').evaluate((e) => getComputedStyle(e, '::before').maskImage)
  const scenes = new Set()
  for (const button of await picker.locator('[role=group] button').all()) {
    await button.click()
    assert.equal(await button.getAttribute('aria-pressed'), 'true')
    scenes.add(await art())
  }
  assert.equal(scenes.size, 8)
  assert.equal([...scenes].filter((s) => s.includes('data:image/svg+xml;base64,')).length, 8)
  await picker.locator('button').first().click()
  await page
    .getByLabel('Локальная обложка')
    .setInputFiles({ name: 'local.png', mimeType: 'image/png', buffer: await page.screenshot() })
  await page.locator('.cover-frame img[src^="data:"]').waitFor()
  assert.match(await getFile('Скачать CSS'), /--profile-cover:url\("data:image\/jpeg;base64,/)
  await click('Убрать')
  await page.locator('#cover').fill('https://img.test/cover.svg')
  await click('Применить')
  await page.getByText('Убрать', { exact: true }).waitFor()
  assert.match(
    await css('.c-brief', 'background-image'),
    /^linear-gradient.*img\.test.*radial-gradient/,
  )
  const initialShade = await css('.c-brief', 'background-image')
  await page.locator('#coverGradient').fill('72')
  assert.notEqual(await css('.c-brief', 'background-image'), initialShade)
  await page.locator('[data-tool=cover] summary').click()
  const desktopHeight = await height()
  await page.locator('#mobileHeight').fill('245')
  assert.equal(await height(), desktopHeight)
  await click('Телефон')
  await page.waitForTimeout(300)
  assert.equal(await height(), 245)
  await click('Компьютер')
  await page.waitForTimeout(300)
  assert.equal(await height(), desktopHeight)
  const gradientToggle = page.getByRole('switch', { name: 'Градиент под именем' })
  await gradientToggle.click()
  assert.equal(await page.locator('#coverGradient').count(), 0)
  const uniformShade = await css('.c-brief', 'background-image')
  assert.notEqual(uniformShade, initialShade)
  await page.locator('#coverDim').fill('0')
  assert.notEqual(await css('.c-brief', 'background-image'), uniformShade)
  assert.match(await getFile('Скачать CSS'), /#17141b00 0%,#17141b00 36%,#17141b00 74%/)
  await gradientToggle.click()
  await page.getByLabel('Свет и тень').selectOption('Осветление')
  await page.locator('#coverDim').fill('25')
  assert.match(await css('.c-brief', 'background-image'), /255, 255, 255/)
  await page.getByLabel('Свет и тень').selectOption('Затемнение')
  for (const key of ['coverDim', 'coverGradient'])
    await page.locator('[data-option="' + key + '"] button').click()
  assert.equal(await css('.c-brief', 'background-image'), initialShade)
  await click('Встроить копию в CSS')
  await page.getByText('Вернуть ссылку вместо копии', { exact: true }).waitFor()
  assert.match(await css('.c-brief', 'background-image'), /data:image\/jpeg;base64,/)
  const embedded = await getFile('Скачать CSS')
  assert.match(embedded, /--profile-cover:url\("data:image\/jpeg;base64,/)
  await click('Вернуть ссылку вместо копии')
  await page.locator('#position').fill('32')
  assert.equal(await css('.c-brief', 'background-position'), '50% 50%, 50% 32%, 50% 50%')
  await click('Из обложки')
  await page.getByRole('status').filter({ hasText: 'Цвета подобраны' }).waitFor()
  const auto = JSON.parse(await getFile('Сохранить настройки'))
  assert.equal(auto.scheme, 'Из обложки')
  assert.ok(auto.generated.length === 60 && auto.accent !== '#eea5b1' && auto.partner.length === 60)
  await page.getByLabel('Яркость схемы').selectOption('light')
  await click('Из обложки')
  await page.waitForFunction(
    (value) =>
      getComputedStyle(document.querySelector('iframe').contentDocument.body).getPropertyValue(
        '--m-page',
      ) !== value,
    auto.page,
  )
  const light = JSON.parse(await getFile('Сохранить настройки'))
  assert.notEqual(light.page, auto.page)
  await page.locator('#cover').fill('https://img.test/blocked.svg')
  await click('Применить')
  await page.waitForFunction(() =>
    getComputedStyle(
      document.querySelector('iframe').contentDocument.querySelector('.c-brief'),
    ).backgroundImage.includes('blocked.svg'),
  )
  await click('Из обложки')
  await page.getByText('Выбрать копию для анализа').waitFor()
  await page
    .locator('.extract input')
    .setInputFiles({ name: 'copy.png', mimeType: 'image/png', buffer: await page.screenshot() })
  await page.getByRole('status').filter({ hasText: 'Цвета подобраны' }).waitFor()
  assert.equal(
    JSON.parse(await getFile('Сохранить настройки')).cover,
    'https://img.test/blocked.svg',
  )
  await page.locator('#cover').fill('https://img.test/cover.svg')
  await click('Применить')
  await page.waitForFunction(() =>
    getComputedStyle(
      document.querySelector('iframe').contentDocument.querySelector('.c-brief'),
    ).backgroundImage.includes('cover.svg'),
  )
  assert.equal(await css('.c-brief', 'background-blend-mode'), 'normal, normal, normal')
  assert.equal(await css('.c-brief header.head', 'background-color'), 'rgba(0, 0, 0, 0)')
  await tool('palette')
  await click('Тёмная')
  await click('Сакура')
  await click('Порядок блоков')
  const drag = async (a, b) => {
    const source = frame.locator('#move-' + a + ' button').first()
    const target = frame.locator('#move-' + b)
    await source.waitFor()
    await frame.locator('.l-page .c-brief').evaluate(
      (el, id) => {
        const doc = el.ownerDocument
        doc.querySelector(id).scrollIntoView({ block: 'center', behavior: 'instant' })
      },
      a === 'clubs' ? '.cc-2a .b-clubs' : '.c-brief',
    )
    await page.waitForTimeout(100)
    const start = await source.boundingBox(),
      end = await target.boundingBox()
    await page.mouse.move(start.x + 12, start.y + 15)
    await page.mouse.down()
    await page.mouse.move(end.x + 55, end.y + 30, { steps: 10 })
    await page.mouse.up()
  }
  await click('Готово')
  await tool('blocks')
  assert.equal(await page.locator('[data-option=contacts]').count(), 0)
  assert.equal(await css('.c-right>.cc-2a', 'display'), 'contents')
  await click('Порядок блоков')
  await drag('clubs', 'friends')
  assert.ok(
    Number(await css('.cc-2a>.c-column:has(>.b-clubs)', 'order')) <
      Number(await css('.cc-2a>.c-column:has(>.cc-friends)', 'order')),
  )
  await click('Вернуть порядок')
  await click('Готово')
  await click('Порядок блоков')
  await drag('stats', 'banner')
  assert.ok(Number(await css('.c-info', 'order')) < Number(await css('.c-brief', 'order')))
  await click('Телефон')
  await page.waitForTimeout(200)
  assert.ok(Number(await css('.c-info', 'order')) > Number(await css('.c-brief', 'order')))
  await drag('stats', 'activity')
  assert.ok(Number(await css('.c-info', 'order')) < Number(await css('.cc-2>.c-left', 'order')))
  await click('Компьютер')
  await page.waitForTimeout(200)
  assert.ok(Number(await css('.c-info', 'order')) < Number(await css('.c-brief', 'order')))
  const layoutConfig = JSON.parse(await getFile('Сохранить настройки'))
  assert.ok(
    layoutConfig.order.startsWith('stats,banner') &&
      layoutConfig.mobileOrder.startsWith('banner,stats'),
  )
  await click('Вернуть порядок')
  await click('Готово')
  console.log('Cover sampling, CORS fallback and independent desktop/mobile drag passed')
  await page.getByRole('switch', { name: 'История', exact: true }).click()
  assert.equal(await css('.c-history', 'display'), 'none')
  assert.equal(await css('.profile-content .c-left', 'grid-column-end'), '-1')
  await page.keyboard.press('Control+z')
  assert.notEqual(await css('.c-history', 'display'), 'none')
  await page.keyboard.press('Control+Shift+z')
  assert.equal(await css('.c-history', 'display'), 'none')
  await tool('palette')
  await page.locator('.color-details summary').click()
  await page.locator('#accent').fill('#f5cc94')
  assert.equal(await css('body', '--rose'), '#f5cc94')
  assert.equal(await css('.c-history', 'display'), 'none')
  assert.equal(await css('body', '--rose'), '#f5cc94')
  assert.match(
    await css('.c-brief', 'background-image'),
    /^linear-gradient.*img\.test.*radial-gradient/,
  )
  assert.equal(await page.locator('[data-tool=content]').count(), 0)
  await go(1)
  assert.ok(await frame.locator('.entries').first().isVisible())
  await go(2)
  assert.ok(await frame.locator('.c-characters').first().isVisible())
  await go(3)
  await frame.locator('.reco-act-skip').click()
  assert.equal(await frame.locator('.reco-card-name').innerText(), 'Тайтл 02')
  await go(0)
  const source = await getFile('Скачать CSS')
  const json = await getFile('Сохранить настройки')
  assert.ok(source.includes('https://img.test/cover.svg'))
  await page.locator('.copy').click()
  assert.ok((await page.evaluate(() => navigator.clipboard.readText())) === source)
  await page.reload()
  await frame.locator('.c-brief').waitFor()
  assert.equal(await css('body', '--rose'), '#f5cc94')
  for (const [name, data] of [
    ['theme.json', json],
    ['theme.css', source],
  ]) {
    await page.locator('.panel-title button').first().click()
    await page.locator('dialog .primary').click()
    assert.equal(await css('.c-brief', 'background-image'), 'none')
    await page
      .locator('.file-menu input')
      .setInputFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(data) })
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('iframe').contentDocument.body).getPropertyValue(
          '--rose',
        ) === '#f5cc94',
    )
    assert.ok((await getFile('Скачать CSS')) === source)
  }
  console.log(
    'Schemes, URL, controls, comparison, undo/redo, autosave, downloads, clipboard and imports passed',
  )
  await page.addInitScript(() => localStorage.clear())
  for (const width of [320, 390, 413, 768, 900, 1024, 1366, 1920]) {
    await page.setViewportSize({ width, height: 820 })
    await page.reload()
    await frame.locator('.c-brief').waitFor()
    if (width <= 860) await page.locator('.mobile-tabs button').first().click()
    await click(
      width === 390 || width === 1024
        ? 'Сумерки'
        : width === 768
          ? 'Лёд'
          : width === 1366
            ? 'Лён'
            : 'Хвоя',
    )
    if (width === 390) {
      const search = '.menu-icon.search.mobile'
      assert.equal(await css(search, 'position'), 'fixed')
      await tool('interface')
      await page.locator('[data-option=searchMode] select').selectOption('В меню')
      assert.equal(await css(search, 'position'), 'static')
      await page.locator('[data-option=searchMode] select').selectOption('Сбоку')
      assert.equal(await css(search, 'position'), 'fixed')
    }
    if (width === 390) {
      await tool('blocks')
      await gallery.selectOption('Карточки')
      await postersVisible()
      const activity = page.getByRole('switch', { name: 'Время и график активности', exact: true })
      await activity.click()
      assert.equal(await frame.locator('.cc-2>.c-left :is(.lifetime,.activity):visible').count(), 0)
      await activity.click()
      assert.equal(await frame.locator('.cc-2>.c-left :is(.lifetime,.activity):visible').count(), 2)
      for (const [name, sel] of [
        ['Друзья', '.cc-2a .b-clubs'],
        ['Клубы', '.cc-2a .cc-friends'],
      ]) {
        const control = page.getByRole('switch', { name, exact: true })
        await control.click()
        assert.ok(
          await frame
            .locator(sel)
            .evaluate(
              (el) =>
                el.clientWidth &&
                el.scrollHeight <= el.clientHeight + 1 &&
                el.scrollWidth <= el.clientWidth + 1 &&
                getComputedStyle(el).overflowX === 'clip' &&
                el.closest('.cc-2a').scrollWidth === el.closest('.cc-2a').clientWidth,
            ),
          name,
        )
        await control.click()
      }
      await gallery.selectOption('Ссылки')
    }
    if (width <= 860) await page.locator('.panel-title .close').click()
    await beforeFeed()
    if (width === 390) {
      await frame.locator('.menu-icon.search.mobile').click()
      await frame.locator('.global-search input').fill('клуб')
      assert.equal(await frame.locator('.sample-search a').count(), 2)
      await frame.locator('.sample-search button').click()
    }
    if (width <= 413) {
      for (const [type, label] of [
        ['anime', 'Смотрю'],
        ['manga', 'Читаю'],
      ]) {
        const geometry = await frame
          .locator('.' + type + ' .stat_name>a')
          .evaluateAll((nodes) =>
            nodes.map((el) => [
              el.offsetWidth,
              el.offsetTop,
              getComputedStyle(el, '::after').content,
            ]),
          )
        assert.equal(geometry.length, 5)
        assert.ok(
          geometry.every(
            ([w, y, caption]) =>
              Math.abs(w - geometry[0][0]) <= 1 && y === geometry[0][1] && caption.length > 3,
          ),
          JSON.stringify(geometry),
        )
        assert.ok(geometry[1][2].includes(label), type + ' ' + JSON.stringify(geometry))
      }
      await go(4)
      await frame.locator('.fc-ongoings').evaluate((el) => {
        el.classList.add('swiper-container-horizontal', 'swiper-container-initialized')
        el.querySelectorAll('img').forEach((image) => image.removeAttribute('src'))
      })
      const boxes = await rail
        .locator('.c-column .cover')
        .evaluateAll((els) => els.map((el) => el.offsetWidth))
      assert.ok(boxes.length === 8 && boxes.every((w) => w >= 90), JSON.stringify(boxes))
      assert.ok(
        await frame
          .locator('.other-news article')
          .first()
          .evaluate(
            (el) =>
              el.querySelector('.poster').getBoundingClientRect().bottom <=
              el.querySelector('.title').getBoundingClientRect().top + 1,
          ),
      )
      await go(0)
      await frame.locator('#comments-head').evaluate((el) => el.scrollIntoView())
      await checkFeed()
      assert.ok(
        await frame
          .locator('.editor-container .b-buttons')
          .evaluate(
            (el) =>
              el.getBoundingClientRect().bottom <=
              el.ownerDocument.querySelector('.l-top_menu-v2').getBoundingClientRect().top,
          ),
      )
    }
    for (let i = 0; i < 4; i++) {
      await go(i)
      await frame
        .locator(['.c-brief', '.entries', '.b-db_entry', '.reco-deck'][i])
        .first()
        .waitFor()
      const sizes = await page.evaluate(() =>
        ['.canvas', '.app', '.tools', '.top', '.pages', '.scroll'].map((sel) => {
          const el = document.querySelector(sel)
          return [sel, el.scrollWidth - el.clientWidth]
        }),
      )
      sizes.push([
        'inner',
        await frame.locator('html').evaluate((el) => el.scrollWidth - el.clientWidth),
      ])
      for (const [sel, diff] of sizes)
        assert.ok(diff <= 2, 'Overflow ' + diff + ' at ' + width + ' ' + sel + ' page ' + i)
    }
    console.log('Layout', width)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
