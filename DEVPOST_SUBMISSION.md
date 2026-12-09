# ConceptForge

## Tagline

A misconception-diagnostic physics studio that turns wrong answers into Predict-Observe-Explain experiments.

## Inspiration

Students often leave physics instruction able to repeat the correct answer while still carrying the original mental model that caused the mistake. A learner may say that current is conserved, yet still privately imagine a resistor consuming current. Another may select the right free-fall answer in vacuum, yet believe horizontal motion holds a projectile up.

ConceptForge was built around a simple educational problem: incorrect answers are not only deficits. They are evidence about thinking. The project combines misconception research, prerequisite structure, confidence calibration, and counter-example driven Predict-Observe-Explain learning in one live studio.

## What it does

ConceptForge hits all three ConstructEd themes simultaneously.

### Understand and Diagnose

The diagnostic engine contains eight research-inspired conceptual probes across Newtonian mechanics, DC electric circuits, thermal physics, and gravity. Before submitting, the learner selects an answer and sets a confidence level from 0 to 100 percent.

Every wrong distractor maps to a specific named misconception rather than a generic incorrect mark. Examples include:

- Impetus Theory: Motion Requires Continuous Force
- Current Attenuation: Resistors Consume Current
- Temperature-Conductivity Conflation
- Mass-Dependent Free Fall

The learner immediately receives a diagnostic card, a zero-shame explanation, a Socratic persistence hint, and a direct path to the matching counter-example laboratory.

The prerequisite knowledge map makes repair order visible. Thirteen distinct concept nodes across the mechanics, circuit, and thermal chains update live as untested, active misconception, fragile low-confidence knowledge, mastered, or blocked by a prerequisite.

### Explain and Explore

Four 60 fps Canvas laboratories implement the full Predict-Observe-Explain cycle:

1. **Frictionless Puck and Impulse Lab**: a single kick produces motion, then the force vector vanishes while velocity remains constant. Friction can be toggled to separate ideal inertia from everyday experience.
2. **Kirchhoff Series-Parallel Circuit Lab**: animated charge carriers, two series ammeters, a voltmeter, resistance control, and a parallel-branch comparison show `I_1 = I_2` while potential drops across the resistor.
3. **Metal versus Wood Thermal Touch Calorimeter**: both blocks begin at exactly 22.0 C. A 37.0 C probe reveals why higher thermal conductivity makes aluminum feel colder even though the temperatures start equal.
4. **Vacuum versus Air-Drag Drop and Horizontal Launch Lab**: 1 kg and 10 kg spheres fall beside a horizontally launched ball. In vacuum their vertical positions match; air drag can then be enabled as a separate interaction.

The learner cannot run an experiment before locking a prediction. After enough observation time, the Explain step asks for an evidence-based reconciliation. A correct reconciliation converts the diagnosed misconception into verified mastery and updates the knowledge map, mastery strip, calibration model, and report.

### Support and Empower

ConceptForge treats confidence as information, not shame. The calibration quadrant separates:

- calibrated mastery
- overconfident misconception
- tentative understanding
- known gap

The evaluation panel computes Hake normalized learning gain, `g = (post - pre) / (1 - pre)`, only on matched first-attempt and reconciled probes. A perfect baseline leaves `g` undefined rather than hiding the mathematics.

A downloadable session diagnostic report is available as JSON or Markdown. It is generated locally and never transmitted.

## How we built it

ConceptForge is a zero-build static web application written with HTML, CSS, JavaScript ES modules, Canvas 2D, SVG, and localStorage. It uses no backend, account system, analytics, tracking, API keys, or external runtime assets. Fonts are bundled locally so the application works offline.

The implementation separates the product into testable modules:

- `diagnostics.js` for probes, misconceptions, classifier logic, and calibration
- `graph.js` for the prerequisite DAG and mastery-state computation
- `simulations.js` for physics models, POE definitions, and Canvas rendering
- `evaluation.js` for Hake gain, reports, calibration analysis, and evaluation planning
- `app.js` for browser state, routing, interaction, and persistence

Automated tests verify the misconception classifier, graph topology, prerequisite blocking, physics invariants, reconciliation logic, Hake gain formula, report generation, static assets, and offline constraints.

