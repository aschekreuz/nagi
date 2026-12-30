import type { Print } from './landscapes.ts'

// A second, independently moving stencil sits on the same 2:1 canvas.
// Coordinates are in artwork space, not the dimensions of a particular banner.
function stencil(drawing: string) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200">' + drawing + '</svg>'
  return 'url("data:image/svg+xml;base64,' + btoa(svg) + '")'
}
const ember = 'M0 6Q-6 4-3-1L-2 1Q1-1 0-8Q8 2 0 6Z'
const petal = 'M0 0C-7-4-10-13-3-16L0-12 2-17C9-15 7-4 0 0Z'
const star = 'M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10Z'
function scatter(d: string, points: number[][]) {
  return stencil(
    points
      .map(
        ([x, y, angle, scale]) =>
          '<path transform="translate(' +
          x +
          ' ' +
          y +
          ') rotate(' +
          angle +
          ') scale(' +
          scale +
          ')" d="' +
          d +
          '"/>',
      )
      .join(''),
  )
}
const effects = {
  enso: {
    mask: 'var(--n-scene-enso)',
    animation: 'nagi-wet-ink 8s ease-in-out infinite',
  },
  kitsune: {
    mask: scatter(ember, [
      [53, 57, 15, 0.82],
      [105, 38, -14, 1.1],
      [91, 27, 8, 0.5],
      [347, 137, 16, 1.25],
      [367, 108, -9, 0.64],
      [322, 149, 27, 0.57],
    ]),
    animation: 'nagi-embers 4.8s ease-in-out infinite',
  },
  tsuru: {
    mask: scatter(petal, [
      [87, 67, -52, 1],
      [143, 31, 48, 0.58],
      [242, 51, 40, 0.52],
      [347, 51, 67, 0.96],
      [362, 100, -38, 0.58],
    ]),
    animation: 'nagi-blossoms 7.5s ease-in-out infinite',
  },
  neko: {
    mask: scatter(star, [
      [102, 52, 0, 0.58],
      [162, 48, 0, 0.85],
      [262, 73, 0, 0.5],
      [297, 40, 0, 1.1],
      [310, 75, 0, 0.64],
    ]),
    animation: 'nagi-tea-stars 4s ease-in-out infinite',
  },
}
export function printEffect(id: Print) {
  const { mask, animation } = effects[id]
  return '--n-print-mask:' + mask + ';--n-print-animation:' + animation + ';'
}
