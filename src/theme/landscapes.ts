import { torii } from './horizon.ts'
import { fuji } from './sumi.ts'
import type { Settings } from './model.ts'

// A breaking wave in the manner of a woodblock print, with the negative
// space between the crests cut out of the ink.
const coast = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 240">
<defs>
  <linearGradient id="sea" x2="0" y2="1"><stop stop-opacity=".93"/><stop offset="1" stop-opacity=".4"/></linearGradient>
  <mask id="spray">
    <path fill="white" d="M0 0h820v240H0z"/>
    <g fill="none" stroke="black" stroke-linecap="round">
      <path stroke-width="4" d="M215 225Q365 237 418 120C452 48 513 15 568 77M310 222Q395 212 433 119Q452 75 487 61M362 226C458 205 427 85 519 79"/>
      <path stroke-width="2.5" d="M303 195Q363 188 404 118Q449 42 490 43M424 183Q440 156 449 125T488 79M426 216Q458 195 461 160T493 95M447 227Q488 189 478 146M487 122C483 192 536 189 567 167M239 204Q338 216 385 146"/>
      <path stroke-width="6" d="M478 210Q514 219 561 197C639 162 646 123 715 136M520 224C605 217 639 149 722 153M635 207Q684 182 730 198T820 151"/>
      <path stroke-width="2" d="M546 231C640 212 660 148 752 169M497 197Q548 207 618 147M578 231Q636 198 685 185M413 205Q380 228 336 233"/>
    </g>
  </mask>
  <path id="drop" d="M0 0Q1-7 11-9 7-6 6-1T0 0Z"/>
</defs>
<g opacity=".3">
 <path d="M49 157q73-39 121-26l56-25 56 18 29-11 45 23 50-8-21 35H49ZM597 130l56-36 27 4 20-17 21 6 48-22 51 12v62H587Z"/>
 <path d="M120 78q32 0 59-14t58 1q20-16 39-3t64 12L237 78Zm104 7 173-3-33 4zm324-63q19 3 33-6t43 2l69 6-110 2z"/>
</g>
<path fill="url(#sea)" mask="url(#spray)" d="M0 205q134 9 205-10C337 187 350 154 401 84Q457 7 524 37C555 44 581 74 568 107Q536 69 512 98C479 141 509 198 567 165Q633 126 664 116Q731 100 770 137l50-32v135H0Z"/>
<path d="M399 87q16-48 47-49l-9-4q17-11 36-4l-6-7q17-7 39 6l-4-8q15 0 31 17 14-1 26 14l-12-5q23 13 26 33l-12-10q18 17 11 38l-4-10-4 16q-4-21-25-17l9-7q-19-6-27 6 6-18 20-16-14-12-34-6l8-7q-25-3-42 11l4-9q-26 9-40 35l3-16-21 20 10-24-41 22z"/>
<path opacity=".94" d="M556 170q17-15 32-15l-8-3 33-15-5-2q31-24 59-21l-3-4q15-5 34 3l-4-5q27 1 34 13l28 4-13 5q27 11 23 31l-12-15-7 5-6-15-11 8q-18-21-44-15l9-7q-41 7-69 25l5-10z"/>
<g opacity=".63">
 <use href="#drop" transform="translate(409 53)"/><use href="#drop" transform="translate(385 71) scale(.6)"/>
 <use href="#drop" transform="translate(524 13) rotate(75)"/><use href="#drop" transform="translate(569 46) rotate(95) scale(.8)"/>
 <use href="#drop" transform="translate(577 115) rotate(118)"/><use href="#drop" transform="translate(546 101) rotate(166) scale(.55)"/>
 <circle cx="438" cy="27" r="3"/><circle cx="448" cy="19" r="1.6"/><circle cx="536" cy="26" r="2.4"/><circle cx="565" cy="35" r="2"/><circle cx="589" cy="80" r="3.2"/><circle cx="588" cy="92" r="1.7"/><circle cx="553" cy="112" r="3"/><circle cx="547" cy="120" r="1.5"/><circle cx="522" cy="104" r="2.7"/><circle cx="664" cy="99" r="2.3"/>
