import { PROBES, MISCONCEPTIONS, LABS, latestResponsesByProbe, probePostCorrect, summarizeCalibration } from './diagnostics.js';
import { CONCEPTS, masteryCounts } from './graph.js';

export function hakeNormalizedGain(preScore, postScore) {
  const pre = Number(preScore);
  const post = Number(postScore);
  if (!Number.isFinite(pre) || !Number.isFinite(post) || pre < 0 || pre > 1 || post < 0 || post > 1) {
    throw new Error('Hake gain requires pre and post scores between 0 and 1');
  }
  if (pre === 1) return null;
  return (post - pre) / (1 - pre);
}

export function probeLearningScores(responseState = {}, labState = {}) {
  const rows = PROBES.map((probe) => {
    const record = responseState[probe.id];
    if (!record) {
      return {
        probeId: probe.id,
        assessed: false,
        preCorrect: false,
        postCorrect: false,
        firstConfidence: null,
        latestConfidence: null,
        attempts: 0
      };
    }
    return {
      probeId: probe.id,
      assessed: true,
      preCorrect: Boolean(record.firstCorrect),
      postCorrect: probePostCorrect(record, labState),
      firstConfidence: record.firstConfidence,
      latestConfidence: record.confidence,
      attempts: record.attemptCount || (Array.isArray(record.attempts) ? record.attempts.length : 1)
    };
  });
  const assessed = rows.filter((row) => row.assessed);
  const denominator = assessed.length;
  const preScore = denominator ? assessed.filter((row) => row.preCorrect).length / denominator : null;
  const postScore = denominator ? assessed.filter((row) => row.postCorrect).length / denominator : null;
  const gain = preScore === null || postScore === null ? null : hakeNormalizedGain(preScore, postScore);
  return {
    rows,
    assessedCount: denominator,
    totalProbes: PROBES.length,
    complete: denominator === PROBES.length,
    preScore,
    postScore,
    gain
  };
}

export function buildCalibrationModel(responseState = {}) {
  const latest = latestResponsesByProbe(responseState);
  const points = latest.map((record, index) => ({
    probeId: record.probeId,
    correct: record.correct,
    confidence: record.confidence,
    x: record.confidence,
    y: record.correct ? 1 : 0,
    quadrant: record.correct
      ? record.confidence >= 70 ? 'calibrated-mastery' : 'tentative-understanding'
      : record.confidence >= 70 ? 'overconfident-misconception' : 'known-gap',
    index
  }));
  return {
    points,
    summary: summarizeCalibration(latest),
    threshold: 70
  };
}

export function misconceptionLedger(responseState = {}) {
  const rows = [];
  for (const misconception of Object.values(MISCONCEPTIONS)) {
    const records = Object.values(responseState).filter((record) => record.misconceptionId === misconception.id);
    if (!records.length) continue;
    const latest = records[records.length - 1];
    rows.push({
      id: misconception.id,
      name: misconception.name,
      labId: misconception.labId,
      occurrences: records.length,
      latestConfidence: latest.confidence,
      firstObserved: records[0].timestamp,
      latestObserved: latest.timestamp
    });
  }
  return rows;
}

export function buildSessionReport(state) {
  const responses = state.responses || {};
  const labs = state.labs || {};
  const calibration = buildCalibrationModel(responses);
  const learning = probeLearningScores(responses, labs);
  const concepts = masteryCounts(responses, labs);
  return {
    product: 'ConceptForge',
    reportVersion: 1,
    generatedAt: new Date().toISOString(),
    privacy: 'All data in this report was generated locally in the browser. ConceptForge stores no account and transmits no analytics.',
    diagnosticResponses: Object.values(responses).map((record) => ({
      probeId: record.probeId,
      correct: record.correct,
      confidence: record.confidence,
      misconceptionId: record.misconceptionId,
      misconceptionName: record.misconceptionName,
      firstCorrect: record.firstCorrect,
      firstConfidence: record.firstConfidence,
      attempts: record.attemptCount,
      timestamp: record.timestamp
    })),
    misconceptionLedger: misconceptionLedger(responses),
    laboratoryProgress: Object.fromEntries(Object.keys(LABS).map((labId) => {
      const lab = labs[labId] || {};
      return [labId, {
        verified: Boolean(lab.verified),
        runs: lab.runs || 0,
        observationSeconds: lab.observationSeconds || 0,
        prediction: lab.prediction || null,
        reconciliation: lab.reconciliation || null,
        completedAt: lab.completedAt || null
      }];
    })),
    conceptMastery: concepts,
    calibration: {
      threshold: calibration.threshold,
      summary: calibration.summary,
      points: calibration.points
    },
    learningGain: learning
  };
}

function percent(value) {
  return value === null || value === undefined ? 'not yet defined' : `${Math.round(value * 100)}%`;
}

