import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PROBES,
  MISCONCEPTIONS,
  LABS,
  LAB_ORDER,
  DOMAIN_ORDER,
  classifyResponse,
  upsertProbeAttempt,
  calibrationQuadrant,
  summarizeCalibration,
  probePostCorrect
} from '../src/diagnostics.js';
import {
  CONCEPTS,
  CONCEPT_MAP,
  EDGES,
  topologicalSort,
  prerequisiteChain,
  graphStates,
  masteryCounts,
  conceptState
} from '../src/graph.js';
import {
  ImpulsePuckSimulation,
  CircuitSimulation,
  ThermalTouchSimulation,
  GravityDropSimulation,
  SIMULATION_DEFINITIONS,
  evaluateReconciliation
} from '../src/simulations.js';
import {
  hakeNormalizedGain,
  probeLearningScores,
  buildCalibrationModel,
  buildSessionReport,
  reportAsMarkdown
} from '../src/evaluation.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const eps = 1e-9;

function stepMany(sim, seconds, dt = 1 / 120) {
  const steps = Math.round(seconds / dt);
  for (let i = 0; i < steps; i += 1) sim.step(dt);
}

test('diagnostic bank has eight probes across four domains with complete misconception mappings', () => {
  assert.equal(PROBES.length, 8);
  assert.equal(new Set(PROBES.map((probe) => probe.domain)).size, 4);
  for (const domain of DOMAIN_ORDER) {
    assert.equal(PROBES.filter((probe) => probe.domain === domain).length, 2, domain);
  }
  for (const probe of PROBES) {
    assert.equal(probe.options.length, 4, probe.id);
    assert.equal(probe.options.filter((option) => option.correct).length, 1, probe.id);
    assert.ok(LABS[probe.labId], probe.id);
    assert.ok(probe.conceptIds.length >= 1, probe.id);
    for (const option of probe.options) {
      if (!option.correct) {
        const misconception = MISCONCEPTIONS[option.misconceptionId];
        assert.ok(misconception, `${probe.id}/${option.id} lacks a named misconception`);
        assert.ok(LABS[misconception.labId], misconception.id);
        assert.ok(misconception.socraticHint.length > 20, misconception.id);
        assert.ok(misconception.evidenceFocus.length > 20, misconception.id);
      }
    }
  }
  assert.deepEqual(LAB_ORDER, ['impulse', 'circuit', 'thermal', 'gravity']);
});

test('misconception classifier preserves correctness, confidence, and counter-example routing', () => {
  const correct = classifyResponse('mech-inertia-puck', 'a', 87, '2026-12-08T00:00:00.000Z');
  assert.equal(correct.correct, true);
  assert.equal(correct.confidence, 87);
  assert.equal(correct.misconceptionId, null);
  assert.equal(correct.labId, 'impulse');

  const wrong = classifyResponse('circ-series-current', 'b', 91, '2026-12-08T00:00:00.000Z');
  assert.equal(wrong.correct, false);
  assert.equal(wrong.misconceptionId, 'current-attenuation');
  assert.equal(wrong.misconceptionName, 'Current Attenuation: Resistors Consume Current');
  assert.equal(wrong.labId, 'circuit');

  assert.throws(() => classifyResponse('circ-series-current', 'missing', 50));
  assert.throws(() => classifyResponse('circ-series-current', 'b', 101));
});

test('attempt history preserves first-attempt baseline while latest evidence updates', () => {
  const wrong = classifyResponse('thermal-touch-equilibrium', 'b', 88);
  const first = upsertProbeAttempt(null, wrong);
  assert.equal(first.firstCorrect, false);
  assert.equal(first.attemptCount, 1);
  const correct = classifyResponse('thermal-touch-equilibrium', 'a', 76);
  const updated = upsertProbeAttempt(first, correct);
  assert.equal(updated.correct, true);
  assert.equal(updated.firstCorrect, false);
  assert.equal(updated.firstConfidence, 88);
  assert.equal(updated.attemptCount, 2);
  assert.equal(probePostCorrect(updated, {}), true);
});

