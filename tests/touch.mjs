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
  const account = f.locator('.menu-dropdown.profile')
  await account.locator('.nickname').tap()
  await account.locator('.submenu').waitFor()
  await account.locator('.icon-achievements').tap()
  const awards = f.locator('.cc-achievements').first()
  await awards.waitFor()
  const bounds = await awards.boundingBox()
  const swipe = await page.context().newCDPSession(page)
  const y = bounds.y + 55
  await swipe.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: bounds.x + bounds.width * 0.8, y }],
  })
  for (let i = 1; i <= 12; i++)
    await swipe.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: bounds.x + bounds.width * (0.8 - i * 0.055), y }],
    })
  await swipe.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(500)
  assert.ok(await awards.evaluate((el) => el.scrollLeft >= el.firstElementChild.clientWidth - 1))
  const avatar = await account.locator('img').boundingBox()
  await page.touchscreen.tap(avatar.x + avatar.width / 2, avatar.y + avatar.height / 2)
  await f.locator('.c-brief').waitFor()

  const boxes = await f.locator('body').evaluate((el) =>
    ['.c-brief', '.cc-2>.c-left', '.c-info'].map((sel) => {
      const item = el.querySelector(sel)
      const hint = getComputedStyle(item, '::after')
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
  for (const item of boxes.slice(1)) {
    assert.deepEqual(item.slice(2), boxes[1].slice(2))
    assert.notEqual(item[4], 'none')
  }
  const cards = await f
    .locator('.cc-2a>.c-column')
    .evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().y))
  assert.ok(cards[1] > cards[0])
  const cdp = await page.context().newCDPSession(page)
  const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  for (const selector of ['.c-lists-info', '.cc-2>.c-left']) {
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
  await f.locator('.c-brief').evaluate((e) => e.ownerDocument.defaultView.scrollTo(0, 0))
  await page.waitForTimeout(320)
  await page.locator('.arrange').tap()
  await f.locator('#move-stats button').first().waitFor()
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
