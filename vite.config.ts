import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({
  base: './',
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: 'license-notices',
      transformIndexHtml(html) {
        const licenses = readdirSync('src/fonts')
          .filter((file) => file.endsWith('.txt'))
          .map((file) => 'src/fonts/' + file)
        const notices = ['THIRD_PARTY.txt', ...licenses]
          .map((file) => readFileSync(file, 'utf8'))
          .join('\n')
          .replaceAll('--', '—')
        return html.replace('</body>', () => '<!--\n' + notices + '\n-->\n</body>')
      },
    },
  ],
})
