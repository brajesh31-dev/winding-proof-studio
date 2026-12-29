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

Eight hosted journeys are configured across 320, 390, 768 and 1440 pixel viewports, both reduced-motion preferences. Local in-memory numerical checks and syntax inspection precede publication; hosted results must be recorded only after actual runs.

## Security and provenance

No sign-in, backend, telemetry, uploads, persistent browser data, customer records or payments. No externally loaded fonts or runtime packages. Original SVG artwork and independent code. The W3C SVG painting specification is mathematical concept reference, not a source-code supplier. The official Framer Offscreen marketplace listing is broad editorial hierarchy inspiration only; no template copied. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md) and [CONTRIBUTING](CONTRIBUTING.md).
