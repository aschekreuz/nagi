import { expanded, groups, profileRows } from './rows.ts'
import { variants } from './variants.ts'
import { defaults, keys, normalizeURL, type Settings } from './model.ts'

import { mix, luminance } from './color.ts'
export { mix, luminance, contrast } from './color.ts'
import { statuses, statsShown } from './model.ts'
// Composite the left shade over the uniform tint in a single CSS layer.
// Round the two alphas separately to retain the original ef/ca/55 stops.
function coverOverlay({ coverDim, coverGradient }: Settings) {
  const base = Math.ceil((255 * coverDim) / 100)
  const shade = ((255 - base) * coverGradient) / 100
  const stop = (weight: number) =>
    '#17141b' + (base + Math.floor(shade * weight)).toString(16).padStart(2, '0')
  return `linear-gradient(90deg,${stop(1)} 0%,${stop(0.76)} 36%,${stop(0)} 74%)`
}

export function settingRules(s: Settings) {
  const cover = s.coverData || normalizeURL(s.cover)
  const font =
    s.font === 'Системный'
      ? 'system-ui,sans-serif'
      : '"' +
        s.font +
        '",' +
        (s.font === 'Georgia' || s.font === 'Source Serif 4'
          ? 'Georgia,serif'
          : 'system-ui,sans-serif')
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
 --n-disc:${luminance(s.card) > 0.18 ? '#171B1F' : '#F2F4F5'};
 --n-glint:${luminance(s.card) > 0.18 ? '#14999F' : '#79E5E5'};
 --n-feed-height:${s.feedHeight}px;
 --m-gap:${s.gap}px;
 --m-radius:${s.radius}px;
 --cover-position:50% ${s.position}%;
 --cover-position-mobile:50% ${s.mobileY}%;
}
body{
 --font-main:${font};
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
  const pages = 'body:is(.p-animes-show,.p-mangas-show,.p-ranobe-show) .l-page '
  const list = 'body.p-user_rates-index table.b-table.list-lines '
  const reco = 'body.p-recommendations .reco '
  function rule(selector: string, content: string) {
    rules.push(selector + ' { ' + content + ' }')
  }
  const hide = (selector: string) => rule(selector, 'display:none !important;')
  if (s.menuLabels === 'Линия')
    rule(
      'body .l-top_menu-v2',
      '--n-legend-bg:transparent;--n-legend-ink:var(--m-muted);--n-legend-line:var(--m-line);',
    )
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
        ',var(--profile-cover,none),radial-gradient(ellipse at 86% 28%,#704456,#3e3046 43%,#211b24 76%)!important;' +
        'background-size:cover,' +
        (s.coverFit === 'Вместить' ? 'contain' : 'cover') +
        ',cover!important;' +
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
  rule(
    home + '.v2',
    '--n-poster:' +
      { Мелкие: 86, Средние: 112, Крупные: 165 }[s.homeSize] +
      'px;' +
      (s.homeSize === 'Мелкие' ? '--n-cap:107px;' : ''),
  )
  rule('body#profiles_show.p-profiles-show', '--n-chart-pad:16px;--n-chart-height:62px;')
  const info = profile + '.l-page .profile-head > .c-info'
  if (!statsShown(s)) hide(info)
  else if (s.hideAnime === 31 || s.hideManga === 31)
    hide(
      info +
        ':not(:has(.b-nothing_here,.c-lists-info>.' +
        (s.hideAnime === 31 ? 'manga' : 'anime') +
        '))',
    )
  for (const [kind, mask] of [
    ['anime', s.hideAnime],
    ['manga', s.hideManga],
  ] as const) {
    const group = info + ' .c-lists-info > .b-stats_bar.' + kind
    if (mask === 31) hide(group)
    else if (mask) {
      const remaining = statuses
        .filter((_, i) => !(mask & (1 << i)))
        .map(({ type }) => '[data-type*="' + type + '"]')
        .join(',')
      rule(
        group + ' .stat_names:not(:has(.b-nothing_here,>:is(' + remaining + ')))::before',
        'content:"Нет записей в выбранных статусах"!important;display:flex!important;align-items:center;font:500 12px/1.5 var(--font-main);border:0;color:var(--m-muted);min-height:54px;',
      )
      statuses.forEach(({ type }, i) => {
        if (mask & (1 << i))
          hide(group + ' .stat_names > .stat_name[data-type*="' + type + '"]:is(.stat_name)')
      })
    }
  }
  if (s.friends !== s.clubs)
    rule(
      profile + '.l-page .profile-content .cc-2a>.c-column:has(:is(.b-clubs,.cc-friends))',
      'border-block-start:0;',
    )

  if (!s.history) hide(profile + '.profile-head > .c-history')
  if (!s.friends && !s.clubs) hide(profile + '.profile-content .c-right > .cc-2a')
  else if (!s.friends || !s.clubs)
    hide(
      profile +
        '.l-page .profile-content .cc-2a > .c-column:has(' +
        (s.friends ? '.b-clubs' : '.cc-friends') +
        ')',
    )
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
  if (expanded(s, false) !== expanded(s, true)) {
    const media = expanded(s, false) ? '(max-width:767px)' : '(min-width:768px)'
    rules.push(
      '@media ' +
        media +
        '{' +
        profile +
        '.l-page .profile-content{--n-gallery:none;--n-gallery-margin:0px;--n-gallery-pad:10px 18px;}}',
    )
  }
  if (!s.activity && !s.lifetime)
    hide(profile + '.l-page .profile-content .cc-2>.c-left:has(.lifetime,.activity):is(.c-left)')
  else if (!s.activity || !s.lifetime) {
    hide(profile + '.profile-content .cc-2>.c-left > ' + (s.activity ? '.lifetime' : '.activity'))
    hide(profile + '.profile-content .cc-2>.c-left:has(.lifetime,.activity)::after')
  }
  if (s.sticky) rule('body', '--n-settings-top:calc(var(--top-menu-height,44px) + 12px)')
  if (s.sticky)
    rules.push(
      '@media(min-width:768px){body .l-top_menu-v2 {position:sticky !important;top:0;z-index:10;}}',
    )
  if (!s.motion)
    rule(
      'body *,body *::before,body *::after',
      'transition-duration:0s !important; animation-duration:0.01ms !important; scroll-behavior:auto !important;',
    )
  if (s.listMode !== 'Авто')
    rule(
      'body#user_rates_index.p-user_rates-index .list-groups',
      '--pg-cards:' + (s.listMode === 'Плитки' ? 'on' : 'off') + ' !important;',
    )
  // A manga row may omit volumes. Reserve only the columns Shikimori sent.
  rules.push(
    '@media(max-width:620px){@container off (min-width:0px){' +
      list +
      'tbody.entries>tr.user_rate:has(>td.num:nth-child(3 of td.num):last-child){grid-template-columns:repeat(' +
      (s.listScores ? 3 : 2) +
      ',minmax(0,1fr))}}}',
  )
  if (!s.listNotes) hide(list + 'tr.user_rate td.name .rate-text')
  if (!s.listScores)
    hide(list + ':is(td,th):is(:has([data-field="score"]),[data-order="rate_score"])')
  if (!s.titleDescription) hide(pages + '.b-db_entry>.c-description')
  if (!s.titleReviews)
    hide(pages + ':is(.b-reviews_navigation,.b-review-topic,.block:has(>.b-reviews_navigation))')
  if (!s.titleCast) hide(pages + ':is(.c-characters,.cc-characters,.block:has(>.cc-characters))')
  if (!s.recoGenres) hide(reco + '.reco-genres')
  if (!s.recoHints) hide(reco + '.reco-legend')
  rules.push(variants(s))
  return rules
}
export function overrides(s: Settings) {
  return [...settingRules(s), profileRows(s)].join('\n')
}
