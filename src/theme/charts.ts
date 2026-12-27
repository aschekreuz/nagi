// The site's bar plugin writes a count into title and a width relative to
// the largest bin. The profile only accepts CSS. Promote those values to
// chart variables at build time, without a script or a per-user snapshot.
const bins = Array.from({ length: 10 }, (_, i) => i + 1)
const sum = (items: string[]) => items.join(' + ') || '0'
const count = (i: number) => 'var(--bin' + i + ')'
const end = (i: number) => 'var(--end' + i + ')'
const chart = 'body#user_rates_index .mini-charts :is(#scores,#types,#ratings)'
const rule = (i: number, selector: string, decl: string) =>
  '&:has(>.line:nth-child(' + i + ') ' + selector + '){' + decl + '}'

function values() {
  const exact: string[] = []
  const scaled: string[] = []
  for (const i of bins) {
    // .mini is set for counts above 99. Decode base 100 to avoid a rule per title.
    for (let n = 0; n < 100; n++) {
      const digits = String(n).padStart(2, '0')
      exact.push(rule(i, '[title$="' + digits + '"]', '--lo' + i + ':' + n))
      if (n < 10) {
        exact.push(rule(i, '[title="' + n + '"]', '--lo' + i + ':' + n))
        if (n) exact.push(rule(i, '[title^="' + n + '"]>.mini', '--hi' + i + ':' + n * 100))
      }
      // Libraries with four or more digits in a bin use the site's
      // normalized widths. The labels always show the original counts.
      scaled.push(
        rule(
          i,
          ':is([style*=": ' + n + '."],[style$=" ' + n + '%;"],[style$=" ' + n + '%"])',
          '--pct' + i + ':' + (n + 0.5),
        ),
      )
    }
    scaled.push(rule(i, '[style*="100%"]', '--pct' + i + ':100'))
  }
  const small = Array.from({ length: 900 }, (_, n) => '[title="' + (n + 100) + '"]').join(',')
  return (
    chart +
    '{' +
    exact.join('') +
    '\n' +
    bins.map((i) => '--bin' + i + ':calc(var(--lo' + i + ',0) + var(--hi' + i + ',0));').join('') +
    scaled.join('') +
    '&:has(.bar[title]:not(:is(' +
    small +
    '))>.mini){--approx:"≈ ";--items-label:"";' +
    bins.map((i) => '--bin' + i + ':var(--pct' + i + ',0);').join('') +
    '}}'
  )
}

// Scores with no entries are absent. Read the actual ordered scale from
// data-stats. The sum of the cumulative frequencies is the weighted sum.
function scores() {
  const rules: string[] = []
  for (const grade of bins) {
    const keys = ['"name":"' + grade + '"', '"name":' + grade + ',', '"name":' + grade + '}']
    rules.push(
      keys.map((key) => "&[data-stats*='" + key + "']").join(',') + '{--has' + grade + ':1}',
    )
  }
  const steps = bins.map((g) => 'var(--has' + g + ',0)')
  // Each n-th row has the grade at which the n-th nonempty bin occurs.
  const grades = bins.map((i) => {
    const terms = bins.map(
      (g) => 'clamp(0, (' + sum(steps.slice(g - 1)) + ') - ' + (i - 1) + ', 1)',
    )
    return '--grade' + i + ':calc(' + sum(terms) + ');'
  })
  return (
    'body#user_rates_index .mini-charts #scores{' +
    rules.join('') +
    grades.join('') +
    '--average:calc((' +
    sum(bins.map((i) => count(i) + ' * var(--grade' + i + ')')) +
    ') / var(--total));' +
    '--mosaic:linear-gradient(178.09deg,' +
    bins.map((i) => 'var(--tone' + i + ') ' + end(i - 1) + ' ' + end(i)).join(',') +
    ');}'
  )
}

function distribution() {
  const rules = bins.map((i) => {
    const before = sum(bins.slice(0, i - 1).map(count))
    return (
      '--end' +
      i +
      ':calc(100% * (' +
      sum(bins.slice(0, i).map(count)) +
      ') / var(--total));' +
      '&>.line:nth-child(' +
      i +
      '){--row:' +
      i +
      ';--tone:var(--tone' +
      i +
      ');--amount:' +
      count(i) +
      ';--before:calc(' +
      before +
      ');}'
    )
  })
  return (
    chart +
    '{--end0:0%;--total:max(1,' +
    sum(bins.map(count)) +
    ');--largest:max(' +
    bins.map(count).join(',') +
    ');' +
    '--share:calc(100 * var(--largest) / var(--total));' +
    '--ring:conic-gradient(from -6deg,' +
    bins.map((i) => 'var(--tone' + i + ') ' + end(i - 1) + ' ' + end(i)).join(',') +
    ');' +
    rules.join('') +
    bins.map((i) => '&:has(>.line:last-child:nth-child(' + i + ')){--rows:' + i + '}').join('') +
    '}' +
    'body#user_rates_index .mini-charts #ratings{' +
    bins
      .map(
        (i) =>
          '&:has(>.line:nth-child(' +
          i +
          '):hover){--share:calc(100 * ' +
          count(i) +
          ' / var(--total))}',
      )
      .join('') +
    '}'
  )
}
export const charts = [values(), scores(), distribution()].join('\n')