</g>
<path d="M595 92q24 3 48-5l-7 7-32 4zm19-3 4-38 1 37zm7-1-1-33 18 30Z"/>
<path fill="none" opacity=".6" stroke="black" stroke-width="1.6" d="M103 171h185m47-70h53m183 33h29m40-58q13-5 19 2 7-10 16-9m-54-7q8-3 11 0 7-6 12-6"/>
</svg>`

// A pagoda above cedar-covered hills. The eaves and balcony railings
// become progressively wider at each floor.
const skyline = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 240">
<defs>
  <linearGradient id="mist" x2="0" y2="1"><stop stop-opacity=".5"/><stop offset="1" stop-opacity="0"/></linearGradient>
  <path id="cedar" d="M0 0v-18l-14 3 8-8-5 2 7-10-5 3 7-14-4 3 7-23 5 24-3-3 7 14-5-3 9 10-7-2 9 8-13-4V0Z"/>
  <g id="roof">
    <path d="M-62-9Q-45 1-17-13L0-24 17-13Q45 1 62-9l-7 9-18 4-5 4h-64l-5-4-18-4Z"/>
    <path d="M-30 7h5v19h-5zm55 0h5v19h-5zm-46 0h3v16h-3zm39 0h3v16h-3zm-32 0h22v15h-22zM-41 21h82v3h-82zm1-6h80v2h-80z"/>
    <path stroke="black" stroke-width="2" stroke-dasharray="2 5" d="M-39 18h78M-39 20h78"/>
  </g>
  <path id="star" d="m0-6 1 5 5 1-5 1-1 5-1-5-5-1 5-1Z"/>
</defs>
<path opacity=".5" d="M355 69Q482-30 748 60 537-11 355 69Z"/>
<g opacity=".65">
 <use href="#star" x="420" y="50"/><use href="#star" x="573" y="31"/><use href="#star" x="658" y="84"/>
 <path d="M372 53l-49 41 41-37zm250 9 67-44-57 42z"/>
 <circle cx="583" cy="65" r="1.7"/><circle cx="408" cy="26" r="1.6"/><circle cx="602" cy="91" r="1.5"/><circle cx="553" cy="17" r="1.1"/><circle cx="376" cy="104" r="2"/>
</g>
<path fill="url(#mist)" d="M30 175q71-89 140-55l69-23 39 10 42-11 61 23 116 4 77-24 48 14 52-30 20 4 71-55 55 40v126H0Z"/>
<path fill="url(#mist)" d="M0 206q153-96 308-75l69-14 96 30 66-10 37 7 55-22 22 2 90-47 77 20v113H0Z"/>
<path d="M500 62l2-53 2 53h-4zM497 23h10v2h-10zm-1 5h12v2h-12zm-1 5h14v2h-14zm-1 5h16v2h-16z"/>
<use href="#roof" transform="translate(502 62) scale(.72)"/>
<use href="#roof" transform="translate(502 89) scale(.83)"/>
<use href="#roof" transform="translate(502 119) scale(.94)"/>
<use href="#roof" transform="translate(502 153) scale(1.06)"/>
<path d="M309 239q34-11 67-39l42-9 29-18 89-4 39 23 81 7 66 41Z"/>
<g opacity=".65">
<use href="#cedar" transform="translate(379 211) scale(.95)"/>
<use href="#cedar" transform="translate(395 212) scale(1.46)"/>
<use href="#cedar" transform="translate(418 200) scale(.8)"/>
<use href="#cedar" transform="translate(580 202) scale(1.3)"/>
<use href="#cedar" transform="translate(595 212) scale(1.7)"/>
<use href="#cedar" transform="translate(616 220) scale(1.3)"/>
</g>
<path fill="url(#mist)" d="M45 236Q168 174 325 160l128 67 111-6 147-99 109-20v138H45Z"/>
<path opacity=".8" d="M102 240q103-52 171-33l23-8 48 21 118 20zm459 0 72-43 66-9 121-72v124z"/>
<path opacity=".26" d="M223 155h159l-89 3zm-64 16 149-5-26 5zm401-63 178-4-151 7zm78 26 123-3-66 5z"/>
</svg>`

const scenes = { torii, fuji, coast, skyline }
export const prints = {
  Энсо: 'enso',
  Кицунэ: 'kitsune',
  'Письмо весны': 'tsuru',
  'Чайный дух': 'neko',
} as const
export type Print = (typeof prints)[keyof typeof prints]
export function printImage(id: Print, binary: (file: string) => string) {
  return 'url("data:image/png;base64,' + binary('prints/' + id + '.png') + '")'
}
export const sceneNames = {
  Тории: 'torii',
  Фудзи: 'fuji',
  Волна: 'coast',
  Пагода: 'skyline',
  ...prints,
} as const
const nativeScene = {
  Классика: 'Тории',
  Суми: 'Фудзи',
  Тушь: 'Пагода',
  'По схеме': 'Волна',
} as const
export function sceneKey({ landscape, base }: Pick<Settings, 'base' | 'landscape'>) {
  return sceneNames[landscape === 'По основе' ? nativeScene[base] : landscape]
}
export const sceneImages = Object.fromEntries(
  Object.entries(scenes).map(([name, svg]) => [
    name,
    'url("data:image/svg+xml;base64,' + btoa(svg) + '")',
  ]),
)
export const landscapes =
  ':root{' +
  Object.entries(sceneImages)
    .map(([name, image]) => '--n-scene-' + name + ':' + image + ';')
    .join('') +
  '--n-horizon:var(--n-scene-torii)}'
