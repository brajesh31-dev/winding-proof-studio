# Winding Proof Studio

An original, fictional graphic research studio studying the way a vector contour encloses space. A responsive editorial portfolio with a native SVG proof bench. No production services, copied artwork, external assets or physical print calibration.

![Original studio cover](site/art/cover.svg)

## Contents
- [Explore the portfolio](#explore-the-portfolio)
- [Run locally](#run-locally)
- [The actual model](#the-actual-model)
- [Interface contract](#interface-contract)
- [Architecture and testing](#architecture-and-testing)
- [Security and provenance](#security-and-provenance)

## Explore the portfolio

The static site has six canonical routes: home, archive, workbench, mathematical method, fictional studio and privacy. A custom missing-page route helps recover navigation. Four original plates use closed rectangular contours; the two fill interpretations diverge in the overlapping regions.

| Plate | Meaning |
|---|---|
| Inner / outer | Nested rectangles, compare orientation |
| Crossed fields | Offset rectangles, shared interior |
| Three passes | Three contours, an odd crossing interior |
| Between forms | Disjoint closed forms |

The archive links set the initial applied plate. Reset restores the fixed nested default.

## Run locally

Use a static HTTP server rooted in `site/`, or run the Node fixture with existing Chrome and pinned test-only Playwright. Direct module loading through file URLs is not intended. Runtime has no dependency. Install test tool only with:

```sh
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
npm test
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

The browser fixture serves the site at the same project subpath used for Pages.

## The actual model

The workbench draws the same closed compound SVG path twice with the browser's native nonzero and evenodd fill rules. The probe is an actual SVG circle. The independent mathematical classification comes from the original model. All rectangles use even integer coordinates; all probes use odd integer coordinates -1 to 13, so samples never lie on a contour edge.

For each segment intersected by a ray to the probe's right, count one crossing, adding or subtracting one with the direction of the segment. Downward crossings in SVG coordinates contribute +1, upward -1. The nonzero fill classification is signed winding not equal to zero; evenodd is unsigned crossings odd. Reversal flips the second contour's direction without changing its vertices.

Default nested plate: at (5,5), both contours have the same direction, giving signed winding 2 and crossings 2. The nonzero panel contains the probe; evenodd does not. Reverse and apply: signed result becomes 0, crossings remain 2, both panels classify outside. At (-1,5) there are four crossings, but net winding zero.

## Interface contract

All controls are native: plate select, reverse checkbox, horizontal and vertical coordinate range inputs, Apply, Undo and Reset. Changes are draft-only until Apply. History is in memory. Undo restores exactly the previous applied plate, direction and coordinates. Reset returns to nested, same direction, (5,5), and clears history. The visible text receipts report applied, not draft state. Range controls accept native keyboard steps and touch input. A live status distinguishes draft and applied settings; the two textual classifications supplement color.

## Architecture and testing

```mermaid
flowchart LR
  D[Native draft controls] --> A[Apply]
  A --> M[Pure contour model]
  M --> S[Two native SVG fill rules]
  M --> R[Signed and unsigned receipts]
  A --> H[Undo snapshot]
```

- `site/model.mjs`: input validation, rectangle orientations, exact ray intersections and SVG d.
- `site/app.mjs`: native inputs, bounded preset, history and rendering via DOM properties.
- `tests/model.test.mjs`: independent rectangle interval oracle over every 512 plate / direction / probe case.
- `tests/browser.cjs`: browser-native isPointInFill checks for actual path geometry, labels, native keyboard/touch, draft/undo/reset, archive, reduced motion, overflow and missing routes.
- `.github/workflows/`: verification before Pages deployment, CodeQL with full JavaScript extraction.
- `docs/`: model, design, accessibility and testing notes.

Eight hosted journeys are configured across 320, 390, 768 and 1440 pixel viewports, both reduced-motion preferences. Local in-memory numerical checks and syntax inspection precede publication; the completed hosted results are recorded below.

## Security and provenance

No sign-in, backend, telemetry, uploads, persistent browser data, customer records or payments. No externally loaded fonts or runtime packages. Original SVG artwork and independent code. The W3C SVG painting specification is mathematical concept reference, not a source-code supplier. The official Framer Offscreen marketplace listing is broad editorial hierarchy inspiration only; no template copied. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md) and [CONTRIBUTING](CONTRIBUTING.md).

## Verified launch (2026-12-29 UTC)

**[Live stencil exhibition](https://brajesh31-dev.github.io/winding-proof-studio/) · [Interactive vector proof](https://brajesh31-dev.github.io/winding-proof-studio/bench.html)**

The original source manifest matched all 36 files and 51,104 bytes at commit `e182df1352bb46acb317fb17267befe4a8b27a1e`, including file modes and Git blob hashes. The initial hosted tests succeeded. A subsequent review improved the static proof's default path and marker geometry, so the two classifications are accurate even before the interactive module initializes. It also added an explicit no-script notice. No runtime solver or test was changed.

| Evidence | Completed result |
| --- | --- |
| [Initial Pages](https://github.com/brajesh31-dev/winding-proof-studio/actions/runs/52576266792) · [Initial CodeQL](https://github.com/brajesh31-dev/winding-proof-studio/actions/runs/52576266813) | Node model, eight Chromium journeys, deployment and both code analyses passed. |
| [Static-proof correction commit](https://github.com/brajesh31-dev/winding-proof-studio/commit/8abfa05ff74e00f7567a9eb7ce55470aa71583c7) · [Pages](https://github.com/brajesh31-dev/winding-proof-studio/actions/runs/52576653420) · [CodeQL](https://github.com/brajesh31-dev/winding-proof-studio/actions/runs/52576653499) | Corrected static proof rendered; both hosted suites and deployment passed again with tests unchanged. |
| Independent mathematical checks | Source oracle verified all 512 possible settings; separate signed-angle oracle verified another 512 exact configurations, 2,560 receipt/path checks and 32 invalid-coordinate rejections. |
| Deployed interaction | Actual path and computed fill-rule, marker coordinates, reversal, draft isolation, native keyboard point selection, Undo/Reset and archive presets checked. |
| Repository health | Main only, zero open pull requests, issues and all four open security alert counts at observation time. |

### Study the same contour through two lenses

Start from the nested plate and probe (5,5). Both paths contain precisely the same outer and inner rectangular contours. Both go in the same direction, so there are two right-going ray intersections with net signed winding2. The nonzero label is Inside while even–odd is Outside. The default static HTML now renders those exact two paths, marker coordinates and labels without waiting for JavaScript. When every second contour is reversed in the native checkbox, the draft changes but both applied plots remain unchanged until Apply. The inner rectangle's path then reverses orientation, balancing the two signed contributions; winding becomes0, crossings remain2, and both panels classify Outside. Undo restores the initial compound path. Moving the native X range to its first position (-1) builds a draft at (-1,5), leaving the applied point at (5,5) until Apply. Applying yields winding0 and four unsigned crossings, with both classifications Outside. Loading the Three passes archive preset yields three contours, winding3 and crossings3, so both displays say Inside.

The actual SVG `fill-rule` painter is the visual mechanism; the mathematical receipt is calculated independently. The hosted browser test compares them through the native `isPointInFill` method. These are abstract graphic examples with no physical production, print calibration or manufacturing advice. Runtime is local and dependency-free. Source and Pages availability do not imply package release, registry publication or license grant.
