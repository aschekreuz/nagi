// ==UserScript==
// @name         Nagi Friends
// @description  Ссылки на полные списки друзей и клубов в профиле Shikimori
// @namespace    https://aschekreuz.github.io/nagi/
// @version      1.1.0
// @match        https://shikimori.io/*
// @match        https://shikimori.one/*
// @grant        none
// @noframes
// @run-at       document-idle
// ==/UserScript==
;(() => {
  'use strict'
  const collections = [
    ['.cc-friends', '.b-user', 'friends', 'Все друзья'],
    ['.b-clubs', '.b-club', 'clubs', 'Все клубы'],
  ]
  function update() {
    const group = document.querySelector('body#profiles_show .profile-content .c-right > .cc-2a')
    if (!group) return
    const profile = location.pathname.replace(/\/+$/, '')
    for (const [selector, item, route, label] of collections) {
      const list = group.querySelector(':scope > .c-column > ' + selector)
      const title = list?.previousElementSibling
      if (!title?.matches('.subheadline')) continue
      const existing = title.querySelector('a')
      if (existing && !existing.hasAttribute('data-nagi-friends')) continue
      if (!/^\/[^/]+$/.test(profile) || list.querySelectorAll(':scope > ' + item).length < 4) {
        if (existing) existing.replaceWith(...existing.childNodes)
        continue
      }
      const link = existing || document.createElement('a')
      link.href = profile + '/' + route
      if (!existing) {
        link.setAttribute('data-nagi-friends', '')
        link.title = label
        link.append(...title.childNodes)
        title.append(link)
      }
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
          target.matches?.('.cc-friends, .b-clubs') ||
          [...addedNodes].some(
            (node) =>
              node.nodeType === 1 &&
              (node.matches('body, .cc-friends, .b-clubs') ||
                (node.childElementCount && node.querySelector('.cc-friends, .b-clubs'))),
          ),
      )
    )
      update()
  }).observe(document.documentElement, { childList: true, subtree: true })
})()
