import { chromium, firefox } from 'playwright-core'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { site } from '../src/theme/publish.ts'
import { release } from '../src/theme/release.ts'
import { defaults } from '../src/theme/model.ts'

const builder = readFileSync('dist/index.html', 'utf8')
const sizes = [1440, 390]
async function check(engine, executablePath) {
  const browser = await engine.launch({ executablePath })
  const measurements = {}
  try {
    const page = await browser.newPage({
      viewport: { width: sizes[0], height: 960 },
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(7500)
    await page.route('**/*', (r) =>
      r.request().url() === site
        ? r.fulfill({ body: builder, contentType: 'text/html' })
        : r.abort(),
    )
    await page.goto(site)
    const frame = page.frameLocator('iframe')
    const by = (s) => frame.locator(s).first()
    async function record(key, selectors) {
      for (const width of sizes) {
        await page.setViewportSize({ width, height: 960 })
        await by(selectors[0]).waitFor()
        await page.waitForFunction(
          (phone) =>
            document.querySelector('iframe').contentDocument.documentElement.clientWidth < 768 ===
            phone,
          width < 768,
        )
        const dimensions = await by('html').evaluate(async (html, selectors) => {
          const d = html.ownerDocument
          await d.fonts.ready
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          )
          if (html.scrollWidth > html.clientWidth + 1) throw Error('Horizontal page overflow')
          return Object.fromEntries(
            selectors.map((selector) => {
              const { x, y, width, height } = d.querySelector(selector).getBoundingClientRect()
              return [selector, [x, y, width, height].map(Math.round)]
            }),
          )
        }, selectors)
        measurements[key + '/' + width] = dimensions
      }
      await page.setViewportSize({ width: sizes[0], height: 960 })
      await page.waitForFunction(
        () => document.querySelector('iframe').contentDocument.documentElement.clientWidth > 768,
      )
    }
    await record('profile', [
      '.c-brief',
      '.profile-head>.c-info',
      '.anime>.stat_names',
      '.cc-2a>.c-column',
      '.c-history',
      '.lifetime',
    ])
    // A computed mask can be valid but paint no pixels in Firefox. Inspect
    // the sun itself and make sure a legacy cover suppresses the artwork.
    const banner = by('.c-brief')
    async function sunPixels() {
      const png = await banner.screenshot()
      return page.evaluate(async (data) => {
        const image = new Image()
        image.src = 'data:image/png;base64,' + data
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(image, 0, 0)
        const pixels = ctx.getImageData(
          image.width / 2,
          0,
          image.width / 2,
          image.height * 0.75,
        ).data
        let count = 0
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i] > 200 && pixels[i] - pixels[i + 1] > 45) count++
        }
        return count
      }, png.toString('base64'))
    }
    assert.ok((await sunPixels()) > 1000, 'Default landscape missing')
    await banner.evaluate((el) =>
      el.style.setProperty('--profile-cover', 'linear-gradient(black,black)'),
    )
    assert.equal(await sunPixels(), 0, 'Landscape overlaps the legacy cover')
    await banner.evaluate((el) => el.style.removeProperty('--profile-cover'))
    const panel = by('.profile-head>.c-info')
    const social = await by('.cc-2a>.c-column').boundingBox()
    const box = await panel.boundingBox()
    if (await by('html').evaluate((el) => el.ownerDocument.defaultView.innerWidth >= 920)) {
      assert.ok(social.x >= box.x + box.width && Math.abs(social.width - box.width) < 2)
      assert.ok(Math.abs(social.y - box.y) < 2)
    } else assert.ok(social.y >= box.y + box.height && Math.abs(2 * social.width - box.width) < 32)
    const visible = (selector) =>
      by(selector).evaluate((el) => {
        const r = el.getBoundingClientRect()
        const d = el.ownerDocument
        return el.contains(d.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      })
    await page.mouse.click(box.x + box.width * 0.75, box.y + 25)
    await page.waitForTimeout(460)
    await page.mouse.move(box.x + box.width * 0.48, box.y + 74, { steps: 10 })
    assert.ok(await visible('.manga>.stat_names'), 'Manga lost while crossing tab gap')
    await page.mouse.click(box.x + box.width * 0.25, box.y + 25)
    await page.waitForTimeout(460)
    assert.ok(await visible('.anime>.stat_names'))
    await page.mouse.move(0, 0)
    await by('.manga>.title').focus()
    await page.waitForTimeout(460)
    assert.ok(await visible('.manga>.stat_names'), 'Keyboard navigation to manga')
    await page.locator('.pages button').nth(1).click()
    const preview = page.locator('iframe')
    const originalStyle = await preview.evaluate((e) => {
      const css = e.style.cssText
      e.style.cssText = 'width:1024px!important;height:768px!important;flex:none!important'
      return css
    })
    await by('.entries').waitFor()
    assert.deepEqual(
      await by('html').evaluate((e) => {
        const win = e.ownerDocument.defaultView
        return [win.innerWidth, win.innerHeight]
      }),
      [1024, 768],
    )
    const avatar = await by('.menu-dropdown.profile img').boundingBox()
    await page.mouse.click(avatar.x + avatar.width / 2, avatar.y + avatar.height / 2)
    await by('.c-brief').waitFor()
    await preview.evaluate((e, style) => {
      e.style.cssText = style
    }, originalStyle)
    await page.locator('.pages button').nth(1).click()
    await record('table', ['.entries', '.mylist', '.list-lines .user_rate'])
    await page.locator('.pages button').nth(2).click()
    await record('title', [
      '.c-poster',
      '.b-db_entry',
      '.b-reviews_navigation',
      '.c-character .image-cutter',
    ])
    for (const [label, selectors] of [
      ['Персонажи', ['.b-catalog_entry.c-character', '.image-cutter', '.cover .title']],
      ['Достижения', ['.cc-achievements', '.b-achievement .c-image', '.b-achievement .progress']],
      ['Почта', ['.l-page .b-options-floated', '.b-dialog', '.b-dialog .body']],
    ]) {
      await page.locator('.all-pages').evaluate((el) => el.click())
      await page
        .locator('.directory')
        .getByRole('button', { name: label, exact: true })
        .evaluate((el) => el.click())
      await record(label, selectors)
    }
    async function checkHover(selector) {
      const row = by(selector)
      await row.evaluate((el) => {
        const inner = el.querySelector('.inner')
        const d = el.ownerDocument
        const actions = d.createElement('aside')
        actions.className = 'buttons'
        actions.innerHTML = '<div style="width:72px;height:36px">•••</div>'
        inner.prepend(actions)
        const style = d.createElement('style')
        style.textContent =
          '.inner>aside.buttons{display:none}.inner:hover>aside.buttons{display:block}'
        d.head.prepend(style)
        inner
          .querySelector('.body')
          .append(' Длинная строка для проверки переноса текста.'.repeat(9))
      })
      const geometry = () =>
        row.evaluate((el) =>
          [el, el.querySelector('header'), el.querySelector('.body'), el.nextElementSibling].map(
            (x) => {
              const { width, height, x: left, y } = x.getBoundingClientRect()
              return [left, y, width, height]
            },
          ),
        )
      await row.scrollIntoViewIfNeeded()
      await page.mouse.move(0, 0)
      const before = await geometry()
      await row.locator('.body').first().hover()
      assert.ok(await row.locator('aside.buttons').isVisible())
      assert.deepEqual(await geometry(), before)
    }
    await checkHover('.b-dialog')
    await by('.to_dialog').click()
    await record('dialog', ['[data-dynamic=full_dialog] .b-message', '.b-shiki_editor textarea'])
    await checkHover('.b-message')
    await page.addInitScript(
      ({ release, defaults }) => {
        localStorage.setItem(
          'nagi:' + release,
          JSON.stringify({ ...defaults, grouping: 'Два списка' }),
        )
      },
      { release, defaults },
    )
    await page.reload()
    await record('separate', [
      '.c-brief',
      '.anime>.stat_names',
      '.manga>.stat_names',
      '.cc-2a>.c-column',
    ])
    await page.locator('.pages button').nth(1).click()
    await record('native-list', ['.entries', '.user_rate'])
    console.log(
      engine.name(),
      browser.version(),
      'profile, keyboard, table, title, cast, achievements, mail and hover stability passed',
    )
    return measurements
  } finally {
    await browser.close()
  }
}
const first = await check(chromium, process.env.CHROMIUM || '/usr/bin/chromium')
const second = await check(firefox, process.env.FIREFOX)
const differences = []
for (const [view, rects] of Object.entries(first)) {
  for (const [selector, rect] of Object.entries(rects)) {
    const other = second[view][selector]
    if (rect.some((v, i) => Math.abs(v - other[i]) > 2))
      differences.push({ view, selector, rect, other })
  }
}
assert.deepEqual(differences, [])
console.log('Cross-browser geometry passed')
