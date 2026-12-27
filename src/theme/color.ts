export function mix(a: string, b: string, ratio: number) {
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(
          parseInt(a.slice(i, i + 2), 16) * (1 - ratio) + parseInt(b.slice(i, i + 2), 16) * ratio,
        )
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
// The short wave uses a second value of the disc's hue, even on monochrome schemes.
export function glint(disc: string, background: string) {
  return mix(disc, background, 0.44)
}
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) {
  const x = luminance(a) + 0.05,
    y = luminance(b) + 0.05
  return Math.max(x, y) / Math.min(x, y)
}
