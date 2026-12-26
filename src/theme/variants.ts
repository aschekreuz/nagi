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

  const history = '.profile-head .c-history .entry'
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
  if (s.avatarSize !== defaults.avatarSize)
    style('.l-page ' + brief, '--profile-avatar-size:min(' + s.avatarSize + 'px,21vw)')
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
  if (s.historyMode === 'Только текст') {
    style(
      history,
      'padding:5px 0;min-height:0;& .title{font-size:13px;line-height:1.4}& .misc{font-size:11px}& time{display:none}',
    )
    style(history + ' img', 'display:none!important')
  }
  if (s.historyMode === 'Хронология') {
    style(
      '.l-page .profile-head > .c-history .entry',
      `
      position:relative;padding:7px 4px 9px 21px;
      &::before{content:'';position:absolute;left:1px;top:15px;width:7px;height:7px;border-radius:50%;background:var(--m-accent);box-shadow:0 0 0 4px var(--n-tint)}
      &:not(:last-child)::after{content:'';position:absolute;left:4px;top:29px;bottom:0;width:1px;background:var(--m-line)}
      & a{display:flex;flex-direction:column;align-items:start;gap:3px;min-width:0}
      & a .image-name{max-width:100%}
      & a :is(time,.misc){margin:0;padding:0;white-space:normal;overflow-wrap:anywhere}
      & a time{order:-1;color:var(--m-accent);font:600 11px/1.5 var(--font-main)}
      & a :is(picture,img){display:none!important}
    `,
    )
  }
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
      gap:5px;
      ${item}{width:auto;max-width:none;flex:none}
      ${item}>a{padding:1px;min-height:36px}
      ${item}>a img{width:34px;height:34px}
      ${item}>a:is([title],a)::after{display:none!important}
    `,
      )
    if (mode === 'Список') {
      style(
        group,
        'grid-template-columns:minmax(0,1fr);align-content:start;gap:9px;padding-block:14px;&>.subheadline{grid-area:auto}',
      )
      style(
        items,
        `
        display:grid;grid-area:auto;align-self:stretch;
        grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));
        gap:6px;max-height:158px;overflow:auto;align-content:start;
        ${item}{min-width:0;width:100%;max-width:100%!important}
        ${item}>a{box-sizing:border-box;width:100%;max-width:100%!important;gap:7px;padding:6px 9px;flex-direction:row;background:color-mix(in srgb,var(--m-text) 4%,transparent);border-radius:min(11px,var(--m-radius));}
        ${item}>a img{width:32px;height:32px}
        ${item}>a[title]::after{max-width:100%!important;white-space:nowrap!important;display:block!important;font-size:12px}
        &>.b-nothing_here{grid-column:1/-1}
      `,
      )
    }
  }
  if (!s.lifetime || !s.activity)
    style(
      '.profile-content .cc-2>.c-left>:is(.lifetime,.activity)',
      'border-radius:var(--m-radius);border:0',
    )
  if (s.activity !== s.lifetime)
    style(
      '.l-page .profile-content .cc-2>.c-left:not(:has(>.' +
        (s.activity ? 'activity' : 'lifetime') +
        '))',
      'display:none!important',
    )
  if (!s.lifetime || !s.activity) {
    style(
      '.l-page .profile-content .cc-2>.c-left:has(>.lifetime):has(>.activity)',
      'display:block;overflow:visible;border:0;background:none;&>:is(.lifetime,.activity){background:var(--paper);border:0;border-radius:var(--pg-card-radius);margin:0!important}',
      '(max-width:767px)',
    )
  }
  return additions.join('\n')
}
