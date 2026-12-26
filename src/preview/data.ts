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
