// Semi-transparent panels also occur in the personal stylesheet.
const colors: Record<string, string> = {
  '#a87d907d': 'var(--n-stroke)',
  '#ecb7c58f': 'var(--n-stroke)',
  '#201921f0': 'var(--n-overlay)',
  '#17131be8': 'var(--n-overlay)',
  '#161219e8': 'var(--n-overlay)',
  '#17141bd9': 'var(--n-overlay)',
  '#18141bcc': 'var(--n-overlay)',
  '#eea5b118': 'var(--n-tint)',
  '#c7b5ee18': 'var(--n-tint)',
  '#241b2580': 'var(--n-stroke)',
  'rgba(25,25,30,.76)': 'var(--n-overlay)',
}
export function surfaces(css: string) {
  return css.replace(/#[a-f0-9]{8}\b|rgba\(25,25,30,\.76\)/g, (c) => colors[c] ?? c)
}
