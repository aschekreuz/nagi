import { chromium, webkit, firefox } from 'playwright-core'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { plan } from '../src/theme/publish.ts'
import { defaults, sceneGroups } from '../src/theme/model.ts'

const read = (file) => readFileSync('dist/' + file, 'utf8')
for (const [engine, executablePath] of [
  [chromium, process.env.CHROMIUM || '/usr/bin/chromium'],
  [firefox, process.env.FIREFOX],
  [webkit, process.env.WEBKIT],
]) {
  if (engine === webkit && !executablePath) continue
  const browser = await engine.launch({ executablePath })
  try {
    const p = await browser.newPage({ reducedMotion: 'no-preference' })
    await p.route('**/*', (r) => r.abort())
    await p.setContent(`<!doctype html><style>${read('shio.css')}</style><style id="selection"></style>
      <body id="profiles_show" class="p-profiles-show"><main class="l-page"><div>
      <div class="profile-head"><div class="c-brief"><div class="avatar"><img alt="">
      <div class="profile-actions"><a class="talk"></a><a class="friend-action fav-add"></a><a class="ignore-action"></a><a class="ban"></a></div>
      </div><header class="head"><h1 class="aliases">Пользователь</h1></header></div></div>
      </div></main></body>`)
    const set = async (landscape, coverMotion, glass = true) => {
      const { files, custom } = plan({
        ...defaults,
        profileActions: 'Ханко',
        landscape,
        coverMotion,
        glass,
      })
      await p
        .locator('#selection')
        .evaluate((e, css) => (e.textContent = css), files.slice(1).map(read).join('\n') + custom)
    }
    const paint = () =>
      p.evaluate(async () => {
        const head = document.querySelector('header.head')
        const image = getComputedStyle(head, '::before')
        const layer = getComputedStyle(head.querySelector('h1'), '::before')
        return {
          source: (image.maskImage || image.webkitMaskImage).slice(0, 36),
          motion: layer.animationName,
          content: layer.content,
          width: parseFloat(image.width),
          overlay: parseFloat(layer.width),
          layerLeft: layer.left,
          artLeft: image.left,
          height: parseFloat(image.height),
          overlayHeight: parseFloat(layer.height),
          maskSize: image.maskSize,
          reflection: getComputedStyle(head, '::after').content,
        }
      })
    const animations = new Set()
    for (const landscape of Object.values(sceneGroups).flat()) {
      await set(landscape, true)
      for (const width of [320, 390, 768, 1024, 1440]) {
        await p.setViewportSize({ width, height: 840 })
        const state = await paint()
        assert.match(state.source, /data:image\/svg.*base64/)
        assert.ok(state.width > 70)
        assert.equal(state.content, '""')
        assert.equal(state.layerLeft, state.artLeft)
        assert.equal(state.width, state.overlay)
        assert.equal(state.height, state.overlayHeight)
        assert.match(state.maskSize, /^auto 100%/)
        assert.equal(state.reflection, '""')
        animations.add(state.motion)
      }
      await p.emulateMedia({ reducedMotion: 'reduce' })
      assert.ok(['normal', 'none'].includes((await paint()).content))
      await set(landscape, false, false)
      assert.equal((await paint()).reflection, 'none')
      await p.emulateMedia({ reducedMotion: 'no-preference' })
      assert.ok(['normal', 'none'].includes((await paint()).content))
    }
    assert.ok(!animations.has('none') && animations.size === 8)
    console.log(engine.name(), 'eight SVG masks, registration and motion preferences passed')
  } finally {
    await browser.close()
  }
}
