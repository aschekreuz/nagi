# Optional userscripts

Install a userscript manager, then open the link for the feature you want. Keep one copy of each script enabled.

- [Frost](https://aschekreuz.github.io/nagi/userscripts/nagi-frost.user.js) shows viewing or reading progress in the list editor. When a title has no known episode, chapter or volume count, the scale shows your rating.
- [Friends](https://aschekreuz.github.io/nagi/userscripts/nagi-friends.user.js) adds links to the full friends and clubs lists on a profile.

The builder and Frost share [the same progress logic](frost/editor.ts). Run `npm run build` from the repository root to generate both scripts in `dist/userscripts/`.
