import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { release } from '../../src/theme/release.ts'

export function userscript(stepsOnly = false) {
  const name = stepsOnly ? 'Steps' : 'Frost'
  const description = stepsOnly
    ? 'Кнопки «−» и «+» со шкалой оценки Nagi'
    : 'Живая шкала прогресса и кнопки счётчиков в редакторе Nagi'
  const code = readFileSync('userscripts/frost/editor.ts', 'utf8')
  return `// ==UserScript==
// @name         Nagi ${name}
// @description  ${description}
// @namespace    https://aschekreuz.github.io/nagi/
// @updateURL    https://aschekreuz.github.io/nagi/userscripts/nagi-${name.toLowerCase()}.user.js
// @downloadURL  https://aschekreuz.github.io/nagi/userscripts/nagi-${name.toLowerCase()}.user.js
// @version      ${release}
// @match        https://shikimori.io/*
// @match        https://shikimori.one/*
// @grant        none
// @noframes
// @run-at       document-idle
// ==/UserScript==
(() => {
'use strict'
${stripTypeScriptTypes(code.replaceAll('export function ', 'function '))}
const selector = 'form.rate-edit:not([data-nagi-frost])${stepsOnly ? ':not([data-nagi-steps])' : ''}'
function attach(form) {
  if (getComputedStyle(form).getPropertyValue('--n-frost').trim() === '1') mountFrost(form,${stepsOnly})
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
    ${stepsOnly ? '' : 'if (record.target === document.body) record.removedNodes.forEach(fadePoster)'}
  }
}).observe(document.documentElement, { childList:true, subtree:true })
})()
`
}
