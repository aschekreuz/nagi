// Abstract placeholders. No media or account data from Shikimori.
const icon = (content: string, wide = false) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 ${wide ? 90 : 64}" fill="none" stroke="#1b302c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`,
  )
// Small paper-cut motifs make the samples distinguishable without external artwork.
export const avatar = icon(
  '<mask id="lake"><g stroke="none" fill="white"><path d="M0 0h64v64H0z"/><circle cx="32" cy="27" r="15" fill="black"/><path d="M2 41q9-10 15-6l10-7 12 9 10-5 15 7v16H0z"/></g><path stroke-width="1.5" stroke="black" d="M8 40q9-3 19 0t21 0l8-1m-39 6q9-2 17 0t13 0m-22 5h14"/><path stroke="white" stroke-width="1.4" d="m27 20 4 2 4-3"/></mask><path stroke="none" fill="#211e27" mask="url(#lake)" d="M0 0h64v64H0z"/>',
)
const motifs = [
  '<path d="m16 45 14-22 9 12 5-7 8 17zm22-23a4 4 0 1 0 8 0 4 4 0 0 0-8 0"/>',
  '<path d="M13 21q10-2 19 3 8-5 19-3v25q-11-3-19 2-9-5-19-2zm19 3v23"/>',
  '<path d="M32 13c0 11 8 19 19 19-11 0-19 8-19 19 0-11-8-19-19-19 11 0 19-8 19-19Z"/>',
  '<path d="M22 40V21l24-5v21M22 21l24-5M22 39a6 5 0 1 0-12 0 6 5 0 0 0 12 0ZM46 36a6 5 0 1 0-12 0 6 5 0 0 0 12 0Z"/>',
  '<path d="M28 15a19 19 0 0 0 21 25A18 18 0 1 1 28 15Zm14 0v12m-6-6h12"/>',
]
export const pic = (i: number) => icon(motifs[i % motifs.length])
const prints = [
  '<circle cx="46" cy="24" r="12"/><path d="M0 54 25 25l9 13 5-4 25 23v33H0z"/><path d="m0 62 64-7v35H0z" opacity=".5"/>',
  '<path d="M-5 63Q44 66 64 6v84H0z"/><path d="M0 49Q30 49 58 0H0z" opacity=".4"/><circle cx="25" cy="41" r="13"/>',
  '<path d="M0 60 22 21l8 13L46 8l24 36v46H0z"/><path d="M3 90Q60 46 64 46v44Z" opacity=".5"/><path stroke="#fff9" stroke-width="1.5" d="M-5 63Q35 63 69 44M-5 71Q35 71 69 50M-5 80Q35 80 69 56"/>',
]
export const poster = (n: number) =>
  icon(
    `<g stroke="none" fill="#302c3f">${prints[(n - 1) % prints.length]}<text x="7" y="81" fill="white" font-family="sans-serif" font-weight="bold" font-size="12">${String(n).padStart(2, '0')}</text></g>`,
    true,
  )
export const titles = Array.from(
  { length: 9 },
  (_, i) =>
    [
      i + 1,
      'Тайтл ' + String(i + 1).padStart(2, '0'),
      ['Фэнтези', 'Комедия', 'Драма'][i % 3],
      [12, 24, 1, 13, 48, 1, 12, 24, 26][i],
      [9, 7, 10, 8, 7, 6, 9, 8, 9][i],
    ] as const,
)
export const badge = (i: number) =>
  icon(
    [
      '<path d="m32 10 7 14 15 2-11 11 3 16-14-8-14 8 3-16-11-11 15-2z"/>',
      '<path d="m12 18 11 8 9-14 9 14 11-8-5 24H17zM19 49h26"/>',
      '<path d="M12 32 32 10l20 22-20 22zM24 32l8-10 8 10-8 10z"/>',
      '<circle cx="32" cy="27" r="15"/><path d="m23 40-4 14 13-6 13 6-4-14M27 27l4 4 7-8"/>',
    ][i % 4],
  )

// Landscape emblems and paper portraits for the offline examples.
const inks = [
  ['#312843', '#d38fa3', '#ffddbf'],
  ['#142e3b', '#548aa4', '#bce9e7'],
  ['#302940', '#957baa', '#ffcead'],
  ['#22362e', '#599576', '#f4e3b5'],
  ['#422737', '#b66a58', '#ffd789'],
  ['#1f2c51', '#6664b5', '#dbc9ff'],
]
const drawing = (size: string, content: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size}">${content}</svg>`,
  )
export function awardArt(i: number) {
  const [ink, mid, lite] = inks[i % inks.length]
  return drawing(
    '160 80',
    `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${ink}"/><stop offset="1" stop-color="${mid}"/></linearGradient></defs>
 <rect width="160" height="80" fill="url(#sky)"/>
 <g fill="${lite}"><circle cx="80" cy="39" r="31" opacity=".17"/><circle cx="80" cy="39" r="26"/>
 <path d="M25 14q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6m111 17q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5"/>
 <circle cx="129" cy="12" r="1"/><circle cx="45" cy="30" r=".75"/><circle cx="35" cy="16" r=".75"/></g>
 <path fill="${mid}" d="M0 37Q48 62 91 56T160 30V80H0Z"/>
 <path fill="${ink}" d="M0 39 15 54l8-6 19 14 26 5 39-9 12-9 6 4 22-17 13 8v36H0Z"/>
 <path stroke="${lite}" opacity=".6" d="M8 70h56m8 0h31m-60 5h35m15-3h28m-68-8h32"/>
 <g fill="none" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" transform="translate(57 16) scale(.72)">${motifs[(i + 2) % motifs.length]}</g>`,
  )
}
export function portrait(i: number) {
  const [ink, mid, lite] = inks[i % inks.length]
  const hair = [
    'M12 52C7 8 38 11 41 12q38 0 29 49l-9-17-2 8-7-22q-5 11-27 17l6-11-9 6-3 17Z',
    'M12 72Q7 46 12 27C18 6 60 6 67 28Q76 56 70 73L57 62l3-24-9-9 3 12-22-9 2 7-11-1 1 32Z',
    'M12 54 7 28l9 2-1-14 8 3Q41 4 60 16l12-3-4 14 7 2-10 25-6-12-5-11-20 12 4-9-16 10-2 13Z',
  ]
  return drawing(
    '80 100',
    `<rect width="80" height="100" fill="${mid}"/><circle cx="40" cy="44" r="34" fill="${lite}" opacity=".6"/>
 <path fill="${ink}" d="M0 85 32 70V52H49V70L80 85V100H0z"/>
 <path fill="${lite}" d="M32 58H49V72L40 86 31 72Z"/>
 <path fill="${mid}" d="M32 59H49V65L32 71Z"/>
 <path fill="${lite}" d="M16 33Q17 14 40 14T64 32V48L60 57 43 68 37 68 20 57 16 48Z"/>
 <path fill="${ink}" d="${hair[i % 3]}M25 48l10 1-3 2-4 0zM55 48l-10 1 3 2 4 0z"/>
 <path fill="none" stroke="${ink}" stroke-linecap="round" d="M38 59q2 1 5 0"/>
 <path fill="${mid}" d="M17 76l12-8L40 86l12-18 12 9-17 19-7-10-7 10Z"/>
 <path fill="${lite}" d="M60 75q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7"/>`,
  )
}
