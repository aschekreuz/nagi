// A monochrome stencil. Colour comes from the current palette, including custom
// schemes. The two silhouettes are cut out of the sun, not painted over it.
const pines = [
  [639, 170, 0.42],
  [647, 168, 0.6],
  [662, 166, 0.53],
  [667, 170, 0.42],
  [679, 164, 1],
  [690, 160, 0.76],
  [700, 161, 0.56],
  [711, 163, 0.7],
  [727, 158, 1.3],
  [741, 152, 1.54],
  [754, 150, 1],
  [763, 146, 1.75],
  [776, 143, 1.27],
  [788, 149, 1.48],
  [800, 153, 1.3],
  [810, 152, 2.1],
  [823, 153, 1.7],
  [839, 149, 2.1],
  [854, 149, 1.3],
]
const stencil = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 240">
<defs>
<path id="pine" d="M-1 0v-7l-10 1 7-6-4 1 6-7-5 2 6-8-4 1 5-12 4 11-2-1 5 8-4-1 5 7-5-2 7 6-9-1v8z"/>
<path id="bird" d="M0 0q8 0 12 4 4-6 14-7-10 4-13 11Q10 3 0 0Z"/>
<mask id="bay">
<path fill="white" d="M0 0h840v240H0z"/>
<path d="M382 160h99l-20 1-32 1zm142-6h115l-20 2h-52zm65-29 121 2H564zM403 82l92-1 12 2zM497 89h-64l-12 2z"/>
<use href="#bird" transform="translate(469 70) scale(.8)"/>
<use href="#bird" transform="translate(498 61) scale(.54)"/>
<path d="M534 99q35 9 73 0l-3 6q-31 6-67 0zm5 13h63v3h-63zM551 104h4l-3 61h-6zm35 0h4l5 63h-6zm-18 1h5v9h-5z"/>
<path d="M512 168l27-5 6-5 9 2 14-4 8 2 6-1 14 2 7 3 13-1 7 4 18 2 11-4 23-5 5-4 13 3 14-2 31-10 24-7 12-4 66 8v100H799l-68-35-33-2-3-4-45 2-36-7 19-4 33-1-18-6-31 2-43-4 39-2-13-3-32-1-29-4-42-2z"/>
${pines.map(([x, y, k]) => `<use href="#pine" transform="translate(${x} ${y}) scale(${k})"/>`).join('')}
</mask>
</defs>
<g mask="url(#bay)">
<g opacity=".23" fill="none" stroke="black" stroke-width=".8">
<circle cx="509" cy="116" r="95"/><circle cx="509" cy="116" r="102" stroke-dasharray="1 5"/>
<path d="M128 130Q388 123 586 50T871 24M274 153Q410 125 580 78T862 54"/>
</g>
<circle cx="509" cy="116" r="78"/>
<path fill-opacity=".12" d="M55 175q93-11 184-48t137-2l34 13 72-3 57 19q53-49 140-48l53-23q49-20 108-25v144H183z"/>
<path fill-opacity=".18" d="M0 202q112-42 166-39c80 4 92-17 172-10s126 2 173 4c95-2 197-39 329-61v140H141z"/>
<path fill-opacity=".28" d="M458 179q60-21 118-29c119-20 171-47 264-29v119H0q101-20 207-29t251-32"/>
<path fill-opacity=".3" d="M840 123v117H636q178-52-54-67l-72-6z"/>
<path fill-opacity=".86" d="M453 165h96l-28 3h-50zm-15 7h115l-4 2h-66zm22 6h64l12 2h-56zm4 8h69l-46 2zm27 6h57l-22 2h-21zm-31 6h60l-10 2h-22zm24 7h31l-3 2h-12zm14 7h35l-23 2z"/>
<path fill-opacity=".12" d="M13 186q118-22 192-6t189 2l40-1-44 4 62 3-36 4-60 2 68 3-11 4-85 4 33 3 67 5 34 8 80 7 55 12H0z"/>
</g>
<g fill="none" stroke="black" stroke-linecap="round">
<path opacity=".6" d="M25 168Q134 145 241 166T423 179M111 196q77-16 132-3t84 0M573 211h34m-204-43h26m-24 3h36m-136 43h45m235 13h22m34-43h44M299 106h75l-25 3h44M639 74h113l-22 4h54"/>
<path opacity=".65" d="M401 50h12m-6-6v12m232-21h7m-3.5-3.5v7M263 94h8m-4-4v8m473-30h12m-6-6v12"/>
</g>
<use href="#bird" transform="translate(421 54) scale(1.15)"/>
<use href="#bird" transform="translate(377 74) scale(.68)"/>
<use href="#bird" transform="translate(446 41) scale(.55)"/>
</svg>`
// Kept in the shared stylesheet. No remote asset request or per-user SVG.
export const horizon = ':root{--n-horizon:url("data:image/svg+xml;base64,' + btoa(stencil) + '")}'
