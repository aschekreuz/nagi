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
  const tab = async (right) => {
    const rect = await contacts.boundingBox()
    await p.mouse.click(rect.x + rect.width * (right ? 0.75 : 0.25), rect.y - 15)
    await p.waitForTimeout(450)
    assert.equal(
      await contacts.evaluate((e) => Math.round(e.scrollLeft / e.clientWidth)),
      Number(right),
    )
  }
  const panel = await f.locator('.profile-head>.c-info').boundingBox()
  const group = await contacts.boundingBox()
  assert.ok(Math.abs(panel.width - group.width) < 2 && group.x >= panel.x + panel.width)
  assert.ok(Math.abs(panel.y + panel.height - group.y - group.height) < 2)
  for (const [kind, text] of [
    ['anime', 'Список аниме'],
    ['manga', 'Список манги'],
  ]) {
    const label = f.locator('.' + kind + '>.title')
    const result = await label.evaluate((el) => {
      el.textContent = ''
      const after = getComputedStyle(el, '::after')
      const before = getComputedStyle(el, '::before')
      return [after.content, el.offsetWidth, before.width, before.height]
    })
    assert.equal(result[0], JSON.stringify(text))
    assert.ok(result[1] > 88)
    assert.equal(result[2], result[3])
  }
  await tab(true)
  await tab(false)
  const chip = f.locator('.anime .compatibility a')
  await chip.evaluate((e) => (e.querySelector('.text').className = 'text zero'))
  const after = () => chip.evaluate((e) => getComputedStyle(e, '::after').content)
  assert.notEqual(await after(), '"0%"')
  await chip.evaluate((e) => e.querySelector('.rate').remove())
  assert.equal(await after(), '"0%"')
  console.log('1024×768 direct avatar, menu, contact limits, tabs and compatibility passed')
} finally {
  await b.close()
}
