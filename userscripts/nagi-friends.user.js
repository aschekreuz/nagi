// ==UserScript==
// @name         Nagi Friends
// @description  Ссылка на полный список от четырёх друзей в профиле Shikimori
// @namespace    https://aschekreuz.github.io/nagi/
// @version      1.0.0
// @match        https://shikimori.io/*
// @match        https://shikimori.one/*
// @grant        none
// @noframes
// @run-at       document-idle
// ==/UserScript==
;(() => {
  'use strict'
  function update() {
    const list = document.querySelector('body#profiles_show .profile-content .cc-2a .cc-friends')
    const title = list?.previousElementSibling
    if (!title?.matches('.subheadline')) return
    const existing = title.querySelector('a')
    if (existing && !existing.hasAttribute('data-nagi-friends')) return
    const profile = location.pathname.replace(/\/+$/, '')
    if (!/^\/[^/]+$/.test(profile) || list.querySelectorAll(':scope > .b-user').length < 4) {
      if (existing) existing.replaceWith(...existing.childNodes)
      return
    }
    const link = existing || document.createElement('a')
    link.href = profile + '/friends'
    if (!existing) {
      link.setAttribute('data-nagi-friends', '')
      link.title = 'Все друзья'
      link.append(...title.childNodes)
      title.append(link)
    }
  }
  update()
  document.addEventListener('turbolinks:load', update)
  document.addEventListener('turbo:load', update)
  window.addEventListener('pageshow', update)
  new MutationObserver((records) => {
    if (
      records.some(
        ({ target, addedNodes }) =>
          target.closest?.('.cc-friends') ||
          [...addedNodes].some(
            (node) =>
              node.nodeType === 1 &&
              (node.matches('body, .cc-friends') || node.querySelector('.cc-friends')),
          ),
      )
    )
      update()
  }).observe(document.documentElement, { childList: true, subtree: true })
})()
