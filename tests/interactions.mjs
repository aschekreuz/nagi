import { chromium, firefox, webkit } from 'playwright-core'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { assets, plan } from '../src/theme/publish.ts'
import { defaults } from '../src/theme/model.ts'

const styles = assets(
  (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
  (file) => readFileSync('public/' + file).toString('base64'),
)
const action = (name) => '<span class="item-' + name + '" data-text="action"></span>'
const comment = (text) => `<div class="b-comment"><div class="inner">
<span class="item-mobile"></span><span class="item-quote-mobile"></span>
<aside class="buttons"><div class="main-controls">
${['reply', 'quote', 'edit hidden', 'delete', 'moderation', 'cancel'].map(action).join('')}
</div><div class="delete-controls">${action('delete-confirm') + action('delete-cancel')}</div>
<div class="moderation-controls">${action('ban hidden') + action('abuse') + action('moderation-cancel')}</div></aside>
<header><a><img alt=""></a><div class="name-date"><a class="name">Пользователь</a><time>12:42</time></div></header>
<div class="body">${text}</div></div></div>`
const markup = `<!doctype html><style>.hidden{display:none!important}</style>
<body id="profiles_show" class="p-profiles-show x1200"><main class="l-page"><div>
<div class="profile-head"><div class="c-brief"><div class="avatar"><img alt="">
<div class="profile-actions"><a class="talk"></a>
<a class="friend-action fav-add"></a><a class="friend-action fav-remove" style="display: none;"></a>
<a class="ignore-action ignore-add"></a><a class="ignore-action ignore-remove" style="display:none"></a>
<a class="ban"></a></div></div>
<header class="head misc"><h1>Пользователь</h1><div class="misc">На сайте</div></header></div>
<div class="c-info"><div class="c-lists-info"><div class="b-stats_bar anime"></div><div class="b-stats_bar manga"></div></div>
<div class="c-additionals"><b>Активность</b><div data-type="comments"><a>12 комментариев</a></div><div data-type="video_uploads"><span>4 видео</span></div></div>
</div><div class="c-mobile-actions"><a>История</a></div></div>
<div class="profile-content"><div class="block"><div class="b-comments">${comment('<a>' + 'word'.repeat(140) + '</a><pre>' + 'code'.repeat(110) + '</pre>') + comment('Ответ')}</div></div></div>
</div></main><div class="b-feedback"><div class="marker-positioner"><span class="marker-text" data-text="Ошибка"></span></div></div></body>`
async function check(engine, executablePath) {
  const browser = await engine.launch({ executablePath })
  try {
    const page = await browser.newPage({
      reducedMotion: 'reduce',
      viewport: { width: 900, height: 820 },
    })
    await page.setContent(markup)
    const sheet = await page.addStyleTag({ content: '/* theme */' })
    const at = (selector) => page.locator(selector).first()
    const rect = (selector) => at(selector).boundingBox()
    for (const [profileActions, stats, fallback] of [
      ['Тандзаку', true, false],
      ['Ханко', false, false],
      ['Тандзаку', true, true],
    ]) {
      const { files, custom } = plan({ ...defaults, profileActions, stats })
      let css = files.map((file) => styles[file]).join('\n') + custom
      if (fallback) css = css.replaceAll('(anchor-name: --n-profile)', '(invalid-property: none)')
      await sheet.evaluate((e, css) => {
        e.textContent = css
      }, css)
      for (const width of [900, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 820 })
        await page.evaluate(async () => {
          document.body.getBoundingClientRect()
          await document.fonts.ready
        })
        const banner = await rect('.c-brief'),
          counts = await rect('.c-additionals'),
          actions = await rect('.profile-actions')
        assert.ok(
          counts.y >= banner.y && counts.y + counts.height <= banner.y + banner.height + 1,
          JSON.stringify({ width, profileActions, fallback, banner, counts }),
        )
        assert.ok(counts.width < 135, 'Counters should fit two icon/number pairs')
        assert.ok(actions.x >= banner.x && actions.x + actions.width <= banner.x + banner.width)
        assert.equal(await page.locator('.profile-actions > :visible').count(), 4)
        assert.equal(await at('.c-mobile-actions').isVisible(), false)
        assert.equal(await at('.anime').isVisible(), stats)
        if (stats && width >= 768) {
          const a = await rect('.anime'),
            m = await rect('.manga')
          assert.equal(a.y, m.y)
          assert.ok(m.x >= a.x + a.width)
        }
        const flag = await rect('.b-feedback')
        assert.ok(
          Math.abs(flag.x + flag.width - width) < 1 && Math.abs(flag.y + flag.height / 2 - 410) < 1,
        )
        assert.equal(
          await at('.c-additionals').evaluate((e) => getComputedStyle(e).borderBottomWidth),
          '0px',
        )
        if (profileActions === 'Тандзаку') {
          const length = await at('.profile-actions .talk').evaluate((e) =>
            parseFloat(getComputedStyle(e, '::after').height),
          )
          assert.ok(Math.abs(length - (width < 768 ? 34 : 39)) < 1, String(length))
        }
        await page.evaluate(() => {
          document.body.style.minHeight = '1800px'
          window.scrollTo(0, 400)
        })
        assert.deepEqual(await rect('.b-feedback .marker-text'), flag)
        await page.evaluate(() => window.scrollTo(0, 0))
        const control = at('.b-comment .buttons')
        assert.equal(await control.locator('[data-text]:visible').count(), 4)
        assert.ok((await control.boundingBox()).width <= 122)
        assert.equal(
          await at('.b-comment').evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
          true,
        )
        assert.equal(
          await at('.b-comment').evaluate(
            (e) => parseFloat(getComputedStyle(e, '::before').height) > 100,
          ),
          true,
        )
        assert.equal(
          await page
            .locator('.b-comment')
            .last()
            .evaluate((e) => getComputedStyle(e, '::before').content),
          'none',
        )
        assert.equal(await at('.item-mobile').isVisible(), false)
      }
    }
    for (const type of ['friend', 'ignore']) {
      const buttons = page.locator('.' + type + '-action')
      await buttons.evaluateAll((items) =>
        items.forEach((e) => (e.style.display = e.style.display === 'none' ? '' : 'none')),
      )
      assert.equal(await buttons.first().isVisible(), false)
      assert.equal(await buttons.last().isVisible(), true)
    }
    const tools = at('.b-comment .buttons')
    for (const group of ['delete', 'moderation']) {
      await tools.evaluate((e, group) => {
        for (const div of e.children)
          div.style.display = div.classList.contains(group + '-controls') ? 'block' : 'none'
      }, group)
      assert.equal(await tools.locator('[data-text]:visible').count(), 2)
      assert.equal(await tools.locator('.item-' + group + '-cancel').isVisible(), true)
    }
    console.log(
      engine.name(),
      'banner actions, activity, tablet, feedback and long comments passed',
    )
  } finally {
    await browser.close()
  }
}
await check(chromium, process.env.CHROMIUM || '/usr/bin/chromium')
await check(firefox, process.env.FIREFOX)
if (process.env.WEBKIT) await check(webkit, process.env.WEBKIT)