test('calibration quadrants and summary classify confidence against correctness', () => {
  assert.equal(calibrationQuadrant(true, 80), 'calibrated-mastery');
  assert.equal(calibrationQuadrant(false, 80), 'overconfident-misconception');
  assert.equal(calibrationQuadrant(true, 40), 'tentative-understanding');
  assert.equal(calibrationQuadrant(false, 40), 'known-gap');
  const summary = summarizeCalibration([
    { correct: true, confidence: 80 },
    { correct: false, confidence: 90 },
    { correct: true, confidence: 30 },
    { correct: false, confidence: 20 }
  ]);
  assert.equal(summary.total, 4);
  assert.equal(summary['calibrated-mastery'], 1);
  assert.equal(summary['overconfident-misconception'], 1);
  assert.equal(summary.accuracy, 0.5);
  assert.equal(summary.meanConfidence, 55);
});

test('concept graph is a valid DAG and preserves every required prerequisite chain', () => {
  assert.equal(CONCEPTS.length, 13, 'the brief enumerates thirteen distinct concept names across its three chains');
  const order = topologicalSort();
  assert.equal(order.length, CONCEPTS.length);
  const position = new Map(order.map((id, index) => [id, index]));
  for (const edge of EDGES) {
    assert.ok(position.get(edge.from) < position.get(edge.to), `${edge.from} must precede ${edge.to}`);
  }
  const expectedChains = [
    ['vectors', 'net-force', 'acceleration', 'constant-velocity-inertia', 'projectile-independence'],
    ['charge-conservation', 'series-current', 'voltage-drop', 'power'],
    ['thermal-energy', 'specific-heat', 'thermal-conductivity', 'equilibrium']
  ];
  for (const chain of expectedChains) {
    for (let i = 1; i < chain.length; i += 1) {
      assert.ok(CONCEPT_MAP[chain[i]].prerequisites.includes(chain[i - 1]), `${chain[i - 1]} -> ${chain[i]}`);
    }
    assert.deepEqual(prerequisiteChain(chain[chain.length - 1]), chain);
  }
});

test('graph prerequisite blocking and misconception state priority behave correctly', () => {
  const empty = graphStates({}, {});
  assert.equal(empty['vectors'].state, 'untested');
  assert.equal(empty['net-force'].state, 'blocked');
  assert.equal(empty['power'].state, 'blocked');
  assert.equal(empty['charge-conservation'].state, 'untested');

  const wrong = upsertProbeAttempt(null, classifyResponse('grav-vacuum-mass', 'b', 82));
  const active = conceptState('projectile-independence', { 'grav-vacuum-mass': wrong }, {});
  assert.equal(active.state, 'active-misconception');

  const correct = upsertProbeAttempt(null, classifyResponse('circ-series-current', 'a', 86));
  const responses = { 'circ-series-current': correct };
  assert.equal(conceptState('charge-conservation', responses, {}).state, 'mastered');
  assert.equal(conceptState('series-current', responses, {}).state, 'mastered');

  const fragile = upsertProbeAttempt(null, classifyResponse('thermal-specific-heat', 'a', 40));
  assert.equal(conceptState('specific-heat', { 'thermal-specific-heat': fragile }, {}).state, 'fragile');

  const counts = masteryCounts(responses, {});
  assert.equal(counts.mastered, 2);
});

test('laboratory verification converts a diagnosed misconception into resolved post evidence', () => {
  const wrong = upsertProbeAttempt(null, classifyResponse('mech-inertia-puck', 'b', 92));
  const responses = { 'mech-inertia-puck': wrong };
  assert.equal(conceptState('net-force', responses, {}).state, 'active-misconception');
  assert.equal(probePostCorrect(wrong, {}), false);
  const labs = { impulse: { verified: true } };
  assert.equal(probePostCorrect(wrong, labs), true);
  assert.equal(conceptState('net-force', responses, labs).state, 'mastered');
});

