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
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await p.waitForTimeout(300)
  assert.equal(await bg(), base)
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
