import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright-core'
import { defaults, schemes } from '../src/theme/model.ts'
import { site } from '../src/theme/publish.ts'
import { release } from '../src/theme/release.ts'
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
try {
  const html = fs.readFileSync('dist/index.html', 'utf8')
  const p = await b.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 1010 },
    deviceScaleFactor: 1.25,
  })
  p.setDefaultTimeout(18000)
  await p.route('**/*', (r) =>
    r.request().url() === site ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort(),
  )
  await p.addInitScript(
    (obj) => {
      if (location.href === obj.site)
        localStorage.setItem('nagi:' + obj.release, JSON.stringify(obj.settings))
    },
    {
      site,
      release,
      settings: {
        ...defaults,
        ...schemes[24],
        historyMode: 'Хронология',
        socialLayout: 'Вкладки',
        clubMode: 'Список',
      },
    },
  )
  const f = p.frameLocator('iframe')
  const full = () => p.getByTitle('Развернуть', { exact: true }).click()
  await p.goto(site)
  await f.locator('.c-brief').waitFor()
  await p.locator('.pages button').nth(1).click()
  await full()
  await p
    .locator('iframe')
    .evaluate(
      (e) =>
        (e.style.cssText = 'width:1024px!important;height:768px!important;flex:none!important'),
    )
  assert.deepEqual(
    await f
      .locator('html')
      .evaluate((e) => [
        e.ownerDocument.defaultView.innerWidth,
        e.ownerDocument.defaultView.innerHeight,
      ]),
    [1024, 768],
  )
  const avatar = f.locator('.menu-dropdown.profile img')
  const nick = f.locator('.menu-dropdown.profile .nickname')
  const box = await avatar.boundingBox()
  const bg = () => nick.evaluate((el) => getComputedStyle(el).backgroundColor)
  const base = await bg()
  const nicknameBox = await nick.boundingBox()
  const menu = f.locator('.menu-dropdown.profile .submenu')
  await nick.hover()
  assert.deepEqual(await nick.boundingBox(), nicknameBox)
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await p.waitForTimeout(300)
  assert.equal(await bg(), base)
  assert.deepEqual(await nick.boundingBox(), nicknameBox)
  assert.equal(await menu.isVisible(), false)
  // Shikimori activates the entire dropdown on mouseenter, focuses the
  // hovered link and only clears .active 200ms after mouseleave.
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await p.emulateMedia({ reducedMotion })
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await menu.evaluate((e) => {
      e.parentElement.classList.add('active')
      e.querySelector('.icon-profile').focus()
    })
    const hit = await avatar.evaluate(async (img) => {
      const { x, y, width, height } = img.getBoundingClientRect()
      const doc = img.ownerDocument
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return doc.elementFromPoint(x + width / 2, y + height / 2).closest('a').className
    })
    assert.match(hit, /icon-profile/, 'The profile link must stay on the avatar during opening')
    assert.equal(await menu.isVisible(), false)
    await nick.hover()
    assert.equal(await menu.isVisible(), true)
    await menu.locator('.icon-mail').hover()
    assert.equal(await menu.isVisible(), true)
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    assert.equal(await menu.isVisible(), false)
    await p.mouse.move(box.x, box.y + 500)
    assert.equal(await menu.isVisible(), false, 'Delayed .active must not flash the menu')
    await menu.evaluate((e) => e.parentElement.classList.remove('active'))
  }
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await f.locator('.c-brief').waitFor({ timeout: 4000 })
  await nick.click()
  await f.locator('.menu-dropdown.profile .submenu').waitFor({ timeout: 3000 })
  await nick.click()
  const contacts = f.locator('.c-right>.cc-2a')
  const assertCap = async (sel, count) =>
    assert.equal(await f.locator(sel + ':visible').count(), count)
  await assertCap('.cc-friends>.b-user', 6)
  await assertCap('.b-clubs>.b-club', 4)
  for (const [selector, limit] of [
    ['.cc-friends', 6],
    ['.b-clubs', 4],
  ]) {
    const rows = await contacts.locator(selector).evaluate((el, limit) => {
      const result = []
      const items = Array.from(el.children)
      for (let count = limit; count > 0; count--) {
        el.replaceChildren(...items.slice(0, count))
        const lines = new Map()
        for (const node of el.children) {
          const r = node.getBoundingClientRect()
          const line = lines.get(r.y) || []
          line.push(r)
          lines.set(r.y, line)
        }
        const { x, width } = el.getBoundingClientRect()
        result.push(
          [...lines.values()].map((line) => ({
            centered: Math.abs(line[0].left + line.at(-1).right - 2 * x - width) < 2,
            count: line.length,
          })),
        )
      }
      el.replaceChildren(...items)
      return result.reverse()
    }, limit)
    assert.ok(rows.flat().every((r) => r.centered))
    const expected =
      limit === 6 ? [[1], [2], [3], [2, 2], [3, 2], [3, 3]] : [[1], [2], [2, 1], [2, 2]]
    assert.deepEqual(
      rows.map((line) => line.map((item) => item.count)),
      expected,
    )
  }
  const timeline = await f.locator('.c-history .entry').evaluateAll((items) =>
    items.map((el) => {
      const line = getComputedStyle(el, '::after')
      return [
        line.content !== 'none' && parseFloat(line.height) > 40,
        el.querySelector('time').getBoundingClientRect().y <
          el.querySelector('.title').getBoundingClientRect().y,
      ]
    }),
  )
  assert.deepEqual(timeline, [
    [true, true],
    [true, true],
    [false, true],
  ])
  const left = await contacts.locator('.c-column:has(.cc-friends)').boundingBox()
  const right = await contacts.locator('.c-column:has(.b-clubs)').boundingBox()
  assert.ok(left.x + left.width <= right.x && Math.abs(left.y - right.y) < 2)
  assert.equal(await f.locator('.stat_name:visible').count(), 10)
  for (const [kind, text] of [
    ['anime', 'Список аниме'],
    ['manga', 'Список манги'],
  ]) {
    const label = f.locator('.' + kind + '>.title')
    const result = await label.evaluate((el) => {
      const before = getComputedStyle(el, '::before')
      return [el.textContent, el.offsetWidth, before.width, before.height]
    })
    assert.equal(result[0], text)
    assert.ok(result[1] > 88)
    assert.equal(result[2], result[3])
  }
  const chip = f.locator('.anime .compatibility a')
  await chip.evaluate((e) => (e.querySelector('.text').className = 'text zero'))
  const after = () => chip.evaluate((e) => getComputedStyle(e, '::after').content)
  assert.notEqual(await after(), '"0%"')
  await chip.evaluate((e) => e.querySelector('.rate').remove())
  assert.equal(await after(), '"0%"')
  console.log(
    '1024×768 direct avatar, menu, contact limits, separate lists and compatibility passed',
  )
} finally {
  await b.close()
}