test('impulse simulation invariant: zero net force produces constant velocity', () => {
  const sim = new ImpulsePuckSimulation({ frictionEnabled: false });
  stepMany(sim, 0.5);
  const v1 = { ...sim.velocity };
  const x1 = sim.position.x;
  assert.equal(sim.netForce().x, 0);
  assert.equal(sim.netForce().y, 0);
  assert.ok(v1.x > 1, 'the kick should have accelerated the puck');
  stepMany(sim, 0.7);
  assert.ok(Math.abs(sim.velocity.x - v1.x) < eps);
  assert.ok(Math.abs(sim.velocity.y - v1.y) < eps);
  assert.ok(sim.position.x > x1, 'the puck continues moving at constant velocity');
  const telemetry = sim.telemetry();
  assert.equal(telemetry.netForce, 0);
});

test('impulse simulation friction removes energy only when enabled', () => {
  const frictionless = new ImpulsePuckSimulation({ frictionEnabled: false });
  const frictional = new ImpulsePuckSimulation({ frictionEnabled: true });
  stepMany(frictionless, 1.4);
  stepMany(frictional, 1.4);
  assert.ok(frictional.telemetry().speed < frictionless.telemetry().speed);
  assert.ok(frictional.telemetry().frictionForce > 0);
});

test('Kirchhoff series invariant: current before and after resistor is identical while voltage drops', () => {
  const sim = new CircuitSimulation({ voltage: 9, resistance: 90, topology: 'series' });
  stepMany(sim, 1);
  const telemetry = sim.telemetry();
  assert.equal(telemetry.currentBefore, telemetry.currentAfter);
  assert.ok(Math.abs(telemetry.currentBefore - 0.1) < 1e-12);
  assert.ok(telemetry.voltageDrop > 8.9);
  assert.ok(telemetry.power > 0);
  sim.setResistance(180);
  assert.ok(sim.telemetry().currentBefore < telemetry.currentBefore);
  assert.equal(sim.telemetry().currentBefore, sim.telemetry().currentAfter);
  sim.setTopology('parallel');
  assert.ok(sim.telemetry().totalCurrent > sim.telemetry().primaryBranch);
});

test('thermal simulation starts both blocks at 22 C and makes aluminum skin interface cooler with larger heat flux', () => {
  const sim = new ThermalTouchSimulation();
  let telemetry = sim.telemetry();
  assert.equal(telemetry.aluminum.core, 22);
  assert.equal(telemetry.wood.core, 22);
  assert.equal(telemetry.aluminum.heatFlux, 0);
  sim.setTouching(true);
  stepMany(sim, 1.2);
  telemetry = sim.telemetry();
  assert.ok(telemetry.aluminum.interface < telemetry.wood.interface, 'aluminum should cool the skin interface more');
  assert.ok(telemetry.aluminum.heatFlux > telemetry.wood.heatFlux, 'aluminum should carry larger initial heat flux');
  assert.ok(telemetry.aluminum.interface < telemetry.fingerTemp);
  assert.ok(telemetry.wood.interface < telemetry.fingerTemp);
});

test('vacuum free fall invariant: mass and horizontal velocity do not alter vertical position', () => {
  const sim = new GravityDropSimulation({ airDrag: false });
  stepMany(sim, 1.1);
  const telemetry = sim.telemetry();
  assert.ok(Math.abs(telemetry.objects.light.y - telemetry.objects.heavy.y) < 1e-10);
  assert.ok(Math.abs(telemetry.objects.light.y - telemetry.objects.projectile.y) < 1e-10);
  assert.ok(telemetry.objects.projectile.x > 0, 'horizontal projectile should move horizontally');
  assert.ok(telemetry.objects.light.vy > 9, 'vertical speed should increase under gravity');
});

