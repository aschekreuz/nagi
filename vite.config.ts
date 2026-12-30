import { readFileSync, readdirSync } from 'node:fs'
import { userscript } from './userscripts/frost/build.ts'
import { assets } from './src/theme/publish.ts'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({
  base: './',
  plugins: [
    react(),
    viteSingleFile({ inlinePattern: ['**/*.js', '**/style-*.css'] }),
    {
      name: 'nagi-stylesheets',
      enforce: 'post',
      generateBundle() {
        const styles = assets(
          (name) => readFileSync('src/theme/' + name + '.css', 'utf8'),
          (file) => readFileSync('public/' + file).toString('base64'),
        )
        for (const [fileName, source] of Object.entries(styles))
          this.emitFile({ type: 'asset', fileName, source })
        this.emitFile({
          type: 'asset',
          fileName: 'userscripts/nagi-frost.user.js',
          source: userscript(),
        })
        this.emitFile({
          type: 'asset',
          fileName: 'userscripts/nagi-friends.user.js',
          source: readFileSync('userscripts/friends/nagi-friends.user.js', 'utf8'),
        })
        this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' })
      },
    },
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
