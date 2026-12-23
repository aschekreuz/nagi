import { contrast, mix } from './compile.ts'
import { generatedName, makeScheme, pack } from './model.ts'

// Quantize visible pixels, then average each bin at full precision.
type Bin = { weight: number; r: number; g: number; b: number }
export function extract(pixels: Uint8ClampedArray, light: boolean) {
  const bins = new Map<number, Bin>()
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2],
      a = pixels[i + 3] / 255
    if (a < 0.2) continue
    const key = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5)
    const bin = bins.get(key) ?? { weight: 0, r: 0, g: 0, b: 0 }
    bin.weight += a
    bin.r += r * a
    bin.g += g * a
    bin.b += b * a
    bins.set(key, bin)
  }
  if (!bins.size) throw Error('На обложке нет видимых пикселей.')
  const samples = Array.from(bins.values(), ({ r, g, b, weight }) => {
    const rgb = [r, g, b].map((x) => Math.round(x / weight))
    const hex = '#' + rgb.map((c) => c.toString(16).padStart(2, '0')).join('')
    const chroma = (Math.max(...rgb) - Math.min(...rgb)) / 255
    return { rgb, hex, weight, score: Math.sqrt(weight) * (0.06 + chroma) }
  })

  const [primary, ...rest] = samples.sort((a, b) => b.score - a.score)
  const secondary = rest.find((p) => Math.hypot(...p.rgb.map((c, i) => c - primary.rgb[i])) > 105)
  function create(mode: boolean) {
    const palette = makeScheme(generatedName, primary.hex, mode)
    if (secondary) {
      const alt = makeScheme(generatedName, secondary.hex, mode).accent
      const blend = mix(palette.alt, alt, 0.45)
      if ([palette.page, palette.card, palette.header].every((bg) => contrast(blend, bg) >= 4.5))
        palette.alt = blend
    }
    return palette
  }
  const picked = create(light)
  return { ...picked, generated: pack(picked), partner: pack(create(!light)) }
}
export async function sampleCover(src: string, light: boolean) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.referrerPolicy = 'no-referrer'
  img.src = src
  let timeout: number | undefined
  try {
    await Promise.race([
      img.decode(),
      new Promise((_, reject) => {
        timeout = window.setTimeout(reject, 10000)
      }),
    ])
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 72
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, 72, 72)
    return extract(ctx.getImageData(0, 0, 72, 72).data, light)
  } finally {
    clearTimeout(timeout)
    img.removeAttribute('src')
  }
}