test('air drag is separable from the vacuum gravitational baseline', () => {
  const vacuum = new GravityDropSimulation({ airDrag: false });
  const drag = new GravityDropSimulation({ airDrag: true });
  stepMany(vacuum, 1.2);
  stepMany(drag, 1.2);
  assert.ok(Math.abs(vacuum.objects.light.y - vacuum.objects.heavy.y) < 1e-10);
  assert.ok(Math.abs(drag.objects.light.y - drag.objects.heavy.y) > 0.01, 'drag should create a mass-dependent difference');
  assert.ok(drag.objects.light.y < vacuum.objects.light.y, 'drag should reduce fall distance for the light sphere');
});

test('POE reconciliation accepts evidence-aligned explanations and rejects insufficient ones', () => {
  assert.equal(evaluateReconciliation('impulse', 'newton').accepted, true);
  assert.equal(evaluateReconciliation('impulse', 'hidden').accepted, false);
  assert.equal(evaluateReconciliation('circuit', 'same').accepted, false, 'prediction identifiers are not reconciliation identifiers');
  const written = evaluateReconciliation('gravity', 'In vacuum the same vertical acceleration is measured for every mass because air drag is absent.');
  assert.equal(written.accepted, true);
  assert.equal(evaluateReconciliation('thermal', 'it feels different').accepted, false);
});

test('Hake normalized learning gain formula and edge cases are exact', () => {
  assert.ok(Math.abs(hakeNormalizedGain(0.2, 0.6) - 0.5) < eps);
  assert.ok(Math.abs(hakeNormalizedGain(0, 0.75) - 0.75) < eps);
  assert.equal(hakeNormalizedGain(1, 1), null);
  assert.throws(() => hakeNormalizedGain(-0.1, 0.5));
  assert.throws(() => hakeNormalizedGain(0.5, 1.2));
});

test('learning score model compares matched first attempts with reconciled post evidence', () => {
  const wrong = upsertProbeAttempt(null, classifyResponse('circ-series-current', 'b', 88));
  const correct = upsertProbeAttempt(null, classifyResponse('thermal-specific-heat', 'a', 90));
  const responses = {
    'circ-series-current': wrong,
    'thermal-specific-heat': correct
  };
  const before = probeLearningScores(responses, {});
  assert.equal(before.assessedCount, 2);
  assert.equal(before.preScore, 0.5);
  assert.equal(before.postScore, 0.5);
  assert.equal(before.gain, 0);
  const after = probeLearningScores(responses, { circuit: { verified: true } });
  assert.equal(after.preScore, 0.5);
  assert.equal(after.postScore, 1);
  assert.equal(after.gain, 1);
});

test('session report is structured, local-first, and exportable as Markdown', () => {
  const wrong = upsertProbeAttempt(null, classifyResponse('grav-vacuum-mass', 'b', 86));
  const state = {
    responses: { 'grav-vacuum-mass': wrong },
    labs: { gravity: { verified: false, runs: 1, observationSeconds: 3.2 } }
  };
  const report = buildSessionReport(state);
  assert.equal(report.product, 'ConceptForge');
  assert.equal(report.diagnosticResponses.length, 1);
  assert.equal(report.misconceptionLedger[0].id, 'mass-dependent-free-fall');
  assert.equal(report.laboratoryProgress.gravity.runs, 1);
  assert.ok(report.privacy.includes('transmits no analytics'));
  const markdown = reportAsMarkdown(report);
  assert.ok(markdown.includes('Hake normalized gain g'));
  assert.ok(markdown.includes('Mass-Dependent Free Fall'));
});

test('calibration model produces plot points and complete static report inputs', () => {
  const response = upsertProbeAttempt(null, classifyResponse('mech-inertia-puck', 'a', 92));
  const model = buildCalibrationModel({ 'mech-inertia-puck': response });
  assert.equal(model.points.length, 1);
  assert.equal(model.points[0].quadrant, 'calibrated-mastery');
  assert.equal(model.summary.total, 1);
});

