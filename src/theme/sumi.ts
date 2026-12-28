// Ink wash stencil for the optional Sumi module. The profile's existing
// mask handles cover visibility, cropping and custom user artwork.
const landscape = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 240">
<defs>
  <linearGradient id="mist" x2="0" y2="1">
    <stop stop-opacity=".66"/><stop offset="1" stop-opacity=".02"/>
  </linearGradient>
  <path id="swallow" d="M0 0q11 0 19 6Q28-3 42-3 28 0 20 11 14 4 0 0Z"/>
  <path id="fir" d="M-1 0v-19l-19 2 14-7-9-1 12-8-11 2 10-8-5 1 8-15-2 9 4-20 4 20-2-1 7 11-6-1 9 9-11-3 15 12-16-4 1 21Z"/>
  <mask id="snow">
    <path fill="white" d="M0 0h780v240H0z"/>
    <path d="M363 144q62-21 107-65l22-2 7 4 5-1q27 25 88 54l-58-13-34-23 14 19-18-13-5 3-15-8-17 19 6-14-43 32 20-19-35 20-44 13z"/>
    <path d="M265 156l138-3-22 3-43 1zm190-36 73-2 40 1-67 2zm36 22 224-2-52 3-57 1zm-145 40 97-1-14 2-69 1zm19 15h112l-60 2z"/>
  </mask>
</defs>
<g mask="url(#snow)">
  <path opacity=".96" d="M431 94c-2-42 31-76 72-76 52 0 83 39 77 82-4 30-27 57-65 65-46 6-85-29-84-71Z"/>
  <path opacity=".6" d="M416 102Q402 26 482 9c-42 13-63 41-66 93m9-34q17-54 74-55 63 2 81 55-22-47-77-51-53-1-78 51m138-40c37 22 44 79 14 108 27-42 18-77-14-108"/>
  <path opacity=".28" d="M210 170q81 1 150-39l23-12 16 3 47-23 101 30 86-38 42-24 18 6 32 21 55 17v74H209Z"/>
  <path fill="url(#mist)" d="M130 183q171-7 277-65l88-48 64 45 84 37 66 16-26 28H130Z"/>
  <path opacity=".52" d="M300 176q77-10 164-69l-28 24 16-6-42 26 30-7q-18 12-84 25zm183-82-30 47 18-15-10 15 31-43-3 17 16-7 8 13 14 6-28-32Zm37 16 83 35-35-8 46 16-47-8z"/>
  <path fill="url(#mist)" d="M455 196l78-27 53-12 31-14 18 1q70-18 145-75v144H455Z"/>
  <path opacity=".64" d="M780 129q-74 26-98 24l-44 14-17 3-3 4-81 15 72-4-20 5 83 6-43 2-30 4q65 0 91 7l90 11Z"/>
  <path opacity=".45" d="M0 230l225-50 24-2 12 5 27-3 32 10 19 2 36 11 66 8-97 4 39 7-93 7 87 11H0Z"/>
  <g opacity=".78">
  ${Array.from({ length: 29 }, (_, i) => {
    const x = 621 + i * 6
    const y = 179 - 0.24 * (x - 621) + 3 * Math.sin(i * 2)
    const scale = (0.13 + (i % 5) * 0.06 + i * 0.008).toFixed(2)
    return `<use href="#fir" transform="translate(${x} ${Math.round(y)}) scale(${scale})"/>`
  }).join('')}
  </g>
</g>
<g opacity=".66">
  <path d="M350 189h153l-46 1-41 1zm87 13 129-1-27 2h-83zm20 15 77-1-24 2zm61 6 85-1-42 2zm-127 11 116-1-69 3zm125-54 79-4-15 3z"/>
  <use href="#swallow" transform="translate(309 86) rotate(-9) scale(1.2)"/>
  <use href="#swallow" transform="translate(360 68) rotate(14) scale(.8)"/>
  <use href="#swallow" transform="translate(394 48) rotate(-9) scale(.51)"/>
  <use href="#swallow" transform="translate(623 69) rotate(9) scale(.56)"/>
</g>
<path d="M407 194q29 3 48-1l-8 5h-33zm18-1 2-27 1 27zm4-25q16 15 14 22l-14 2zm-5 5-2 18h-12z"/>
</svg>`
export const inkLandscape =
  ':root{--n-horizon:url("data:image/svg+xml;base64,' + btoa(landscape) + '")}'
