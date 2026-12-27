// One self-contained illustration for both the offline editor and Shikimori.
// The coin, bevel and star share an origin. Only the front face is foreshortened.
const gradient = (id: string, colors: string, angle = 0) => {
  const stops = colors.split(' ')
  return `<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)">
${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(3)}" stop-color="#${c}"/>`).join('')}
</linearGradient>`
}
const points = Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5
  const r = i % 2 ? 25 : 52
  return `${(r * Math.sin(a)).toFixed(2)},${(-r * Math.cos(a)).toFixed(2)}`
})
const facets = [
  'fffbea',
  'ffc08a',
  'fff8dc',
  'ffb1a3',
  'ffe4be',
  'fa9b89',
  'ffe0bc',
  'fff5cc',
  'ffc188',
  'ffffff',
]
const glints = [
  [82, 143, 4],
  [144, 82, 7],
  [198, 155, 2],
  [261, 44, 3],
  [293, 180, 8],
  [331, 84, 5],
  [357, 19, 2],
  [486, 173, 3],
  [518, 58, 11],
  [558, 145, 5],
  [574, 95, 2],
  [203, 30, 2],
  [239, 110, 4],
  [49, 61, 2],
  [180, 189, 3],
]
const medal = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 220">
<defs>
${gradient('edge', '4c3a84 dca4ff 8359a4 583e91 fbb0bc ffd6b2 803d73', 57)}
${gradient('silver', 'd3faff ffffff e4cdff 9186ec 553b90 f1a4c9 fff8d8 d38fd1', 64)}
${gradient('bevel', '9665c3 ffffe5 9f8add 6042aa b480f2 fbd0dd ffffff', -53)}
${gradient('foil', 'ffedca ff8f89 d64e80 983881 7d539f', 78)}
${gradient('enamel', '54246b 963b83 ec6b93 fca96f', 55)}
${gradient('orbit', 'd6a9ff ffc494 ffffff bedaff', -9)}
<radialGradient id="glass" cx=".28" cy=".1" r=".92">
<stop stop-color="#fff"/><stop offset=".43" stop-color="#fff" stop-opacity=".04"/><stop offset=".88" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#ffdfef" stop-opacity=".55"/>
</radialGradient>
<radialGradient id="light"><stop stop-color="#fff"/><stop offset="1" stop-color="#feeaff" stop-opacity="0"/></radialGradient>
<path id="spark" d="M0 -1Q.06 -.05 .84 0Q.06 .05 0 1Q-.06 .05 -.84 0Q-.06 -.05 0 -1"/>
<path id="arc" d="M198 148C136 84 599 -8 591 68S239 197 198 148Z" fill="none"/>
</defs>
<g fill="none" stroke="url(#orbit)">
<circle cx="414" cy="106" r="115" opacity=".28" stroke-dasharray="1 5"/>
<circle cx="414" cy="106" r="129" opacity=".15"/>
<circle cx="414" cy="106" r="162" opacity=".1"/>
<path d="M0 204Q321 169 592 -20M60 220Q310 206 648 28" opacity=".16"/>
<use href="#arc" opacity=".32"/>
<use href="#arc" transform="rotate(-9 413 112)" opacity=".15"/>
</g>
<g fill="white">${glints.map(([x, y, r]) => `<use href="#spark" transform="translate(${x} ${y}) scale(${r})"/>`).join('')}</g>
<g transform="translate(411 106) rotate(13) scale(.91 1)">
<circle cx="8" cy="4" r="85" fill="url(#edge)" stroke="#ffdfef"/>
<circle r="85" fill="url(#silver)" stroke="#fff5ec" stroke-width="1.5"/>
<circle r="79" fill="url(#bevel)" stroke="#fff" stroke-opacity=".7"/>
<circle r="73" fill="url(#silver)" stroke="#896099"/>
<circle r="68" fill="url(#foil)" stroke="white" stroke-width="2"/>
<circle r="62" fill="url(#enamel)" stroke="#ffdab6"/>
<circle r="57" fill="none" stroke="#ffe8b5" stroke-dasharray="1 5" stroke-width="3"/>
<polygon points="${points.join(' ')}" fill="#973955" stroke="#8b3351" stroke-width="5" stroke-linejoin="round" transform="translate(1 5)"/>
<polygon points="${points.join(' ')}" fill="#ffd8a9" stroke="#fff1d2" stroke-width="4" stroke-linejoin="round"/>
${points.map((p, i) => `<path d="M0 0L${p} ${points[(i + 1) % 10]}Z" fill="#${facets[i]}"/>`).join('')}
<circle r="85" fill="url(#glass)"/>
<path d="M-83 15A84 84 0 0 1 77 -35Q51 -45 15 -20T-83 15" fill="white" opacity=".14"/>
</g>
<g fill="white">
<circle cx="353" cy="54" r="30" fill="url(#light)"/><use href="#spark" transform="translate(353 54) scale(23)"/>
<circle cx="465" cy="172" r="21" fill="url(#light)"/><use href="#spark" transform="translate(465 172) scale(15)"/>
<circle cx="254" cy="82" r="3" fill="url(#silver)"/><circle cx="542" cy="111" r="5" fill="url(#silver)"/>
</g>
</svg>`
export const trophy = ':root{--n-trophy:url("data:image/svg+xml;base64,' + btoa(medal) + '")}'
