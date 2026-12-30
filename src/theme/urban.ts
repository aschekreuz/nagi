// All four panoramas are alpha stencils. Lettering is outlined here so the
// silhouettes are identical without a Japanese font or external SVG resources.
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')
const stroke = (d: string, w = 1, a = 1) =>
  '<path fill="none" stroke="black" stroke-width="' + w + '" opacity="' + a + '" d="' + d + '"/>'
const rect = (x: number, y: number, w: number, h: number, r = 0) =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"/>'
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h-${w}Z`
const boxes = (n: number, draw: (i: number) => string) => '<path d="' + repeat(n, draw) + '"/>'
const use = (id: string, x: number, y: number, s = 1) =>
  '<use href="#' + id + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"/>'
const frame = (art: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 240">
<defs>
<path id="star" d="M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8Z"/>
<path id="pixel" d="M-2-6H2V-2H6V2H2V6H-2V2H-6V-2H-2Z"/>
<path id="cloud" d="M0 0h57a11 11 0 0 0-13-9 19 19 0 0 0-35 0A10 10 0 0 0 0 0Zm-36 3H86v2H-36Zm49 6h63v1H13Z"/>

</defs>${art}</svg>`
const cut = (id: string, holes: string, body: string) =>
  `<mask id="${id}"><path fill="white" d="M-200-200H820V240H-200Z"/>${holes}</mask><g mask="url(#${id})">${body}</g>`
// Hand-drawn katakana: ナギ
const nagi =
  '<path d="M0 9H12V0H18V9H27V14H17Q16 24 7 30L3 26Q11 21 12 14H0ZM32 6L41 5 40 0H46L47 4 55 3 56 8 48 9 49 14 59 13 60 18 50 19 52 29 46 30 44 20 32 22 31 17 43 15 42 10 33 11ZM54-3H57L59 2H56ZM59-4H62L64 1H61Z"/>'
const levels = repeat(43, (i) => {
  const x = 111 + i * 17,
    h = 5 + Math.floor(31 * (1 + Math.sin(i * 4.6)) * (0.62 + 0.34 * Math.cos(i * 2.1)))
  return 'M' + x + ' ' + (135 - h) + 'v' + 2 * h
})
const tape = `<g transform="translate(410 93) rotate(-8 103 60)">
${cut(
  'shell',
  rect(8, 8, 191, 85, 8) +
    rect(37, 109, 130, 10, 4) +
    '<path d="M16 101H190L199 126H7Z"/>' +
    [5, 202].map((x) => '<circle cx="' + x + '" cy="118" r="2"/>').join(''),
  rect(0, 0, 207, 125, 10),
)}
${cut('label', rect(23, 37, 161, 41, 21) + '<g transform="translate(76 15) scale(.54)">' + nagi + '</g>' + stroke('M16 24H65M130 24H190M12 82H194M12 86H194', 2) + rect(19, 15, 19, 6), rect(11, 11, 185, 79, 6))}
${[46, 161].map((x) => `<g transform="translate(${x} 57)">${stroke('M-15 0a15 15 0 1 0 30 0a15 15 0 1 0-30 0', 3)}${repeat(8, (i) => '<path transform="rotate(' + 45 * i + ')" d="M-2 9H2V14H-2Z"/>')}</g>`).join('')}
${stroke('M75 57H131M96 53V61M110 53V61', 2, 0.6)}
${cut('base', '<circle cx="42" cy="115" r="4"/><circle cx="163" cy="115" r="4"/>' + rect(63, 110, 10, 6, 2) + rect(133, 110, 10, 6, 2), '<path opacity=".75" d="M23 103H184L191 123H16Z"/>')}
</g>`
export const radio = frame(`
<g opacity=".25">${stroke('M45 135H820M262 188Q501-65 828 64M140 58Q396 224 809 133')}${stroke(levels, 5, 0.8)}</g>
${cut('moon', '<circle cx="532" cy="119" r="89"/>' + rect(426, 61, 170, 4) + rect(471, 70, 178, 2), '<circle cx="510" cy="107" r="94" opacity=".62"/>')}
${stroke('M372 152A142 126 0 0 1 648 122', 13, 0.9)}
${stroke('M365 155A150 134 0 0 1 655 124M377 152A137 121 0 0 1 643 122', 2)}
${[0, 1].map((i) => `<g transform="translate(${i ? 644 : 371} ${i ? 118 : 150}) rotate(${i ? 8 : -20}) scale(${i ? -1 : 1} 1)">${rect(-17, -22, 20, 56, 9)}${rect(6, -30, 20, 70, 6)}${stroke('M-9-13V19', 2, 0.4)}</g>`).join('')}
${stroke('M382 183C386 227 454 224 415 198S307 203 236 232M642 153C639 220 787 137 765 186S626 188 683 214Q733 234 850 189', 3)}
${tape}
<g opacity=".65">${use('star', 672, 54)}${use('star', 355, 76, 0.6)}${use('star', 687, 45, 0.5)}
${stroke('M244 201h119m-48 6h58m276-98h103m-39 5h88')}</g>
<g transform="translate(709 59) skewX(-8)">${nagi}</g>
<g opacity=".48">${boxes(15, (i) => box(709 + i * 4, 93, (i % 3) + 1, 8))}</g>
`)

