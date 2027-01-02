import { ornamentImage } from './ornaments.ts'
import { sceneKey } from './landscapes.ts'
import { groups, profileRows } from './rows.ts'
import { variants } from './variants.ts'
import { defaults, keys, sumiEnabled, normalizeURL, type Settings } from './model.ts'

import { glint, mix, luminance } from './color.ts'
export { mix, luminance, contrast } from './color.ts'
// Composite the left shade over the uniform tint in a single CSS layer.
// Round the two alphas separately to retain the original ef/ca/55 stops.
export function coverOverlay({ coverDim, coverGradient, gradientEnabled, coverTone }: Settings) {
  const gradient = gradientEnabled ? coverGradient : 0
  if (coverTone === 'Осветление') {
    // Precompose the shadow over white so custom backgrounds still have three layers.
    const tint = coverDim / 100
    function lightStop(weight: number) {
      const shadow = (gradient * weight) / 100
      const alpha = shadow + (1 - shadow) * tint
      const rgb = [23, 20, 27].map((v) =>
        Math.round((v * shadow + 255 * tint * (1 - shadow)) / (alpha || 1)),
      )
      return 'rgba(' + rgb.join(',') + ',' + alpha.toFixed(3) + ')'
    }
    return (
      'linear-gradient(90deg,' +
      lightStop(1) +
      ' 0%,' +
      lightStop(0.76) +
      ' 36%,' +
      lightStop(0) +
      ' 74%)'
    )
  }
  const base = Math.ceil((255 * coverDim) / 100)
  const shade = ((255 - base) * gradient) / 100
  const stop = (weight: number) =>
    '#17141b' + (base + Math.floor(shade * weight)).toString(16).padStart(2, '0')
  return `linear-gradient(90deg,${stop(1)} 0%,${stop(0.76)} 36%,${stop(0)} 74%)`
}

