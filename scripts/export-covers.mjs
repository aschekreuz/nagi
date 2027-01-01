// Regenerate the standalone alpha masks from the theme's single source.
import { mkdirSync, writeFileSync } from 'node:fs'
import { scenes, sceneNames } from '../src/theme/landscapes.ts'
import { sceneGroups } from '../src/theme/model.ts'
for (const [label, keys] of Object.entries(sceneGroups)) {
  const out = new URL(
    '../covers/' + (label === 'Город и сеть' ? 'urban' : 'landscapes') + '/',
    import.meta.url,
  )
  mkdirSync(out, { recursive: true })
  for (const key of keys) {
    const id = sceneNames[key]
    writeFileSync(new URL(id + '.svg', out), scenes[id] + '\n')
  }
}
