# Nagi

A CSS theme builder for [Shikimori](https://shikimori.io/). Try a layout on a sample profile, switch between desktop and phone, then copy the CSS to your account.

**[Open the builder](https://aschekreuz.github.io/nagi/)** · [Fonts and icons](https://aschekreuz.github.io/nagi/assets.html) · [Development tracker](https://aschekreuz.github.io/nagi/#roadmap)

![Nagi with the Sakura palette, Neko Net cover and a desktop profile preview](docs/builder.png)

## Install

1. Choose a palette and arrange the profile sections. The desktop and phone layouts are independent.
2. Select **Copy CSS**. Use the linked version for updates or download the full stylesheet to keep a fixed version.
3. Save a copy of your current Shikimori CSS before replacing it. Paste the new stylesheet into your profile appearance settings and save.

The builder runs in Russian. It stores your choices in the browser. Export a JSON file to move them to another device.

## Type and artwork

<img src="docs/typography.png" alt="Heading picker with the same sample set in nine typefaces" width="370" align="right">

Use your username as the sample to compare heading styles. Body text has a separate font picker. Each icon set includes a suggested type pairing.

The eight [vector covers](covers/) take their colors from the active palette. You can turn off cover motion or disable all animations.

[Optional userscripts](userscripts/) add list progress indicators and direct links to friends and clubs. The theme works without them.

<br clear="right">

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

`npm run build` writes the standalone builder to `dist/index.html` alongside the stylesheets, scripts and [tracker files](roadmap/). Run `npm test` for unit tests or `npm run verify` for the full browser suite and final build. Set `CHROMIUM`, `FIREFOX` and `WEBKIT` to the corresponding Playwright executables.

[Third-party notices](THIRD_PARTY.txt)
