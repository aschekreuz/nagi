import type { Settings } from './model.ts'

// Small vector prints in the selected accent. Use only inline, base64 SVGs
// supported by the profile stylesheet compiler.
const drawings = {
  Волны: [0, 1, 2]
    .map(
      (i) =>
        '<g transform="translate(' +
        [38, 72, 55][i] +
        ' ' +
        (i === 2 ? 38 : 30) +
        ')">' +
        [16, 12, 8, 4]
          .map((r) => '<path d="M-' + r + ' 0a' + r + ' ' + r + ' 0 0 1 ' + 2 * r + ' 0"/>')
          .join('') +
        '</g>',
    )
    .join(''),
  Звёзды:
    '<path d="m15 28 17-10 12 8 20-15 18 8" opacity=".58"/><path d="m32 11 1 6 5 1-5 1-1 6-1-6-5-1 5-1zm32-8 1.5 6.5L72 11l-6.5 1.5L64 19l-1.5-6.5L56 11l6.5-1.5z"/><circle cx="15" cy="28" r="1.3"/><circle cx="44" cy="26" r="2"/><circle cx="82" cy="19" r="1.5"/>',
  Лепестки:
    '<g transform="translate(63 21)">' +
    Array.from(
      { length: 5 },
      (_, i) =>
        '<path transform="rotate(' +
        i * 72 +
        ')" d="M0-2Q-10-12-2-16L0-14 2-16Q10-12 0-2Z M0-2v-6"/>',
    ).join('') +
    '</g><path d="M33 12q-6-7-13-1 7 6 13 1zm7 7q-8 1-8 9 8-2 8-9zM79 8q2-8 9-7-1 7-9 7z"/>',
  Бамбук:
    '<path d="m36 37 23-21 23-9M48 26l21-3M33 34l-7-12"/><path d="M59 16Q56 5 42 3q7 11 17 13ZM58 16Q69 3 79 2q-5 8-21 14ZM50 25Q34 12 24 15q9 8 26 10ZM63 24Q80 17 88 20q-10 6-25 4ZM59 25q9 0 18 9-14 0-18-9Z"/>',
  Туман:
    '<path d="M57 7a13 13 0 1 1-1 18M57 7a11 11 0 0 0 16 13M11 26h39q5 0 5-3t-5-3H33q-4 0-4-3t4-3h26M34 30h48M71 24h19M8 21h13"/>',
  Журавли:
    '<path d="m14 25 12-4 12 6 14-10 25 1-10 6 17 2-26 4-8-2-12-1-13-3-11 1Zm24 2L47 5l11 25m-6-13 6 13 9-6m-16 4-4-23m11 25 19-12M5 12l6-2 5 2 6-8 3 8 12-3-13 7-8-3-5-2Z"/>',
} satisfies Record<Settings['ornament'], string>

export function ornamentImage(key: Settings['ornament'], accent: string, opacity = 0.25) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 36"><g fill="none" stroke="' +
    accent +
    '" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" opacity="' +
    opacity +
    '">' +
    drawings[key] +
    '</g></svg>'
  return 'url("data:image/svg+xml;base64,' + btoa(svg) + '")'
}
