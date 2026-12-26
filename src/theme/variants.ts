import { defaults, type Settings } from './model.ts'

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
    style(brief, 'min-height:' + s.height + 'px;padding-block:clamp(10px,1.6vw,18px)')
  if (s.avatarSize !== defaults.avatarSize)
    style(brief, '--profile-avatar-size:min(' + s.avatarSize + 'px,21vw)')
  if (s.shape === 'Квадрат') style(brief + ' >.avatar>img', 'border-radius:var(--m-radius)')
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
  // A pair of galleries fits beside the tabs when each gallery has room
  // for three portraits. Narrower columns keep the headings above the items.
  if (
    s.friends &&
    s.clubs &&
    s.contacts === 'Вместе' &&
    [s.socialMode, s.clubMode].some((mode) => mode === 'Список' || mode === 'Портреты')
  ) {
    style(
      '.l-page ' + social,
      `
      grid-template-columns:repeat(auto-fit,minmax(min(100%,216px),1fr));
      grid-auto-rows:auto;column-gap:12px;
      &>.c-column:has(>.cc-friends,>.b-clubs){
        grid-area:auto;grid-template-columns:minmax(0,1fr);align-content:start;gap:8px;
        padding-block:14px;min-width:0;
        &>.subheadline{grid-area:1/1}
        &>:is(.cc-friends,.b-clubs){grid-area:2/1;align-self:start;max-height:138px}
      }`,
      '(min-width:768px)',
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
    if (mode === 'Портреты' || mode === 'Список') {
      style(
        group,
        'grid-template-columns:minmax(0,1fr);align-content:start;gap:9px;padding-block:14px;&>.subheadline{grid-area:auto}',
      )
      const portraits = mode === 'Портреты'
      style(
        items,
        `
        display:grid;grid-area:auto;align-self:stretch;
        grid-template-columns:repeat(${portraits ? 'auto-fill' : 'auto-fit'},minmax(min(100%,${portraits ? '68px' : '160px'}),1fr));
        gap:6px;max-height:${portraits ? '182px' : '158px'};overflow:auto;align-content:start;
        ${item}{min-width:0;width:100%;max-width:100%!important}
        ${item}>a{box-sizing:border-box;width:100%;max-width:100%!important;gap:7px;padding:${portraits ? '6px 2px' : '6px 9px'};flex-direction:${portraits ? 'column' : 'row'};background:color-mix(in srgb,var(--m-text) 4%,transparent);border-radius:min(11px,var(--m-radius));}
        ${item}>a img{width:${portraits ? '42px' : '32px'};height:${portraits ? '42px' : '32px'}}
        ${item}>a[title]::after{max-width:100%!important;white-space:nowrap!important;display:block!important;font-size:${portraits ? '11px' : '12px'}}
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
  if (s.friends !== s.clubs && s.contacts === 'Вместе')
    style(
      '.l-page .profile-content .c-right>.cc-2a:not(:has(' +
        (s.friends ? '.cc-friends' : '.b-clubs') +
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
  if (s.friends !== s.clubs && s.contacts === 'Вместе')
    style(
      '.l-page .profile-content .c-right>.cc-2a',
      'grid-template-columns:minmax(0,1fr);&>.c-column:has(:is(.cc-friends,.b-clubs)){grid-column:1/-1;border:0!important;padding-inline:0!important}',
    )
  return additions.join('\n')
}
