# Nagi

**A visual CSS editor for [Shikimori](https://shikimori.io/).** Build a theme for your profile, anime and manga lists, title pages and discussions. Preview changes on sample pages before applying them to your account.

[Open the builder](https://aschekreuz.github.io/nagi/) · [Browse fonts and icons](https://aschekreuz.github.io/nagi/assets.html) · [Track development](https://aschekreuz.github.io/nagi/#roadmap)

![The desktop builder with the Sakura palette, Neko Net cover and Kiriko icons](docs/builder.png)

## Make it yours

<img src="docs/typography.png" alt="The heading picker showing Kaku in nine typefaces" width="320" align="right">

**Start with a cover.** Pick one of eight [vector scenes](covers/) that follow your palette, or sample colors from your own image. Cover animation, glass highlights and page motion have separate controls.

**Arrange your profile.** Move a section up on mobile while keeping it in a side column on desktop. Check the result on phone, tablet and desktop layouts. The page picker also includes favorites, reviews and activity history.

**Try your name in different fonts.** Choose separate faces for headings and body text. The [asset library](https://github.com/aschekreuz/nagi-assets) includes eight variable fonts and four sets of 90 icons.

**Check the details.** Open a list in poster view, select the seal on a cover and expand the notes field. Nagi appears below the title details, leaving the full notes field available for writing.

<br clear="right">

![List editor with Nagi below the title details and the expanded notes field on the right](docs/list-editor.png)

## Install on Shikimori

1. Open the [builder](https://aschekreuz.github.io/nagi/). The interface is in Russian. You can experiment with sample data without signing in.
2. Select **Copy CSS** in the top bar. On Shikimori, go to **Settings → Site appearance** and back up your existing stylesheet.
3. Replace the contents of the CSS field and save. Keep the import rules at the top.

The builder saves changes in your browser. Copy the CSS again after changing your design. The download menu offers three formats.

| File | When to use it |
| --- | --- |
| `nagi.css` | Get theme updates from GitHub Pages while keeping your choices. This is the default online export. |
| `nagi-full.css` | Keep a self-contained copy of the current design and version. |
| `nagi.json` | Move settings to another browser or restore them later. |

If an older design persists, import your saved CSS or JSON into the current builder and copy the updated CSS. The version on the profile cover identifies the loaded theme.

## Optional extras

[Frost and Friends](userscripts/) add progress indicators to the list editor and direct links to full friend and club lists. Both scripts are optional.

The [progress page](https://aschekreuz.github.io/nagi/#roadmap) shows the status of each section. You can also [embed the tracker](roadmap/) in your profile. Its stylesheet updates with each release.

## Development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

[Editor controls](src/ui/) change the settings used by the [preview](src/preview/) and the [CSS exporter](src/theme/source.ts). The [publication module](src/theme/publish.ts) assembles the shared stylesheets.

Run `npm test` for unit tests. For the full suite, point `CHROMIUM`, `FIREFOX` and `WEBKIT` at their Playwright executables and run `npm run verify`. The final build writes the standalone editor, stylesheets, scripts and tracker to `dist/`.

[Third-party notices](THIRD_PARTY.txt)
