import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const html = await readFile('dist/index.html', 'utf8')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
})
try {
  const page = await browser.newPage()
  const errors = []
  page.setDefaultTimeout(15000)
  page.on('pageerror', (err) => errors.push(err.message))
  await page.route('**/*', (r) =>
    r.request().url() === 'https://mori.test/'
      ? r.fulfill({ body: html, contentType: 'text/html' })
      : r.abort(),
  )
  await page.goto('https://mori.test/')
  const frame = page.frameLocator('iframe')
  await frame.locator('.c-brief').waitFor()
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  const current = () =>
    page.locator('.layout-options [aria-pressed=true]').getAttribute('data-layout')
  const second = () =>
    frame
      .locator('body')
      .evaluate(
        (el) =>
          ['.profile-head>.c-info', '.cc-2>.c-left', '.c-history', '.cc-2a'].sort(
            (a, b) =>
              parseInt(getComputedStyle(el.querySelector(a)).order) -
              parseInt(getComputedStyle(el.querySelector(b)).order),
          )[0],
      )
  assert.ok(
    await frame
      .locator('.c-brief')
      .evaluate(
        (el) =>
          getComputedStyle(el, '::before').clipPath.startsWith('path(') &&
          getComputedStyle(el, '::after').content.includes('Nagi'),
      ),
  )
  await click('Шаблоны профиля')
  assert.equal(await current(), 'classic')
  assert.equal(await second(), '.profile-head>.c-info')
  await click('Время сверху')
  assert.equal(await second(), '.cc-2>.c-left')
  await click('Шаблоны для телефона')
  await click('Дневник')
  await page.waitForTimeout(180)
  assert.equal(await second(), '.c-history')
  await click('Планшет')
  assert.equal(await current(), 'time')
  await click('Классика')
  await click('Телефон')
  assert.equal(await current(), 'history')
  await click('Переместить блоки')
  await click('Вернуть порядок')
  assert.equal(await current(), 'time')
  await click('Готово')
  await click('Компьютер')
  assert.equal(await current(), 'classic')
  // Restore automatic viewport sizing after the explicit layout device switches.
  await page.reload()
  await frame.locator('.c-brief').waitFor()
  const menuTrigger = frame.locator('.profile .submenu-triangle')
  await page.locator('[data-tool=interface] .section').click()
  const decoration = page.locator('[data-option=menuLabels] select')
  const legend = frame.locator('.menu-dropdown.profile .legend').first()
  await menuTrigger.click()
  const getColor = () => legend.evaluate((el) => getComputedStyle(el).backgroundColor)
  assert.equal(await decoration.inputValue(), 'Подложка')
  assert.notEqual(await getColor(), 'rgba(0, 0, 0, 0)')
  await decoration.selectOption('Линия')
  assert.equal(await getColor(), 'rgba(0, 0, 0, 0)')
  await decoration.selectOption('Подложка')
  if ((await menuTrigger.getAttribute('aria-expanded')) === 'true') await menuTrigger.click()
  const open = () => page.locator('.all-pages').evaluate((el) => el.click())
  await open()
  const query = page.getByLabel('Найти раздел')
  await query.fill('моДер')
  assert.deepEqual(await page.locator('.directory button').allTextContents(), ['Модерация'])
  await query.press('Enter')
  await frame.locator('.fc-3').waitFor()
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await open()
    const labels = await page.locator('.directory button').allTextContents()
    console.log(labels.length, 'sections', width)
    for (const [index, name] of labels.entries()) {
      if (index) await open()
      await page
        .locator('.directory button')
        .nth(index)
        .evaluate((el) => el.click())
      await page.waitForTimeout(70)
      if (width === 320 && ['Тайтл аниме', 'Тайтл манги', 'Тайтл ранобэ'].includes(name)) {
        const poster = frame.locator('.c-poster')
        // Simulate an entry whose archived poster URL is unavailable.
        if (name === 'Тайтл манги')
          await frame.locator('.c-image').evaluate((e) => e.style.setProperty('--pt', '1'))
        assert.match(await poster.evaluate((el) => getComputedStyle(el).filter), /pg-ambient/)
        assert.ok(
          await poster
            .locator('img')
            .evaluate(
              (el) =>
                el.clientWidth > 120 &&
                el.clientHeight > 175 &&
                getComputedStyle(el).filter === 'none',
            ),
          name,
        )
      }
      if (['Список аниме', 'Список манги'].includes(name)) {
        const tabs = frame.locator('.mylist > a')
        assert.equal(await tabs.count(), 6)
        assert.ok(
          await tabs.evaluateAll((items) =>
            items.every(
              (t) =>
                Math.abs(t.clientWidth - items[0].clientWidth) <= 1 &&
                t.scrollWidth <= t.clientWidth + 1,
            ),
          ),
        )
        await tabs.nth(1).click()
        assert.equal(await frame.locator('.list-groups header').count(), 1)
        await tabs.nth(1).click()
        const search = frame.getByLabel('Поиск по списку')
        await search.fill('Тайтл 11')
        assert.equal(await frame.locator('tr.user_rate').count(), 1)
        await frame.getByTitle('Показать постеры').click()
        const card = frame.locator('.list-posters .user_rate')
        assert.equal(await card.count(), 1)
        assert.ok(
          await card
            .locator('img')
            .evaluate((img) => img.clientWidth > 80 && img.clientHeight > 100),
        )
        await frame.getByTitle('Показать список').click()
        await search.fill('Нет такого тайтла')
        assert.equal(await frame.locator('.list-groups header').count(), 0)
        await frame.getByLabel('Очистить поиск').click()
        assert.equal(await frame.locator('.list-groups header').count(), 6)
        if (width === 320) {
          const rail = frame.locator('.menu-toggler .toggler')
          await rail.evaluate((el) => el.ownerDocument.defaultView.scrollTo(0, 600))
          await page.waitForTimeout(300)
          assert.ok(
            await rail.evaluate((el) => el.getBoundingClientRect().top >= 0),
            'filters scrolled out',
          )
          await rail.evaluate((el) => el.ownerDocument.defaultView.scrollTo(0, 0))
          await page.waitForTimeout(300)
        }
      }
      if (name === 'О сайте') {
        assert.equal(await frame.locator('.l-page .cc-2a a.entry').count(), 6)
        assert.equal(await frame.locator('.c-chart .highcharts-graph').count(), 2)
        assert.ok(
          await frame
            .locator('.c-chart')
            .first()
            .evaluate(
              (el) =>
                el.getBoundingClientRect().bottom <=
                el.ownerDocument.querySelector('.members-block').getBoundingClientRect().top,
            ),
        )
      }
      if (name === 'Модерация') {
        assert.equal(await frame.locator('.fc-3 > .f-column').count(), 3)
        const columns = await frame
          .locator('.fc-3')
          .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
        assert.equal(columns, width === 320 ? 1 : 3)
      }
      if (width === 320 && ['Список аниме', 'Список манги'].includes(name)) {
        const rail = frame.locator('.menu-toggler .toggler')
        const unobscured = () =>
          rail.evaluate((el) => {
            const { x, y, width, height } = el.getBoundingClientRect()
            return el.contains(el.ownerDocument.elementFromPoint(x + width / 2, y + height / 2))
          })
        assert.ok(await unobscured(), name)
        assert.ok(
          await rail.evaluate((el) => {
            const doc = el.ownerDocument
            const content = doc.querySelector('.l-content').getBoundingClientRect()
            const list = doc.querySelector('.list-groups').getBoundingClientRect()
            return (
              Math.abs(list.right - content.right) < 2 &&
              list.right > el.getBoundingClientRect().left
            )
          }),
          'The rail should overlay ' + name,
        )
        await rail.click()
        assert.ok(await unobscured(), name)
        await frame.getByLabel('Статус в списке').selectOption({ index: 2 })
        await rail.click()
        assert.equal(await frame.locator('.l-page.menu-expanded').count(), 0)
        assert.equal(await frame.locator('.list-groups header').count(), 1)
        await page.waitForTimeout(330)
      }
      if (name === 'Клубы') {
        assert.ok(
          await frame
            .locator('.b-club .name-logo .name')
            .evaluateAll(
              (names) =>
                names.length > 0 &&
                names.every(
                  (el) => el.clientHeight <= 2 * parseFloat(getComputedStyle(el).lineHeight) + 1,
                ),
            ),
        )
        assert.equal(
          await frame
            .locator('.b-club .logo')
            .first()
            .evaluate((el) => getComputedStyle(el).backgroundColor),
          await frame
            .locator('.b-club .logo')
            .last()
            .evaluate((el) => getComputedStyle(el).backgroundColor),
        )
        await frame.locator('.b-club .name-logo .name').first().click()
        await frame.locator('.sample-club[open] button').click()
      }
      if (name === 'Форум') {
        assert.ok(
          await frame.locator('.l-page header.head h1').evaluate((el) => {
            el.ownerDocument.documentElement.dataset.colorMode = 'light'
            return getComputedStyle(el).color !== 'rgb(17, 34, 51)'
          }),
        )
        const card = frame.locator('.b-topic-preview').first()
        await card.locator('.comments-loader').click()
        assert.equal(await card.locator('.b-comment').count(), 2)
        assert.ok(
          await card
            .locator('.b-comment img')
            .first()
            .evaluate((el) => el.clientWidth <= 40),
        )
        if (width === 320) await frame.locator('.menu-toggler .toggler').click()
        await frame.locator('.b-forums .link').nth(1).click()
        assert.equal(await frame.locator('.b-topic-preview').count(), 1)
        assert.equal(await frame.locator('.l-page.menu-expanded').count(), 0)
      }
      const size = await frame
        .locator('html')
        .evaluate((el) => [
          el.clientWidth,
          el.scrollWidth,
          el.querySelector('.l-page, body.p-db_entries-franchise > header.head')?.innerText.length,
        ])
      assert.ok(size[2] > 0, 'empty ' + name)
      if (size[1] > size[0] + 1) errors.push(name + ' ' + size.join(','))
      const overflow = await page
        .locator('.pages')
        .evaluate((el) => el.scrollWidth - el.clientWidth)
      if (overflow > 1) errors.push(name + ' page navigation ' + overflow)
    }
    for (const [group, count] of [
      ['main', 17],
      ['profile', 9],
    ]) {
      await frame.locator('.' + group + ' .submenu-triangle').click()
      const menu = frame.locator('.' + group + ' .submenu')
      await menu.waitFor()
      assert.equal(await menu.locator('a').count(), count)
      const h = await menu.evaluate((el) => [
        el.offsetHeight,
        el.scrollHeight,
        el.getBoundingClientRect().top,
        el.getBoundingClientRect().bottom,
        el.ownerDocument.defaultView.innerHeight,
      ])
      console.log(group, h)
      assert.ok(h[0] <= (width > 768 ? 398 : 437) && h[2] >= 0 && h[3] <= h[4])
      await menu.locator(group === 'main' ? '.icon-site_rules' : '.icon-manga_list').click()
      await frame
        .locator(group === 'main' ? '.b-topic' : '.entries')
        .first()
        .waitFor()
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