test('static application files exist, are referenced, and contain no runtime network dependency', () => {
  const required = [
    'index.html',
    'styles.css',
    'src/app.js',
    'src/diagnostics.js',
    'src/graph.js',
    'src/simulations.js',
    'src/evaluation.js'
  ];
  for (const file of required) {
    assert.ok(existsSync(path.join(root, file)), file);
    assert.ok(statSync(path.join(root, file)).size > 500, `${file} should not be empty`);
  }
  const html = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('<script type="module" src="src/app.js"></script>'));
  assert.ok(html.includes('id="concept-graph"'));
  assert.ok(html.includes('id="calibration-plot"'));
  assert.ok(html.includes('id="lab-workspace"'));
  const bundleText = required.map((file) => readFileSync(path.join(root, file), 'utf8')).join('\n');
  assert.equal(/https?:\/\//.test(bundleText), false, 'runtime files must not depend on network URLs');
  assert.equal(/[—–]/.test(bundleText), false, 'em dashes and en dashes are disallowed punctuation in this workspace');
});

test('bundled fonts referenced by CSS exist locally', () => {
  const css = readFileSync(path.join(root, 'styles.css'), 'utf8');
  const urls = [...css.matchAll(/url\("(assets\/fonts\/[^"]+)"\)/g)].map((match) => match[1]);
  assert.ok(urls.length >= 4);
  for (const url of urls) {
    assert.ok(existsSync(path.join(root, url)), url);
  }
});

test('POE laboratory definitions require prediction, observation, and evidence reconciliation', () => {
  for (const labId of LAB_ORDER) {
    const definition = SIMULATION_DEFINITIONS[labId];
    assert.ok(definition.predictionOptions.some((option) => option.id === definition.correctPredictionId));
    assert.equal(definition.reconciliationOptions.filter((option) => option.correct).length, 1);
    assert.ok(definition.keywords.length >= 3);
    assert.ok(definition.observePrompt.length > 30);
    assert.ok(definition.masteryStatement.length > 30);
  }
});


test('hackathon package includes verified screenshots, documentation, font licenses, and no local private paths', () => {
  const screenshots = [
    'screenshots/01_diagnostic_probe.png',
    'screenshots/02_prerequisite_graph.png',
    'screenshots/03_poe_physics_sandbox.png',
    'screenshots/04_calibration_evaluation.png'
  ];
  for (const file of screenshots) {
    const data = readFileSync(path.join(root, file));
    assert.equal(data.readUInt32BE(16), 1440, `${file} width`);
    assert.equal(data.readUInt32BE(20), 900, `${file} height`);
    assert.ok(data.length > 100000, `${file} should be a real rendered capture`);
  }
  for (const file of [
    'README.md',
    'DEVPOST_SUBMISSION.md',
    'DESIGN.md',
    'PRODUCT.md',
    'assets/fonts/README.md',
    'assets/fonts/OFL-source-serif-4.txt',
    'assets/fonts/OFL-ibm-plex.txt'
  ]) {
    assert.ok(statSync(path.join(root, file)).size > 300, `${file} should be present and substantive`);
  }
  const inspectedFiles = [
    'index.html',
    'styles.css',
    'src/app.js',
    'src/diagnostics.js',
    'src/graph.js',
    'src/simulations.js',
    'src/evaluation.js',
    'README.md',
    'DEVPOST_SUBMISSION.md',
    'DESIGN.md',
    'PRODUCT.md'
  ];
  const localPathMarker = '/' + 'Users' + '/';
  const mailMarker = 'gmail' + '.com';
  const personalName = 'Aariv' + ' Patel';
  for (const file of inspectedFiles) {
    const text = readFileSync(path.join(root, file), 'utf8');
    assert.equal(text.includes(localPathMarker), false, `${file} must not contain local absolute paths`);
    assert.equal(text.includes(mailMarker), false, `${file} must not contain private mail addresses`);
    assert.equal(text.includes(personalName), false, `${file} must not contain the student's private full name`);
  }
});
