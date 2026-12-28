import { avatarShapes, defaults, type Settings } from './model.ts'

/** Keep the original theme’s own breakpoints until a control explicitly overrides an element. */
export function variants(s: Settings) {
  const additions: string[] = []
  const profile = 'body#profiles_show.p-profiles-show '
  function style(selector: string, declarations: string, media = '') {
    const rule = profile + selector + '{' + declarations + '}'
    additions.push(media ? '@media ' + media + '{' + rule + '}' : rule)
  }
  const brief = '.profile-head .c-brief'

  const social = '.profile-content .c-right > .cc-2a'
  if (s.height !== defaults.height)
    style(
      '.l-page ' + brief,
      'min-height:' + s.height + 'px;padding-block:clamp(10px,1.6vw,18px)',
      '(min-width:768px)',
    )
  if (s.mobileHeight !== defaults.mobileHeight)
    style(
      '.l-page ' + brief,
      'min-height:' + s.mobileHeight + 'px;padding-block:12px',
      '(max-width:767px)',
    )
  const radius = avatarShapes[s.shape]
  style(
    '.l-page ' + brief + ' >.avatar>img',
    'border-radius:' +
      radius +
      '!important;border:none!important;outline:none!important;box-shadow:' +
      (s.avatarFrame ? '0 0 0 3px var(--m-header),0 0 0 5px var(--m-accent)' : 'none') +
      '!important',
  )
  if (s.gap !== defaults.gap)
    style('.l-page > div:has(>.profile-head + .profile-content)', 'gap:var(--m-gap)!important')
  if (s.radius !== defaults.radius) {
    style(
      ':is(.c-brief,.profile-head>.c-info,.c-right>.cc-2a)',
      'border-radius:var(--m-radius)!important',
    )
  }
  const history = '.l-page .profile-head > .c-history'
  if (s.historyMode === 'Только текст')
    style(
      history,
      '--n-event-cover:none;--n-event-date:none;--n-event-tracks:minmax(0,1fr);--n-event-rows:auto auto;--n-event-size:52px;--n-event-divider:var(--m-line);',
    )
  if (s.historyMode === 'Хронология')
    style(
      history,
      '--n-event-cover:none;--n-event-tracks:minmax(0,1fr);--n-event-size:69px;--n-event-time:1;--n-event-date-ink:var(--m-accent);--n-event-bullet:"";--n-event-indent:23px;',
    )
  for (const [container, mode] of [
    ['.cc-friends', s.socialMode],
    ['.b-clubs', s.clubMode === 'Как друзья' ? s.socialMode : s.clubMode],
  ] as const) {
    const group = '.l-page ' + social + '>.c-column:has(>' + container + ')'
    const items = group + '>' + container
    const item = '&>:is(.b-user,.b-club)'
    if (mode === 'Аватары')
      style(
        items,
        `
      gap:5px;--contact-width:auto;
      ${item}{width:auto;max-width:none;flex:none}
      ${item}>a{padding:1px;min-height:36px}
      ${item}>a img{width:34px;height:34px}
      ${item}>a:is([title],a)::after{display:none!important}
    `,
      )
    if (mode === 'Список') {
      style(group, 'gap:9px;')
      style(
        items,
        `
        --contact-gap:6px;gap:var(--contact-gap);
        ${item}>a{box-sizing:border-box;width:100%;max-width:100%!important;gap:7px;padding:6px 9px;flex-direction:row;background:color-mix(in srgb,var(--m-text) 4%,transparent);border-radius:min(11px,var(--m-radius));}
        ${item}>a img{width:32px;height:32px}
        ${item}>a[title]::after{white-space:nowrap!important;display:block!important;font-size:12px}
        &>.b-nothing_here{grid-column:1/-1}
      `,
      )
    }
  }
  return additions.join('\n')
}
