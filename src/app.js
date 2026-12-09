import {
  PROBES,
  DOMAIN_ORDER,
  LABS,
  LAB_ORDER,
  getProbe,
  getMisconception,
  classifyResponse,
  upsertProbeAttempt,
  calibrationQuadrant,
  misconceptionStatus
} from './diagnostics.js';
import {
  CONCEPTS,
  CONCEPT_MAP,
  EDGES,
  topologicalSort,
  prerequisiteChain,
  graphStates,
  masteryCounts
} from './graph.js';
import {
  SIMULATION_DEFINITIONS,
  createSimulation,
  evaluateReconciliation,
  renderSimulation
} from './simulations.js';
import {
  probeLearningScores,
  buildCalibrationModel,
  buildSessionReport,
  reportAsMarkdown,
  downloadTextFile,
  EVALUATION_BLUEPRINT,
  RESEARCH_NOTES
} from './evaluation.js';

const STORAGE_KEY = 'conceptforge-state-v1';
const CONFIDENCE_THRESHOLD = 70;
const MIN_OBSERVATION_SECONDS = 2.5;

const state = loadState();
const runtime = {
  view: 'diagnostic',
  activeProbeId: PROBES[0].id,
  activeLabId: 'impulse',
  selectedConceptId: 'net-force',
  simulations: {},
  runningLab: null,
  raf: null,
  lastFrame: 0,
  canvas: null,
  saveTimer: null,
  selectedOptions: {},
  confidenceDrafts: {}
};

function emptyLabState() {
  return Object.fromEntries(LAB_ORDER.map((labId) => [labId, {
    prediction: null,
    predictionLocked: false,
    runs: 0,
    observationSeconds: 0,
    verified: false,
    reconciliation: null,
    completedAt: null,
    feedback: null
  }]));
}

function freshState() {
  return {
    version: 1,
    sessionStarted: new Date().toISOString(),
    responses: {},
    labs: emptyLabState(),
    events: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    return {
      ...freshState(),
      ...parsed,
      responses: parsed.responses || {},
      labs: { ...emptyLabState(), ...(parsed.labs || {}) },
      events: Array.isArray(parsed.events) ? parsed.events : []
    };
  } catch (error) {
    console.warn('ConceptForge state could not be read, starting cleanly.', error);
    return freshState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('ConceptForge state could not be saved.', error);
  }
}

