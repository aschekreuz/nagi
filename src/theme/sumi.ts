// Pigment density is encoded in alpha, so the same ink wash works on
// pale paper and on dark themes without baking either colour into the art.
export const fuji = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 240">
<defs>
 <linearGradient id="wash" x2="0" y2="1">
  <stop stop-opacity=".97"/><stop offset=".44" stop-opacity=".64"/>
  <stop offset=".86" stop-opacity=".14"/><stop offset="1" stop-opacity="0"/>
 </linearGradient>
 <linearGradient id="ridge" x2="0" y2="1">
  <stop stop-opacity=".62"/><stop offset="1" stop-opacity=".02"/>
 </linearGradient>
 <path id="tuft" d="M0 0q-12 1-24 4l4-4-10 2 8-5-4 1 7-5v3q8-9 16-6l-2-4 9 2-2-3q7 0 12 6l-1-4 8 6-3-1 13 6-9-1 5 4-16-3 4 3Z"/>
 <path id="crane" d="M0 0Q13-7 22-1q4 3 9 2l12-1-11 3q-4 0-8 6L8 20l11-15Q13-1 0 0Z"/>
 <mask id="snow">
  <path fill="white" d="M0 0h820v240H0z"/>
  <path d="M467 33l10 1 4-3 8 2 10-3 8 3 6-2 8 2 17 21 23 18-22-11 31 30-34-24 10 14-21-20 9 25-16-32 1 11-9-16 9 44-17-45-3 27-2-21-12 40 2-36-6 17-1-16-21 28 8-21-36 33 23-29-41 25 33-29-15 6z"/>
  <path d="M490 80q-17 29-62 52l46-35zm20-13 19 39 18 9-19-17zm-73 32-5 9-71 27zm120-9 17 11 14 8-20-7z"/>
 </mask>
</defs>
<path fill="url(#wash)" mask="url(#snow)" d="M117 189Q354 148 449 61l21-27 10-1 4-3 7 2 8-3 11 4 7-2 6 4q67 93 297 137v31H117Z"/>
<path opacity=".55" d="M376 113q61-35 94-79l11-1 4-4 8 2 6-3 10 4 8-2 7 5q20 32 78 68-55-32-80-66l-5-4-8 2-11-3-5 2-8-2-4 3-10 2q-32 41-95 76Z"/>
<path fill="url(#ridge)" opacity=".53" d="M83 182q87-64 152-40l58-15 50 11 43-8 50 20 63 8 73-18 51-24 33-9 40 16 71-49 53 22v97H83Z"/>
<path fill="url(#ridge)" d="M51 209q102-68 164-43l53-18 66 10 65-11 88 31 38 4 79-15 46-18 37-7 92-41 41-4v134H51Z"/>
<path opacity=".26" d="M215 108h183l-43 3h-88zm70 9 149-1-36 3h-81zm257 16 164-3-65 4zm-159 39 127 2-55 2zm108 18 164-4-76 5z"/>
<use href="#crane" transform="translate(368 45) rotate(-8) scale(.72)" opacity=".85"/>
<use href="#crane" transform="translate(339 32) rotate(11) scale(.45)" opacity=".48"/>
<use href="#crane" transform="translate(409 26) rotate(-15) scale(.37)" opacity=".64"/>
<g opacity=".83">
 <path d="M820 202q-46-42-77-50l-33-6q-18-16-34-25l-64-11 58 6q-15-18-17-39 12 32 28 39l34 23 41 6q-17-31-22-54l-32-35 41 32q5 22 23 44l54 35z"/>
 <path d="M748 109q6-27 34-72-16 40-23 83l-2 6zm-48 15q-12-47-47-74 40 25 56 79zm10 17q-47-6-83 27 45-28 95-20zm68 11q-13-54 42-80-42 28-33 86z"/>
 <use href="#tuft" transform="translate(658 89) rotate(-15) scale(1.56 1.1)"/>
 <use href="#tuft" transform="translate(614 115) rotate(-8) scale(1.48 .88)"/>
 <use href="#tuft" transform="translate(687 67) rotate(9) scale(1.36 .93)"/>
 <use href="#tuft" transform="translate(723 54) rotate(-7) scale(1.82 1.35)"/>
 <use href="#tuft" transform="translate(756 83) rotate(5) scale(1.68 1.33)"/>
 <use href="#tuft" transform="translate(783 40) rotate(6) scale(2.14 1.7)"/>
 <use href="#tuft" transform="translate(801 103) rotate(3) scale(1.71 1.3)"/>
 <use href="#tuft" transform="translate(618 166) rotate(-12) scale(1.23 .82)"/>
 <use href="#tuft" transform="translate(682 152) rotate(-6) scale(1.64 1.05)"/>
</g>
<path opacity=".37" d="M318 240q87-19 129-17l40-11 46 2q53-19 122 1l39-3 126-26v54Z"/>
<path d="M370 240q60-6 104-14l40 4 61-13 31 3q56-29 112-21l44-14 58-14v69Z" opacity=".74"/>
</svg>`
