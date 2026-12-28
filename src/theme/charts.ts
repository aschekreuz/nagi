// Each native .bar is a zero-height ruler, one CSS pixel per title.
// The ten names are local to a single chart. Size expressions are evaluated
// by layout, without scanning descendants for every possible count.
const bins = Array.from({ length: 10 }, (_, i) => i + 1)
const sum = (terms: string[]) => terms.join(' + ') || '0px'
const amount = (i: number) => `anchor-size(--n-bin${i} width,0px)`
const rows = bins.map(
  (i) => `
  &>.line:nth-child(${i}) {
    --row:${i};--key:--n-bin${i};--amount:${amount(i)};
    --before:calc(${sum(bins.slice(0, i - 1).map(amount))});
    --grade:var(--n-grade${i});
  }
  &:has(>.line:last-child:nth-child(${i})){--rows:${i}}`,
)

// Shikimori omits unused scores. Decode the nonempty grades in descending
// order from the original JSON, independently of the size of the library.
const present = bins.map((g) => {
  const keys = ['', ' '].flatMap((space) => [
    `"name":${space}"${g}"`,
    `"name":${space}${g},`,
    `"name":${space}${g}}`,
  ])
  return `${keys.map((key) => `&[data-stats*='${key}']`).join(',')}{--has${g}:1}
  --rank${g}:calc(${sum(bins.slice(g - 1).map((j) => `var(--has${j},0)`))});`
})
const grades = bins.map((i) => {
  // Number of grade thresholds met by this row, including empty grades.
  const tests = bins.map((g) => `clamp(0,var(--rank${g}) - ${i - 1},1)`)
  return `--n-grade${i}:calc(${sum(tests)});`
})
// On dense maps, only the small tiles need an external caption. Compute
// their slots in source order so the full labels remain the site's own text.
const captions = bins.slice(1).map((i) => {
  const prior = bins
    .slice(0, i - 1)
    .map((j) => `clamp(0,(.225 - ${amount(j)} / var(--rest)) * 10000,1)`)
  return `&>.line:nth-child(${i}){--slot:calc(${sum(prior)})}`
})
const weighted = sum(bins.map((i) => `${amount(i)} * var(--n-grade${i})`))
// Resolve the grades once on the chart before the weighted sum is used.
const gradeProperties = bins.map(
  (i) => `@property --n-grade${i}{syntax:"<integer>";inherits:true;initial-value:0}`,
)
export const charts = `
${gradeProperties.join('')}
body#user_rates_index .mini-charts :is(#scores,#types,#ratings) {
  --total:max(1px,${sum(bins.map(amount))});
  --largest:max(${bins.map(amount).join(',')});
  ${rows.join('')}
}
body#user_rates_index .mini-charts #types { ${captions.join('')} }
body#user_rates_index .mini-charts #scores {
  ${present.join('')}
  ${grades.join('')}
  --average:calc((${weighted}) / var(--total));
}`
