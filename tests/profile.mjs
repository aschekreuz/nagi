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
  await f.locator('.menu-dropdown.profile .submenu-triangle').click()
  await f.locator('.menu-dropdown.profile .icon-profile').click({ timeout: 5000 })
  await f.locator('.c-brief').waitFor()
  console.log('profile opened')
  const rail = f.locator('.cc-friends')
  await rail.evaluate((e) => {
    for (const child of [...e.children]) e.append(child.cloneNode(true))
  })
  assert.ok(
    await rail.evaluate((e) => e.scrollWidth > e.clientWidth && e.scrollHeight === e.clientHeight),
  )
  await rail.evaluate((e) => (e.scrollLeft = e.scrollWidth))
  await p.waitForFunction(
    () =>
      document.querySelector('iframe').contentDocument.querySelector('.cc-friends').scrollLeft > 0,
  )
  await f.locator('.c-column:has(>.b-clubs)>.subheadline').hover()
  assert.ok(await f.locator('.b-clubs').isVisible())
  assert.equal(await rail.isVisible(), false)
  const chip = f.locator('.anime .compatibility a')
  await chip.evaluate((e) => (e.querySelector('.text').className = 'text zero'))
  const after = () => chip.evaluate((e) => getComputedStyle(e, '::after').content)
  assert.notEqual(await after(), '"0%"')
  await chip.evaluate((e) => e.querySelector('.rate').remove())
  assert.equal(await after(), '"0%"')
  console.log('1024×768 profile link, contacts and compatibility passed')
} finally {
  await b.close()
}
