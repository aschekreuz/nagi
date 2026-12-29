import { chromium, firefox, webkit } from 'playwright-core'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const css = readFileSync('dist/theme.css', 'utf8').replaceAll('<', '')
const steps = readFileSync('dist/userscripts/nagi-steps.user.js', 'utf8')
const addon = readFileSync('dist/userscripts/nagi-frost.user.js', 'utf8')
const input = (key, value) => `<div class="b-input integer user_rate_${key}">
<label for="${key}">${key}</label><input type="number" id="${key}" name="${key}" min="0" value="${value}"></div>`

async function check(engine, executablePath) {
  const browser = await engine.launch({ executablePath })
  try {
    const page = await browser.newPage({
      viewport: { width: 780, height: 800 },
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(7000)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.route('**/*', (route) => route.abort())
    await page.setContent(`<!DOCTYPE html><html><body id="user_rates_index" class="p-user_rates-index">
      <main class="l-page"><div class="block"><div class="menu-slide-outer x199"><div class="menu-slide-inner"><div class="l-content"><div class="list-groups"><table class="b-table list-lines"><tbody class="entries"></tbody></table></div></div></div></div></div></main></body></html>`)
    await page.addStyleTag({ content: css })
    await page.addStyleTag({ content: readFileSync('dist/motion.css', 'utf8') })
    await page.setViewportSize({ width: 1120, height: 780 })
    await page.evaluate(() => {
      const dialog = document.createElement('div')
      dialog.className = 'b-modal'
      dialog.innerHTML = `<div class="inner"><div class="b-user_rate-extended">
      <div class="subheadline">Название тайтла</div><div class="cc">
      <div class="c-column"><form class="b-form rate-edit">
      <div class="b-input user_rate_status"><label>Статус</label><select><option value="watching">Смотрю</option></select></div>
      <div class="b-input user_rate_score"><label>Оценка</label><select><option value=""></option><option value="8">8 — Отлично</option></select></div>
      <div class="b-input user_rate_episodes"><label>Эпизоды</label><input type="number" value="5"></div>
      <div class="b-input user_rate_rewatches"><label>Повторы</label><input type="number" value="1"></div>
      <div class="b-input user_rate_text"><label>Заметки</label><textarea></textarea><span class="user-rate-note-limit">0 / 8192 символов</span></div>
      <div class="buttons"><a class="cancel">Отмена</a><input type="submit" value="Сохранить"></div></form></div>
      <div class="c-column"><article class="c-column b-catalog_entry cc"><a class="cover"><span class="image-decor"><span class="image-cutter"><img alt="Обложка"></span></span><span class="title">Тайтл</span></a>
      <div class="content"><div class="b-catalog_entry-tooltip"><div class="entry-tooltip_container"><div class="inner">
      <div class="line name">Название</div><div class="text">Краткое описание</div>
      <div class="line-container"><div class="line"><div class="key">Тип:</div><div class="value"><span class="b-tag">Сериал</span><span class="b-tag">1998 год</span><span class="b-tag">R+</span><span class="b-anime_status_tag released" data-text="завершено"></span></div></div></div>
      <div class="line-container"><div class="line"><div class="key">Студия:</div><div class="value">Madhouse</div></div></div>
      <div class="line-container"><div class="line"><div class="key">Эпизоды:</div><div class="value">12</div></div></div>
      <div class="line-container"><div class="line"><div class="key">Жанры:</div><div class="value"><a class="b-tag" href="?genre=1">Триллер</a><a class="b-tag" href="?genre=2">Драма</a><a class="b-tag" href="?genre=3">Авангард</a><a class="b-tag" href="?genre=4">Ужасы</a></div></div></div>
      <div class="line-container"><div class="line"><div class="key">Темы:</div><div class="value"><a class="b-tag" href="?genre=5">Психологическое</a></div></div></div>
      <div class="rating"><span>8.14</span><span class="text">рейтинг</span></div></div></div>
      <div class="flexible-button">Мой список</div></div></div>
      </article></div></div></div></div>`
      document.body.append(dialog)
    })
    const popup = page.locator('.b-modal')
    const header = popup.locator('.subheadline')
    const artwork = popup.locator('.cover')
    const fields = popup.locator('.rate-edit')
    const score = fields.locator('.user_rate_score')
    const checked = () => score.evaluate((el) => getComputedStyle(el, '::before').content)
    assert.equal(await checked(), '"—"')
    await score.locator('select').selectOption('8')
    assert.equal(await checked(), '"8"')
    assert.match(
      await fields
        .locator('.user_rate_text')
        .evaluate((el) => getComputedStyle(el, '::before').backgroundSize),
      /80%/,
    )
    async function checkPalette(selector) {
      const bar = fields.locator(selector)
      const gradient = () => bar.evaluate((el) => getComputedStyle(el, '::before').backgroundImage)
      const initial = await gradient()
      assert.match(initial, /linear-gradient/)
      await fields.evaluate((el) => el.style.setProperty('--m-accent', '#2879d5'))
      assert.notEqual(await gradient(), initial)
      await fields.evaluate((el) => el.style.removeProperty('--m-accent'))
      assert.equal(await gradient(), initial)
    }
    await checkPalette('.user_rate_text')
    const counter = fields.locator('.user-rate-note-limit')
    assert.ok((await counter.boundingBox()).height < 20)
    const rect = await artwork.boundingBox()
    assert.ok(rect.width > 60 && rect.x + rect.width <= (await fields.boundingBox()).x)
    assert.ok((await header.boundingBox()).y < rect.y)
    const description = await popup.locator('.inner > .text').boundingBox()
    assert.ok(description.x >= rect.x + rect.width && Math.abs(description.y - rect.y) < 2)
    assert.equal(await popup.locator('.flexible-button').isVisible(), false)
    assert.ok((await popup.locator('.b-user_rate-extended').boundingBox()).height < 440)
    async function checkFacts() {
      const rows = await popup.locator('.line-container > .line:visible').evaluateAll((nodes) =>
        nodes.map((el) => {
          const r = el.getBoundingClientRect()
          return {
            x: r.x,
            y: r.y,
            end: r.bottom,
            width: r.width,
            fits: el.scrollWidth <= el.clientWidth + 1,
          }
        }),
      )
      assert.equal(rows.length, 4)
      assert.ok(
        rows.every(
          (r, i) =>
            r.width > 200 &&
            r.fits &&
            Math.abs(r.x - rows[0].x) < 1 &&
            (!i || rows[i - 1].end <= r.y + 1),
        ),
        JSON.stringify(rows),
      )
    }
    await checkFacts()
    const noteField = fields.locator('textarea')
    await noteField.fill('Длинная заметка '.repeat(8))
    assert.ok(
      await noteField.evaluate(
        (el) =>
          el.offsetWidth >= el.parentElement.clientWidth - 2 &&
          parseInt(getComputedStyle(el).paddingRight) < 24,
      ),
    )
    await noteField.blur()
    assert.ok(await noteField.evaluate((el) => parseInt(getComputedStyle(el).paddingRight) < 24))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.addScriptTag({ content: steps })
    const episodes = popup.locator('.user_rate_episodes')
    const fieldValue = episodes.locator('input[type=number]')
    const before = Number(await fieldValue.inputValue())
    assert.equal(await popup.locator('.n-step').count(), 4)
    assert.equal(await popup.locator('.n-frost').count(), 0)
    await episodes.locator('.n-more').click({ timeout: 20000 })
    assert.equal(Number(await fieldValue.inputValue()), before + 1)
    await episodes.locator('.n-less').click({ timeout: 20000 })
    assert.equal(Number(await fieldValue.inputValue()), before)
    await page.addScriptTag({ content: addon })
    await page.addScriptTag({ content: steps })
    assert.equal(await popup.locator('.n-step').count(), 4)
    assert.equal(await popup.getByRole('progressbar').getAttribute('aria-valuemax'), '12')
    await checkPalette('.n-frost')
    await page.setViewportSize({ width: 320, height: 700 })
    assert.ok((await artwork.boundingBox()).y < (await fields.boundingBox()).y)
    await checkFacts()
    const note = await fields.locator('textarea').boundingBox()
    const limit = await counter.boundingBox()
    assert.ok(limit.height < 20 && limit.x + limit.width <= note.x + note.width)
    assert.ok(
      await popup.locator('> .inner').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    )
    assert.ok(
      await popup.evaluate(async (el) => {
        el.remove()
        await Promise.resolve()
        const ghost = document.querySelector('.b-modal[inert]')
        return !!ghost && ghost.getAnimations().length > 0
      }),
    )
    await popup.waitFor({ state: 'detached' })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 780, height: 800 })
    const form = page.locator('.rate-edit')
    const bar = form.getByRole('progressbar')
    const insert = async (max, manga = false) => {
      const key = manga ? 'chapters' : 'episodes'
      await page.locator('.entries').evaluate(
        (body, html) => {
          body.innerHTML = html
        },
        `
        <tr class="user_rate"><td class="index">1</td><td class="name">Тайтл</td><td class="num"></td><td class="num"><span class="current-value" data-field="${key}" data-max="${max}">8</span></td><td class="num">OVA</td></tr>
        <tr class="edit-form"><td colspan="5"><form class="b-form rate-edit hidden">
        <div class="b-input select user_rate_status"><label>Статус просмотра</label><select><option value="watching">Смотрю</option></select></div>
        <div class="b-input select user_rate_score"><label>Оценка</label><select name="score"><option value="7">7 — Хорошо</option><option value="10">10 — Великолепно</option></select></div>
        ${input(key, 8)}${manga ? input('volumes', 1) : ''}${input('rewatches', 0)}
        <div class="b-input text user_rate_text"><label>Комментарий</label><textarea placeholder="Заметка"></textarea><div class="user-rate-note-limit">0 / 8192</div></div>
        <div class="buttons"><span class="cancel">Отмена</span><input type="submit" value="Сохранить"></div>
        <a class="remove bottom">Удалить</a></form></td></tr>`,
      )
      await form.evaluate((el) => el.classList.remove('hidden'))
      await form.locator('.n-grade').waitFor()
      assert.equal(await form.locator('.n-step').count(), manga ? 6 : 4)
      assert.ok(
        await form.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        'Editor overflows',
      )
    }
    const state = () =>
      bar.evaluate((el) => {
        const s = getComputedStyle(el, '::before')
        return {
          current: el.getAttribute('aria-valuenow'),
          total: el.getAttribute('aria-valuemax'),
          mask: s.maskSize,
          fill: s.backgroundSize,
          start: el.style.getPropertyValue('--start'),
          end: el.style.getPropertyValue('--end'),
        }
      })
    await insert(12)
    assert.ok(
      await form.evaluate((el) => {
        const tr = el.closest('tr')
        if (
          tr.previousElementSibling.getBoundingClientRect().bottom >
          tr.getBoundingClientRect().top + 1
        )
          return false
        el.classList.add('animated-collapse')
        const zero = tr.offsetHeight === 0
        el.classList.remove('animated-collapse')
        return zero
      }),
      'Row order and reduced motion',
    )
    const initial = await state()
    assert.equal(initial.current, '8')
    assert.equal(initial.total, '12')
    assert.match(initial.mask, /8[.]33\d*%/)
    assert.match(initial.fill, /66[.]66\d*%/)
    const plus = form.getByRole('button', { name: 'Эпизоды +1' })
    await plus.click()
    assert.equal((await state()).current, '9')
    assert.notEqual((await state()).end, initial.end)
    await form.getByRole('button', { name: 'Эпизоды −1' }).click()
    assert.deepEqual(await state(), initial)
    await form.locator('.user_rate_score select').selectOption('10')
    const high = await state()
    assert.notEqual(high.start, initial.start)
    assert.equal(await form.locator('.n-grade').textContent(), '10')
    assert.ok(await form.getByRole('button', { name: 'Повторы −1' }).isDisabled())
    await form.getByRole('button', { name: 'Повторы +1' }).click()
    assert.notEqual((await state()).end, high.end)
    await form.locator('#episodes').fill('12')
    assert.ok(await plus.isDisabled())
    assert.deepEqual(await form.evaluate((el) => Object.fromEntries(new FormData(el))), {
      score: '10',
      episodes: '12',
      rewatches: '1',
    })
    await page.setViewportSize({ width: 320, height: 700 })
    await insert(0)
    assert.equal(await bar.count(), 0)
    await plus.click()
    assert.equal(await form.locator('#episodes').inputValue(), '9')
    await insert(1250, true)
    await form.locator('#chapters').fill('1000')
    const long = await state()
    assert.match(long.fill, /80%/)
    assert.ok(parseFloat(long.mask) > 3, long.mask)
    await form.getByRole('button', { name: 'Тома +1' }).click()
    assert.equal(await form.locator('#volumes').inputValue(), '2')
    assert.equal((await state()).current, '1000')
    assert.deepEqual(errors, [])
    console.log(
      engine.name(),
      'Frost editor, form values, manga, unknown and grouped totals passed',
    )
  } finally {
    await browser.close()
  }
}
await check(chromium, process.env.CHROMIUM || '/usr/bin/chromium')
await check(firefox, process.env.FIREFOX)
if (process.env.WEBKIT) await check(webkit, process.env.WEBKIT)
