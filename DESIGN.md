# ConceptForge design system

## Design thesis

ConceptForge is a scholarly measurement bench, not a marketing dashboard. The visual system makes diagnosis, physical evidence, and reconciliation feel like one continuous laboratory instrument. Every major surface keeps the learner inside the work: probe, prerequisite state, live experiment, and calibration evidence.

The design deliberately avoids generic artificial-intelligence visual language. There are no neon purple gradients, floating glass cards, decorative blobs, or chatbot theatrics. Warm paper, ink typography, ruled measurement structure, copper misconception marks, teal mastery evidence, and compact telemetry carry the identity.

## Color tokens

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#F8F7F4` | warm editorial page ground |
| `--surface` | `#FFFDF8` | cards and instrument faces |
| `--surface-warm` | `#F4F0E7` | recessed panels and evidence wells |
| `--ink` | `#132030` | primary type, header, dark evidence panels |
| `--ink-soft` | `#354556` | secondary prose |
| `--muted` | `#5F6E7C` | metadata and helper copy |
| `--copper` | `#C2592B` | misconception accent, markers, borders, measurement thresholds |
| `--copper-dark` | `#934118` | small misconception text with accessible contrast |
| `--copper-quiet` | `#F5E2D7` | misconception tint |
| `--teal` | `#0D7377` | mastery accent, controls, progress, evidence vectors |
| `--teal-dark` | `#075B5E` | small mastery text with accessible contrast |
| `--teal-quiet` | `#DDF0ED` | mastery tint |
| `--gold` | `#A56A16` | fragile or tentative state accent |
| `--gold-quiet` | `#F4EBD8` | fragile state tint |

Primary pinned colors remain exactly as requested. Darkened copper and teal variants are used only where small text needs stronger contrast. Key text pairs measure above WCAG AA contrast: ink on paper 15.35:1, copper dark on paper 6.51:1, teal dark on paper 7.35:1, and teal on paper 5.25:1.

## Typography

The interface uses bundled local fonts so typography remains stable offline.

- Source Serif 4 for major headings, diagnostic questions, evidence cards, and high-stakes numerical moments.
- IBM Plex Sans for controls, body copy, navigation, forms, and explanatory prose.
- IBM Plex Mono for telemetry, confidence values, graph states, measurements, timestamps, and evidence metadata.

Titles stand alone. There are no eyebrow labels, kickers, or taglines above or below headings.

## Surface language

The page ground carries a fine ruled measurement grid. This is not decorative generated-interface noise; it is an intentional graph-paper and instrumentation metaphor tied directly to the product's measurement thesis. Canvas panels use the same measurement language at a larger scale. Cards are flat or lightly shadowed, with squared editorial rules and restrained radii.

## Layout system

- A persistent ink header anchors navigation and session reset.
- A live mastery strip behaves like an instrument readout, with mastered concepts, active misconception nodes, calibration state, Hake gain, and a progress rail.
- The diagnostic bench uses three dense columns: probe index, active question, and evidence panel.
- The knowledge map places a large SVG graph beside an inspector panel.
- POE labs use a protocol rail beside a dominant live instrument canvas and compact telemetry strip.
- Calibration combines the confidence quadrant, normalized-gain readout, report controls, and evaluation blueprint.

At narrower widths the multi-column benches collapse into one column so controls remain reachable and readable.

## State system

Concept and diagnostic states use redundant color and text, never color alone.

- Untested: neutral surface with gray border.
- Active misconception: copper border, copper tint, explicit state text.
- Fragile: gold border, gold tint, explicit state text.
- Mastered: teal border, teal tint, explicit state text.
- Blocked: muted disabled treatment with prerequisite explanation.

## Interaction principles

1. Prediction is locked before observation.
2. The learner must observe enough simulation time before reconciliation.
3. Correct reconciliation is specific to the physics invariant, not a generic success message.
4. Wrong answers are framed as evidence about thinking, not personal failure.
5. Session data stays local and reset is explicit.

## Accessibility implementation

- Semantic landmarks, headings, buttons, radios, checkboxes, sliders, links, and tab controls.
- Skip link to the main content.
- Visible focus treatment using high-contrast outlines.
- Redundant state labels in addition to color.
- SVG graph nodes are keyboard-operable button elements with accessible names.
- Canvas is not the sole carrier of meaning; telemetry and text controls expose the same evidence.
- Local browser audit across the four routes found zero unlabeled buttons, zero unlabeled form controls, and zero images missing alternative text.
- Reduced-motion media support is present for users who prefer less animation.

## Imagery and raster provenance

The application uses no stock imagery, generated raster imagery, remote icons, or external media. Visuals are either hand-authored SVG, CSS-rendered interface elements, or live Canvas instrumentation. The four screenshots in `screenshots/` are real browser captures of this repository at 1440 by 900 pixels, resized from the retina browser capture without adding or altering interface content.

## Finish review verdict

Verdict: ship for the hackathon prototype.

Verified before packaging:

- Diagnostic, knowledge graph, POE lab, and calibration views render at 1440 by 900.
- Four final screenshots were visually inspected as a contact sheet.
- Browser traversal across all four primary routes completed with zero collected JavaScript errors or unhandled rejections.
- The final detailed browser snapshot reported an empty console entry list.
- Twenty-two automated tests pass.
- Mechanical detector findings consisted only of an advisory decorative-grid warning. The grid is accepted as intentional because measurement paper is the product's core visual metaphor and is also used inside the physics instruments.

Remaining boundary: the application is a prototype with research-inspired probes. It does not claim validated psychometric instruments or classroom outcomes that have not yet been collected.
