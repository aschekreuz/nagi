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
    style('.profile-content .lifetime', 'border-radius:var(--m-radius) var(--m-radius) 0 0')
    style('.profile-content .activity', 'border-radius:0 0 var(--m-radius) var(--m-radius)')
  }
  if (s.historyMode !== 'С обложками') {
    style(
      history,
      'padding:5px 0;min-height:0;& .title{font-size:13px;line-height:1.4}& .misc{font-size:11px}& time{display:none}',
    )
    style(history + ' img', 'display:none!important')
  }
  if (s.socialMode !== 'С именами') {
    if (s.contacts === 'Вместе')
      style(
        social,
        'padding:6px 10px;&>.c-column{min-height:38px!important;padding-block:5px!important}& .subheadline{min-height:28px!important}',
      )
    style(
      '.l-page ' +
        social +
        '>.c-column:has(:is(.cc-friends,.b-clubs))>:is(.cc-friends,.b-clubs)>:is(.b-user,.b-club)>a',
      `
     min-height:32px;font-size:11px;gap:5px;
     & img{width:30px;height:30px}
     &::after,& .name,& .name-logo{display:none!important}background:none;padding:0;
   `,
    )
  }
  if (!s.lifetime || !s.activity)
    style(
      '.profile-content .cc-2>.c-left>:is(.lifetime,.activity)',
      'border-radius:var(--m-radius);border:1px solid var(--line)',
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
      'display:block;overflow:visible;border:0;background:none;&>:is(.lifetime,.activity){background:var(--paper);border:1px solid var(--line);border-radius:var(--pg-card-radius);margin:0!important}',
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
