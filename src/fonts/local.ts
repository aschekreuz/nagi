import fonts from './urls.json'
const files = import.meta.glob('./*.woff2', {
  eager: true,
  query: '?inline',
  import: 'default',
}) as Record<string, string>
export const localFonts = Object.keys(fonts)
  .flatMap((name) =>
    ['latin', 'cyrillic'].map((lang) => {
      const path = './' + name.toLowerCase().replaceAll(' ', '-') + '-' + lang + '.woff2'
      return (
        '@font-face{font-family:"' +
        name +
        '";font-weight:200 900;font-display:swap;src:url("' +
        files[path] +
        '") format("woff2");' +
        (lang === 'cyrillic' ? 'unicode-range:U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116;' : '') +
        '}'
      )
    }),
  )
  .join('')
