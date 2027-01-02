# Development tracker

[View progress](https://aschekreuz.github.io/nagi/#roadmap) · [Get the BBCode](https://aschekreuz.github.io/nagi/roadmap.txt)

Put the BBCode in the **About me** section of your Shikimori profile. If your existing markup uses identifiers such as `ng-t00-001`, keep it. Replace the old tracker styles with this import at the top of your profile CSS.

```css
@import url("https://aschekreuz.github.io/nagi/roadmap.css");
```

The version, stage labels and progress bars update with each release. Shikimori may cache the stylesheet. Replace the BBCode only when the task list changes.

## How progress works

[The task list](tasks.txt) preserves the Russian labels used in the live profile. Each task contributes equally to its group and the overall score. [Stage weights](build.ts) range from zero for unassessed work to 100 for accepted work.

The release build reads local test results from `.checks/`. A source change invalidates earlier results. An item marked `check:unit`, `check:browser` or `check:engines` earns 85% when its suite passes. An explicitly accepted item such as `accepted:browser` earns 100% after a passing run. Review design and device-specific tasks manually in the task list.

Run `npm run verify` to rebuild the tracker with fresh results.
