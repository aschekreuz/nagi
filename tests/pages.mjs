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
  assert.equal(await page.locator('dialog[open]').count(), 0)
  await page.locator('a[href="#roadmap"]').click()
  await page.locator('.progress-page .ng-category-title').first().waitFor()
  assert.equal(await page.locator('dialog[open]').count(), 0)
  await page.reload()
  await page.locator('.progress-page a[href="#builder"]').click()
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
  const tickWidths = await frame
    .locator('.activity .x_label')
    .first()
    .evaluate(async (tick) => {
      const year = tick.textContent
      await tick.ownerDocument.fonts.load('550 11px "Nagi Axis"', 'Авг.')
      const w = tick.clientWidth
      tick.textContent = 'Авг.'
      const month = tick.clientWidth
      tick.textContent = year
      return [w, month]
    })
  assert.ok(tickWidths[0] > 15 && tickWidths[1] < 1)
  const dots = await frame.locator('.activity .graph .bar').evaluateAll((bars) =>
    bars.map((bar) => {
      const { width, height, y } = bar.getBoundingClientRect()
      return {
        width,
        height,
        y: y + height / 2,
        percent: parseFloat(bar.style.height),
        title: bar.title,
      }
    }),
  )
  assert.ok(
    dots.length > 1 &&
      dots.every((d) => d.title && d.width > 0 && Math.abs(d.width - d.height) < 1),
  )
  assert.ok(new Set(dots.map((d) => Math.round(d.y))).size > 3)
  dots.sort((a, b) => a.percent - b.percent)
  assert.ok(dots.at(-1).width > dots[0].width)
  const fireflies = () =>
    frame.locator('.activity .graph .bar').evaluateAll((nodes) =>
      nodes
        .map((el) => getComputedStyle(el))
        .filter((s) => s.animationName === 'nagi-firefly')
        .map((s) => parseFloat(s.animationDelay)),
    )
  const firstPoint = frame.locator('.activity .graph .bar-container').first()
  const intro = () => firstPoint.evaluate((el) => getComputedStyle(el).animationName)
  assert.equal(await intro(), 'nagi-point-in')
  const delays = await fireflies()
  assert.ok(delays.length > 1 && delays.every((t, i) => !i || t > delays[i - 1]))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.deepEqual(await fireflies(), [])
  assert.equal(await intro(), 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.deepEqual(await fireflies(), delays)
  await page.locator('[data-tool=typography] .section').click()
  for (const [key, count] of [
    ['titleFace', 9],
    ['textFace', 6],
  ]) {
    const picker = page.locator('[data-option=' + key + ']')
    await picker.click()
    const overlay = page.locator('.font-gallery[open]')
    assert.equal(await overlay.locator('.font-tiles button').count(), count)
    await overlay.locator('input').fill('Сумерки')
    assert.equal(await overlay.locator('.font-tiles button span').first().textContent(), 'Сумерки')
    await overlay.locator('[aria-pressed=true]').click()
    assert.equal(await overlay.count(), 0)
    await picker.click()
    await page.keyboard.press('Escape')
    assert.equal(await overlay.count(), 0)
  }
  await page.locator('[data-tool=blocks] .section').click()
  const activityMode = page.locator('[data-option=activityMode] select')
  assert.equal(await activityMode.inputValue(), 'Орбитальная траектория')
  const pointLayer = () =>
    frame
      .locator('.activity .bar-container > .bar')
      .first()
      .evaluate((bar) => {
        const layer = getComputedStyle(bar, '::before')
        return [
          layer.backgroundImage.includes('radial-gradient'),
          layer.transform !== 'none',
          parseFloat(layer.opacity),
        ]
      })
  assert.deepEqual(await pointLayer(), [true, false, 0.055])
  await activityMode.selectOption('Двойной контур')
  assert.deepEqual(await pointLayer(), [false, true, 0.14])
  await activityMode.selectOption('Орбитальная траектория')
  assert.deepEqual(await pointLayer(), [true, false, 0.055])
  await click('Макет и отступы')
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
  assert.ok((await box('.activity .graph .bar-container')).width <= 24)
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
  assert.deepEqual(await page.locator('.directory button').allTextContents(), [
    'Модерация профиля',
    'Модерация',
  ])
  await page.locator('.directory').getByRole('button', { name: 'Модерация', exact: true }).click()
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
      if (name === 'Комментарии') {
        const input = frame.getByLabel('Поиск по комментариям')
        await input.fill('дождём')
        assert.equal(await frame.locator('.b-comments .b-comment').count(), 1)
        await input.fill('')
        assert.equal(await frame.locator('.b-comments .b-comment').count(), 3)
      }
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
        if (name === 'Список аниме' && width === 1440) {
          const charts = await frame.locator('.mini-charts').evaluate((original) => {
            const panel = original.cloneNode(true)
            original.after(panel)
            function stats(id, values, names) {
              const el = panel.querySelector('#' + id)
              el.dataset.stats = JSON.stringify(
                values.map((value, i) => ({ name: names[i], value })),
              )
              el.innerHTML = values
                .map(
                  (v, i) =>
                    '<div class="line"><div class="x_label">' +
                    names[i] +
                    '</div><div class="bar-container"><div class="bar s1 min" style="width: ' +
                    (v / Math.max(...values)) * 100 +
                    '%" title="' +
                    v +
                    '"><div class="value ' +
                    (v > 99 ? 'mini' : '') +
                    '">' +
                    v +
                    '</div></div></div></div>',
                )
                .join('')
            }
            stats(
              'scores',
              [5, 37, 154, 208, 107, 98, 50, 20, 7, 4],
              ['10', '9', '8', '7', '6', '5', '4', '3', '2', '1'],
            )
            stats(
              'types',
              [554, 60, 48, 15, 24, 6, 1],
              ['Сериал', 'Фильм', 'OVA', 'ONA', 'Спешл', 'TV Спешл', 'Клип'],
            )
            stats('ratings', [6, 1, 424, 177, 99, 1], ['G', 'PG', 'PG-13', 'R-17', 'R+', 'Rx'])
            const numbers = (selector) =>
              getComputedStyle(panel.querySelector(selector + ' .value'), '::after').counterReset
            try {
              const pieces = [...panel.querySelectorAll('#scores .value')]
              const width = panel.querySelector('#scores').getBoundingClientRect().width
              const result = {
                average: numbers('#scores .line:last-child'),
                type: numbers('#types'),
                rating: numbers('#ratings .line:nth-child(3)'),
                ribbon: pieces.map((p) => p.getBoundingClientRect().width / width),
                ring: getComputedStyle(
                  panel.querySelector('#ratings .value'),
                  '::before',
                ).backgroundImage.startsWith('conic-gradient'),
              }
              stats('scores', [2, 1, 1], [10, 7, 2])
              const sparse = numbers('#scores .line:last-child')
              stats('scores', [2000, 1000], [9, 6])
              panel.querySelector('#scores').dataset.stats =
                '[{"name": "9", "value": 2000}, {"name": "6", "value": 1000}]'
              return { ...result, sparse, large: numbers('#scores .line:last-child') }
            } finally {
              panel.remove()
            }
          })
          assert.ok(charts.ring)
          assert.ok(Math.abs(charts.ribbon.reduce((a, b) => a + b, 0) - 1) < 0.001)
          assert.ok(Math.abs(charts.ribbon[3] / charts.ribbon[0] - 208 / 5) < 0.5)
          assert.match(charts.average, /score 6 decimals 49/)
          assert.match(charts.type, /whole 78 fraction 2/)
          assert.match(charts.rating, /whole 59 fraction 9/)
          assert.match(charts.sparse, /score 7 decimals 25/)
          assert.match(charts.large, /score 8 decimals 0/)
          const typeMenu = frame.getByRole('button', { name: 'Тип', exact: true })
          await typeMenu.click()
          const choices = frame.locator('.c-ms-option')
          await choices.nth(1).click()
          await choices.nth(2).click()
          assert.equal(await frame.locator('.c-ms-option.is-on').count(), 2)
          assert.equal(await frame.locator('tr.user_rate').count(), 9)
          await choices.nth(1).click()
          await choices.nth(2).click()
          await choices.nth(2).press('Escape')
          assert.equal(await typeMenu.getAttribute('aria-expanded'), 'false')
          const presets = frame.locator('.c-score-preset')
          await presets.first().click()
          assert.equal(await frame.getByLabel('Рейтинг от').inputValue(), '8')
          await frame.getByTitle('Сбросить рейтинг').click()
          assert.equal(await frame.locator('tr.user_rate').count(), 24)
        }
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
        const strips = await tabs.evaluateAll(async (links) => {
          await links[0].ownerDocument.fonts.ready
          const counts = links.map((a) => Number(a.querySelector('span').textContent))
          const total = counts.reduce((sum, n) => sum + n, 0)
          const width = links[0].parentElement.clientWidth
          return links.map((a, i) =>
            Math.abs(
              parseFloat(getComputedStyle(a, '::after').width) - (width * counts[i]) / total,
            ),
          )
        })
        assert.ok(
          strips.every((error) => error < 1),
          JSON.stringify(strips),
        )
        await tabs.nth(1).click()
        assert.equal(await frame.locator('.list-groups header').count(), 1)
        await tabs.nth(1).click()
        const search = frame.getByLabel('Поиск по списку')
        const idle = await search.boundingBox()
        await search.fill('Тайтл 11')
        const input = await search.boundingBox()
        const heading = await frame.locator('.l-content > .subheadline').boundingBox()
        assert.deepEqual(input, idle)
        assert.ok(input.x >= heading.x - 1)
        assert.equal(await frame.locator('tr.user_rate').count(), 1)
        await frame.getByTitle('Показать постеры').click()
        const card = frame.locator('.list-posters .user_rate')
        assert.equal(await card.count(), 1)
        assert.ok(
          await card
            .locator('img')
            .evaluate((img) => img.clientWidth > 80 && img.clientHeight > 100),
        )
        const seal = card.locator('.edit-user_rate')
        const editRect = await seal.boundingBox()
        assert.ok(editRect.width >= 40 && editRect.height >= 40)
        assert.ok(
          await seal.evaluate((el) =>
            ['::before', '::after'].every((part) => {
              const style = getComputedStyle(el, part)
              return (
                style.gridRowStart === '1' &&
                style.gridColumnStart === '1' &&
                style.width === style.height &&
                style.paddingLeft === '0px' &&
                style.transform === 'none'
              )
            }),
          ),
        )
        const artwork = await card.locator('.image-cutter').boundingBox()
        const caption = await card.locator('.title').boundingBox()
        assert.ok(
          editRect.y >= artwork.y + artwork.height - 48 &&
            editRect.y + editRect.height <= artwork.y + artwork.height + 1 &&
            editRect.x + editRect.width <= artwork.x + artwork.width + 1 &&
            caption.y > artwork.y + artwork.height,
        )
        assert.ok(editRect.width >= 36 && caption.width >= artwork.width - 1)
        await card.locator('.sample-edit').click()
        const popup = frame.locator('dialog.b-modal')
        const details = popup.locator('.cc > .c-column:nth-child(2)').first()
        const fields = popup.locator('form')
        assert.equal(await popup.locator('.subheadline').textContent(), 'Тайтл 11')
        assert.ok(await details.locator('img').isVisible())
        assert.ok(await details.locator('.text').first().isVisible())
        const thumb = await details.locator('img').boundingBox()
        const description = await details.locator('.text').first().boundingBox()
        assert.ok(
          thumb.x + thumb.width <= description.x + 1 && Math.abs(thumb.y - description.y) < 5,
          'Poster and description share the top row',
        )
        const picture = await details.boundingBox()
        const controls = await fields.boundingBox()
        assert.ok(
          width === 320
            ? picture.y + picture.height <= controls.y + 1
            : picture.x + picture.width <= controls.x + 1,
        )
        assert.ok(
          await popup.locator('> .inner').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        )
        await fields.locator('textarea').focus()
        const scene = popup.locator('.b-user_rate-extended > .cc')
        await fields.locator('textarea').evaluate((el) => (el.style.height = '185px'))
        assert.match(
          await scene.evaluate((el) => getComputedStyle(el, '::before').maskImage),
          /image\/svg/,
        )
        assert.match(
          await scene.evaluate((el) => getComputedStyle(el, '::after').backgroundImage),
          /image\/png/,
        )
        assert.equal(
          await scene.evaluate((el) => getComputedStyle(el, '::after').gridArea.split(' ')[0]),
          'scene',
        )
        assert.equal(
          await fields
            .locator('.user_rate_text')
            .evaluate((el) => getComputedStyle(el, '::after').maskImage),
          'none',
        )
        await fields.locator('textarea').fill('Смотреть дальше')
        assert.equal(await fields.locator('textarea').inputValue(), 'Смотреть дальше')
        await fields.locator('textarea').press('Escape')
        await popup.waitFor({ state: 'detached' })
        await card.locator('.sample-edit').click()
        await fields.locator('.user_rate_score select').selectOption('8')
        await fields.locator('[type=submit]').click()
        await popup.waitFor({ state: 'detached' })
        await frame.getByTitle('Показать список').click()
        assert.equal(await frame.locator('tr.user_rate [data-field=score]').textContent(), '8')
        await search.fill('Нет такого тайтла')
        assert.equal(await frame.locator('.list-groups header').count(), 0)
        await frame.getByLabel('Очистить поиск').click()
        assert.equal(await frame.locator('.list-groups header').count(), 6)
        const section = frame.locator('.list-groups > header').first()
        const collapse = section.locator('button.action')
        await collapse.click()
        assert.equal(await collapse.getAttribute('aria-expanded'), 'false')
        assert.equal(await section.locator('.collapsed.tiny').isVisible(), false)
        assert.ok(
          await frame
            .locator('header:has([aria-expanded=false]) + .summary .stat-value')
            .first()
            .isVisible(),
        )
        await collapse.click()
        const edit = frame.getByRole('button', { name: 'Изменить оценку Тайтл 01' })
        await edit.click()
        const editor = frame.locator('.edit-form .rate-edit')
        assert.ok(
          await editor.evaluate((el) => {
            const row = el.closest('tr')
            return (
              row.previousElementSibling.getBoundingClientRect().bottom <=
              row.getBoundingClientRect().top + 1
            )
          }),
          'Inline editor follows the selected title',
        )
        assert.equal(await editor.locator('.n-step').count(), 0)
        await editor.locator('.user_rate_score select').selectOption('7')
        const stock = await editor.evaluate((el) => [
          getComputedStyle(el.querySelector('.user_rate_score'), '::before').content,
          getComputedStyle(el.querySelector('.user_rate_text'), '::before').backgroundSize,
        ])
        assert.equal(stock[0], '"7"')
        assert.match(stock[1], /^70%/)
        const toggle = async () => {
          await page.getByRole('button', { name: 'Скрипты', exact: true }).click()
          await page.locator('.addon-library .frost-toggle').click()
        }
        await toggle()
        const bar = editor.getByRole('progressbar')
        const unit = editor.locator('.user_rate_episodes, .user_rate_chapters')
        const initial = Number(await bar.getAttribute('aria-valuenow'))
        await unit.locator('.n-more').click()
        assert.equal(await bar.getAttribute('aria-valuenow'), String(initial + 1))
        await unit.locator('.n-less').click()
        assert.equal(await bar.getAttribute('aria-valuenow'), String(initial))
        const stable = await editor.evaluate(async (form) => {
          const row = form.closest('tr')
          const size = () => [
            form.offsetHeight,
            form.clientWidth,
            form.scrollWidth,
            row.nextElementSibling?.getBoundingClientRect().y,
          ]
          const initial = size()
          form.style.height = '0px'
          form.style.paddingTop = '0px'
          form.classList.add('animated-expand')
          const expanded = size()
          form.classList.replace('animated-expand', 'animated-collapse')
          const transition = row
            .getAnimations()
            .find((a) => a.transitionProperty === 'grid-template-rows')
          if (!transition) throw Error('Expected animated close')
          transition.pause()
          transition.currentTime = transition.effect.getTiming().duration / 2
          const middle = row.offsetHeight
          transition.finish()
          const hidden = row.offsetHeight
          form.classList.remove('animated-collapse')
          for (const a of row.getAnimations()) a.finish()
          form.removeAttribute('style')
          return { initial, expanded, hidden, middle }
        })
        assert.deepEqual(stable.initial, stable.expanded)
        assert.ok(stable.middle > 0 && stable.middle < stable.initial[0])
        assert.equal(stable.hidden, 0)
        await toggle()
        assert.ok(stable.initial[2] <= stable.initial[1] + 1)
        await editor.locator('textarea').fill('Тест 🌸')
        assert.equal(await editor.locator('.user-rate-note-limit').textContent(), '6 / 8192')
        assert.ok((await editor.locator('textarea').boundingBox()).height >= 80)
        await editor.locator('.cancel').click()
        await editor.waitFor({ state: 'detached' })
        await edit.click()
        const editorWidth = await editor.evaluate((e) => e.clientWidth)
        await editor.click({ position: { x: editorWidth - 23, y: 23 } })
        await editor.waitFor({ state: 'detached' })
        await edit.click()
        await editor.locator('.user_rate_score select').selectOption('9')
        await editor.locator('[type=submit]').click()
        await editor.waitFor({ state: 'detached' })
        assert.equal(await edit.textContent(), '9')
        await edit.click()
        await editor.locator('.user_rate_score select').selectOption('0')
        await editor.locator('[type=submit]').click()
        await editor.waitFor({ state: 'detached' })
        if (width === 320) {
          const rail = frame.locator('.menu-toggler .toggler')
          await rail.evaluate((el) => el.ownerDocument.defaultView.scrollTo(0, 600))
          await page.waitForTimeout(300)
          assert.ok(
            await rail.evaluate((el) => el.getBoundingClientRect().top >= 0),
            'filters scrolled out',
          )
          assert.ok(
            await frame
              .locator('.l-content > .subheadline')
              .evaluate(
                (el) =>
                  !['sticky', 'fixed'].includes(getComputedStyle(el).position) &&
                  el.getBoundingClientRect().bottom < 0,
              ),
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
        const bounds = await totals.evaluateAll((items) =>
          items.map((el) => {
            const { x, y, width, height } = el.getBoundingClientRect()
            return { x, y, width, height, label: getComputedStyle(el, '::after').content }
          }),
        )
        assert.deepEqual(
          bounds.map((b) => JSON.parse(b.label)),
          ['Общие', 'Жанровые', 'Франшизы', 'Авторы'],
        )
        for (const [i, b] of bounds.entries()) {
          assert.equal(b.height, width === 320 ? 48 : 56)
          assert.ok(Math.abs(b.width - bounds[0].width) < 1)
          assert.ok(
            bounds
              .slice(i + 1)
              .every((other) => other.y >= b.y + b.height || other.x >= b.x + b.width),
          )
        }
        assert.equal(await totals.locator('a').count(), 2)
        assert.ok(await grid.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
        assert.ok(
          await frame
            .locator('.c-genres .text')
            .last()
            .evaluate((el) => getComputedStyle(el).webkitLineClamp === 'none'),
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
        assert.equal(
          await badges.first().evaluate((el) => getComputedStyle(el, '::before').content),
          'none',
        )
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
      if (name === 'Избранное') {
        const gallery = frame.locator('body#profiles_favorites .cc-favourites')
        assert.equal(await gallery.count(), 5)
        for (const [kind, ratio] of [
          ['c-anime', 160 / 226],
          ['c-manga', 160 / 226],
          ['c-character', 1],
          ['c-person', 1],
        ]) {
          const box = await gallery
            .locator('.' + kind + ' .image-cutter')
            .first()
            .boundingBox()
          assert.ok(Math.abs(box.width / box.height - ratio) < 0.02, kind)
        }
        assert.ok(
          await gallery.evaluateAll((lists) =>
            lists.every((el) => el.scrollWidth <= el.clientWidth + 1),
          ),
        )
      }
      if (name === 'Отзывы') {
        const entries = frame.locator('body#profiles_reviews .b-forum .b-review-topic')
        assert.equal(await entries.count(), 3)
        assert.ok(
          await entries.evaluateAll((nodes) =>
            nodes.every(
              (el) =>
                el.scrollWidth <= el.clientWidth + 1 &&
                el.querySelector('header').getBoundingClientRect().bottom <=
                  el.querySelector('.body').getBoundingClientRect().top,
            ),
          ),
        )
        const badge = entries.first().locator('.review-positive')
        assert.match(
          await badge.evaluate((el) => getComputedStyle(el, '::before').content),
          /положительный/,
        )
      }
      if (name === 'История') {
        const rows = frame.locator(
          'body#user_histories_index .history-interval .b-user_history-line',
        )
        assert.equal(await rows.count(), 9)
        assert.equal(await rows.first().evaluate((el) => getComputedStyle(el).display), 'grid')
      }
      if (name === 'Правки контента' || name === 'Модерация профиля') {
        const id = name === 'Правки контента' ? 'profiles_versions' : 'profiles_moderation'
        const empty = frame.locator('body#' + id + ' .b-nothing_here')
        assert.equal(await empty.evaluate((el) => getComputedStyle(el).display), 'flex')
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
        assert.ok(
          await frame.locator('.menu-slide-inner > .l-menu').evaluate((menu) => {
            const { width, height } = menu.getBoundingClientRect()
            const win = menu.ownerDocument.defaultView
            const charts = menu.querySelector('.mini-charts').getBoundingClientRect()
            const filters = menu.querySelector('.c-filters').getBoundingClientRect()
            return (
              Math.abs(width - win.innerWidth) < 2 &&
              Math.abs(height - win.innerHeight) < 2 &&
              charts.bottom <= filters.top + 1
            )
          }),
          'Full-screen menu with charts first',
        )
        await frame.getByLabel('Статус в списке').selectOption({ index: 2 })
        await rail.click()
        assert.equal(await frame.locator('.l-page.menu-expanded').count(), 0)
        assert.equal(await frame.locator('.list-groups header').count(), 1)
        await page.waitForTimeout(330)
      }
      if (name === 'Мои клубы') {
        const cols = await frame
          .locator('.b-clubs.index > .b-clubs')
          .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
        assert.ok(width === 320 ? cols === 1 : cols > 1)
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
