import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { release } from '../src/theme/release.ts'

export function userscript() {
  const code = readFileSync('src/theme/frost.ts', 'utf8')
  return `// ==UserScript==
// @name         Nagi Frost
// @description  Живая шкала прогресса и кнопки счётчиков в редакторе Nagi
// @namespace    https://aschekreuz.github.io/nagi/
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
const selector = 'form.rate-edit:not([data-nagi-frost])'
function attach(form) {
  if (getComputedStyle(form).getPropertyValue('--n-frost').trim() === '1') mountFrost(form)
}
function scan(node) {
  if (node.nodeType !== 1) return
  if (node.matches(selector)) attach(node)
  else if (node.firstElementChild) node.querySelectorAll(selector).forEach(attach)
}
scan(document.body)
new MutationObserver(records => {
  for (const record of records) record.addedNodes.forEach(scan)
}).observe(document.documentElement, { childList:true, subtree:true })
})()
`
}