## Evidence and verification

The automated suite currently passes **22 of 22 tests**. Physics checks include:

- zero net force produces constant velocity in the frictionless puck model
- current before and after a series resistor is identical
- aluminum produces a cooler skin-interface temperature and larger heat flux than wood after touch
- 1 kg and 10 kg spheres have matching vertical positions in vacuum
- horizontal launch does not alter ideal vertical fall
- air drag is separable from the vacuum gravitational baseline
- Hake gain `(post - pre) / (1 - pre)` is computed exactly

Four real 1440 by 900 browser screenshots are included in the repository. The final browser verification pass reported zero JavaScript console errors and zero uncaught page errors.

## What makes it original

ConceptForge does not treat a simulation as a decorative add-on next to a quiz. The quiz, misconception model, prerequisite graph, simulation, confidence calibration, and evaluation report share one state model. A wrong answer changes the graph, selects the relevant counter-example, frames the prediction, and becomes part of the learning-gain calculation.

This makes the prototype both a learner-facing studio and a measurable classroom research instrument.

## Challenges

The main design challenge was avoiding a false sense of precision. Confidence, misconception labels, and normalized gain can look more authoritative than the evidence warrants. The interface therefore distinguishes prototype probes from validated instruments, preserves first attempts separately from later attempts, leaves gain undefined for a perfect baseline, and avoids fabricated classroom outcomes.

A second challenge was making each simulation physically meaningful rather than decorative. The automated tests encode the central invariants directly so the visual model cannot silently drift away from the pedagogy.

## What we learned

Misconception diagnosis is most useful when the feedback loop is specific. A statement such as "review Newton's laws" does not tell the learner what to repair. A named idea, a confidence value, a prerequisite chain, and a concrete falsifying observation create a much more actionable next step.

The project also reinforced that evaluation must be part of the product architecture from the start, not a paragraph added after the demo works.

## What is next

The evaluation blueprint proposes a two-section classroom pilot using matched pre-test and post-test conceptual instruments, delayed retention items, confidence calibration analysis, item-level difficulty analysis, and uncertainty-aware comparison between ConceptForge and answer-only review.

Before classroom use, a physics teacher should review the probe wording and physics model assumptions. Future work includes teacher-authored probe banks, richer circuit construction, accessibility testing with learners, offline package installation, and replication of the pilot across multiple instructors.

## AI usage disclosure

AI assistance was used transparently for implementation drafting, code iteration, verification planning, visual refinement, and copy editing. The project does not use AI at runtime, sends no learner data to an AI service, and does not fabricate pilot results. Physics content, pedagogy claims, and any future classroom deployment require human teacher review.

## Built With

HTML5, CSS3, JavaScript ES modules, Canvas API, SVG, localStorage, Node.js test runner, static web hosting, offline-first architecture.

## Two-minute demo video script

**0:00 to 0:12**
Open on the diagnostic engine. Say: "ConceptForge treats a wrong answer as evidence about a mental model, not as a dead end."

**0:12 to 0:28**
Select the current-consumption distractor, show the confidence slider, and submit. Point out the named misconception card, the confidence calibration, and the Socratic hint.

**0:28 to 0:42**
Open the prerequisite knowledge map. Say: "The learner can see what is mastered, what is fragile, what is blocked, and exactly where the active misconception sits."

**0:42 to 1:10**
Open the circuit lab. Lock a prediction before running. Run the experiment and pause on the animated circuit. Point to Ammeter 1 and Ammeter 2 reading the same current while the voltmeter shows the potential drop.

**1:10 to 1:25**
Show the Explain step and the verified-mastery feedback. Say: "Prediction, observation, and reconciliation are one required cycle. The simulation is not optional decoration."

**1:25 to 1:43**
Move briefly through the puck, thermal, and gravity laboratories. Name the invariant each one tests.

**1:43 to 2:00**
Finish on the calibration and evaluation panel. Show the quadrant, Hake gain, downloadable report, pilot protocol, privacy boundary, and AI disclosure. End with: "ConceptForge turns misconceptions into measurable opportunities for repair."
