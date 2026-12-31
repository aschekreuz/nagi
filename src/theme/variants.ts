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
  const items =
    '.l-page ' + social + '>.c-column:has(>.cc-friends,>.b-clubs)>:is(.cc-friends,.b-clubs)'
  if (s.socialMode === 'Аватары')
    style(
      items,
      `
      gap:5px;--contact-extra:block;--contact-avatar:min(36px,calc((100% - 25px)/6));
      @media(max-width:767px){--contact-avatar:34px}
      &>:is(.b-user,.b-club):nth-child(n){
        width:var(--contact-avatar,36px);max-width:100%;flex:0 1 var(--contact-avatar,36px);
        &>a{padding:0;min-height:0;aspect-ratio:1;width:100%;justify-content:center;border:none;border-radius:50%;background:none}
        &>a img{width:100%;height:100%;border-radius:50%;object-fit:cover}
        &>a::after{display:none!important}
      }
    `,
    )
  if (s.socialMode === 'Список')
    style(
      items,
      `
      gap:5px;flex-direction:column;flex-wrap:nowrap;align-items:stretch;
         &>:nth-child(n+5 of .b-user,.b-club){display:none!important}
      &>:is(.b-user,.b-club):nth-child(n){
        width:100%;flex:none;
        &>a{width:100%;justify-content:start;min-height:38px;gap:8px;padding:4px 9px;background:color-mix(in srgb,var(--m-text) 4%,transparent);border-radius:min(11px,var(--m-radius))}
        &>a img{width:30px;height:30px}
        &>a[title]::after{max-width:none}
      }
    `,
    )
  return additions.join('\n')
}