// A CRT with a pixel cat, a paper streamer, chat window and an ema plaque.
const cat = [
  '1100000000011',
  '1110000000111',
  '1111111111111',
  '1111111111111',
  '1100111110011',
  '1100111110011',
  '1111101011111',
  '0111111111110',
  '0001111111000',
]
const glyph = boxes(cat.length, (j) =>
  [...cat[j].matchAll(/1+/g)]
    .map((m) => box(471 + 6 * m.index, 76 + j * 6, 6 * m[0].length, 6))
    .join(''),
)
const screen = `<path d="M429 55Q433 45 445 45H578Q591 46 592 56Q597 107 592 151Q591 160 577 161H445Q429 161 429 147Q423 100 429 55Z"/>`
export const nekoNet = frame(`
<g opacity=".25">${stroke('M72 92H820M150 183H820M307 169L157 240M417 169L368 240M626 169L676 240M720 169L811 240')}
${boxes(4, (i) => box(144, 185 + i * i * 5, 680, 1))}${boxes(20, (i) => box(269 + i * 26, 30 + ((i * 37) % 123), 4, 4))}</g>
<g opacity=".46">${use('cloud', 292, 60, 1.15)}${use('cloud', 698, 151, 1.5)}</g>
${stroke('M202-18Q320 89 466 25M580-12Q671 68 832 22', 3, 0.66)}
${[354, 678, 761].map((x, i) => `<path transform="translate(${x} ${[47, 31, 37][i]}) rotate(${[-7, 6, 8][i]})" d="M0 0H5V17H18L11 36H21L7 60 10 44H-1L5 26H-6Z"/>`).join('')}
<path opacity=".5" d="M418 48L445 25H618L649 44V155L622 191H592V49Z"/>
${cut('crt', screen + stroke('M442 175h71m63 0h12', 5) + rect(540, 172, 23, 4, 2), rect(408, 33, 206, 159, 13))}
${stroke('M621 64v58m7-62v58m7-63v58', 3, 0.65)}
${cut('phosphor', glyph, '<g opacity=".17">' + boxes(26, (i) => box(436, 54 + 4 * i, 149, 2)) + '</g>')}
${glyph}
${stroke('M466 68H453V81M554 68H567V81M466 139H453V126M554 139H567V126', 2)}
${use('pixel', 483, 61, 0.55)}${use('pixel', 563, 99, 0.6)}
<path d="M474 196H565L571 205H468Z M424 208H609L622 222H405Z"/>
${stroke('M409 226H619', 3, 0.5)}
<path fill-rule="evenodd" d="M568 119L604 153 588 154 599 174 588 180 578 159 567 171ZM572 129L594 149H582L593 172 590 173 579 151 572 158Z"/>
<g transform="translate(640 102) rotate(8)">${cut('ema', '<circle cx="28" cy="10" r="4"/><g transform="translate(10 26) scale(.57)">' + nagi + '</g>', '<path d="M0 15L28 0 56 15V54H0Z"/>')}</g>
${stroke('M668 117Q635 28 666 88T693 34', 2)}
<g transform="translate(307 114)">${stroke('M0 0H87V46H69V58L53 46H0ZM0 10H87', 2)}<path d="M43 41L26 25V17H37L43 23 49 17H60V25Z"/></g>
${stroke('M648 209q89 27 92-10t90-14M184 142h114', 2, 0.5)}`)

