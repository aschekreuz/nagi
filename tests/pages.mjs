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
          ['.profile-head>.c-info', '.cc-2>.c-left', '.c-history', '.cc-2a>.c-column'].sort(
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
  const sample = page.getByLabel('Пример профиля')
  const box = (selector) => frame.locator(selector).first().boundingBox()
  const checkPair = async (left, right) => {
    const a = await box(left)
    const b = await box(right)
    assert.ok(a && b && a.width > 0 && a.height > 0)
    for (const key of ['width', 'y', 'height'])
      assert.ok(Math.abs(a[key] - b[key]) <= 1, left + ' and ' + right + ' ' + key)
  }
  await sample.selectOption({ label: 'Мало записей' })
  await checkPair('.cc-2a>.c-column:has(.cc-friends)', '.cc-2a>.c-column:has(.b-clubs)')
  await checkPair('.c-history', '.cc-2>.c-left')
  assert.equal(await frame.locator('.manga .stat_name').count(), 1)
  assert.ok((await box('.activity .graph .line')).width <= 24)
  await sample.selectOption({ label: 'Без записей' })
  await checkPair('.cc-2a>.c-column:has(.cc-friends)', '.cc-2a>.c-column:has(.b-clubs)')
  assert.equal(await frame.locator('.c-history').count(), 0)
  assert.ok(await frame.locator('.activity>.b-nothing_here').isVisible())
  assert.ok(Math.abs((await box('.cc-2>.c-left')).width - (await box('.c-brief')).width) < 1)
  assert.ok(
    await frame
      .locator('.anime .stat_names')
      .evaluate((e) => getComputedStyle(e, '::before').content.includes('Нет записей')),
  )
  assert.equal(await page.locator('.layout-options button').count(), 3)
  await sample.selectOption({ label: 'Полные списки' })
  await click('Шаблоны для телефона')
  assert.equal(await current(), 'time')
  await click('Шаблоны для ПК')
  await click('Классика')
  await frame.locator('.c-lists-info').evaluate((container) => {
    // Shikimori renders text plus a count, without a link, for private lists.
    const first = container.querySelector('.anime .stat_name')
    first.firstElementChild.replaceWith(...first.firstElementChild.childNodes)
  })
  const restricted = frame.locator('.anime .stat_name').first()
  assert.ok(await restricted.isVisible())
  assert.ok(await restricted.locator('.size').evaluate((e) => e.clientHeight >= 14))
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
      if (name === 'Почта') {
        const nav = frame.locator('.l-page .b-options-floated>a')
        assert.equal(await nav.count(), 3)
        await nav.nth(1).click()
        assert.ok(await frame.getByText('Новости клуба', { exact: true }).isVisible())
        await nav.nth(2).click()
        assert.ok(await frame.getByText('Уведомления сайта', { exact: true }).isVisible())
        await nav.first().click()
        await frame.locator('.to_dialog').first().click()
        const messages = frame.locator('[data-dynamic=full_dialog] .b-message')
        assert.equal(await messages.count(), 3)
        const edges = await messages.evaluateAll((items) =>
          items.map((e) => e.getBoundingClientRect().left),
        )
        assert.equal(new Set(edges).size, 1)
        const input = frame.getByLabel('Пример поля сообщения')
        const text = '[b]Проверка[/b] ' + 'а'.repeat(170)
        await input.fill(text)
        await frame.getByTitle('Предпросмотр', { exact: true }).click()
        assert.equal(await frame.locator('.preview b').innerText(), 'Проверка')
        await frame.getByTitle('Редактировать', { exact: true }).click()
        await frame.getByRole('button', { name: 'Отправить' }).click()
        assert.equal(await messages.count(), 4)
        assert.equal(await input.inputValue(), '')
        assert.ok(await messages.last().evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
        await nav.first().click()
        assert.equal(await frame.locator('.b-dialog .b-message b').innerText(), 'Проверка')
      }
      if (name === 'Достижения') {
        const grid = frame.locator('.cc-achievements').first()
        const totals = frame.locator('.block2 > .b-options-floated')
        const rows = await totals.evaluateAll((items) =>
          items.map((el) => Math.round(el.getBoundingClientRect().top)),
        )
        assert.equal(rows.length, 4)
        assert.equal(new Set(rows).size, width === 320 ? 2 : 1)
        assert.ok(Math.max(...rows) < (await grid.boundingBox()).y)
        const layout = await grid.evaluate((el) => {
          const cards = [...el.children].map((c) => c.getBoundingClientRect())
          const bounds = el.getBoundingClientRect()
          return {
            swipe:
              el.scrollWidth > el.clientWidth &&
              getComputedStyle(el).scrollSnapType === 'x mandatory',
            heights: cards.map((c) => c.height),
            widths: cards.map((c) => c.width),
            firstRow: cards.filter((c) => c.top === cards[0].top).length,
            centre: cards[4].left + cards[6].right - bounds.left - bounds.right,
          }
        })
        assert.equal(layout.swipe, width === 320)
        const spread = (values) => Math.max(...values) - Math.min(...values)
        assert.ok(spread(layout.heights) < 1 && spread(layout.widths) < 1)
        if (width > 540) {
          assert.equal(layout.firstRow, 4)
          assert.ok(Math.abs(layout.centre) < 1)
        }
        // Real titles and descriptions can be several lines longer than the examples.
        const sizes = await frame.locator('.cc-achievements').evaluateAll((groups) =>
          groups.map((group) => {
            const measure = () =>
              [...group.querySelectorAll('.b-achievement')].map((card) => {
                const box = card.getBoundingClientRect()
                const percent = card.querySelector('.percent').getBoundingClientRect()
                return [box.height, percent.y - box.y, box.right - percent.right]
              })
            const before = measure()
            for (const el of group.querySelectorAll('.title, .hint, .text')) {
              el.textContent = 'Длинное описание '.repeat(24)
            }
            return { before, after: measure() }
          }),
        )
        for (const { before, after } of sizes) {
          assert.deepEqual(after, before)
          for (const row of after) assert.ok(row.every((n, i) => Math.abs(n - after[0][i]) < 1))
        }
        assert.ok(
          await grid
            .locator('.c-image img')
            .first()
            .evaluate((e) => Math.abs(e.clientWidth - e.clientHeight * 2) <= 2),
        )
        assert.ok(
          await grid
            .locator('.progress .bar')
            .first()
            .evaluate((e) => Math.abs(e.clientWidth / e.parentElement.clientWidth - 0.76) < 0.02),
        )
        assert.equal(
          await grid
            .locator('.c-image')
            .first()
            .evaluate((el) => getComputedStyle(el, '::after').content.includes('3')),
          true,
        )
        const ring = frame.locator('.c-genres .percent').first()
        assert.match(
          await ring.evaluate((el) => getComputedStyle(el).backgroundImage),
          /conic-gradient.*36%/,
        )
        const badges = frame.locator('.c-franchises .b-badge')
        await frame.locator('.c-franchises .switcher.progress').click()
        assert.deepEqual(
          await badges.evaluateAll((items) => items.map((el) => Number(el.dataset.progress))),
          [100, 100, 81, 62, 54, 30],
        )
        await frame.locator('.cc-franchises-genres .switcher.alphabet').click()
        assert.equal(await badges.first().getAttribute('title'), 'Городской охотник')
        assert.equal(
          await frame.locator('.cc-authors .is-badge').first().getAttribute('data-title'),
          'Хаяо Миядзаки',
        )
        const title = await badges.first().evaluate((el) => {
          el.setAttribute('original-title', el.title)
          el.removeAttribute('title')
          return getComputedStyle(el, '::before').content
        })
        assert.match(title, /Городской охотник/)
        const compact = await badges.first().evaluate((el) => {
          const before = el.getBoundingClientRect()
          el.setAttribute(
            'original-title',
            'Как и ожидалось, моя школьная романтическая жизнь не удалась',
          )
          return (
            Math.abs(before.width / before.height - 1.5) < 0.02 &&
            before.height === el.getBoundingClientRect().height &&
            getComputedStyle(el, '::before').webkitLineClamp === '2'
          )
        })
        assert.ok(compact)
      }
      if (name === 'Персонажи') {
        const picture = frame.locator('.c-character .image-cutter img').first()
        const before = await picture.boundingBox()
        await picture.hover()
        const after = await picture.boundingBox()
        assert.equal(after.width, before.width)
        assert.equal(after.height, before.height)
        assert.ok(await frame.locator('.c-character .title').first().isVisible())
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
      ['profile', 10],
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
