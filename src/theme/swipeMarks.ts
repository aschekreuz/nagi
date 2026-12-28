// Mirrored artwork only. CSS supplies the localized destination as real text.
function mark(back: boolean) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 236 22">
<g transform="${back ? 'translate(236 0) scale(-1 1)' : ''}" fill="none" stroke="#eea5b1" stroke-linecap="round">
<path opacity=".35" d="M2 12q18-1 31-5t31 3l9 1m90 0h27q14 0 25-4t19 2"/>
<path opacity=".65" d="M13 13q17-1 28 1t25-2m103 0q16 7 33 2t21-2"/>
<circle cx="47" cy="10" r="3.15" fill="#eea5b1" stroke="none"/>
<circle cx="47" cy="10" r="6.25" opacity=".23"/>
<path stroke-width="1.6" stroke-linejoin="round" d="M161 7l4 4-4 4"/>
<path opacity=".52" stroke-width="1.6" stroke-linejoin="round" d="M166 7l4 4-4 4"/>
</g></svg>`
  return 'url("data:image/svg+xml;base64,' + btoa(svg) + '")'
}
export const swipeMarks = `body{--pg-bg-route:${mark(false)};--pg-bg-route-back:${mark(true)};}`
