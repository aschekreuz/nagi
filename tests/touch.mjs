import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
})
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  await page.route('**/*', (r) =>
    r.request().url() === 'https://mori.test/'
      ? r.fulfill({ path: 'dist/index.html', contentType: 'text/html' })
      : r.abort(),
  )
  await page.goto('https://mori.test/')
  const f = page.frameLocator('iframe')
  await f.locator('.c-brief').waitFor()
  await page.waitForTimeout(400)
  const flag = f.locator('.b-feedback .marker-positioner')
  await flag.tap()
  const panel = f.locator('dialog[open] .b-feedback-inner')
  await panel.waitFor()
  assert.ok(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await panel.locator('.hide').tap()
  await flag.waitFor()
  const account = f.locator('.menu-dropdown.profile')
  await account.locator('.nickname').tap()
  await account.locator('.submenu').waitFor()
  await account.locator('.icon-achievements').tap()
  const awards = f.locator('.cc-achievements').first()
  await awards.waitFor()
  assert.equal(await f.locator('.block2>.b-options-floated:visible').count(), 4)
  assert.ok(await awards.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  const avatar = await account.locator('img').boundingBox()
  await page.touchscreen.tap(avatar.x + avatar.width / 2, avatar.y + avatar.height / 2)
  await f.locator('.c-brief').waitFor()

  const boxes = await f.locator('body').evaluate((el) =>
    ['.c-brief', '.cc-2>.c-left', '.c-info'].map((sel) => {
      const item = el.querySelector(sel)
      const hint = getComputedStyle(item.querySelector('.lifetime') || item, '::after')
      return [
        item.offsetHeight,
        item.getBoundingClientRect().top,
        hint.width,
        hint.height,
        hint.backgroundImage,
      ]
    }),
  )
  assert.equal(boxes[0][0], 160)
  assert.ok(boxes[1][1] > boxes[0][1] && boxes[1][1] < boxes[2][1])
  assert.notEqual(boxes[1][4], 'none')
  assert.ok(boxes[1][0] <= 150, 'The activity graph must not stretch the time summary')
  const pairedLists = f.locator('.c-lists-info > .b-stats_bar')
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await page.waitForTimeout(200)
    const measurements = await pairedLists.evaluateAll((nodes) =>
      nodes.map((el) => {
        const bookmarks = getComputedStyle(el, '::after')
        const left =
          el.getBoundingClientRect().right -
          parseFloat(bookmarks.right) -
          parseFloat(bookmarks.width)
        const name = el.querySelector('.title').getBoundingClientRect()
        const rate = el.querySelector('.compatibility a')
        const label = rate.querySelector('.rate')
        const original = label.textContent
        label.textContent = '100'
        const chip = rate.getBoundingClientRect()
        label.textContent = original
        return {
          gap: chip.x - name.right,
          space: left - chip.right,
          stampGap:
            document.querySelector('.b-feedback').getBoundingClientRect().left -
            (nodes[0].getBoundingClientRect().right - parseFloat(bookmarks.right)),
          height: name.height,
          overlap: chip.top >= name.bottom,
        }
      }),
    )
    assert.ok(
      measurements.length === 2 &&
        measurements.every(
          (m) =>
            m.gap >= 4 &&
            m.gap < 20 &&
            m.space >= 8 &&
            m.stampGap >= 0 &&
            !m.overlap &&
            m.height <= 24,
        ),
      JSON.stringify(measurements),
    )
  }
  const anime = await f.locator('.c-lists-info>.anime').boundingBox()
  const manga = await f.locator('.c-lists-info>.manga').boundingBox()
  assert.equal(manga.y, anime.y)
  assert.ok(Math.abs(manga.x - anime.x - anime.width) < 2)
  const cards = await f
    .locator('.cc-2a>.c-column')
    .evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().y))
  assert.equal(cards[1], cards[0])
  for (const selector of ['.cc-friends', '.b-clubs']) {
    const contacts = f.locator(selector)
    assert.ok(
      await contacts.evaluate(
        (e) => e.scrollWidth === e.clientWidth && e.scrollHeight === e.clientHeight,
      ),
    )
    assert.equal(await contacts.locator('> div:visible').count(), 4)
  }
  const cdp = await page.context().newCDPSession(page)
  const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  for (const selector of ['.cc-2>.c-left', '.c-lists-info', '.c-right>.cc-2a']) {
    const list = f.locator(selector)
    await list.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(280)
    assert.ok(await list.evaluate((e) => Math.abs(e.scrollWidth - 2 * e.clientWidth) < 2), selector)

    const region = await list.boundingBox()
    for (const direction of [1, -1]) {
      const y = region.y + region.height / 2,
        mid = region.x + region.width / 2
      await send('touchStart', [{ x: mid + direction * region.width * 0.4, y }])
      for (let i = 1; i <= 12; i++)
        await send('touchMove', [{ x: mid + direction * region.width * 0.4 * (1 - i / 6), y }])
      await send('touchEnd', [])
      await page.waitForTimeout(500)
      const pos = await list.evaluate((e) => [e.scrollLeft, e.clientWidth])
      console.log('swipe', selector, direction, pos)
      assert.ok(direction === 1 ? Math.abs(pos[0] - pos[1]) < 2 : pos[0] === 0)
    }
  }
  const inline = f.locator('.b-comment aside.buttons').last()
  assert.equal(await f.locator('.b-comment .item-mobile:visible').count(), 0)
  assert.ok(
    await inline.evaluate(
      (e) =>
        getComputedStyle(e).position === 'static' &&
        e.getBoundingClientRect().bottom <=
          e.parentElement.querySelector('.body').getBoundingClientRect().top + 1 &&
        e.offsetWidth <= 68 &&
        getComputedStyle(e.querySelector('.item-reply'), '::after').content === 'none',
    ),
  )
  await inline.locator('.item-reply').tap()
  assert.match(await f.locator('.b-shiki_editor textarea').inputValue(), /Гость,/)
  await f.locator('.c-brief').evaluate((e) => e.ownerDocument.defaultView.scrollTo(0, 0))
  await page.waitForTimeout(320)
  await page.locator('.arrange').tap()
  await f.locator('#move-stats button').first().waitFor()
  assert.equal(await f.locator('#move-clubs').count(), 0)
  assert.match(await f.locator('#move-friends').innerText(), /Друзья и клубы/)
  const a = await f.locator('#move-stats button').first().boundingBox()
  const b = await f.locator('#move-banner').boundingBox()
  const client = await page.context().newCDPSession(page)
  const touch = (type, touchPoints) =>
    client.send('Input.dispatchTouchEvent', { type, touchPoints })
  await touch('touchStart', [{ x: a.x + 25, y: a.y + 14 }])
  for (let i = 1; i <= 9; i++)
    await touch('touchMove', [{ x: a.x + 25, y: (a.y + 14) * (1 - i / 9) + ((b.y + 67) * i) / 9 }])
  await touch('touchEnd', [])
  await page.waitForTimeout(350)
  assert.ok(
    (await f.locator('.c-info').boundingBox()).y < (await f.locator('.c-brief').boundingBox()).y,
  )
  console.log('Standalone HTML, touch drag on 390px passed')
} finally {
  await browser.close()
}
