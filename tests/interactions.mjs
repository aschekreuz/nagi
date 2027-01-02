import { chromium, firefox, webkit } from 'playwright-core'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { assets, plan } from '../src/theme/publish.ts'
import { defaults, options } from '../src/theme/model.ts'

const styles = assets(
  (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
  (file) => readFileSync('public/' + file).toString('base64'),
)
const action = (name) => '<span class="item-' + name + '" data-text="action"></span>'
const comment = (text) => `<div class="b-comment"><div class="inner">
<span class="item-mobile"></span><span class="item-quote-mobile"></span>
<aside class="markers"><span class="b-new_marker active" data-text="Новое"></span></aside>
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
    // A wide face must fit the actual column, including the repro at tablet width.
    const bannerName = at('.c-brief header.head h1')
    await sheet.evaluate(
      (e, css) => {
        e.textContent = css
      },
      ['shio', 'mochi', 'fude', 'kairo', 'raijin']
        .map((key) => styles[key + '.css'])
        .join('\n')
        .replace(/^@font-face[^\n]*https:\/\/fonts\.gstatic\.com[^\n]*/gm, '') +
        '@font-face{font-family:Manrope;font-weight:200 900;src:url("data:font/woff2;base64,' +
        readFileSync('src/fonts/manrope-cyrillic.woff2').toString('base64') +
        '")}',
    )
    const settings = await page.addStyleTag({ content: '/* selected face */' })
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 820 })
      for (const titleFace of options.titleFace) {
        await settings.evaluate(
          (el, css) => {
            el.textContent = css
          },
          plan({ ...defaults, titleFace, titleWeight: 800 }).custom,
        )
        const name = await bannerName.evaluate(async (h) => {
          const style = getComputedStyle(h)
          await document.fonts.load('800 24px ' + style.fontFamily.split(',')[0], h.textContent)
          return {
            width: h.clientWidth,
            rendered: h.scrollWidth,
            height: h.clientHeight,
            size: parseFloat(style.fontSize),
          }
        })
        assert.ok(
          name.rendered <= name.width + 1 && name.height < name.size * 1.6 && name.size >= 15,
          JSON.stringify({ titleFace, width, name }),
        )
      }
    }
    await settings.evaluate((e) => e.remove())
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
        const status = await rect('header.head > .misc')
        const nickname = await rect('header.head h1')
        assert.ok(status.y + status.height <= nickname.y + 1)
        if (width < 768) assert.ok(Math.abs(nickname.x - counts.x) <= 5)
        const flag = await rect('.b-feedback')
        const seal = await at('.b-feedback .marker-text').evaluate((e) => {
          const style = getComputedStyle(e, '::after')
          return [style.width, style.height, style.borderStyle, style.outlineStyle]
        })
        const size = width < 768 ? '26px' : '32px'
        assert.deepEqual(seal, [size, size, 'solid', 'solid'])
        assert.ok(
          width - flag.x - flag.width >= 5 &&
            width - flag.x - flag.width <= 24 &&
            Math.abs(flag.y + flag.height / 2 - 410) < 1,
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
        const marker = at('.b-comment .b-new_marker')
        assert.equal(
          await marker.evaluate((e) => getComputedStyle(e, '::before').position),
          'static',
        )
        const tag = await marker.boundingBox()
        assert.ok(tag.height >= 16 && tag.y + tag.height <= (await rect('.b-comment .body')).y + 1)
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
    // On the site ShikiEditable initializes controls on first mouseover.
    const permissions = async (profile, checked, edit, remove) => {
      await tools.evaluate(
        (e, [own, ready, write, del]) => {
          document.querySelector('.profile-actions a').classList.toggle('mail', own)
          e.querySelector('.item-ban').classList.toggle('hidden', ready)
          e.querySelector('.item-edit').classList.toggle('hidden', ready && !write)
          e.querySelector('.item-delete').classList.toggle('hidden', ready && !del)
        },
        [profile, checked, edit, remove],
      )
      assert.equal(await tools.locator('.item-edit').isVisible(), profile && checked && edit)
      assert.equal(await tools.locator('.item-delete').isVisible(), checked && remove)
      assert.ok(await tools.locator('.item-reply').isVisible())
      assert.ok(await tools.locator('.item-quote').isVisible())
    }
    for (const own of [false, true]) {
      await permissions(own, false, true, true)
      await permissions(own, true, false, false)
      await permissions(own, true, true, true)
      await permissions(own, true, false, true)
    }
    for (const group of ['delete', 'moderation']) {
      await tools.evaluate((e, group) => {
        for (const div of e.children)
          div.style.display = div.classList.contains(group + '-controls') ? 'block' : 'none'
      }, group)
      assert.equal(await tools.locator('[data-text]:visible').count(), 2)
      assert.equal(await tools.locator('.item-' + group + '-cancel').isVisible(), true)
    }
    // A modal can still be in the DOM after closing the preview.
    await page.evaluate(() =>
      document.body.insertAdjacentHTML(
        'beforeend',
        '<dialog class="b-modal"><div class="inner" style="width:1200px"><div class="b-feedback-inner"><textarea></textarea></div></div></dialog>',
      ),
    )
    assert.ok(await at('.b-feedback').isVisible())
    await at('dialog').evaluate((e) => e.showModal())
    assert.equal(await at('.b-feedback').isVisible(), false)
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 560 })
      const modal = await rect('.b-modal > .inner')
      assert.ok(
        modal.width <= Math.min(560, width - 24) + 1 &&
          Math.abs(modal.x * 2 + modal.width - width) <= 1,
        JSON.stringify(modal),
      )
    }
    await at('dialog').evaluate((e) => e.close())
    await at('.b-feedback').waitFor({ state: 'visible', timeout: 3000 })

    // The mobile cap must work before and after a friend link is added.
    const url = 'https://shikimori.io/Example'
    await page.route(url, (r) =>
      r.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: `<!doctype html>
      <body id="profiles_show" class="p-profiles-show"><main class="l-page">
      <div class="profile-content"><div class="c-right"><div class="cc-2a"><div class="c-column">
      <div class="subheadline">Друзья</div><div class="cc-friends"></div>
      </div></div></div></div></main></body>`,
      }),
    )
    await page.setViewportSize({ width: 390, height: 820 })
    await page.goto(url)
    await page.addStyleTag({ content: styles['theme.css'] })
    // Swap only the collection in the same slot, including Shikimori's
    // one-line club markup and the special single-item card.
    const mode = await page.addStyleTag({ content: ' ' })
    for (const width of [320, 390, 767, 1024]) {
      await page.setViewportSize({ width, height: 820 })
      for (const socialMode of ['С именами', 'Список', 'Аватары']) {
        await mode.evaluate(
          (e, css) => (e.textContent = css),
          plan({ ...defaults, socialMode }).custom,
        )
        for (const count of [1, 4, 6, 9]) {
          const pair = await page
            .locator('.c-column')
            .first()
            .evaluate((slot, n) => {
              const list = slot.lastElementChild
              const views = [false, true].map((clubs) => {
                list.className = clubs ? 'b-clubs one-line' : 'cc-friends'
                list.innerHTML = (
                  '<div class="' +
                  (clubs ? 'b-club c-colum avatar' : 'b-user') +
                  '"><a title="Contact"><img class="logo" alt=""></a></div>'
                ).repeat(n)
                return [...list.children]
                  .filter((c) => c.offsetWidth)
                  .map((node) => {
                    const a = node.firstElementChild,
                      img = a.firstElementChild
                    return [
                      a.offsetWidth,
                      a.offsetHeight,
                      img.offsetWidth,
                      img.offsetHeight,
                      getComputedStyle(a, '::after').display,
                      getComputedStyle(a).backgroundColor,
                    ]
                  })
              })
              list.className = 'cc-friends'
              return views
            }, count)
          assert.deepEqual(pair[0], pair[1], JSON.stringify({ width, socialMode, count, pair }))
          const max = width < 768 || socialMode === 'Список' ? 4 : 6
          assert.equal(pair[0].length, Math.min(max, count))
          if (socialMode === 'Аватары') {
            assert.ok(
              pair[0].every(
                ([w, h, i, j, label]) =>
                  w === h && w === i && h === j && w <= 36 && label === 'none',
              ),
              JSON.stringify(pair),
            )
          }
        }
      }
    }
    await mode.evaluate((e) => e.remove())
    const setCount = (count) =>
      at('.cc-friends').evaluate((e, n) => {
        e.innerHTML = '<div class="b-user"><a title="User">User</a></div>'.repeat(n)
      }, count)
    const visibleFriends = () => page.locator('.cc-friends > .b-user:visible').count()
    for (const width of [320, 390, 480, 610, 767]) {
      await page.setViewportSize({ width, height: 820 })
      for (const count of [1, 3, 4, 5, 6, 8]) {
        await setCount(count)
        assert.equal(await visibleFriends(), Math.min(4, count))
      }
      const list = at('.cc-friends')
      const positions = await list
        .locator('> .b-user:visible')
        .evaluateAll((items) => items.map((e) => e.offsetTop))
      assert.deepEqual(positions, [positions[0], positions[0], positions[2], positions[2]])
      assert.ok(positions[2] > positions[0])
      assert.ok(await list.evaluate((e) => e.scrollWidth <= e.clientWidth))
    }
    await page.setViewportSize({ width: 1024, height: 820 })
    await setCount(6)
    assert.equal(await visibleFriends(), 6)
    await page.setViewportSize({ width: 390, height: 820 })
    await setCount(3)
    await page.addScriptTag({
      content: readFileSync('userscripts/friends/nagi-friends.user.js', 'utf8'),
    })
    const link = page.locator('.subheadline a')
    const linkStyle = () =>
      link.evaluate((a) => {
        const icon = getComputedStyle(a, '::after')
        return [
          icon.content,
          icon.maskImage,
          icon.backgroundColor,
          icon.padding,
          icon.width,
          icon.height,
        ]
      })
    let addedStyle
    assert.equal(await link.count(), 0)
    for (const count of [4, 6]) {
      await setCount(count)
      assert.equal(await link.count(), 1)
      assert.equal(await visibleFriends(), 4)
      assert.equal(await link.getAttribute('href'), '/Example/friends')
      assert.equal(await link.textContent(), 'Друзья')
      addedStyle = await linkStyle()
      assert.doesNotMatch(addedStyle[0], /Все/)
    }
    await setCount(3)
    assert.equal(await link.count(), 0)
    await at('.subheadline').evaluate((e) => {
      e.innerHTML = '<a href="/original">Друзья</a>'
    })
    assert.deepEqual(await linkStyle(), addedStyle)
    await setCount(6)
    assert.equal(await visibleFriends(), 4)
    assert.equal(await link.getAttribute('href'), '/original')
    assert.deepEqual(await linkStyle(), addedStyle)
    await at('.cc-2a').evaluate((e) => {
      e.insertAdjacentHTML(
        'beforeend',
        '<div class="c-column"><div class="subheadline">Клубы</div><div class="b-clubs one-line">' +
          '<div class="b-club"><a title="Club">Club</a></div>'.repeat(6) +
          '</div></div>',
      )
    })
    const clubsLink = page.locator('a[href="/Example/clubs"]')
    assert.equal(await clubsLink.textContent(), 'Клубы')
    assert.equal(await page.locator('.b-clubs>.b-club:visible').count(), 4)
    await at('.b-clubs').evaluate((e) => e.replaceChildren(...Array.from(e.children).slice(0, 3)))
    assert.equal(await clubsLink.count(), 0)
    assert.equal(await link.getAttribute('href'), '/original')
    console.log(
      engine.name(),
      'banner actions, activity, tablet, feedback, unread markers, long comments and friend links passed',
    )
  } finally {
    await browser.close()
  }
}
await check(chromium, process.env.CHROMIUM || '/usr/bin/chromium')
await check(firefox, process.env.FIREFOX)
if (process.env.WEBKIT) await check(webkit, process.env.WEBKIT)
