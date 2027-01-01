import type { Scene } from './landscapes.ts'
// One moving layer in the coordinate space of each panorama. No animated
// image formats: motion can be stopped without downloading new artwork.
const points = (d: string, xy: number[][]) =>
  xy
    .map(
      ([x, y, size]) =>
        '<path transform="translate(' + x + ' ' + y + ') scale(' + size + ')" d="' + d + '"/>',
    )
    .join('')
const shimmer = 'M0-6Q1-1 6 0Q1 1 0 6Q-1 1-6 0Q-1-1 0-6Z'
const wings = 'M-12-3Q-5-4 0 0Q4-7 12-7Q3-4 0 4Q-5-2-12-3Z'
const effects: Record<Scene, [string, number, string]> = {
  torii: [
    'nagi-wings',
    23,
    points(wings, [
      [326, 64, 0.7],
      [357, 43, 0.54],
      [347, 55, 0.4],
    ]),
  ],
  fuji: [
    'nagi-mist',
    28,
    '<path d="M226 119q26-7 67-4t76-6q21-6 44 0l45 3-99 4zM511 138q72-16 129-6l69 2-71 2z"/>',
  ],
  coast: [
    'nagi-spray',
    12,
    points('M0 1Q-4-2 3-8Q1-5 2-3T0 1Z', [
      [412, 68, 0.9],
      [447, 39, 0.7],
      [569, 65, 1],
      [550, 44, 0.68],
      [397, 89, 0.6],
      [589, 111, 0.65],
      [579, 97, 0.55],
    ]),
  ],
  skyline: [
    'nagi-twinkle',
    13,
    points(shimmer, [
      [365, 70, 0.6],
      [442, 35, 0.85],
      [598, 54, 0.7],
      [684, 48, 0.83],
      [632, 91, 0.6],
    ]),
  ],
  radio: [
    'nagi-meter',
    6,
    '<path stroke="black" stroke-width="4" d="M281 114v42m17-44v46m17-61v76m17-54v32m340-43v48m17-36v30m17-41v51m17-39v29m17-37v43"/>',
  ],
  nekoNet: [
    'nagi-signal',
    16,
    points(shimmer, [
      [684, 99, 0.9],
      [676, 71, 0.52],
      [604, 38, 0.85],
      [340, 102, 0.6],
      [446, 62, 0.64],
    ]) + '<path d="M291 181h5v4h-5zM411 176h8v4h-8zM718 192h4v5h-4zM809 149h6v4h-6z"/>',
  ],
  yoru: [
    'nagi-night',
    15,
    '<g transform="rotate(-4 500 150)"><path d="M415 133h22v25h-22zm60 0h22v25h-22zm30 0h22v25h-22zm90 0h12v25h-12zm45 0h24v25h-24z"/></g>',
  ],
  koi: [
    'nagi-rise',
    16,
    '<g fill="none" stroke="black" stroke-width="1.7"><circle cx="604" cy="40" r="5"/><circle cx="617" cy="27" r="2.8"/><circle cx="599" cy="25" r="1.7"/><circle cx="627" cy="37" r="2"/></g>',
  ],
}
export const coverEffects =
  ':root{' +
  Object.entries(effects)
    .map(([id, [name, duration, content]]) => {
      const image =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
        (id === 'torii' ? 840 : 820) +
        ' 240">' +
        content +
        '</svg>'
      return (
        '--n-drift-' +
        id +
        ':url("data:image/svg+xml;base64,' +
        btoa(image) +
        '");--n-loop-' +
        id +
        ':' +
        name +
        ' ' +
        duration +
        's ease-in-out infinite;'
      )
    })
    .join('') +
  '}'
