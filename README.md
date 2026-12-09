# ConceptForge

Misconception-diagnostic and Predict-Observe-Explain first-principles physics studio for ConstructEd 2026.

ConceptForge is a fully static, offline-capable educational web application. It diagnoses the idea behind a wrong answer, requires the learner to commit to a prediction, confronts that prediction with a live counter-example simulation, and records calibrated growth without shame or external tracking.

## What is inside

- **Misconception Diagnostic Engine**: eight conceptual probes across Newtonian mechanics, DC circuits, thermal physics, and gravity. Every incorrect distractor maps to a named misconception, a Socratic persistence hint, confidence calibration, and a matched laboratory.
- **Prerequisite Knowledge Map**: an interactive SVG dependency graph covering the thirteen distinct concept nodes named in the three prerequisite chains. Nodes update as untested, active misconception, fragile, mastered, or blocked.
- **Four Predict-Observe-Explain laboratories**:
  - Frictionless Puck and Impulse Lab
  - Kirchhoff Series-Parallel Circuit Lab
  - Metal versus Wood Thermal Touch Calorimeter
  - Vacuum versus Air-Drag Drop and Horizontal Launch Lab
- **Mastery Calibration and Evaluation Blueprint**: confidence-versus-correctness quadrant, Hake normalized gain `g = (post - pre) / (1 - pre)`, downloadable JSON and Markdown reports, pilot protocol, accessibility plan, and transparent AI-use disclosure.

## Technology

The application is intentionally simple to deploy and inspect:

- HTML5 semantic structure
- CSS3 with bundled variable fonts
- JavaScript ES modules
- Canvas 2D real-time physics rendering
- SVG interactive knowledge and calibration graphics
- Browser `localStorage` for local persistence
- Node.js built-in test runner for verification

There is no build step, backend, account system, analytics beacon, external runtime asset, API key, or network dependency.

## Repository structure

```text
index.html                  application shell
styles.css                  visual system and responsive layout
src/app.js                  browser state, routing, rendering, and interaction wiring
src/diagnostics.js          probes, misconceptions, classifier, calibration helpers
src/graph.js                prerequisite DAG and mastery-state logic
src/simulations.js          physics models, POE definitions, canvas renderers
src/evaluation.js           Hake gain, reports, calibration model, evaluation plan
assets/brand.svg             offline SVG favicon and brand mark
assets/fonts/               bundled WOFF2 fonts and font licenses
tests/test_conceptforge.mjs automated verification suite
screenshots/                verified 1440 by 900 application screenshots
```

## Run locally

From this directory:

```bash
python3 -m http.server 8377 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:8377/index.html
```

Any static file server works. Opening through a server is recommended because the application uses ES modules.

## Run tests

Requires a current Node.js. No package installation is needed.

```bash
npm test
```

The suite verifies:

- probe and distractor integrity
- named misconception routing
- confidence calibration quadrants
- prerequisite DAG topology and blocking logic
- misconception-to-verified-mastery conversion
- frictionless motion invariant `F_net = 0` implies constant velocity
- Kirchhoff series invariant `I_1 = I_2`
- thermal touch behavior and conductivity contrast
- vacuum free-fall invariance across mass and horizontal launch
- Hake normalized gain formula and edge cases
- report generation
- static offline asset references
- bundled font availability
- absence of runtime network URLs

Current verification result during packaging: **22 of 22 tests passing**.

## Deploy to GitHub Pages

1. Push this repository to GitHub.
2. In the repository, open **Settings** then **Pages**.
3. Choose **Deploy from a branch**.
4. Select the `main` branch and the repository root.
5. Save and wait for the Pages deployment to finish.

Because there is no build step, the root `index.html` deploys directly.

## Deploy to Vercel

1. Import the repository in Vercel.
2. Use **Other** as the framework preset.
3. Leave the build command empty.
4. Leave the output directory as the repository root.
5. Deploy.

## Privacy and data behavior

All learner evidence remains in the browser's local storage. Reports are generated locally and download only when the learner clicks a download button. The application never transmits responses, confidence values, misconception labels, or report contents.

## Evaluation boundary

The diagnostic items are research-inspired prototype probes informed by documented novice ideas in mechanics, circuits, and thermal physics. They are not represented as validated replacements for the Force Concept Inventory, EMCA, or Thermal Concept Evaluation. The included evaluation plan describes how a classroom pilot would use matched pre-test and post-test instruments rather than inventing outcomes.

## Screenshots

Verified 1440 by 900 PNG captures are included:

- `screenshots/01_diagnostic_probe.png`
- `screenshots/02_prerequisite_graph.png`
- `screenshots/03_poe_physics_sandbox.png`
- `screenshots/04_calibration_evaluation.png`

The browser verification pass reported zero JavaScript console errors and zero uncaught page errors.