export function reportAsMarkdown(report) {
  const misconceptionLines = report.misconceptionLedger.length
    ? report.misconceptionLedger.map((row) => `| ${row.name} | ${row.occurrences} | ${row.latestConfidence}% | ${row.labId} |`).join('\n')
    : '| No misconception evidence recorded yet | 0 | - | - |';
  const labLines = Object.entries(report.laboratoryProgress).map(([labId, row]) =>
    `| ${LABS[labId].title} | ${row.verified ? 'verified' : 'not verified'} | ${row.runs} | ${Number(row.observationSeconds).toFixed(1)} s |`
  ).join('\n');
  return `# ConceptForge Session Diagnostic Report

Generated locally at ${report.generatedAt}

## Learner evidence

| Measure | Value |
| --- | --- |
| Diagnostic probes assessed | ${report.learningGain.assessedCount} of ${report.learningGain.totalProbes} |
| Baseline first-attempt score | ${percent(report.learningGain.preScore)} |
| Reconciled post score | ${percent(report.learningGain.postScore)} |
| Hake normalized gain g | ${report.learningGain.gain === null ? 'not yet defined' : report.learningGain.gain.toFixed(3)} |
| Concepts mastered | ${report.conceptMastery.mastered} of ${report.conceptMastery.total} |
| Active misconception nodes | ${report.conceptMastery.activeMisconception} |
| Fragile low-confidence nodes | ${report.conceptMastery.fragile} |

## Calibration summary

| Quadrant | Count |
| --- | --- |
| Calibrated mastery | ${report.calibration.summary['calibrated-mastery']} |
| Overconfident misconception | ${report.calibration.summary['overconfident-misconception']} |
| Tentative understanding | ${report.calibration.summary['tentative-understanding']} |
| Known gap | ${report.calibration.summary['known-gap']} |

## Misconception ledger

| Misconception | Occurrences | Latest confidence | Counter-example lab |
| --- | --- | --- | --- |
${misconceptionLines}

## Predict-Observe-Explain laboratories

| Laboratory | Status | Runs | Observation time |
| --- | --- | --- | --- |
${labLines}

## Privacy note

${report.privacy}
`;
}

export function downloadTextFile(filename, text, mimeType) {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export const EVALUATION_BLUEPRINT = [
  {
    title: 'Pilot question',
    body: 'Does misconception-specific Predict-Observe-Explain practice produce larger normalized learning gains and better confidence calibration than answer-only review? The pilot treats this as a measurable question, not as a foregone conclusion.'
  },
  {
    title: 'Classroom protocol',
    body: 'Recruit two sections in the same physics course. Both sections complete the same conceptual pre-test. The comparison section receives ordinary corrective feedback, while the ConceptForge section receives misconception cards, mandatory predictions, counter-example simulations, and written reconciliation. Both sections complete the same post-test after the intervention and a delayed retention check.'
  },
  {
    title: 'Measurement design',
    body: 'Use established instruments as references rather than claiming this prototype is already validated. Suitable anchors include Force Concept Inventory style mechanics items, EMCA-style circuit reasoning, and thermal concept evaluation items. Score first attempts as baseline, reconciled performance as post performance, and calculate Hake normalized gain g only on matched items.'
  },
  {
    title: 'Analysis plan',
    body: 'Report mean normalized gain, item-level difficulty, confidence accuracy, overconfident misconception frequency, and prerequisite repair order. Compare groups with appropriate uncertainty intervals and examine whether gains persist on delayed items rather than relying on immediate quiz performance.'
  },
  {
    title: 'Accessibility and learner safety',
    body: 'The interface uses local data only, high-contrast states, keyboard-operable controls, redundant text labels, reduced-motion support, and zero-shame language. Misconceptions are framed as productive evidence about thinking, not as personal failure.'
  },
  {
    title: 'AI usage disclosure',
    body: 'AI assistance was used transparently during implementation for drafting, code iteration, verification planning, and copy refinement. Physics content, pedagogy claims, and evaluation plans require teacher review before classroom use. No student results are invented in this prototype.'
  }
];

export const RESEARCH_NOTES = [
  'Predict-Observe-Explain is used here as a structured elicitation and conceptual-change cycle: commit to a prediction, observe evidence that can contradict it, then reconcile the difference explicitly.',
  'Diagnostic distractors are inspired by widely documented novice ideas in mechanics, circuits, and thermal physics. ConceptForge items are prototype probes and are not represented as validated replacements for published instruments.',
  'Hake normalized gain is displayed only for matched first-attempt and reconciled responses. A perfect baseline makes g undefined rather than silently converting it to a flattering number.'
];

export function conceptProgressRows(responseState = {}, labState = {}) {
  return CONCEPTS.map((concept) => ({
    id: concept.id,
    label: concept.label,
    domain: concept.domain,
    prerequisites: [...concept.prerequisites]
  }));
}
