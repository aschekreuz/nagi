// ==UserScript==
// @name         Nagi Frost
// @description  Живая шкала прогресса и кнопки счётчиков в редакторе Nagi
// @namespace    https://aschekreuz.github.io/nagi/
// @updateURL    https://aschekreuz.github.io/nagi/userscripts/nagi-frost.user.js
// @downloadURL  https://aschekreuz.github.io/nagi/userscripts/nagi-frost.user.js
// @version      2.19.0
// @match        https://shikimori.io/*
// @match        https://shikimori.one/*
// @grant        none
// @noframes
// @run-at       document-idle
// ==/UserScript==
(() => {
'use strict'
// This module is shared by the preview and the optional Shikimori userscript.
// The build strips types for the latter. It has no imports or network access.
function frostScale(score        , current        , total        , repeats        ) {
  const clamp = (value        ) => Math.max(0, Math.min(1, value || 0))
  const grade = clamp(score / 10)
  const completion = total > 0 ? clamp(current / total) : 0
  const replay = 1 - Math.exp(-Math.max(0, repeats || 0) / 3)
  // Keep the color expressions live when the builder changes palette.
  const blend = (from        , to        , ratio        ) =>
    'color-mix(in srgb, ' + from + ', ' + to + ' ' + Math.round(clamp(ratio) * 100) + '%)'
  const hue = blend('var(--m-alt)', 'var(--m-accent)', 0.14 + grade * 0.76)
  const highlight = blend('var(--m-accent)', 'var(--m-score)', 0.18 + 0.62 * grade)
  return {
    completion,
    start: blend(
      blend(hue, 'var(--m-card)', 0.22 - 0.18 * completion),
      'var(--m-alt)',
      replay * 0.38,
    ),
    end: blend(highlight, 'var(--m-text)', 0.07 + completion * 0.22 + replay * 0.23),
  }
}

                                                   
function mountFrost(form                 , stepsOnly = false) {
  if (form.hasAttribute('data-nagi-frost')) return
  const doc = form.ownerDocument
  const input = (name        ) =>
    form.querySelector                  ('.user_rate_' + name + ' input[type=number]')
  const score = form.querySelector                   ('.user_rate_score select')
  const episodes = input('episodes')
  const chapters = input('chapters')
  const volumes = input('volumes')
  const repeats = input('rewatches')
  if (!score || !(episodes || chapters || volumes)) return
  // If both versions are installed, Frost takes priority in either load order.
  if (form.hasAttribute('data-nagi-steps')) {
    if (stepsOnly) return
    form.dispatchEvent(new doc.defaultView .Event('nagi:upgrade'))
  }
  const controls = [
    [episodes, 'Эпизоды', 'episodes'],
    [chapters, 'Главы', 'chapters'],
    [volumes, 'Тома', 'volumes'],
    [repeats, 'Повторы', 'rewatches'],
  ]         
  const row = form.closest('tr.edit-form')?.previousElementSibling
  let entry                         = {}
  try {
    entry = JSON.parse(form.closest('[data-entry]')?.getAttribute('data-entry') || '{}') || {}
  } catch {
    /* Some title pages omit episode metadata. */
  }
  // Some poster dialogs only include the total in the catalog metadata.
  // Ignore ongoing counts such as "8 / ?" and unrelated numbers (year, score).
  const details = form.closest('.b-user_rate-extended')
  const totals                         = {}
  for (const line of details?.querySelectorAll('.b-catalog_entry-tooltip .line') || []) {
    const label = line.querySelector('.key')?.textContent?.trim().replace(/:$/, '')
    const value = line.querySelector('.value')?.textContent?.trim()
    if (!label || !value || !/^\d+$/.test(value)) continue
    if (/^(Эпизоды|Серии|Episodes)$/i.test(label)) totals.episodes = Number(value)
    if (/^(Главы|Chapters)$/i.test(label)) totals.chapters = Number(value)
    if (/^(Тома|Volumes)$/i.test(label)) totals.volumes = Number(value)
  }
  const limits = new Map                          ()
  const created                = []
  const add = (parent         , tag        , cls        ) => {
    const el = doc.createElement(tag)
    el.className = cls
    parent.append(el)
    created.push(el)
    return el
  }
  const grade = add(score.parentElement , 'span', 'n-grade')
  grade.setAttribute('aria-hidden', 'true')
  const steps                                                                       = []
  for (const [field, label, key] of controls) {
    if (!field) continue
    const known =
      Number(row?.querySelector('[data-field="' + key + '"]')?.getAttribute('data-max')) ||
      Number(entry[key]) ||
      totals[key]
    const total = key === 'rewatches' ? 0 : known || Number(field.max)
    if (total > 0 && Number.isSafeInteger(total)) {
      limits.set(field, total)
      const limit = add(field.parentElement , 'span', 'n-total')
      limit.textContent = '/ ' + total
    }
    for (const change of [-1, 1]) {
      const el = add(
        field.parentElement ,
        'button',
        'n-step ' + (change < 0 ? 'n-less' : 'n-more'),
      )                     
      el.type = 'button'
      el.setAttribute('aria-label', label + (change < 0 ? ' −1' : ' +1'))
      el.addEventListener('click', () => {
        const next = Math.max(0, (field.valueAsNumber || 0) + change)
        const max = limits.get(field) || Number(field.max) || Infinity
        if (field.disabled || field.readOnly || next > max || field.valueAsNumber === next) return
        field.value = String(next)
        for (const type of ['input', 'change'])
          field.dispatchEvent(new doc.defaultView .Event(type, { bubbles: true }))
      })
      steps.push({ el, field, change })
    }
  }
  const unit =
    episodes ||
    (chapters && limits.has(chapters)
      ? chapters
      : volumes && limits.has(volumes)
        ? volumes
        : chapters || volumes) 
  const total = limits.get(unit)
  const bar = !stepsOnly && total ? add(form, 'div', 'n-frost') : null
  if (bar) {
    bar.setAttribute('role', 'progressbar')
    bar.setAttribute(
      'aria-label',
      unit === episodes
        ? 'Просмотрено эпизодов'
        : unit === chapters
          ? 'Прочитано глав'
          : 'Прочитано томов',
    )
    bar.setAttribute('aria-valuemin', '0')
    bar.setAttribute('aria-valuemax', String(total))
    bar.style.setProperty('--parts', String(total))
  }
  function update() {
    const rating = Number(score?.value) || 0
    grade.textContent = rating ? String(rating) : '—'
    for (const [field] of controls) {
      if (!field) continue
      const length = Math.max(field.value.length, String(limits.get(field) || 0).length)
      field.toggleAttribute('data-wide', length >= 4)
      field.style.setProperty('--digits', String(Math.min(7, length)))
    }
    for (const { el, field, change } of steps) {
      const value = field.valueAsNumber || 0
      el.disabled =
        field.disabled ||
        field.readOnly ||
        (change < 0 ? value <= 0 : value >= (limits.get(field) || Number(field.max) || Infinity))
    }
    if (!bar || !total) return
    const current = Math.min(total, Math.max(0, unit.valueAsNumber || 0))
    const scale = frostScale(rating, current, total, repeats?.valueAsNumber || 0)
    bar.setAttribute('aria-valuenow', String(current))
    bar.style.setProperty('--complete', String(scale.completion))
    bar.style.setProperty('--start', scale.start)
    bar.style.setProperty('--end', scale.end)
  }
  const onInput = (e       ) => {
    if (e.target === score || controls.some(([field]) => field === e.target)) update()
  }
  const flag = stepsOnly ? 'data-nagi-steps' : 'data-nagi-frost'
  form.setAttribute(flag, '')
  if (stepsOnly) form.addEventListener('nagi:upgrade', cleanup)
  form.addEventListener('input', onInput)
  form.addEventListener('change', onInput)
  update()
  return cleanup
  function cleanup() {
    form.removeEventListener('nagi:upgrade', cleanup)
    form.removeEventListener('input', onInput)
    form.removeEventListener('change', onInput)
    for (const [field] of controls) {
      field?.style.removeProperty('--digits')
      field?.removeAttribute('data-wide')
    }
    for (const el of created) el.remove()
    form.removeAttribute(flag)
  }
}

// The site removes its poster dialog synchronously on save, Escape or cancel.
// Fade an inert copy without intercepting those actions or resubmitting the form.
function fadePoster(node      ) {
  if (
    !(node instanceof HTMLElement) ||
    node.isConnected ||
    node.inert ||
    !node.matches('.b-modal') ||
    !node.querySelector('.b-user_rate-extended form[data-nagi-frost]')
  )
    return
  if (!getComputedStyle(document.body).getPropertyValue('--n-editor-close').trim()) return
  const copy = node.cloneNode(true)               
  copy.inert = true
  copy.setAttribute('aria-hidden', 'true')
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
  copy.querySelectorAll('select').forEach((el, i) => {
    el.selectedIndex = node.querySelectorAll('select')[i].selectedIndex
  })
  const panel = copy.querySelector             (':scope > .inner')
  if (!panel) return
  panel.dataset.frostExit = ''
  panel.style.pointerEvents = 'none'
  document.body.append(copy)
  panel.scrollTop = node.querySelector(':scope > .inner')?.scrollTop || 0
  const animation = copy.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(5px)' }], {
    duration: 145,
    easing: 'ease-out',
    fill: 'forwards',
  })
  // A suspended WebKit timeline can leave finished unresolved after a resize.
  const deadline = window.setTimeout(() => copy.remove(), 220)
  const remove = () => {
    window.clearTimeout(deadline)
    copy.remove()
  }
  animation.finished.then(remove, remove)
}

const selector = 'form.rate-edit:not([data-nagi-frost])'
function attach(form) {
  if (getComputedStyle(form).getPropertyValue('--n-frost').trim() === '1') mountFrost(form,false)
}
function scan(node) {
  if (node.nodeType !== 1) return
  if (node.matches(selector)) attach(node)
  else if (node.firstElementChild) node.querySelectorAll(selector).forEach(attach)
}
scan(document.body)
new MutationObserver(records => {
  for (const record of records) {
    record.addedNodes.forEach(scan)
    if (record.target === document.body) record.removedNodes.forEach(fadePoster)
  }
}).observe(document.documentElement, { childList:true, subtree:true })
})()
