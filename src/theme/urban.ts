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

// The three cuts of the Nagi mark, clipped to its original 48-unit disc.
const crest = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><clipPath id="disc"><circle cx="24" cy="24" r="20"/></clipPath><g clip-path="url(#disc)"><path d="M0 0H48V21H34L25 12L12 25H0ZM0 30H14L25 19L32 26H48V33H29L25 29L17 37H0ZM0 42H19L25 36L27 38H48V48H0Z"/></g></g>`

// Nagi at the terminal. The locks, headset, ahoge and scarf share the
// mascot's silhouette. Negative shapes leave the profile colour visible.
const neko = `<g transform="translate(412 10) scale(.8)" stroke-linejoin="round" stroke-linecap="round">
<path mask="url(#face)" fill-rule="evenodd" d="M40 95Q15 35 26 25Q33 18 89 34Q107 25 126 26Q105-3 72 16C84-9 141-10 139 27L148 29Q187-5 193 9Q210 39 212 70L233 91L232 126L225 119L216 147L208 139L196 151L224 156L215 177L208 178L212 199L183 187L174 197H59L65 181L55 161L70 156Q53 157 45 147L48 172Q23 169 19 145L10 159Q-3 139 23 119L4 117L29 98ZM36 87Q22 28 31 29Q44 26 81 39L52 62ZM155 32Q185 5 188 14Q201 38 205 63L181 45ZM132 31Q127 12 96 10Q125-2 132 31Z"/>
<path opacity=".36" d="M34 38L72 43L53 64L45 80ZM164 33L186 22L199 57Z"/>
<mask id="face"><path fill="white" d="M0 0H240V207H0Z"/><path d="M22 114L38 102L57 65L92 39Q118 25 144 36Q182 46 226 94L227 112L207 88L218 109L213 131L205 121L191 139L201 112L196 89L181 84L163 57L177 96L163 89Q163 102 146 117Q151 73 137 60Q130 84 99 108L102 88L82 121L80 96L64 127L68 108Q44 122 22 114ZM14 145Q13 131 48 119L65 110L62 136L80 150L44 138L40 164L26 135ZM71 131L77 112L84 137L97 149ZM103 149L89 127L130 83L119 97L141 77L140 125Q168 105 165 96L178 104L183 93L195 99L183 128L164 145L135 147ZM60 165L143 150L131 170L120 171L125 160L80 165ZM185 151L182 133L193 126L207 141L196 156ZM177 155L156 151L143 157L166 168L178 167ZM179 171L166 178L171 193L185 180ZM194 163L203 173L214 159L201 158ZM186 155L181 162L188 169L194 161Z"/></mask>
<path d="M88 118L141 106L138 113L130 114L130 130Q116 138 110 119L96 122L102 130ZM159 103L201 91L194 104L190 102L187 115Q176 121 173 105L156 111ZM152 134L158 132L155 136ZM102 106Q112 90 132 93ZM167 86Q174 77 186 84Z"/>
${stroke('M109 138L106 142M115 137L112 141M186 121L183 125M191 119L188 123', 2)}
<path opacity=".23" d="M64 108L94 56L80 97L67 128ZM112 95L136 50L124 87ZM201 111L198 137L188 141ZM89 126L105 143L122 146L102 149ZM133 165L165 155L174 165L150 164Z"/>
<g transform="rotate(-31 185 72)">${cut('pin', rect(175, 69, 23, 6), rect(172, 66, 29, 12))}</g>
<path mask="url(#phones)" d="M35 83L44 86L61 62L46 90L59 115L36 122L24 96Z"/>
${cut('phones', '<circle cx="41" cy="101" r="10"/>', '<circle cx="41" cy="101" r="15"/>')}
</g>`
const terminal = `<path d="M390 52Q391 35 411 35H620Q637 35 637 52V168Q637 184 620 184H410Q390 184 390 163Z"/>`
export const nekoNet = frame(`
<g opacity=".36">${stroke('M100-15Q264 99 374 9M199-6Q300 73 399-16M590-5Q750 78 850-5M632-7Q730 31 795-5M0 185H820M140 205H388M234 211H370M648 200H813M286 197H404M310 186L207 240M744 186L818 240', 1.8)}${use('cloud', 265, 82, 0.85)}${use('cloud', 719, 72, 0.72)}</g>
${stroke('M156 167Q187 191 235 173C292 153 300 227 357 201C393 185 320 147 405 154M613 137C708 137 675 222 749 207C789 197 733 154 806 159', 3, 0.63)}
<path opacity=".45" d="M624 35L667 59V162L625 184Z"/>${stroke('M643 64v31m7-27v30m7-26v30', 3)}
${cut('display', rect(402, 46, 222, 116, 8) + rect(404, 171, 45, 3, 1) + rect(601, 170, 15, 5, 2) + '<circle cx="591" cy="172" r="2.6"/><path d="M412 49L460 24L596 16L618 97L596 146V164H422V126Z"/>', terminal)}
${neko}
${use('star', 428, 77, 1.05)}${use('pixel', 598, 112, 0.7)}${use('star', 604, 67, 0.7)}${use('star', 419, 95, 0.5)}
<path d="M477 187H552L559 196H470ZM425 199H603L633 217H395Z" opacity=".58"/>
${repeat(3, (i) => boxes(13, (j) => box(426 - i * 6 + j * (13 + i), 200 + 6 * i, 10 + i, 4)))}${rect(395, 220, 238, 5, 2)}
<g transform="translate(282 101) rotate(-5)">${stroke('M0 0H90V48H77L79 62L59 48H0ZM0 10H90', 3)}${rect(6, 4, 10, 3)}${rect(19, 4, 4, 3)}<path d="M31 19H42V23H47V19H58V23H62V31L46 44L28 31V23H31Z"/></g>
<g transform="translate(671 98) rotate(9)">${cut('tag', crest(5, 2, 0.97) + rect(8, 55, 42, 2), '<path d="M0 8L12 0H44L57 8V64H0Z"/>')}${stroke('M18 5Q-6-88 30-67T38 4', 2.2)}</g>
<g transform="translate(746 108) scale(.68)">${nagi}</g>
${use('pixel', 367, 83, 0.7)}${use('star', 359, 48, 1.15)}${use('star', 706, 183, 1.2)}${use('pixel', 272, 136, 0.75)}
${stroke('M262 52V72M260 61H180M255 66H221M719 83H811M197 133H270M241 140H267', 1.3, 0.55)}`)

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

// A carp curves out of the Nagi moon. Graded scales hug the spine.
const carp =
  'M367 178C430 178 426 47 528 37C565 30 608 54 601 79C591 106 545 98 516 121C474 153 449 194 365 187Z'
const scales = repeat(9, (i) => {
  const x = [411, 428, 444, 458, 471, 485, 499, 514, 529][i]
  const y = [171, 161, 146, 130, 114, 99, 87, 79, 73][i]
  const angle = [-20, -34, -47, -54, -55, -49, -38, -25, -14][i]
  const size = [0.33, 0.49, 0.59, 0.76, 0.82, 0.96, 1, 1, 0.89][i]
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">${stroke(i % 2 ? 'M0-32Q-17-24 0-16Q-17-8 0 0Q-17 8 0 16Q-17 24 0 32' : 'M0-24Q-17-16 0-8Q-17 0 0 8Q-17 16 0 24', 3.3, 0.81)}</g>`
})
const stream = `<path d="M382 180C318 168 324 110 201 138Q264 135 279 164L253 168Q282 171 312 195Q291 208 286 232C333 219 363 195 382 185ZM449 96C453 53 403 70 385 24Q436 55 472 44L461 57Q505 42 508 45Q478 57 449 96ZM512 131Q508 156 469 179Q525 175 536 146Q541 125 537 112ZM435 146Q392 118 352 139Q382 147 386 161Z"/>`
export const koi = frame(`
<g opacity=".47" fill="none" stroke="black" transform="rotate(-11 490 127)">
<ellipse cx="490" cy="127" rx="299" ry="76"/><ellipse cx="490" cy="127" rx="323" ry="93" stroke-width="1.7" stroke-dasharray="236 12 68 3 2 4"/><ellipse cx="490" cy="127" rx="262" ry="67" stroke-dasharray="3 5"/></g>
${cut('eclipse', '<path d="' + carp + '" stroke="black" stroke-width="16"/><path d="M511 117L545 104Q559 170 493 183Z"/>', '<g opacity=".46">' + crest(484, 9, 4.42) + '</g>')}
${cut('silk', stroke('M366 181Q327 177 305 157T237 135M356 184Q303 150 264 145M348 186L283 169M372 185Q319 199 303 219M360 186Q321 189 304 203M407 41Q419 54 457 65M421 46L460 57M449 74L430 57M529 120Q534 152 491 171M522 127Q511 150 499 157M386 140L421 151', 2.5), '<g opacity=".79">' + stream + '</g>')}
${cut('nishiki', scales + stroke('M548 49Q526 91 565 99M545 93Q549 103 554 103', 4.2) + '<path opacity=".47" d="M425 125Q448 149 473 135T496 177L398 199ZM482 51Q497 96 513 74T537 52L564 21ZM532 118Q484 60 461 131Q500 110 511 134ZM562 26Q545 62 579 53L610 65Z"/><circle cx="572" cy="64" r="10"/><path d="M584 85Q592 79 605 78L603 85Z"/>', '<path d="' + carp + '"/>')}
<circle cx="573" cy="64" r="5.6"/><circle cx="561" cy="76" r="1.75" opacity=".58"/>
${stroke('M591 73C617 85 654 54 628 49M591 88C630 116 657 63 680 89M370 177C324 156 339 94 225 116M365 194Q288 250 235 215', 2.6)}
${stroke('M333 73H405M299 78H387M629 199H768M587 207H649M228 176H277M701 129H812', 2, 0.52)}
${use('star', 354, 77, 1.7)}${use('star', 659, 157, 1.7)}${use('star', 733, 77, 0.9)}${use('star', 685, 144, 0.53)}${use('pixel', 321, 56, 0.85)}${use('pixel', 708, 108, 1)}
${repeat(27, (i) => rect(619 + ((i * 49) % 160), 30 + ((i * 57) % 161), 2 + (i % 4), 2 + (i % 4), 0))}
<g transform="translate(626 160) scale(.58)">${nagi}</g>`)