// Late train, a hand-lettered ヨル sign and a moon behind utility wires.
const city = boxes(38, (i) => box(i * 23, 99 + ((i * 43) % 64), 24, 141))
const cars = repeat(
  3,
  (
    i,
  ) => `<g transform="translate(${163 + 227 * i} 122)">${cut('car' + i, rect(4, 10, 214, 28, 4) + rect(88, 2, 41, 5, 1) + stroke('M0 47H224M0 51H224', 2), rect(0, 0, 223, 63, 8))}
${boxes(7, (j) => box(20 + j * 30, 8, 5, 35))}${stroke('M49 8V63M78 8V63M139 8V63M168 8V63', 2)}${rect(65, -5, 90, 5, 2)}</g>`,
)
export const yoru = frame(`
<g opacity=".23">${city}</g>
<g opacity=".46">${boxes(62, (i) => box(100 + ((i * 73) % 720), 119 + ((i * 19) % 48), 3 + (i % 4), 2))}</g><g opacity=".15" transform="translate(25 21)">${city}</g>
${cut('night', '<path d="M320 132L690 106V240H320Z"/>' + stroke('M284 91h344m-98-7h199m-194-5h151', 2) + '<g transform="translate(460 47) skewX(-10)"><path d="M0 0H43V49H0V40H33V29H5V20H33V9H0ZM62 2H72V20Q72 39 56 50L50 42Q62 32 62 18ZM78-2H88V35L105 17 111 23Q99 41 78 51Z"/></g>', '<circle cx="511" cy="106" r="94" opacity=".86"/>')}
<g opacity=".86" transform="rotate(-4 500 150)">${cars}
<path d="M0 188H820V199H0ZM318 201H348V257H318ZM653 201H679V257H653Z"/>
${stroke('M0 204H820M0 211H820M382 124L418 95H463L438 122M403 95H481M675 122L705 94H760', 3)}
</g>
${stroke('M0 4Q245 85 369 40T699 66L832 37M121 16Q321 84 420 26T689 56Q762 71 826 14M691 29Q552 5 406 36T44 75', 1.5, 0.57)}
${[359, 698].map((x) => `<g transform="translate(${x} 5)">${rect(0, 0, 6, 242)}${stroke('M-29 25H37M-22 33H28M-22 17V33M23 17V33M-34 74H33', 3)}${rect(9, 41, 17, 29, 3)}</g>`).join('')}
${use('star', 625, 41)}${use('star', 654, 84, 0.5)}${use('star', 423, 74, 0.75)}
<g opacity=".36">${stroke('M0 240L386 212M260 244L472 210M486 245L533 208M720 242L648 197', 5)}</g>`)

// A koi swims past 水. The scales, gills and type are all negative space.
const scales = repeat(6, (i) =>
  repeat(3, (j) => `M${480 - i * 14} ${68 + j * 15 + i * 4}q-14 4-6 17`),
)
export const koi = frame(`
<g fill="none" stroke="black" opacity=".26" transform="rotate(-11 530 124)">
<ellipse cx="530" cy="124" rx="241" ry="86"/><ellipse cx="530" cy="124" rx="255" ry="91"/>
<ellipse cx="530" cy="124" rx="185" ry="73" stroke-width="3" stroke-dasharray="1 6"/>
<ellipse cx="530" cy="124" rx="340" ry="100"/></g>
<g transform="translate(613 122) rotate(5)">${cut('water', '<path d="M-6-69L9-64 6-28Q22-2 61 28L45 36Q19 14 6-9V45Q6 66-19 63L-29 49  -9 51Q-6 50-6 42ZM-61-25L-19-29 -12-23Q-21 15-60 38L-66 31Q-38 10-31-15L-60-11ZM44-51L58-41 20-15 15-21Z"/>', '<circle r="84" opacity=".51"/>')}</g>
<g transform="translate(30 -12) rotate(-5 457 119)">
<path opacity=".66" d="M434 82Q445 31 386 24L403 48 388 47Q397 65 434 82ZM468 114Q411 174 470 166L459 173Q488 178 494 106Z"/>
${cut('fish', '<circle cx="503" cy="77" r="8"/>' + stroke('M481 57Q465 94 503 107M490 57Q475 93 506 103', 2.8) + stroke(scales, 2.4) + '<path d="M499 54Q494 83 484 79L480 60ZM443 60Q460 68 443 84T414 76ZM375 140Q385 147 373 155L360 147Z"/>', '<path d="M523 75C503 34 391 40 354 141Q345 167 316 175Q255 125 206 156Q240 159 252 185L271 183Q257 201 239 219Q275 211 308 185C385 207 385 128 467 117Q531 110 523 75Z"/>')}
<circle cx="504" cy="78" r="4"/>
${stroke('M517 89Q538 92 540 74M517 93Q549 108 549 82M298 178Q247 132 189 142M302 187Q263 194 247 212', 2.2)}
</g>
<path opacity=".53" d="M416 112Q420 142 450 136L438 142Q411 146 397 134Z"/>
${repeat(25, (i) => rect(614 + ((i * 31) % 201), 34 + ((i * 43) % 166), 2 + (i % 6), 2 + (i % 6)))}
${stroke('M258 200h151m-60 6h50M592 207h116m-7-5h103M351 35h86m240 38h108', 2, 0.4)}
${use('pixel', 606, 19, 0.6)}${use('pixel', 705, 108, 1.5)}${use('star', 389, 41)}
`)
