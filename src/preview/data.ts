// Abstract placeholders. No media or account data from Shikimori.
const icon = (content: string, wide = false) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 ${wide ? 90 : 64}" fill="none" stroke="#1b302c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`,
  )
export const avatar = icon('<circle cx="32" cy="24" r="10"/><path d="M14 52c0-17 36-17 36 0"/>')
export const pic = (i: number) =>
  i % 2 === 0 ? avatar : icon('<path d="M16 19h32v29H16zM22 19v29m18-29v29"/>')
export const poster = (n: number) =>
  icon(
    `<text x="32" y="52" stroke="none" fill="#223331" font-family="sans-serif" font-weight="bold" font-size="21" text-anchor="middle">${String(n).padStart(2, '0')}</text>`,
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
