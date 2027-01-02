import { chromium, firefox, webkit } from 'playwright-core'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// Reproduce the binary MIME whitelist in Shikimori's stylesheet compiler.
// No network font mocks: remote fonts are sent through an image proxy.
const published = readFileSync('dist/theme.css', 'utf8')
  .replaceAll('<', '')
  .replaceAll(
    /data:(?!(?:image\/(?:svg\+xml|png|gif|jpe?g)|application\/octet-stream);base64,)/g,
    '',
  )

const line = (label, title, dimension) =>
  `<div class="line"><div class="x_label">${label}</div><div class="bar-container">
    <div class="bar min" title="${title}" style="${dimension}"><div class="value"></div></div>
  </div></div>`

function chart(id, names, values) {
  const stats = names.map((name, i) => ({ name, value: values[i] }))
  const rows = stats.map(({ name, value }) =>
    line(name, value, 'width: ' + Math.floor((10000 * value) / Math.max(...values)) / 100 + '%'),
  )
  return `<div class="block ${id}"><div class="subheadline">${id}</div>
    <div id="${id}" data-stats='${JSON.stringify(stats)}' class="bar simple horizontal">${rows.join('')}</div></div>`
}
const counts = [154, 6, 1, 689, 12, 46]
const list = `<div class="l-content"><div class="mylist">${counts.map((n, i) => '<a data-id="' + i + '">item<span>' + n + '</span></a>').join('')}</div></div>
  <div class="menu-slide-inner"><div class="l-menu" style="width:340px">
    <div class="block mini-charts">
      ${chart('scores', [10, 9, 8, 7, 6, 5, 4, 3, 2, 1], [5, 37, 154, 208, 107, 98, 50, 20, 7, 4])}
      ${chart('types', ['Сериал', 'Фильм', 'OVA', 'ONA', 'Спешл', 'TV Спешл', 'Клип'], [554, 60, 48, 15, 24, 6, 1])}
      ${chart('ratings', ['G', 'PG', 'PG-13', 'R-17', 'R+', 'Rx'], [6, 1, 424, 177, 99, 1])}
    </div>
    <div class="block"><div class="stat-categories">
      <a class="category t4">Экшен</a><a class="category t0">Взрослые персонажи</a><a class="category t2">Триллер</a>
    </div></div>
  </div></div>`
const labels = {
  0: 2022,
  3: 2023,
  6: 'Авг.',
  9: 2024,
  12: 'Авг.',
  15: 2025,
  18: 'Авг.',
  21: 2026,
  24: 'Авг.',
}
const profile = `<div class="profile-content"><div class="cc-2"><div class="c-left">
  <div class="activity"><div class="graph x26 bar simple vertical">
  ${Array.from({ length: 26 }, (_, i) => line(labels[i] || '', 'Активность за период ' + i, i === 5 ? 'height: 0%' : 'height: ' + (i + 1) * 3 + '%')).join('')}
  </div></div></div></div></div>`
