import { torii } from './horizon.ts'
import { fuji } from './sumi.ts'
import type { Settings } from './model.ts'

// Single-channel stencils follow the user's palette. All scenes share a
// 240-unit horizon and keep the focal point in the phone's visible area.
const coast = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 240">
<defs>
  <linearGradient id="beam"><stop stop-opacity="0"/><stop offset="1" stop-opacity=".72"/></linearGradient>
  <mask id="light">
    <path fill="white" d="M0 0H820V240H0z"/>
    <path d="M538 99l37-14v15l-37 14zm-1 30 40-15v15l-40 15zM554 146h6v22h-6zM551 78h4v6h-4zM604 142h6v7h-6z"/>
  </mask>
</defs>
<path opacity=".1" d="M0 155Q125 126 228 148T451 131Q549 103 615 132T820 72V240H0Z"/>
<path fill="url(#beam)" d="M80 20l469 34v7L127 122Z"/>
<g opacity=".35" fill="none" stroke="black">
<path d="M245 147q48 19 100 3t98 2m-50-38q74-16 108 3M278 130h99m280-46h95m-66 6h98"/>
<circle cx="557" cy="57" r="25"/><circle cx="557" cy="57" r="30" stroke-dasharray="1 5"/>
</g>
<path opacity=".63" d="M652 18a32 32 0 1 0 41 45 36 36 0 0 1-41-45Z"/>
<path d="M557 21l1 10 17 12h-36l16-12zm-10 24h20v3h-20zm-1 4h4v15h-4zm18 0h4v15h-4zm-24 15h34v6h-34z"/>
<circle cx="557" cy="56" r="5"/>
<g mask="url(#light)">
<path d="M546 72h22l12 94h-46zm33 67 17-13 20 13-3 2v16h-33z"/>
<path d="M363 207l79-11 19-15 24 2 30-20 33-4 62-7 42 5 22-16 38-1 36-21 24 1 48-22v142H406l115-16-75-3 45-9z"/>
</g>
<path opacity=".48" d="M0 175q42-8 174 1t269-4l-126 9 84 1-190 6 116 6-125 4 206 11-165 5 218 15-245 11H0Z"/>
<path opacity=".74" d="M229 165h154l-39 2zm110 10h92l-73 2zm-38 15h98l-65 2zm147-104q11 1 18 5 8-8 17-8-9 2-16 13-6-7-19-10zm-34-15q9 0 13 4 6-5 14-5-8 2-14 9-4-6-13-8z"/>
<g opacity=".55" fill="none" stroke="black" stroke-width="1.6" stroke-linecap="round">
<path d="M521 57h9m54 0h9m-13-19 5-5m-58 0 5 5M742 37v8m-4-4h8M388 24v10m-5-5h10"/>
</g></svg>`

const towers = [
  38, 46, 74, 49, 111, 87, 65, 108, 78, 52, 69, 89, 43, 97, 118, 59, 103, 80, 126, 82, 119, 79, 48,
]
const skyline = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 240">
<defs>
  <linearGradient id="air" x2="0" y2="1"><stop stop-opacity=".55"/><stop offset="1" stop-opacity=".08"/></linearGradient>
  <pattern id="lights" patternUnits="userSpaceOnUse" width="17" height="21">
    <path d="M2 2h4v3H2zm8 7h3v3h-3zm-8 6h4v3H2Z"/>
  </pattern>
  <mask id="windows">
    <path fill="white" d="M0 0H820V240H0z"/>
    <path fill="url(#lights)" d="M90 90H820V196H90Z"/>
  </mask>
  <mask id="moon">
    <path fill="white" d="M0 0H820V240H0z"/>
    <path d="M475 68h114l-78 2zm-8 9h84l-42 2zm-13 23h123l-35 4h-88zm15 11h112l-88 4zm12 10h85v6h-85z"/>
  </mask>
</defs>
<circle cx="520" cy="88" r="68" mask="url(#moon)" opacity=".9"/>
<path fill="url(#air)" d="M10 210q124-30 219-61l88-21 54 14 87-45 48 18 38-5 116 22 103-63 57 28v139H10Z"/>
<path opacity=".19" d="M294 200V97h26v41h15V88h11v24h17v52h14v-40h129v72h95v-81h48V81h16l7-12 7 12h24v31h37V71h14v39h33V82h33v138z"/>
<g mask="url(#windows)">
${towers.map((h, i) => `<path opacity="${i % 3 === 0 ? 0.45 : 0.72}" d="M${160 + 30 * i} 199v-${h}h28v${h}z"/>`).join('')}
</g>
<path d="M581 4h2l3 38 4 23h7v8h-6q3 43 32 91h-14q-26-53-54 0h-12q28-41 31-91h-7v-8h7l5-23zm1 57-9 45h18zm-12 53-7 17q16-17 37-1l-6-16z" fill-rule="evenodd"/>
<path d="M553 107h58v8h-58zm20-65h18v5h-18z"/>
<path opacity=".7" d="M246 202h574v6H245zm17 14h182l-90 2zm235 0h121l-83 3zm-200 9h221l-67 2zm253 4h233l-78 2zm-86 7h149l-36 2z"/>
<g fill="none" stroke="black" opacity=".63">
<path d="M183 153q96 38 189-30 91 85 238 49t210-64M187 160q95 42 185-37 91 90 243 54t205-64"/>
<path stroke-width="4" d="M372 120v78m352-65v65"/>
<path d="M418 41h13m-6-6v12m262-22h8m-4-4v8m-25 24h6m-3-3v6m-341-15h7m-3-3v7m397-3 50-22"/>
</g></svg>`

const scenes = { torii, fuji, coast, skyline }
export const sceneNames = {
  Тории: 'torii',
  Фудзи: 'fuji',
  Маяк: 'coast',
  'Ночной город': 'skyline',
} as const
const nativeScene = {
  Классика: 'Тории',
  Суми: 'Фудзи',
  Тушь: 'Ночной город',
  'По схеме': 'Маяк',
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
