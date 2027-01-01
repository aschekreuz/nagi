// Run with Node 24, passing the icons directory of nagi-assets.
import { shio, strokeAttrs, render } from '../src/theme/shio.ts'
import { matsuri } from '../src/theme/matsuri.ts'
import { yomi } from '../src/theme/yomi.ts'
import { kiriko } from '../src/theme/kiriko.ts'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const out = process.argv[2]
if (!out) throw new Error('Expected an output directory')
const palette = {
  kiriko: ['#c2dbfa', '#81d4cd', '#d2bcf0'],
  shio: ['#bbd4ff', '#95ddd0', '#e6e7ff'],
  matsuri: ['#ffacb9', '#ffc998', '#91d6c6'],
  yomi: ['#f5cb8e', '#ff8278', '#b1c8ca'],
}
for (const [name, art] of Object.entries({ shio, matsuri, yomi, kiriko })) {
  const keys = Object.keys(shio)
  const colors = palette[name]
  mkdirSync(join(out, name), { recursive: true })
  let sprite = '<svg xmlns="http://www.w3.org/2000/svg">\n'
  const h = 108 + Math.ceil(keys.length / 9) * 108
  let preview = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${h}" viewBox="0 0 1080 ${h}"><rect width="1080" height="${h}" rx="34" fill="#191720"/><g font-family="monospace" font-weight="bold" font-size="23" letter-spacing="1.5"><text x="42" y="55" fill="#fff1de">NAGI   /   ${name.toUpperCase()}</text><text x="1036" y="55" text-anchor="end" font-size="16" fill="${colors[2]}">${keys.length} ICONS    ·    24 × 24</text></g><path d="M42 84H1038" stroke="#fff" stroke-opacity=".15"/>\n`
  keys.forEach((id, i) => {
    writeFileSync(join(out, name, id + '.svg'), render(art, id) + '\n')
    sprite +=
      '<symbol id="' +
      id +
      '" viewBox="0 0 24 24"><g ' +
      strokeAttrs +
      '>' +
      art[id] +
      '</g></symbol>\n'
    const x = 76 + (i % 9) * 116,
      y = 137 + Math.floor(i / 9) * 108,
      color = colors[Math.floor(i / 27) % 3]
    preview += `<g transform="translate(${x} ${y})"><g color="${color}" ${strokeAttrs} transform="translate(-22 -22) scale(1.8333)">${art[id]}</g><text y="43" text-anchor="middle" font-family="monospace" font-size="13" fill="#e3dae0">${id}</text></g>\n`
  })
  writeFileSync(join(out, name + '.svg'), sprite + '</svg>\n')
  writeFileSync(
    join(out, (name === 'shio' ? '' : name + '-') + 'preview.svg'),
    preview + '</svg>\n',
  )
}
