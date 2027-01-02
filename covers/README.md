# Profile covers

The builder tints each SVG mask with the selected accent. Motion follows the cover settings and the system preference for reduced motion.

## City and signal

![Night Radio, Neko Net, Night Line and Koi](urban.png)

[Night Radio](urban/radio.svg) · [Neko Net](urban/nekoNet.svg) · [Night Line](urban/yoru.svg) · [Koi](urban/koi.svg)

## Landscapes

![Torii, Mount Fuji, Wave and Pagoda](landscapes.png)

[Torii](landscapes/torii.svg) · [Mount Fuji](landscapes/fuji.svg) · [Wave](landscapes/coast.svg) · [Pagoda](landscapes/skyline.svg)

The [scene registry](../src/theme/landscapes.ts) supplies both the builder and the exported masks. After editing a scene, run `node scripts/export-covers.mjs` and `npm test` from the repository root.