async function check(engine, executablePath) {
  const browser = await engine.launch({ executablePath })
  try {
    const page = await browser.newPage({
      viewport: { width: 1370, height: 940 },
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(10000)
    await page.route('**/*', (route) => {
      const url = route.request().url()
      if (url === 'https://shikimori.io/test')
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>.stat-categories:before,.stat-categories:after{content:"";display:table}</style></head><body><main class="l-page"></main></body></html>',
        })
      return route.abort()
    })
    await page.goto('https://shikimori.io/test')
    const render = async (id, cls, html, css = published) => {
      await page.evaluate(
        async ({ id, cls, html, css }) => {
          const node =
            document.getElementById('custom_css') ||
            document.head.appendChild(document.createElement('style'))
          node.id = 'custom_css'
          node.textContent = css
          document.body.id = id
          document.body.className = cls
          document.querySelector('.l-page').innerHTML = html
          document.body.getBoundingClientRect()
          await document.fonts.ready
        },
        { id, cls, html, css },
      )
    }
    const readings = (ratings) =>
      ratings.evaluateAll((rows) =>
        rows.map((row) => {
          const v = row.querySelector('.value')
          return [
            getComputedStyle(v, '::before').backgroundImage,
            getComputedStyle(v, '::after').counterReset,
          ]
        }),
      )
    // A single pair of reflections per visible surface, even when time
    // and activity switch from one card to two swipeable panels.
    await render(
      'profiles_show',
      'p-profiles-show',
      '<div class="profile-content"><div class="cc-2"><div class="c-left"><div class="lifetime"></div><div class="activity"></div></div></div></div>',
    )
    const loaded = await page.evaluate(async () =>
      Promise.all(
        ['Nagi Sora', 'Nagi Kaku', 'Nagi Nami', 'Nagi Tsuki'].map(async (family) => {
          const matches = await document.fonts.load(
            '610 24px "' + family + '"',
            'Ёж в тумане · Nagi 123',
          )
          return matches.some((font) => font.status === 'loaded')
        }),
      ),
    )
    assert.deepEqual(loaded, [true, true, true, true])
    const strengths = []
    for (const width of [390, 1370]) {
      await page.setViewportSize({ width, height: 940 })
      const cards = await page.locator('.c-left, .lifetime, .activity').evaluateAll((nodes) =>
        nodes.map((node) => {
          const layer = getComputedStyle(node, '::before')
          return {
            visible: layer.content !== 'none' && layer.display !== 'none',
            image: layer.backgroundImage,
            opacity: Number(layer.opacity),
            interactive: layer.pointerEvents,
            shadow: getComputedStyle(node).boxShadow,
          }
        }),
      )
      assert.deepEqual(
        cards.map((c) => c.visible),
        width < 768 ? [false, true, true] : [true, false, false],
      )
      for (const card of cards.filter((c) => c.visible)) {
        assert.match(card.image, /linear-gradient\(126deg,.*24%.*78%/)
        assert.equal(card.interactive, 'none')
        assert.equal(card.shadow, 'none')
        assert.ok(card.opacity > 0 && card.opacity <= 1)
      }
      strengths.push(cards.find((c) => c.visible).opacity)
    }
    assert.ok(strengths[0] < strengths[1])
    const heading = 'Всего 95 дней: 72 дня аниме и 23 дня манги'
    await render(
      'profiles_show',
      'p-profiles-show',
      '<div class="profile-content"><div class="cc-2"><div class="c-left"><div class="lifetime"><div class="title"><div class="value" title="' +
        heading +
        '">3 месяца и 5 дней</div></div></div></div></div></div>',
    )
    const lifetime = page.locator('.lifetime .value')
    const explanation = () => lifetime.evaluate((e) => getComputedStyle(e, '::after').content)
    assert.ok((await explanation()).includes(heading))
    await lifetime.evaluate((e) => {
      e.setAttribute('original-title', e.title)
      e.removeAttribute('title')
    })
    assert.ok((await explanation()).includes(heading))
    await render('profiles_show', 'p-profiles-show', profile)
    for (const width of [530, 270]) {
      const graph = page.locator('.graph')
      const ticks = await graph.evaluate((el, w) => {
        el.style.width = w + 'px'
        const bars = [...el.querySelectorAll('.bar-container')].map(
          (e) => e.getBoundingClientRect().y,
        )
        const valid = [...el.querySelectorAll('.x_label')].filter((e) => e.clientWidth > 0)
        return {
          labels: valid.map((e) => e.textContent),
          x: valid.map((e) => e.getBoundingClientRect().x),
          range: Math.max(...bars) - Math.min(...bars),
          mask: getComputedStyle(el, '::before').maskImage,
        }
      }, width)
      assert.deepEqual(ticks.labels, ['2022', '2023', '2024', '2025', '2026'])
      assert.ok(ticks.x.every((x, i) => Math.abs(x - ticks.x[0] - (i * (width - 6)) / 5) < 2))
      assert.ok(ticks.range > 25)
      assert.match(ticks.mask, /image\/svg\+xml;base64/)
      assert.ok(
        await graph
          .locator('.bar-container .bar')
          .nth(5)
          .evaluate((el) => {
            const style = getComputedStyle(el)
            return (
              el.offsetWidth > 0 &&
              el.offsetHeight === 4 &&
              Number(style.opacity) > 0 &&
              Number(style.opacity) < 0.36
            )
          }),
        'A zero interval retains a subdued dot',
      )
      for (const i of [0, 10, 25]) {
        const bar = graph.locator('.bar-container').nth(i)
        await bar.hover()
        assert.ok(
          await bar.evaluate((el) => {
            const r = el.querySelector('.bar').getBoundingClientRect()
            return el.ownerDocument.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el
          }),
          'A native title must never receive a pointer hit',
        )
        const text = await bar
          .locator('.bar')
          .evaluate((el) => getComputedStyle(el, '::after').content)
        assert.ok(text.includes('Активность за период ' + i), text)
      }
    }
    // The double contour lifts the painted dot above its normal box.
    await page.locator('.graph').evaluate((el) => {
      el.style.setProperty('--n-orbit', 'none')
      el.style.setProperty('--n-lift', '-215%')
      el.style.setProperty('--n-mirror', '""')
    })
    const raised = page.locator('.graph .bar[title]').last()
    const rect = await raised.boundingBox()
    await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
    assert.ok(
      await raised.evaluate(
        (el) =>
          el.parentNode.matches(':hover') &&
          !el.matches(':hover') &&
          getComputedStyle(el, '::after').content.includes(el.title),
      ),
    )
    await page.mouse.move(0, 0)
    for (const css of [
      published,
      published.replaceAll('width: attr(title number, 0px)', 'width: unsupported'),
    ]) {
      await render('user_rates_index', 'p-user_rates-index', list, css)
      const numbers = (selector) =>
        page
          .locator(selector + ' .value')
          .first()
          .evaluate((el) => getComputedStyle(el, '::after').counterReset)
      assert.match(await numbers('#scores .line:last-child'), /score 6 decimals 49/)
      assert.match(await numbers('#types'), /whole 78 fraction 2/)
      assert.match(await numbers('#ratings .line:nth-child(3)'), /whole 59 fraction 9/)
      const slices = page.locator('#ratings > .line')
      const before = await readings(slices)
      for (const index of [3, 0, 5, 2]) {
        await slices.nth(index).hover()
        assert.deepEqual(await readings(slices), before)
        assert.equal(await slices.nth(index).evaluate((e) => getComputedStyle(e).zIndex), '2')
      }
      await page.mouse.move(0, 0)
      const shares = await page
        .locator('.mylist a')
        .evaluateAll((nodes) =>
          nodes.map(
            (el) => parseFloat(getComputedStyle(el, '::after').width) / el.parentNode.clientWidth,
          ),
        )
      const adjusted = counts.map((n) => Math.max(n, 0.008 * 908))
      const total = adjusted.reduce((a, b) => a + b, 0)
      assert.ok(
        shares.every((share, i) => Math.abs(share - adjusted[i] / total) < 0.001),
        JSON.stringify(shares),
      )
      assert.ok(Math.abs(shares.reduce((a, b) => a + b, 0) - 1) < 0.001)
      // A tiny status must paint, but an empty one must consume no space.
      await page
        .locator('.mylist a')
        .nth(2)
        .locator('span')
        .evaluate((e) => {
          e.textContent = '0'
        })
      assert.equal(
        await page
          .locator('.mylist a')
          .nth(2)
          .evaluate((e) => parseFloat(getComputedStyle(e, '::after').width)),
        0,
      )
      // Secondary types are filled tiles with a readable minimum height.
      for (const width of [355, 270]) {
        const rail = page.locator('.l-menu')
        await rail.evaluate((e, w) => {
          e.style.width = w + 'px'
        }, width)
        const heights = await page
          .locator('#types .line')
          .evaluateAll((nodes) =>
            nodes.map((el) => parseFloat(getComputedStyle(el, '::before').height)),
          )
        assert.ok(
          heights.every((h) => h >= 35) && heights[0] <= 120 && heights[0] === heights[1] * 3,
          JSON.stringify(heights),
        )
        const labels = await page
          .locator('#types .x_label')
          .evaluateAll((items) => items.map((el) => el.getBoundingClientRect().toJSON()))
        for (const [i, r] of labels.entries()) {
          assert.ok(r.width > 0)
          for (const other of labels.slice(0, i))
            assert.ok(
              r.left >= other.right ||
                r.right <= other.left ||
                r.top >= other.bottom ||
                r.bottom <= other.top,
              JSON.stringify(labels),
            )
        }
        const grades = await page
          .locator('#scores .x_label')
          .evaluateAll((items) => items.map((el) => el.getBoundingClientRect().toJSON()))
        assert.equal(new Set(grades.map((r) => Math.round(r.top))).size, width === 355 ? 1 : 2)
        assert.ok(grades.every((r) => r.width > 15 && r.height >= 18))
      }
      const categories = await page
        .locator('.category')
        .evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().toJSON()))
      const ranks = await page
        .locator('.category')
        .evaluateAll((nodes) => nodes.map((el) => parseFloat(getComputedStyle(el).fontSize)))
      assert.ok(ranks[0] > ranks[2] && ranks[2] > ranks[1])
      const cloud = await page.locator('.stat-categories').boundingBox()
      for (const [index, tag] of categories.entries()) {
        assert.ok(
          tag.width > 0 && tag.left >= cloud.x - 1 && tag.right <= cloud.x + cloud.width + 1,
        )
        for (const other of categories.slice(index + 1)) {
          assert.ok(
            tag.right <= other.left ||
              other.right <= tag.left ||
              tag.bottom <= other.top ||
              other.bottom <= tag.top,
          )
        }
      }
      const setCharts = (html) =>
        page.locator('.mini-charts').evaluate((e, h) => {
          e.innerHTML = h
        }, html)
      for (const grades of [[8], [10, 8, 5], [10, 9, 8, 7, 6]]) {
        await setCharts(
          chart(
            'scores',
            grades,
            grades.map(() => 1),
          ),
        )
        const ribbons = await page
          .locator('#scores .value')
          .evaluateAll((nodes) => nodes.map((e) => getComputedStyle(e, '::before').height))
        assert.deepEqual(
          ribbons,
          grades.map(() => '16px'),
        )
        assert.equal(
          await page
            .locator('#scores .x_label')
            .first()
            .evaluate((e) => e.clientHeight),
          19,
        )
      }
      // Equal maxima must select one leading tile, independent of DOM order.
      for (const values of [
        [1],
        [1, 1],
        [1, 8, 8],
        [1, 2, 8, 8, 2, 1],
        [1, 2, 7, 2, 1, 2, 3],
        [1, 1, 2, 3, 4, 4, 2, 1],
      ]) {
        await setCharts(
          chart(
            'types',
            values.map((_, i) => 'T' + i),
            values,
          ),
        )
        const tiles = await page.locator('#types .line').evaluateAll((nodes) =>
          nodes.map((e) => {
            const s = getComputedStyle(e, '::before')
            return [parseFloat(s.left), parseFloat(s.top), parseFloat(s.height)]
          }),
        )
        const main = tiles.filter(([x]) => !x)
        const side = tiles.filter(([x]) => x > 0)
        assert.equal(main.length, 1, JSON.stringify(tiles))
        if (side.length)
          assert.ok(
            Math.abs(main[0][2] - Math.max(...side.map((t) => t[1] + t[2]))) < 1,
            JSON.stringify(tiles),
          )
      }
    }
    await page.setViewportSize({ width: 375, height: 800 })
    await page.locator('.l-page').evaluate((el) => el.classList.add('menu-expanded'))
    await render('user_rates_index', 'p-user_rates-index', list)
    const ratings = page.locator('#ratings > .line')
    const baseline = await readings(ratings)
    assert.match(baseline[2][1], /whole 59 fraction 9/)
    for (const i of [3, 0, 2, 4, 5, 1]) {
      await ratings.nth(i).tap()
      assert.deepEqual(await readings(ratings), baseline)
    }
    await page.locator('.l-page').evaluate((el) => el.classList.remove('menu-expanded'))
    await render(
      'user_rates_index',
      'p-user_rates-index',
      '<div class="l-menu"><div class="c-ms-dropdown"><input class="c-ms-search"></div></div><div class="list-groups"><header class="status-0"></header><table class="list-lines"></table><div class="nothing-found"></div><div class="summary list lines">Сериалы:&nbsp;<span class="stat-value">118</span> Эпизоды:&nbsp;<span class="stat-value">47</span></div></div>',
    )
    assert.ok(
      await page
        .locator('.c-ms-search')
        .evaluate((e) => parseFloat(getComputedStyle(e).fontSize) >= 16),
    )
    assert.ok(
      await page
        .locator('.summary')
        .evaluate(
          (e) =>
            parseFloat(getComputedStyle(e).paddingTop) > 0 && e.scrollWidth <= e.clientWidth + 1,
        ),
    )
    // The site sends status 9 for repeat views. Include native navigation and
    // check the hit targets with a simulated zero-inset installed app.
    await page.evaluate(() => {
      document.querySelector('.l-page').insertAdjacentHTML(
        'beforebegin',
        `
        <header class="l-top_menu-v2">
          <div class="menu-logo"><a class="logo-container"></a><div class="menu-dropdown main"><span class="submenu-triangle"></span></div></div>
          <span class="menu-icon search mobile"></span><div class="global-search"><label class="field"><input></label></div>
          <div class="menu-dropdown profile"><span><a class="submenu-triangle"><img alt=""><span class="nickname">Имя</span></a></span>
            <div class="submenu"><a class="icon-profile" href="/profile"></a></div>
          </div>
        </header>`,
      )
    })
    for (const docked of [false, true]) {
      const css =
        published.replaceAll('(display-mode: standalone)', '(min-width: 1px)') +
        (docked ? readFileSync('dist/search.css', 'utf8') : '')
      await render(
        'user_rates_index',
        'p-user_rates-index',
        `
        <div class="block">
          <div class="menu-toggler"><div class="toggler"></div></div>
          <div class="menu-slide-inner"><div class="l-content"><div class="list-groups">
            <header class="status-9"><div class="collapse"><span class="action">развернуть (1)</span></div><div class="subheadline">Пересматриваю</div></header>
            <div class="b-postloader collapsed"><a class="next">Вперёд →</a>...</div>
          </div></div><aside class="l-menu"></aside></div>
        </div>`,
        css,
      )
      for (const width of [320, 440]) {
        await page.setViewportSize({ width, height: 812 })
        const check = await page.evaluate((docked) => {
          const card = document.createElement('i')
          card.style.backgroundColor = 'var(--m-card)'
          document.body.append(card)
          const surface = getComputedStyle(card).backgroundColor
          card.remove()
          const el = (s) => document.querySelector(s)
          const box = (s) => el(s).getBoundingClientRect()
          const target = (s, inBar) => {
            const b = box(s)
            return (
              b.width >= 40 &&
              b.bottom <= innerHeight - 22 &&
              (inBar
                ? b.y >= box('.l-top_menu-v2').y
                : b.bottom < box('.l-top_menu-v2').y && b.right >= innerWidth - 10) &&
              el(s).contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
            )
          }
          return {
            balanced:
              Math.abs(
                parseFloat(getComputedStyle(el('.profile .submenu')).paddingRight) -
                  parseFloat(getComputedStyle(el('.profile .submenu')).paddingLeft),
              ) < 1,
            filter: target('.menu-toggler .toggler', false),
            search: target('.menu-icon.search.mobile', docked),
            avatar:
              Math.abs(
                box('a.icon-profile').x +
                  box('a.icon-profile').width / 2 -
                  box('.profile img').x -
                  box('.profile img').width / 2,
              ) < 2,
            repeat: getComputedStyle(el('.status-9 .subheadline'), '::before').maskImage.includes(
              'svg',
            ),
            pager: getComputedStyle(el('.b-postloader')).backgroundColor === surface,
          }
        }, docked)
        assert.ok(Object.values(check).every(Boolean), JSON.stringify({ width, docked, check }))
      }
    }
    await render(
      'profiles_show',
      'p-profiles-show',
      `
      <div class="editor-container"><div class="b-shiki_editor-v2">
        <div class="menubar"></div>
        <div class="ProseMirror" contenteditable="true"><blockquote class="b-quote">Ответ</blockquote></div>
        <footer><button class="b-button">Написать</button><a class="hide">Скрыть</a>
          <aside class="markers"><span class="b-offtopic_marker off" data-text="Оффтоп"></span></aside>
        </footer>
      </div></div>`,
    )
    await page.setViewportSize({ width: 320, height: 440 })
    const composer = page.locator('.ProseMirror')
    await composer.focus()
    assert.equal(await page.locator('.l-top_menu-v2').isVisible(), false)
    assert.ok(
      await composer.evaluate(
        (e) => e.scrollWidth <= e.clientWidth && parseFloat(getComputedStyle(e).fontSize) >= 16,
      ),
    )
    await composer.blur()
    assert.ok(await page.locator('.l-top_menu-v2').isVisible())
    console.log(
      engine.name(),
      browser.version(),
      'saved CSS, charts, activity, status proportions and mobile navigation passed',
    )
  } finally {
    await browser.close()
  }
}
await check(chromium, process.env.CHROMIUM || '/usr/bin/chromium')
await check(firefox, process.env.FIREFOX)
if (process.env.WEBKIT) await check(webkit, process.env.WEBKIT)