export function settingRules(s: Settings) {
  const cover = s.coverData || normalizeURL(s.cover)
  const font = '"' + s.textFace + '",system-ui,sans-serif'
  const root = keys.map((k) => '--m-' + k + ':' + s[k] + ';').join('\n')
  // Even when a neutral color matches Sakura, replace its pink fallbacks.
  const original = keys.every((k) => s[k] === defaults[k])
  const tones = keys
    .filter((k) => !original || ['alt', 'positive', 'alert', 'score'].includes(k))
    .map((k) => '--tone-' + k + ':var(--m-' + k + ');')
  if (!original)
    tones.push(
      '--tone-line:var(--m-line);--tone-raised:var(--m-raised);--tone-hover:var(--m-hover);',
    )
  const rules = [
    `:root{
 ${root}
 ${tones.join('\n')}

 --m-line:${mix(s.card, s.text, 0.145)};
 --m-raised:${mix(s.card, s.text, 0.065)};
 --m-hover:${mix(s.accent, s.text, 0.35)};
 --m-on:${luminance(s.accent) > 0.18 ? '#101413' : '#ffffff'};
 --n-disc:var(--m-accent);
 --n-glint:${glint(s.accent, s.card)};
 --n-feed-height:${s.feedHeight}px;
 --m-gap:${s.gap}px;
 --m-radius:${s.radius}px;
 --cover-position:50% ${s.position}%;
 --cover-position-mobile:50% ${s.mobileY}%;
}
body{
 --font-main:${font};
 --n-heading:"${s.titleFace}",var(--font-main);
 --n-name-fit:${['Nagi Fude', 'Nagi Raijin', 'Nagi Mochi', 'Nagi Kairo', 'Manrope'].includes(s.titleFace) ? '12.35cqi' : '13.7cqi'};
 --n-heading-weight:${s.titleWeight};
 --n-tracking:${['Nagi Kairo', 'Nagi Fude', 'Nagi Raijin', 'Nagi Mochi', 'Nagi Tsuki'].includes(s.titleFace) ? '0em' : s.titleFace === 'Nagi Kaku' ? '-0.01em' : '-0.02em'};
 --editor-scheme:${luminance(s.card) > 0.35 ? 'light' : 'dark'};
 --pg-card-radius:var(--m-radius);--pg-control-radius:min(10px,var(--m-radius));--pg-chip-radius:min(7px,var(--m-radius));
 --pg-score-fg:var(--m-score);
 --pg-stat-track:var(--m-line);
 --pg-stat-fill:var(--m-accent);
 --pg-stat-fill1:${mix(s.accent, s.card, 0.14)};
 --pg-stat-fill2:${mix(s.accent, s.card, 0.28)};
 --pg-stat-fill3:${mix(s.accent, s.card, 0.4)};
 --pg-stat-alt:${mix(s.accent, s.alt, 0.42)};
 --pg-award-link:var(--m-accent);
 --pg-hover-fg:var(--m-hover);
 --pg-hover-edge:var(--n-stroke);
 --pg-primary:var(--m-accent);
 --pg-plan-fg:var(--m-alt);
 --pg-primary-hover:var(--m-hover);
 --pg-muted:var(--m-muted);
 --pg-positive-line:color-mix(in srgb,var(--m-positive) 35%,var(--m-card));
 --pg-danger-line:color-mix(in srgb,var(--m-alert) 35%,var(--m-card));

}`,
  ]
  const profile = 'body#profiles_show.p-profiles-show '
  const list = 'body.p-user_rates-index table.b-table.list-lines '
  function rule(selector: string, content: string) {
    rules.push(selector + ' { ' + content + ' }')
  }
  const hide = (selector: string) => rule(selector, 'display:none !important;')
  if (!s.glass)
    rule('body', '--n-glass-content:none;--n-glass-menu:var(--m-card);--n-glass-blur:none;')
  if (s.menuLabels === 'Линия')
    rule(
      'body .l-top_menu-v2',
      '--n-legend-bg:transparent;--n-legend-ink:var(--m-muted);--n-legend-line:var(--m-line);',
    )
  if (sumiEnabled(s, 'sumiDecor'))
    rule(
      'body',
      '--n-foam:' +
        ornamentImage(s.ornament, s.accent) +
        ' right 6px bottom/clamp(54px,16vw,84px) auto no-repeat;',
    )
  const scene = sceneKey(s)
  if (!cover && s.horizon && scene !== 'torii') {
    rule(
      profile + '.l-page .profile-head>.c-brief header.head',
      '--n-horizon:var(--n-scene-' +
        scene +
        ');--n-drift:var(--n-drift-' +
        scene +
        ');--n-loop:var(--n-loop-' +
        scene +
        ');',
    )
  }
  if (!cover && s.horizon && ['radio', 'nekoNet', 'yoru', 'koi'].includes(scene)) {
    rules.push(
      '@media(max-width:767px){' +
        profile +
        '.l-page .profile-head>.c-brief header.head{--n-art-inset:max(9.5%,calc(50% - 15vw));--n-art-x:calc(100% + min(90px,18.5vw))}}',
    )
  }
  // Keep the cat legible beyond the name. On narrower screens the name
  // reaches into the moon, so retain the softer standard fade there.
  if (!cover && s.horizon && scene === 'nekoNet') {
    rules.push(
      '@media(min-width:360px) and (max-width:767px){' +
        profile +
        '.l-page .profile-head>.c-brief header.head::before{--n-light:linear-gradient(to right,transparent 58%,black 79%);opacity:.68}}',
    )
  }
  if (cover && s.motion && s.coverMotion) {
    rule(
      profile + '.l-page .profile-head>.c-brief header.head',
      '--n-drift:linear-gradient(100deg,transparent 42%,#0006 54%,transparent 66%);--n-loop:nagi-light 22s ease-in-out infinite;--n-drift-width:180% 100%;',
    )
  }
  if (cover || !s.horizon) hide(profile + '.l-page .profile-head>.c-brief header.head::before')
  if (cover) {
    const header = profile + '.l-page .profile-head>.c-brief'
    rule(
      header,
      '--profile-cover:url("' +
        cover +
        '");' +
        'background-image:' +
        coverOverlay(s) +
        ',var(--profile-cover,none),' +
        (sumiEnabled(s, 'sumiCover')
          ? 'var(--n-ink-wash)!important;background-blend-mode:normal,luminosity,normal;'
          : 'radial-gradient(ellipse at 86% 28%,#704456,#3e3046 43%,#211b24 76%)!important;') +
        'background-size:cover!important;' +
        'background-position:center,50% ' +
        s.position +
        '%,center!important;background-repeat:no-repeat!important;--stamp-bg:color-mix(in srgb,var(--m-card) 86%,transparent);',
    )
    rules.push(
      '@media(max-width:767px){' +
        header +
        '{background-position:center,50% ' +
        s.mobileY +
        '%,center!important}}',
    )
    rule(
      header + ' header.head',
      'background:none!important;padding:0!important;box-shadow:none!important;text-shadow:0 1px 5px #0009;',
    )
    rule(
      profile + '.l-page .profile-head > .c-info > .c-additionals',
      '--n-activity-ink:#fff;text-shadow:0 1px 3px #0008;',
    )
    rule(header + ' header.head :is(h1,h1 a,.nickname,.name)', 'color:#fff!important;')
    rule(
      header + ' header.head :is(.notice,.notice span,.misc,time,.last-online)',
      'color:#f3eef5!important;',
    )
  }
  rule(
    profile + '.l-page ' + groups.comments[1],
    'display:' + (s.comments ? 'flex' : 'none') + '!important;grid-column:1/-1;',
  )
  if (!s.about) hide(profile + '.l-page .profile-content>.about')
  if (s.feedHeight < 430)
    rule(profile + '.l-page .profile-content .editor-container>.subheadline', 'display:none;')
  const home = 'body#dashboards_show .l-page '
  for (const [key, selector] of Object.entries({
    homeHot: '.b-hot_topics-v2',
    homeShows: '.v2>.block2:has(.fc-ongoings)',
    homeSections: '.v2>.block2:has(.fc-user-sections)',
    homeNews: '.v2>.block2:has(.news_wall)',
    homeCommunity: '.v2>.block2:has(.fc-2_3)',
    homeUpdates: '.v2>.block2:has(.db-updates)',
  }))
    if (!s[key as keyof Settings]) hide(home + selector)
  rule(home + '.v2', '--n-poster:112px;')
  rule('body#profiles_show.p-profiles-show', '--n-chart-pad:16px;--n-chart-height:124px;')
  if (s.activityMode === 'Двойной контур') {
    rule(
      'body#profiles_show.p-profiles-show .activity .graph',
      '--n-orbit:none;--n-guide:var(--n-baseline) center / 100% 1px no-repeat;--n-mirror:"";--n-lift:-215%;--n-glow-inset:0;--n-glow-opacity:0.14;--n-firefly-halo:0 0 6px color-mix(in srgb,var(--m-accent) 32%,transparent);--n-glow-fill:var(--m-accent);--n-reflect:translateY(430%) scale(.66);',
    )
  }
  const info = profile + '.l-page .profile-head > .c-info'
  if (!s.stats) {
    hide(info + ' > .c-lists-info')
    hide(info + ':not(:has(.c-additionals [data-type]))')
    rule(info + ':has(.c-additionals [data-type])', 'display:contents!important;')
  }
  if (!s.history) hide(profile + '.profile-head > .c-history')
  if (!s.friends && !s.clubs) hide(profile + '.profile-content .c-right > .cc-2a')
  else if (!s.friends || !s.clubs)
    hide(
      profile +
        '.l-page .profile-content .cc-2a > .c-column:has(' +
        (s.friends ? '.b-clubs' : '.cc-friends') +
        ')',
    )
  if (!s.friends || !s.clubs)
    rule(profile + '.l-page .profile-content .c-right > .cc-2a', '--n-pager:none;')
  if (!s.favorites)
    hide(
      profile +
        '.profile-content .c-right > .block:has(.cc-favourites), ' +
        profile +
        '.profile-content:not(:has(.cc-favourites))::before',
    )
  if (!s.achievements)
    hide(
      profile +
        '.profile-content > .achievements, ' +
        profile +
        '.profile-content:not(:has(> .achievements))::after',
    )
  if (!s.activity)
    hide(profile + '.l-page .profile-content .cc-2>.c-left:has(.lifetime,.activity):is(.c-left)')
  if (s.sticky) rule('body', '--n-settings-top:calc(var(--top-menu-height,44px) + 12px)')
  if (s.sticky)
    rules.push(
      '@media(min-width:1024px),(min-width:768px) and (hover:hover),(min-width:768px) and (pointer:fine){body .l-top_menu-v2 {position:sticky !important;top:0;z-index:10;}}',
    )
  if (!s.motion)
    rule(
      'body *,body *::before,body *::after',
      'transition:none !important; animation:none !important; scroll-behavior:auto !important;',
    )
  // A manga row may omit volumes. Reserve only the columns Shikimori sent.
  rules.push(
    '@media(max-width:620px){@container off (min-width:0px){' +
      list +
      'tbody.entries>tr.user_rate:has(>td.num:nth-child(3 of td.num):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}}}',
  )
  rules.push(variants(s))
  return rules
}
export function overrides(s: Settings) {
  return [...settingRules(s), profileRows(s)].join('\n')
}