function saveStateSoon() {
  clearTimeout(runtime.saveTimer);
  runtime.saveTimer = setTimeout(saveState, 220);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function percent(value, digits = 0) {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'not defined';
  return `${(value * 100).toFixed(digits)}%`;
}

function formatSeconds(value) {
  return `${Number(value || 0).toFixed(1)} s`;
}

function routeParts() {
  const hash = window.location.hash.replace(/^#\/?/, '') || 'diagnostic';
  const parts = hash.split('/').filter(Boolean);
  return parts.length ? parts : ['diagnostic'];
}

function applyRoute() {
  const previousView = runtime.view;
  const [view, parameter] = routeParts();
  const validViews = ['diagnostic', 'graph', 'labs', 'calibration'];
  runtime.view = validViews.includes(view) ? view : 'diagnostic';
  if (runtime.view === 'diagnostic' && parameter && getProbe(parameter)) runtime.activeProbeId = parameter;
  if (runtime.view === 'labs' && parameter && LABS[parameter]) runtime.activeLabId = parameter;
  if (runtime.view === 'graph' && parameter && CONCEPT_MAP[parameter]) runtime.selectedConceptId = parameter;
  if (runtime.view !== 'labs') stopLabRuntime();
  renderApp();
  if (runtime.view !== previousView) window.scrollTo({ top: 0, behavior: 'auto' });
}

function navigate(fragment) {
  const next = `#${fragment}`;
  if (window.location.hash === next) applyRoute();
  else window.location.hash = next;
}

function navigateToLab(labId) {
  navigate(`labs/${labId}`);
}

function navigateToProbe(probeId) {
  navigate(`diagnostic/${probeId}`);
}

function statusLabel(record) {
  if (!record) return 'untested';
  if (record.correct) return record.confidence >= CONFIDENCE_THRESHOLD ? 'mastery evidence' : 'fragile evidence';
  return 'misconception evidence';
}

function statusClass(record) {
  if (!record) return 'untested';
  if (record.correct) return record.confidence >= CONFIDENCE_THRESHOLD ? 'mastered' : 'fragile';
  return 'active-misconception';
}

function renderApp() {
  document.body.dataset.view = runtime.view;
  document.querySelectorAll('.view').forEach((view) => {
    view.hidden = view.dataset.view !== runtime.view;
  });
  document.querySelectorAll('.nav-link').forEach((link) => {
    const active = link.dataset.route === runtime.view;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  renderMasteryStrip();
  if (runtime.view === 'diagnostic') renderDiagnostic();
  if (runtime.view === 'graph') renderGraph();
  if (runtime.view === 'labs') renderLabs();
  if (runtime.view === 'calibration') renderCalibration();
}

function renderMasteryStrip() {
  const counts = masteryCounts(state.responses, state.labs);
  const learning = probeLearningScores(state.responses, state.labs);
  const calibration = buildCalibrationModel(state.responses);
  const values = {
    'strip-mastered': `${counts.mastered}/${counts.total}`,
    'strip-misconceptions': String(counts.activeMisconception),
    'strip-calibration': calibration.summary.total ? `${calibration.summary['calibrated-mastery']} calibrated` : 'not yet',
    'strip-gain': learning.gain === null ? 'pending' : learning.gain.toFixed(2)
  };
  for (const [id, value] of Object.entries(values)) {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  }
  const bar = document.getElementById('strip-progress-bar');
  if (bar) bar.style.width = `${(counts.mastered / counts.total) * 100}%`;
}

function renderDiagnostic() {
  renderProbeList();
  renderProbeWorkspace();
  renderEvidencePanel();
}

function probesByDomain() {
  return DOMAIN_ORDER.map((domain) => ({
    domain,
    probes: PROBES.filter((probe) => probe.domain === domain)
  }));
}

function renderProbeList() {
  const container = document.getElementById('probe-list');
  if (!container) return;
  container.innerHTML = probesByDomain().map(({ domain, probes }) => `
    <section class="probe-domain" aria-label="${escapeHtml(domain)}">
      <h3>${escapeHtml(domain)}</h3>
      ${probes.map((probe) => {
        const record = state.responses[probe.id];
        const cls = statusClass(record);
        return `
          <button class="probe-select ${probe.id === runtime.activeProbeId ? 'active' : ''}" type="button" data-action="select-probe" data-probe-id="${probe.id}">
            <span class="status-dot ${cls}" aria-hidden="true"></span>
            <span class="probe-select-text">${escapeHtml(probe.title)}</span>
            <span class="probe-select-state">${statusLabel(record)}</span>
          </button>
        `;
      }).join('')}
    </section>
  `).join('');
}

function renderProbeWorkspace() {
  const probe = getProbe(runtime.activeProbeId) || PROBES[0];
  const record = state.responses[probe.id];
  const selected = runtime.selectedOptions[probe.id] || (record ? record.optionId : null);
  const confidence = runtime.confidenceDrafts[probe.id] ?? (record ? record.confidence : 55);
  const container = document.getElementById('probe-workspace');
  if (!container) return;
  container.innerHTML = `
    <h2 id="diagnostic-title">${escapeHtml(probe.question)}</h2>
    <p class="probe-setup">${escapeHtml(probe.setup)}</p>
    <div class="answer-list" role="radiogroup" aria-label="Answer choices">
      ${probe.options.map((option) => `
        <label class="answer-option ${selected === option.id ? 'selected' : ''}" data-option-id="${option.id}">
          <input type="radio" name="probe-answer" value="${option.id}" ${selected === option.id ? 'checked' : ''} data-input="probe-option">
          <span class="answer-marker" aria-hidden="true"></span>
          <span>${escapeHtml(option.text)}</span>
        </label>
      `).join('')}
    </div>
    <div class="confidence-panel">
      <div class="confidence-row">
        <label for="confidence-slider">Confidence</label>
        <output id="confidence-output" for="confidence-slider">${confidence}%</output>
      </div>
      <input id="confidence-slider" type="range" min="0" max="100" step="1" value="${confidence}" data-input="confidence">
      <div class="confidence-scale" aria-hidden="true"><span>uncertain</span><span>moderately sure</span><span>certain</span></div>
    </div>
    <div class="probe-actions">
      <button class="button primary" type="button" data-action="submit-probe" ${selected ? '' : 'disabled'}>Submit diagnostic</button>
      <button class="button secondary" type="button" data-action="open-probe-lab" data-lab-id="${probe.labId}">Open linked lab</button>
      <span class="probe-meta-inline">${escapeHtml(probe.domain)}, ${probe.conceptIds.length} linked concept${probe.conceptIds.length === 1 ? '' : 's'}, attempts ${record ? record.attemptCount : 0}</span>
    </div>
  `;
}

function renderEvidencePanel() {
  const probe = getProbe(runtime.activeProbeId) || PROBES[0];
  const record = state.responses[probe.id];
  const container = document.getElementById('evidence-panel');
  if (!container) return;
  if (!record) {
    container.innerHTML = `
      <div class="empty-evidence">
        <h2>Diagnostic evidence</h2>
        <p>Select an answer and confidence level. The response will be classified as mastery evidence, a known gap, or a named misconception with a matched counter-example laboratory.</p>
        <div class="diagnostic-flow" aria-label="Diagnostic flow">
          <div><strong>Answer + confidence</strong><span>first attempt preserved</span></div>
          <div><strong>Named idea</strong><span>distractor-specific diagnosis</span></div>
          <div><strong>Counter-example</strong><span>prediction tested live</span></div>
        </div>
        <ol class="protocol-list">
          <li>Commit before feedback.</li>
          <li>Inspect the idea behind the answer.</li>
          <li>Use evidence, not embarrassment, to revise it.</li>
        </ol>
      </div>
    `;
    return;
  }
  const quadrant = calibrationQuadrant(record.correct, record.confidence, CONFIDENCE_THRESHOLD).replaceAll('-', ' ');
  if (record.correct) {
    const fragile = record.confidence < CONFIDENCE_THRESHOLD;
    container.innerHTML = `
      <article class="diagnostic-card correct ${fragile ? 'fragile' : ''}">
        <h2>${fragile ? 'Tentative understanding' : 'Calibrated mastery evidence'}</h2>
        <p>${escapeHtml(probe.correctExplanation)}</p>
        <dl class="evidence-facts">
          <div><dt>Confidence</dt><dd>${record.confidence}%</dd></div>
          <div><dt>Calibration</dt><dd>${escapeHtml(quadrant)}</dd></div>
          <div><dt>Attempt</dt><dd>${record.attemptCount}</dd></div>
        </dl>
        <p class="socratic-note">${fragile ? 'The answer is correct, but low confidence marks the concept as fragile. Use the laboratory to make the evidence concrete.' : 'High confidence and correctness agree. A laboratory run can still strengthen transfer.'}</p>
        <button class="button primary" type="button" data-action="open-probe-lab" data-lab-id="${probe.labId}">Launch counter-example lab</button>
      </article>
    `;
    return;
  }
  const misconception = getMisconception(record.misconceptionId);
  const labState = state.labs[record.labId] || {};
  container.innerHTML = `
    <article class="diagnostic-card misconception">
      <h2>${escapeHtml(record.misconceptionName)}</h2>
      <p>${escapeHtml(misconception.description)}</p>
      <dl class="evidence-facts">
        <div><dt>Confidence</dt><dd>${record.confidence}%</dd></div>
        <div><dt>Calibration</dt><dd>${escapeHtml(quadrant)}</dd></div>
        <div><dt>Status</dt><dd>${labState.verified ? 'verified after lab' : misconceptionStatus(record.misconceptionId, state.responses, state.labs)}</dd></div>
      </dl>
      <section class="hint-box">
        <h3>Socratic persistence hint</h3>
        <p>${escapeHtml(misconception.socraticHint)}</p>
      </section>
      <section class="hint-box evidence-focus">
        <h3>Evidence to inspect</h3>
        <p>${escapeHtml(misconception.evidenceFocus)}</p>
      </section>
      <button class="button primary" type="button" data-action="open-probe-lab" data-lab-id="${record.labId}">Launch counter-example lab</button>
    </article>
  `;
}

function graphNodeColors(stateName) {
  return {
    untested: { fill: '#FFFDF8', stroke: '#8B95A1', text: '#4F5D6C' },
    'active-misconception': { fill: '#F8E5DB', stroke: '#C2592B', text: '#873B19' },
    fragile: { fill: '#F4EBD8', stroke: '#A56A16', text: '#6D4710' },
    mastered: { fill: '#DDF0ED', stroke: '#0D7377', text: '#075B5E' },
    blocked: { fill: '#E8E5DE', stroke: '#A7ADB4', text: '#68727E' }
  }[stateName] || { fill: '#FFFDF8', stroke: '#8B95A1', text: '#4F5D6C' };
}

function splitLabel(label) {
  const words = label.split(' ');
  if (label.length <= 16) return [label];
  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(' '), words.slice(midpoint).join(' ')];
}

function renderGraph() {
  const svg = document.getElementById('concept-graph');
  const inspector = document.getElementById('concept-inspector');
  if (!svg || !inspector) return;
  topologicalSort();
  const states = graphStates(state.responses, state.labs);
  const nodeW = 156;
  const nodeH = 58;
  const edgeMarkup = EDGES.map((edge) => {
    const from = CONCEPT_MAP[edge.from];
    const to = CONCEPT_MAP[edge.to];
    const startX = from.x + nodeW / 2;
    const endX = to.x - nodeW / 2 - 7;
    const y = from.y;
    return `<line class="graph-edge" x1="${startX}" y1="${y}" x2="${endX}" y2="${to.y}" marker-end="url(#arrowhead)"></line>`;
  }).join('');
  const nodeMarkup = CONCEPTS.map((concept) => {
    const entry = states[concept.id];
    const colors = graphNodeColors(entry.state);
    const lines = splitLabel(concept.label);
    const selected = runtime.selectedConceptId === concept.id;
    return `
      <g class="graph-node ${selected ? 'selected' : ''}" tabindex="0" role="button" aria-label="${escapeHtml(concept.label)}, ${entry.state.replaceAll('-', ' ')}" data-action="select-concept" data-concept-id="${concept.id}" transform="translate(${concept.x - nodeW / 2}, ${concept.y - nodeH / 2})">
        <rect width="${nodeW}" height="${nodeH}" rx="13" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="${selected ? 4 : 2}"></rect>
        <text x="${nodeW / 2}" y="${lines.length === 1 ? 25 : 18}" text-anchor="middle" class="node-title" fill="#132030">${escapeHtml(lines[0])}</text>
        ${lines[1] ? `<text x="${nodeW / 2}" y="34" text-anchor="middle" class="node-title" fill="#132030">${escapeHtml(lines[1])}</text>` : ''}
        <text x="${nodeW / 2}" y="50" text-anchor="middle" class="node-state" fill="${colors.text}">${entry.state.replaceAll('-', ' ')}</text>
      </g>
    `;
  }).join('');
  svg.innerHTML = `
    <defs>
      <marker id="arrowhead" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto">
        <path d="M 0 0 L 9 4.5 L 0 9 z" fill="#66727F"></path>
      </marker>
    </defs>
    <rect class="graph-paper" x="0" y="0" width="1100" height="620" rx="18"></rect>
    ${edgeMarkup}
    ${nodeMarkup}
  `;
  renderConceptInspector(states);
}

function relevantProbesForConcept(conceptId) {
  return PROBES.filter((probe) => probe.conceptIds.includes(conceptId));
}

function relevantLabsForConcept(conceptId) {
  return Object.values(LABS).filter((lab) => lab.conceptIds.includes(conceptId));
}

function renderConceptInspector(states = graphStates(state.responses, state.labs)) {
  const inspector = document.getElementById('concept-inspector');
  const concept = CONCEPT_MAP[runtime.selectedConceptId] || CONCEPTS[0];
  const entry = states[concept.id];
  const chain = prerequisiteChain(concept.id);
  const probes = relevantProbesForConcept(concept.id);
  const labs = relevantLabsForConcept(concept.id);
  inspector.innerHTML = `
    <article class="concept-card ${entry.state}">
      <h2>${escapeHtml(concept.label)}</h2>
      <p>${escapeHtml(concept.description)}</p>
      <dl class="evidence-facts">
        <div><dt>State</dt><dd>${entry.state.replaceAll('-', ' ')}</dd></div>
        <div><dt>Domain</dt><dd>${escapeHtml(concept.domain)}</dd></div>
        <div><dt>Prerequisite path</dt><dd>${chain.map((id) => CONCEPT_MAP[id].shortLabel).join(' -> ')}</dd></div>
      </dl>
      <div class="inspector-actions">
        ${probes.map((probe) => `<button class="button secondary" type="button" data-action="jump-probe" data-probe-id="${probe.id}">${escapeHtml(probe.title)}</button>`).join('')}
        ${labs.map((lab) => `<button class="button primary" type="button" data-action="open-probe-lab" data-lab-id="${lab.id}">Open ${escapeHtml(lab.shortTitle)}</button>`).join('')}
      </div>
    </article>
  `;
}

function labState(labId) {
  return state.labs[labId] || emptyLabState()[labId];
}

function getSimulation(labId) {
  if (!runtime.simulations[labId]) runtime.simulations[labId] = createSimulation(labId);
  return runtime.simulations[labId];
}

function renderLabs() {
  const tabs = document.getElementById('lab-tabs');
  const workspace = document.getElementById('lab-workspace');
  if (!tabs || !workspace) return;
  tabs.innerHTML = LAB_ORDER.map((labId) => {
    const lab = LABS[labId];
    const progress = labState(labId);
    return `
      <button class="lab-tab ${labId === runtime.activeLabId ? 'active' : ''} ${progress.verified ? 'verified' : ''}" type="button" data-action="select-lab" data-lab-id="${labId}">
        <span>${escapeHtml(lab.shortTitle)}</span>
        <span>${progress.verified ? 'verified' : progress.predictionLocked ? 'observing' : 'predict'}</span>
      </button>
    `;
  }).join('');
  renderActiveLab(workspace);
  requestAnimationFrame(drawActiveSimulation);
}

function predictionIsCorrect(labId) {
  const progress = labState(labId);
  return progress.prediction === SIMULATION_DEFINITIONS[labId].correctPredictionId;
}

function labSettingsMarkup(labId, progress) {
  if (labId === 'impulse') {
    const sim = getSimulation(labId);
    return `
      <label class="control-row"><input type="checkbox" data-input="sim-friction" ${sim.frictionEnabled ? 'checked' : ''}> friction on</label>
      <label class="range-row">mass <input type="range" min="0.6" max="4" step="0.1" value="${sim.mass}" data-input="sim-mass"><span>${sim.mass.toFixed(1)} kg</span></label>
      <button class="button secondary compact" type="button" data-action="sideways-impulse" ${progress.predictionLocked ? '' : 'disabled'}>Queue sideways impulse</button>
    `;
  }
  if (labId === 'circuit') {
    const sim = getSimulation(labId);
    return `
      <label class="control-row"><input type="checkbox" data-input="sim-parallel" ${sim.topology === 'parallel' ? 'checked' : ''}> show parallel branch</label>
      <label class="range-row">resistance <input type="range" min="30" max="240" step="5" value="${sim.resistance}" data-input="sim-resistance"><span>${sim.resistance.toFixed(0)} ohm</span></label>
    `;
  }
  if (labId === 'thermal') {
    const sim = getSimulation(labId);
    return `
      <button class="button secondary compact" type="button" data-action="toggle-touch" ${progress.predictionLocked ? '' : 'disabled'}>${sim.touching ? 'Lift 37.0 C probe' : 'Touch with 37.0 C probe'}</button>
    `;
  }
  if (labId === 'gravity') {
    const sim = getSimulation(labId);
    return `
      <label class="control-row"><input type="checkbox" data-input="sim-air-drag" ${sim.airDrag ? 'checked' : ''}> air drag on</label>
    `;
  }
  return '';
}

function renderActiveLab(workspace) {
  const labId = runtime.activeLabId;
  const lab = LABS[labId];
  const definition = SIMULATION_DEFINITIONS[labId];
  const progress = labState(labId);
  const observationReady = progress.observationSeconds >= MIN_OBSERVATION_SECONDS;
  const running = runtime.runningLab === labId;
  const misconceptionHits = Object.values(state.responses).filter((record) => record.labId === labId && !record.correct);
  const selectedPrediction = definition.predictionOptions.find((option) => option.id === progress.prediction);
  const predictionStep = progress.predictionLocked ? `
        <section class="poe-step complete condensed-step">
          <h3>Predict</h3>
          <div class="locked-summary">
            <span>Locked before observation</span>
            <strong>${escapeHtml(selectedPrediction ? selectedPrediction.text : 'Prediction committed')}</strong>
          </div>
        </section>` : `
        <section class="poe-step current">
          <h3>Predict</h3>
          <p>${escapeHtml(definition.question)}</p>
          <div class="prediction-list">
            ${definition.predictionOptions.map((option) => `
              <label class="answer-option compact-option ${progress.prediction === option.id ? 'selected' : ''}">
                <input type="radio" name="prediction" value="${option.id}" data-input="prediction" ${progress.prediction === option.id ? 'checked' : ''}>
                <span class="answer-marker" aria-hidden="true"></span>
                <span>${escapeHtml(option.text)}</span>
              </label>
            `).join('')}
          </div>
          <button class="button primary" type="button" data-action="lock-prediction" ${progress.prediction ? '' : 'disabled'}>Lock prediction</button>
        </section>`;
  const explainStep = progress.verified ? `
        <section class="poe-step complete condensed-step">
          <h3>Explain</h3>
          <div class="verified-summary">
            <strong>Verified mastery</strong>
            <p>${escapeHtml(definition.masteryStatement)}</p>
          </div>
          <div class="lab-feedback" id="lab-feedback" aria-live="polite">${progress.feedback ? escapeHtml(progress.feedback) : ''}</div>
        </section>` : `
        <section class="poe-step ${observationReady ? 'current' : 'locked'}">
          <h3>Explain</h3>
          <p>${escapeHtml(definition.reconciliationPrompt)}</p>
          <div class="reconciliation-list">
            ${definition.reconciliationOptions.map((option) => `
              <label class="answer-option compact-option">
                <input type="radio" name="reconciliation-choice" value="${option.id}" data-input="reconciliation-choice" ${observationReady ? '' : 'disabled'}>
                <span class="answer-marker" aria-hidden="true"></span>
                <span>${escapeHtml(option.text)}</span>
              </label>
            `).join('')}
          </div>
          <label class="written-reconciliation">Or write one evidence sentence
            <textarea rows="4" data-input="reconciliation-text" ${observationReady ? '' : 'disabled'} placeholder="Use the measured evidence in your explanation"></textarea>
          </label>
          <button class="button primary" type="button" data-action="submit-reconciliation" ${observationReady ? '' : 'disabled'}>Submit reconciliation</button>
          <div class="lab-feedback" id="lab-feedback" aria-live="polite">${progress.feedback ? escapeHtml(progress.feedback) : ''}</div>
        </section>`;
  workspace.innerHTML = `
    <div class="lab-layout">
      <aside class="poe-panel" aria-label="Predict Observe Explain protocol">
        <div class="lab-heading-block">
          <h2>${escapeHtml(lab.title)}</h2>
        </div>
        ${misconceptionHits.length ? `<div class="target-notice">${misconceptionHits.length} diagnostic response${misconceptionHits.length === 1 ? ' points' : 's point'} here. The lab is matched to the named misconception, not to a generic score.</div>` : ''}
        ${predictionStep}
        <section class="poe-step ${progress.predictionLocked ? 'current' : 'locked'} ${observationReady ? 'complete' : ''}">
          <h3>Observe</h3>
          <p>${escapeHtml(definition.observePrompt)}</p>
          <div class="observe-actions">
            <button class="button primary" type="button" data-action="toggle-run" ${progress.predictionLocked ? '' : 'disabled'}>${running ? 'Pause experiment' : 'Run experiment'}</button>
            <button class="button secondary" type="button" data-action="reset-simulation">Reset experiment</button>
          </div>
          <div class="observation-meter" aria-label="Observation progress">
            <span style="width:${Math.min(100, (progress.observationSeconds / MIN_OBSERVATION_SECONDS) * 100)}%"></span>
          </div>
          <p class="small-readout" id="observation-readout">${formatSeconds(progress.observationSeconds)} observed, ${formatSeconds(MIN_OBSERVATION_SECONDS)} needed</p>
          <div class="simulation-controls">
            ${labSettingsMarkup(labId, progress)}
          </div>
        </section>
        ${explainStep}
      </aside>
      <section class="canvas-panel" aria-label="Live simulation">
        <div class="canvas-frame">
          <canvas id="lab-canvas" width="900" height="560"></canvas>
        </div>
        <div class="telemetry-grid" id="telemetry-grid" aria-live="off"></div>
      </section>
    </div>
  `;
}

function stopLabRuntime() {
  runtime.runningLab = null;
  runtime.lastFrame = 0;
}

function telemetryRows(labId, telemetry) {
  if (labId === 'impulse') {
    return [
      ['time', `${telemetry.time.toFixed(2)} s`],
      ['position x', `${telemetry.x.toFixed(2)} m`],
      ['velocity', `${telemetry.speed.toFixed(2)} m/s`],
      ['net force', `${telemetry.netForce.toFixed(2)} N`],
      ['friction', telemetry.frictionEnabled ? 'on' : 'off'],
      ['mass', `${telemetry.mass.toFixed(1)} kg`]
    ];
  }
  if (labId === 'circuit') {
    return [
      ['ammeter 1', `${telemetry.currentBefore.toFixed(3)} A`],
      ['ammeter 2', `${telemetry.currentAfter.toFixed(3)} A`],
      ['voltage drop', `${telemetry.voltageDrop.toFixed(2)} V`],
      ['power', `${telemetry.power.toFixed(2)} W`],
      ['topology', telemetry.topology],
      ['resistance', `${telemetry.resistance.toFixed(0)} ohm`]
    ];
  }
  if (labId === 'thermal') {
    return [
      ['aluminum block', `${telemetry.aluminum.core.toFixed(1)} C`],
      ['wood block', `${telemetry.wood.core.toFixed(1)} C`],
      ['aluminum interface', `${telemetry.aluminum.interface.toFixed(1)} C`],
      ['wood interface', `${telemetry.wood.interface.toFixed(1)} C`],
      ['aluminum flux', `${telemetry.aluminum.heatFlux.toFixed(0)} W/m2`],
      ['wood flux', `${telemetry.wood.heatFlux.toFixed(0)} W/m2`]
    ];
  }
  return [
    ['light y', `${telemetry.objects.light.y.toFixed(2)} m`],
    ['heavy y', `${telemetry.objects.heavy.y.toFixed(2)} m`],
    ['projectile y', `${telemetry.objects.projectile.y.toFixed(2)} m`],
    ['light vy', `${telemetry.objects.light.vy.toFixed(2)} m/s`],
    ['heavy vy', `${telemetry.objects.heavy.vy.toFixed(2)} m/s`],
    ['air drag', telemetry.airDrag ? 'on' : 'off']
  ];
}

function drawActiveSimulation(timestamp = performance.now()) {
  if (runtime.view !== 'labs') return;
  const canvas = document.getElementById('lab-canvas');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.round(rect.width * ratio);
  const height = Math.round(rect.height * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const sim = getSimulation(runtime.activeLabId);
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(ratio, ratio);
  renderSimulation(ctx, runtime.activeLabId, sim, rect.width, rect.height);
  ctx.restore();
  updateLabTelemetry(sim);
}

function updateLabTelemetry(sim) {
  const telemetry = sim.telemetry();
  const grid = document.getElementById('telemetry-grid');
  if (grid) {
    grid.innerHTML = telemetryRows(runtime.activeLabId, telemetry).map(([label, value]) => `
      <div class="telemetry-cell"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>
    `).join('');
  }
  const readout = document.getElementById('observation-readout');
  if (readout) {
    const progress = labState(runtime.activeLabId);
    readout.textContent = `${formatSeconds(progress.observationSeconds)} observed, ${formatSeconds(MIN_OBSERVATION_SECONDS)} needed`;
  }
}

function tick(timestamp) {
  if (!runtime.runningLab) {
    runtime.raf = null;
    return;
  }
  const labId = runtime.runningLab;
  if (runtime.view !== 'labs' || labId !== runtime.activeLabId) {
    stopLabRuntime();
    runtime.raf = null;
    return;
  }
  const dt = Math.min(0.05, Math.max(0, (timestamp - (runtime.lastFrame || timestamp)) / 1000));
  runtime.lastFrame = timestamp;
  const sim = getSimulation(labId);
  sim.step(dt);
  const progress = labState(labId);
  progress.observationSeconds += dt;
  saveStateSoon();
  drawActiveSimulation(timestamp);
  const meter = document.querySelector('.observation-meter span');
  if (meter) meter.style.width = `${Math.min(100, (progress.observationSeconds / MIN_OBSERVATION_SECONDS) * 100)}%`;
  if (progress.observationSeconds >= MIN_OBSERVATION_SECONDS && !progress.observationUnlocked) {
    progress.observationUnlocked = true;
    saveState();
    renderLabs();
  }
  runtime.raf = requestAnimationFrame(tick);
}

function startLab() {
  const labId = runtime.activeLabId;
  const progress = labState(labId);
  if (!progress.predictionLocked) return;
  progress.runs += 1;
  runtime.runningLab = labId;
  runtime.lastFrame = 0;
  saveState();
  renderLabs();
  runtime.raf = requestAnimationFrame(tick);
}

function pauseLab() {
  stopLabRuntime();
  saveState();
  renderLabs();
}

function resetLabSimulation() {
  const sim = getSimulation(runtime.activeLabId);
  sim.reset();
  stopLabRuntime();
  drawActiveSimulation();
  renderLabs();
}

function renderCalibration() {
  renderCalibrationQuadrant();
  renderLearningGain();
  renderEvaluationBlueprint();
}

function renderCalibrationQuadrant() {
  const svg = document.getElementById('calibration-plot');
  if (!svg) return;
  const model = buildCalibrationModel(state.responses);
  const left = 70;
  const right = 30;
  const top = 28;
  const bottom = 58;
  const width = 680;
  const height = 390;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const xFor = (confidence) => left + (confidence / 100) * plotW;
  const yFor = (correct) => correct ? top + plotH * 0.24 : top + plotH * 0.76;
  const points = model.points.map((point, index) => {
    const jitter = ((index % 5) - 2) * 9;
    const x = xFor(point.x);
    const y = yFor(point.y) + jitter;
    const color = point.correct ? '#0D7377' : '#C2592B';
    return `<g class="calibration-point" role="img" aria-label="${escapeHtml(point.probeId)}, confidence ${point.confidence} percent, ${point.correct ? 'correct' : 'incorrect'}">
      <circle cx="${x}" cy="${y}" r="9" fill="${color}" opacity="0.9"></circle>
      <circle cx="${x}" cy="${y}" r="14" fill="none" stroke="${color}" opacity="0.18"></circle>
    </g>`;
  }).join('');
  const thresholdX = xFor(model.threshold);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.innerHTML = `
    <rect x="${left}" y="${top}" width="${plotW}" height="${plotH}" rx="12" class="plot-surface"></rect>
    <rect x="${thresholdX}" y="${top}" width="${left + plotW - thresholdX}" height="${plotH / 2}" class="quadrant mastery"></rect>
    <rect x="${thresholdX}" y="${top + plotH / 2}" width="${left + plotW - thresholdX}" height="${plotH / 2}" class="quadrant misconception"></rect>
    <line x1="${thresholdX}" x2="${thresholdX}" y1="${top}" y2="${top + plotH}" class="threshold-line"></line>
    <line x1="${left}" x2="${left + plotW}" y1="${top + plotH / 2}" y2="${top + plotH / 2}" class="midline"></line>
    <text x="${left + 12}" y="${top + 25}" class="plot-label">tentative understanding</text>
    <text x="${left + plotW - 12}" y="${top + 25}" class="plot-label" text-anchor="end">calibrated mastery</text>
    <text x="${left + 12}" y="${top + plotH - 14}" class="plot-label">known gap</text>
    <text x="${left + plotW - 12}" y="${top + plotH - 14}" class="plot-label" text-anchor="end">overconfident misconception</text>
    ${points}
    <text x="${left + plotW / 2}" y="${height - 18}" class="axis-label" text-anchor="middle">confidence before feedback</text>
    <text x="20" y="${top + plotH / 2}" class="axis-label vertical" text-anchor="middle" transform="rotate(-90 20 ${top + plotH / 2})">correctness</text>
    <text x="${left}" y="${height - 38}" class="tick-label">0%</text>
    <text x="${thresholdX}" y="${height - 38}" class="tick-label" text-anchor="middle">70%</text>
    <text x="${left + plotW}" y="${height - 38}" class="tick-label" text-anchor="end">100%</text>
  `;
  const summary = document.getElementById('calibration-summary');
  if (summary) {
    const rows = [
      ['Calibrated mastery', model.summary['calibrated-mastery'], 'teal'],
      ['Overconfident misconception', model.summary['overconfident-misconception'], 'copper'],
      ['Tentative understanding', model.summary['tentative-understanding'], 'gold'],
      ['Known gap', model.summary['known-gap'], 'slate']
    ];
    summary.innerHTML = rows.map(([label, count, tone]) => `
      <div class="summary-row"><span class="status-dot ${tone}" aria-hidden="true"></span><span>${label}</span><strong>${count}</strong></div>
    `).join('');
  }
}

function renderLearningGain() {
  const container = document.getElementById('learning-gain-panel');
  if (!container) return;
  const learning = probeLearningScores(state.responses, state.labs);
  const rows = [
    ['Baseline first attempts', percent(learning.preScore)],
    ['Reconciled performance', percent(learning.postScore)],
    ['Hake normalized gain g', learning.gain === null ? 'not yet defined' : learning.gain.toFixed(3)]
  ];
  container.innerHTML = `
    <h2>Learning gain</h2>
    <div class="gain-number">${learning.gain === null ? 'pending' : learning.gain.toFixed(2)}</div>
    <dl class="gain-facts">
      ${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}
      <div><dt>Matched probes</dt><dd>${learning.assessedCount} of ${learning.totalProbes}</dd></div>
    </dl>
    <p>${learning.complete ? 'The gain calculation uses all eight matched diagnostic probes.' : 'The displayed score is provisional until all eight first-attempt baselines exist. Unanswered probes are not silently counted as wrong.'}</p>
  `;
}

function renderEvaluationBlueprint() {
  const container = document.getElementById('evaluation-blueprint');
  if (!container) return;
  container.innerHTML = `
    <div class="blueprint-grid">
      ${EVALUATION_BLUEPRINT.map((section) => `
        <article class="blueprint-section">
          <h3>${escapeHtml(section.title)}</h3>
          <p>${escapeHtml(section.body)}</p>
        </article>
      `).join('')}
    </div>
    <section class="research-notes">
      <h3>Research boundary</h3>
      <ul>
        ${RESEARCH_NOTES.map((note) => `<li>${escapeHtml(note)}</li>`).join('')}
      </ul>
    </section>
  `;
}

function submitProbe() {
  const probe = getProbe(runtime.activeProbeId);
  if (!probe) return;
  const selected = runtime.selectedOptions[probe.id] || document.querySelector('input[name="probe-answer"]:checked')?.value;
  if (!selected) return;
  const slider = document.getElementById('confidence-slider');
  const confidence = Number(slider ? slider.value : runtime.confidenceDrafts[probe.id] || 55);
  const response = classifyResponse(probe.id, selected, confidence);
  state.responses[probe.id] = upsertProbeAttempt(state.responses[probe.id], response);
  state.events.push({ type: 'probe-response', probeId: probe.id, correct: response.correct, timestamp: response.timestamp });
  runtime.confidenceDrafts[probe.id] = confidence;
  saveState();
  renderApp();
}

function lockPrediction() {
  const labId = runtime.activeLabId;
  const progress = labState(labId);
  if (!progress.prediction) return;
  progress.predictionLocked = true;
  progress.feedback = predictionIsCorrect(labId)
    ? 'Prediction locked. Now test it against the apparatus rather than treating it as already proven.'
    : 'Prediction locked. Keep it in view while the experiment tests it.';
  state.events.push({ type: 'prediction-locked', labId, prediction: progress.prediction, timestamp: new Date().toISOString() });
  saveState();
  renderLabs();
}

function submitReconciliation() {
  const labId = runtime.activeLabId;
  const progress = labState(labId);
  const choice = document.querySelector('input[name="reconciliation-choice"]:checked')?.value;
  const written = document.querySelector('textarea[data-input="reconciliation-text"]')?.value || '';
  const value = choice || written;
  const result = evaluateReconciliation(labId, value);
  if (!result.accepted) {
    progress.feedback = result.reason === 'incorrect-option'
      ? 'That explanation still conflicts with the meter or motion evidence. Run the observation again and compare the two measured quantities.'
      : 'The explanation needs more of the observed evidence. Name what stayed equal, what changed, and which interaction caused it.';
    saveState();
    renderLabs();
    return;
  }
  progress.verified = true;
  progress.reconciliation = value;
  progress.completedAt = new Date().toISOString();
  progress.feedback = `Verified mastery. ${SIMULATION_DEFINITIONS[labId].masteryStatement}`;
  state.events.push({ type: 'lab-verified', labId, timestamp: progress.completedAt });
  saveState();
  renderApp();
}

function exportReport(format) {
  const report = buildSessionReport(state);
  if (format === 'json') {
    downloadTextFile('conceptforge-session-report.json', JSON.stringify(report, null, 2), 'application/json');
  } else {
    downloadTextFile('conceptforge-session-report.md', reportAsMarkdown(report), 'text/markdown');
  }
}

function resetSession() {
  const confirmed = window.confirm('Reset the local ConceptForge session? This removes only browser-local evidence on this device.');
  if (!confirmed) return;
  const next = freshState();
  state.version = next.version;
  state.sessionStarted = next.sessionStarted;
  state.responses = next.responses;
  state.labs = next.labs;
  state.events = next.events;
  runtime.selectedOptions = {};
  runtime.confidenceDrafts = {};
  runtime.simulations = {};
  saveState();
  renderApp();
}

function seedDemoEvidence() {
  const fixed = [
    ['mech-inertia-puck', 'b', 82],
    ['mech-vector-impulse', 'a', 74],
    ['grav-vacuum-mass', 'b', 68],
    ['grav-horizontal-launch', 'a', 62],
    ['circ-series-current', 'b', 91],
    ['circ-voltage-power', 'a', 58],
    ['thermal-touch-equilibrium', 'b', 87],
    ['thermal-specific-heat', 'a', 49]
  ];
  for (const [probeId, optionId, confidence] of fixed) {
    const response = classifyResponse(probeId, optionId, confidence, new Date(Date.now() - 3600000).toISOString());
    state.responses[probeId] = upsertProbeAttempt(null, response);
  }
  for (const labId of ['impulse', 'thermal']) {
    state.labs[labId].prediction = SIMULATION_DEFINITIONS[labId].correctPredictionId;
    state.labs[labId].predictionLocked = true;
    state.labs[labId].runs = 2;
    state.labs[labId].observationSeconds = 8;
    state.labs[labId].verified = true;
    state.labs[labId].reconciliation = SIMULATION_DEFINITIONS[labId].reconciliationOptions.find((option) => option.correct).id;
    state.labs[labId].completedAt = new Date().toISOString();
  }
  saveState();
  renderApp();
}

function handleClick(event) {
  const trigger = event.target.closest('[data-action]');
  if (!trigger) return;
  const action = trigger.dataset.action;
  if (action === 'select-probe') {
    runtime.activeProbeId = trigger.dataset.probeId;
    navigate(`diagnostic/${runtime.activeProbeId}`);
  } else if (action === 'submit-probe') {
    submitProbe();
  } else if (action === 'open-probe-lab') {
    navigateToLab(trigger.dataset.labId || getProbe(runtime.activeProbeId).labId);
  } else if (action === 'jump-probe') {
    navigateToProbe(trigger.dataset.probeId);
  } else if (action === 'select-concept') {
    runtime.selectedConceptId = trigger.dataset.conceptId;
    renderGraph();
  } else if (action === 'select-lab') {
    navigate(`labs/${trigger.dataset.labId}`);
  } else if (action === 'lock-prediction') {
    lockPrediction();
  } else if (action === 'toggle-run') {
    if (runtime.runningLab === runtime.activeLabId) pauseLab();
    else startLab();
  } else if (action === 'reset-simulation') {
    resetLabSimulation();
  } else if (action === 'sideways-impulse') {
    getSimulation('impulse').addSidewaysImpulse();
    renderLabs();
  } else if (action === 'toggle-touch') {
    const sim = getSimulation('thermal');
    sim.setTouching(!sim.touching);
    renderLabs();
  } else if (action === 'submit-reconciliation') {
    submitReconciliation();
  } else if (action === 'download-json') {
    exportReport('json');
  } else if (action === 'download-markdown') {
    exportReport('markdown');
  } else if (action === 'reset-session') {
    resetSession();
  }
}

function handleInput(event) {
  const input = event.target;
  const kind = input.dataset.input;
  if (!kind) return;
  if (kind === 'probe-option') {
    runtime.selectedOptions[runtime.activeProbeId] = input.value;
    input.closest('.answer-list')?.querySelectorAll('.answer-option').forEach((node) => node.classList.toggle('selected', node.contains(input)));
    const submit = document.querySelector('[data-action="submit-probe"]');
    if (submit) submit.disabled = false;
  } else if (kind === 'confidence') {
    runtime.confidenceDrafts[runtime.activeProbeId] = Number(input.value);
    const output = document.getElementById('confidence-output');
    if (output) output.textContent = `${input.value}%`;
  } else if (kind === 'prediction') {
    labState(runtime.activeLabId).prediction = input.value;
    saveStateSoon();
    input.closest('.prediction-list')?.querySelectorAll('.answer-option').forEach((node) => node.classList.toggle('selected', node.contains(input)));
    const lock = document.querySelector('[data-action="lock-prediction"]');
    if (lock) lock.disabled = false;
  } else if (kind === 'sim-friction') {
    getSimulation('impulse').setFriction(input.checked);
    drawActiveSimulation();
  } else if (kind === 'sim-mass') {
    getSimulation('impulse').setMass(Number(input.value));
    input.closest('.range-row')?.querySelector('span')?.replaceChildren(document.createTextNode(`${Number(input.value).toFixed(1)} kg`));
    drawActiveSimulation();
  } else if (kind === 'sim-parallel') {
    getSimulation('circuit').setTopology(input.checked ? 'parallel' : 'series');
    drawActiveSimulation();
  } else if (kind === 'sim-resistance') {
    getSimulation('circuit').setResistance(Number(input.value));
    input.closest('.range-row')?.querySelector('span')?.replaceChildren(document.createTextNode(`${Number(input.value).toFixed(0)} ohm`));
    drawActiveSimulation();
  } else if (kind === 'sim-air-drag') {
    getSimulation('gravity').setAirDrag(input.checked);
    drawActiveSimulation();
  }
}

function handleKeydown(event) {
  const trigger = event.target.closest?.('[data-action="select-concept"]');
  if (!trigger) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    runtime.selectedConceptId = trigger.dataset.conceptId;
    renderGraph();
  }
}

function boot() {
  document.addEventListener('click', handleClick);
  document.addEventListener('input', handleInput);
  document.addEventListener('keydown', handleKeydown);
  window.addEventListener('hashchange', applyRoute);
  window.addEventListener('resize', () => drawActiveSimulation());
  applyRoute();
}

window.ConceptForge = {
  getState: () => JSON.parse(JSON.stringify(state)),
  resetSession,
  seedDemoEvidence,
  buildReport: () => buildSessionReport(state),
  navigate
};

boot();
