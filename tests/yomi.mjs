import { chromium, webkit, firefox } from 'playwright-core'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const css = (name) => readFileSync('dist/' + name + '.css', 'utf8')
const pageStyles = css('shio')
const appStyles = pageStyles
  .replaceAll('(display-mode: standalone)', '(min-width: 1px)')
  .replaceAll('(-webkit-touch-callout: none)', '(display: block)')
  .replaceAll('env(safe-area-inset-bottom, 0px)', 'var(--mock-bottom, 0px)')
  .replaceAll('env(safe-area-max-inset-bottom, 34px)', '34px')
const nav = `<header class="l-top_menu-v2">
<div class="menu-logo"><a class="logo-container"><i class="glyph"></i></a><div class="menu-dropdown main"><span class="submenu-triangle">Разделы</span><div class="submenu"><a class="icon-ranobe">Ранобэ</a><a class="icon-forum">Форум</a></div></div></div>
<span class="menu-icon search mobile"></span><div class="global-search"><div class="search-marker"></div><label class="field"><input></label></div>
<div class="menu-dropdown profile"><span><a class="submenu-triangle"><img alt=""><span class="nickname">Имя</span></a></span>
<div class="submenu"><a class="icon-profile" href="/profile"></a></div></div></header>`
for (const [engine, executablePath] of [
  [chromium, process.env.CHROMIUM || '/usr/bin/chromium'],
  [firefox, process.env.FIREFOX],
  [webkit, process.env.WEBKIT],
]) {
  if (engine === webkit && !executablePath) continue
  const browser = await engine.launch({ executablePath })
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
    await p.route('**/*', (r) => r.abort())
    await p.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style id="base"></style><style id="modules"></style>
 <style>body .l-page{min-height:3500px}body .l-top_menu-v2{--rose:#3cb5b4;--m-accent:#3cb5b4}body.scrolled>.l-top_menu-v2{transform:translateY(41px);top:12px;translate:0 24px;transition:transform 0.3s ease}</style>
 <body class="p-animes-show">${nav}<main class="l-page"><div><div class="c-description"><div class="subheadline">Описание</div></div></div></main></body>`)
    const update = (id, css) =>
      p.locator('#' + id).evaluate((s, text) => (s.textContent = text), css)
    await update('base', appStyles)
    for (const [i, set] of ['shio', 'matsuri', 'yomi', 'kiriko'].entries()) {
      await update('modules', (i ? css(set) : '') + css('motion'))
      for (const type of ['animes', 'mangas', 'ranobe']) {
        const glyphs = await p.evaluate((type) => {
          document.body.className = 'p-' + type + '-show'
          return [
            '.menu-dropdown.main>.submenu-triangle',
            '.search-marker',
            '.icon-ranobe',
            '.icon-forum',
          ].map((selector) => {
            const s = getComputedStyle(document.querySelector(selector), '::before')
            return [
              selector,
              s.maskImage || s.webkitMaskImage,
              s.backgroundColor,
              s.backgroundImage,
            ]
          })
        }, type)
        for (const [name, mask, color, bg] of glyphs) {
          assert.match(mask, /image\/svg\+xml;base64/, set + type + name)
          assert.equal(color, 'rgb(60, 181, 180)', set + type + name + ' ' + color)
          assert.equal(bg, 'none')
        }
      }
    }
    for (const dock of [false, true]) {
      await update(
        'modules',
        css('yomi') + css('fude') + css('kairo') + (dock ? css('search') : ''),
      )
      for (const [width, height] of [
        [390, 844],
        [767, 375],
        [320, 640],
      ]) {
        await p.setViewportSize({ width, height })
        let initial
        for (const y of [0, 200, 1400, 100, 0]) {
          const pos = await p.evaluate(async (y) => {
            document.body.classList.toggle('scrolled', y > 0)
            document.documentElement.style.setProperty('--mock-bottom', y > 0 ? '34px' : '0px')
            scrollTo({ top: y, behavior: 'instant' })
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
            const box = (s) => document.querySelector(s).getBoundingClientRect()
            const menu = box('.l-top_menu-v2'),
              avatar = box('a.icon-profile')
            return [
              innerHeight - menu.bottom,
              menu.height,
              innerHeight - avatar.bottom,
              innerHeight - box('.menu-icon.search.mobile').bottom,
              scrollY,
            ]
          }, y)
          assert.equal(pos[4], y)
          assert.equal(pos[0], 0)
          assert.ok(pos[2] >= 22)
          initial ??= pos.slice(0, 4)
          assert.deepEqual(pos.slice(0, 4), initial)
        }
      }
    }
    const faces = await p.evaluate(async () =>
      Promise.all(
        ['Nagi Kairo', 'Nagi Fude'].map(async (name) => {
          const face = await document.fonts.load('600 24px "' + name + '"', 'Ёми 夜')
          return face[0]?.status
        }),
      ),
    )
    assert.deepEqual(faces, ['loaded', 'loaded'])
    console.log(
      engine.name(),
      'all four sets, article menus, installed scroll, rotation, fonts passed',
    )
  } finally {
    await browser.close()
  }
}
