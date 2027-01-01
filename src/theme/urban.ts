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

// Neko Net. Only the cat and parapet use full ink. Three receding planes
// of buildings leave a quiet area behind the profile name on the left.
const cat =
  'M474 201Q473 195 480 193L487 192Q492 178 487 152Q483 144 485 131L480 137Q480 121 489 104L493 93L477 89L473 82L466 75Q465 73 468 72L476 68L480 57L488 50L486 29Q486 25 490 28L506 43L515 44Q528 26 536 24L534 54Q545 67 538 86L545 79L540 99C566 117 609 132 609 178Q608 209 580 207L491 205L490 201Z'
const tail =
  'M578 192C646 212 688 171 660 142C642 123 606 126 606 91C605 65 628 49 651 55C662 58 658 70 649 68C626 64 615 91 635 104C650 114 675 117 685 141C706 191 658 234 577 207Z'
const windows = (x: number, y: number, cols: number, rows: number, dx: number, dy: number) =>
  boxes(cols * rows, (i) =>
    (i * 13 + x) % 7 < 3
      ? ''
      : box(x + (i % cols) * dx, y + Math.floor(i / cols) * dy, dx * 0.54, dy * 0.43),
  )
const skyline = (n: number, step: number, top: number) =>
  boxes(n, (i) => box(28 + i * step, top + ((i * 19 + i * i * 31) % 49), step + 1, 120))
const roofs = `<g opacity=".16">${skyline(48, 17, 134)}</g>
<g opacity=".28">${skyline(32, 26, 159)}</g>
<g opacity=".46">${cut(
  'windows',
  windows(283, 154, 5, 8, 7, 9) +
    windows(345, 180, 4, 7, 11, 8) +
    windows(410, 163, 4, 7, 7, 12) +
    windows(677, 170, 7, 8, 8, 10) +
    windows(798, 141, 3, 7, 8, 10),
  '<path d="M239 240V183H275V142H286V134H309V142H319V215H340V172H390V198H405V154H438V240ZM668 240V165H680V156H712V165H731V209H789V132H820V240Z"/>',
)}
${stroke('M298 140V85M284 97H310M289 103H307M291 91H312M418 160V121M411 128H429M688 163V138M710 162V138M679 141H730M693 141V163M781 152H808V122', 2)}</g>`
// Hand-cut katakana ネコ on a narrow shop sign.
const shop = `<g transform="translate(736 80)">${stroke('M-4 0H43M-4 81H43M3 73V160M35 73V160', 3, 0.55)}
${cut('neon', '<path d="M16 7L26 11L24 15L14 11ZM7 16H31V20L23 27L23 40H18V30L8 36L5 32L24 21H7ZM26 27L35 33L32 37L24 31ZM7 48H31V70H7V65H26V53H7Z"/>', rect(0, 0, 39, 80, 2))}</g>`
const wire =
  'M-10 30Q245 171 398 42M84-8Q260 143 398 60M398 42Q607 143 855 23M398 58Q571 161 856 46'
const glow = '<circle cx="488" cy="104" r="95"/>'
export const nekoNet = frame(`
<g opacity=".33">${glow}</g>
<g opacity=".29">${crest(374, -10, 4.75)}</g>
${cut(
  'roofline',
  glow + '<path d="' + cat + tail + '" stroke="black" stroke-width="10"/>',
  roofs +
    '<g opacity=".64">' +
    stroke(wire, 2) +
    stroke('M384 87L387 26M398 124V12M410 67V37M370 37H427M370 55H420', 3) +
    '</g>' +
    shop,
)}
<path d="M382 28H391V240H382ZM395 18H400V240H395ZM372 37H421V42H372ZM369 54H421V58H369ZM714 181L820 165V240H714Z" opacity=".52"/>
${stroke('M236-12Q328 90 393 42M312-15Q353 47 393 42M689 9L711 9L720 18H815M688 16H701L712 27H784', 1.8, 0.4)}
<path opacity=".7" d="M269 239L462 198H626L787 233V240Z"/>
${cut(
  'fur',
  '<path d="M484 61L497 57Q489 71 484 61ZM517 48L532 31L527 53L526 44ZM495 92Q506 92 520 80Q511 96 492 99ZM505 135Q513 154 505 181L505 194L516 195L520 199L493 198Q493 193 500 192Q504 158 505 135ZM596 155Q554 126 541 167Q532 185 549 197Q519 182 551 147Q572 129 596 155ZM519 196Q532 185 541 197Q530 194 519 196ZM539 106Q563 125 576 132Q550 125 539 106Z"/>' +
    stroke('M651 117L644 127M662 122L656 133M674 132L666 138M618 74L627 81M614 80L623 88', 3, 0.64),
  '<path d="' + tail + '"/><path d="' + cat + '"/>',
)}
${stroke('M485 78Q462 72 445 80M485 81Q467 80 451 90M484 82L463 95', 1.8)}
<path d="M488 59L491 59L489 65Z"/>
${stroke('M337 213H680V224H339M669 224V240M344 231H591M623 231H685', 3)}
${cut('edge', rect(439, 207, 128, 2), '<path d="M331 201H628L657 207H691V217H331Z"/>')}
${use('star', 316, 52, 0.9)}${use('star', 701, 82, 0.95)}${use('star', 583, 31, 0.7)}
${use('star', 449, 42, 0.75)}${use('pixel', 339, 127, 0.56)}${use('pixel', 688, 47, 0.65)}
<g opacity=".62">${rect(663, 81, 4, 4)}${rect(571, 55, 3, 3)}${rect(635, 25, 4, 4)}${rect(280, 62, 4, 4)}${rect(715, 111, 4, 4)}${rect(332, 40, 4, 4)}</g>`)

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
