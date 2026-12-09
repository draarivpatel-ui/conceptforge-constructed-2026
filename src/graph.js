import { LABS } from './diagnostics.js';

export const CONCEPTS = [
  {
    id: 'vectors',
    label: 'Vectors',
    shortLabel: 'Vectors',
    domain: 'Newtonian Mechanics',
    x: 105,
    y: 116,
    prerequisites: [],
    description: 'Physical quantities with magnitude and direction combine by components rather than by replacement.'
  },
  {
    id: 'net-force',
    label: 'Net Force',
    shortLabel: 'Net force',
    domain: 'Newtonian Mechanics',
    x: 285,
    y: 116,
    prerequisites: ['vectors'],
    description: 'The vector sum of interactions determines acceleration; individual forces need not point along motion.'
  },
  {
    id: 'acceleration',
    label: 'Acceleration',
    shortLabel: 'Acceleration',
    domain: 'Newtonian Mechanics',
    x: 465,
    y: 116,
    prerequisites: ['net-force'],
    description: 'Acceleration is the rate of velocity change and is proportional to net force for a fixed mass.'
  },
  {
    id: 'constant-velocity-inertia',
    label: 'Constant-Velocity Inertia',
    shortLabel: 'Inertia',
    domain: 'Newtonian Mechanics',
    x: 690,
    y: 116,
    prerequisites: ['acceleration'],
    description: 'Zero acceleration means velocity persists without a continuing forward net force.'
  },
  {
    id: 'projectile-independence',
    label: 'Projectile Independence',
    shortLabel: 'Projectile axes',
    domain: 'Gravity and Motion',
    x: 940,
    y: 116,
    prerequisites: ['constant-velocity-inertia'],
    description: 'Horizontal and vertical components evolve independently when gravity is the only vertical acceleration.'
  },
  {
    id: 'charge-conservation',
    label: 'Charge Conservation',
    shortLabel: 'Charge conserved',
    domain: 'DC Electric Circuits',
    x: 105,
    y: 314,
    prerequisites: [],
    description: 'Charge carriers are not created or consumed in ordinary circuit elements.'
  },
  {
    id: 'series-current',
    label: 'Series Current',
    shortLabel: 'Series current',
    domain: 'DC Electric Circuits',
    x: 310,
    y: 314,
    prerequisites: ['charge-conservation'],
    description: 'A single series loop carries the same steady current through every point.'
  },
  {
    id: 'voltage-drop',
    label: 'Voltage Drop',
    shortLabel: 'Voltage drop',
    domain: 'DC Electric Circuits',
    x: 515,
    y: 314,
    prerequisites: ['series-current'],
    description: 'Potential energy per charge changes across circuit elements even while charge flow remains conserved.'
  },
  {
    id: 'power',
    label: 'Power',
    shortLabel: 'Power',
    domain: 'DC Electric Circuits',
    x: 720,
    y: 314,
    prerequisites: ['voltage-drop'],
    description: 'Electrical power is the rate of energy transfer and depends on both potential difference and current.'
  },
  {
    id: 'thermal-energy',
    label: 'Thermal Energy',
    shortLabel: 'Thermal energy',
    domain: 'Thermal Physics',
    x: 105,
    y: 512,
    prerequisites: [],
    description: 'Thermal energy concerns microscopic energy and transfer, distinct from the measured temperature state.'
  },
  {
    id: 'specific-heat',
    label: 'Specific Heat',
    shortLabel: 'Specific heat',
    domain: 'Thermal Physics',
    x: 310,
    y: 512,
    prerequisites: ['thermal-energy'],
    description: 'Specific heat capacity links energy transfer per mass to temperature change for a material.'
  },
  {
    id: 'thermal-conductivity',
    label: 'Thermal Conductivity',
    shortLabel: 'Conductivity',
    domain: 'Thermal Physics',
    x: 535,
    y: 512,
    prerequisites: ['specific-heat'],
    description: 'Thermal conductivity controls how rapidly energy diffuses through a material for a temperature difference.'
  },
  {
    id: 'equilibrium',
    label: 'Equilibrium',
    shortLabel: 'Equilibrium',
    domain: 'Thermal Physics',
    x: 760,
    y: 512,
    prerequisites: ['thermal-conductivity'],
    description: 'Thermal equilibrium means no net heat transfer because interacting regions share temperature.'
  }
];

export const CONCEPT_MAP = Object.fromEntries(CONCEPTS.map((concept) => [concept.id, concept]));

export const EDGES = CONCEPTS.flatMap((concept) =>
  concept.prerequisites.map((prerequisite) => ({ from: prerequisite, to: concept.id }))
);

export function topologicalSort(concepts = CONCEPTS) {
  const ids = new Set(concepts.map((concept) => concept.id));
  const indegree = new Map([...ids].map((id) => [id, 0]));
  const outgoing = new Map([...ids].map((id) => [id, []]));
  for (const concept of concepts) {
    for (const prerequisite of concept.prerequisites) {
      if (!ids.has(prerequisite)) {
        throw new Error(`Concept ${concept.id} references missing prerequisite ${prerequisite}`);
      }
      indegree.set(concept.id, indegree.get(concept.id) + 1);
      outgoing.get(prerequisite).push(concept.id);
    }
  }
  const queue = [...indegree.entries()].filter(([, degree]) => degree === 0).map(([id]) => id);
  const order = [];
  while (queue.length) {
    const id = queue.shift();
    order.push(id);
    for (const next of outgoing.get(id)) {
      indegree.set(next, indegree.get(next) - 1);
      if (indegree.get(next) === 0) queue.push(next);
    }
  }
  if (order.length !== concepts.length) {
    throw new Error('Concept graph contains a cycle');
  }
  return order;
}

export function prerequisiteChain(conceptId, conceptMap = CONCEPT_MAP) {
  const chain = [];
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visited.has(id)) return;
    if (visiting.has(id)) throw new Error(`Cycle detected at ${id}`);
    visiting.add(id);
    const concept = conceptMap[id];
    if (!concept) throw new Error(`Unknown concept ${id}`);
    for (const prerequisite of concept.prerequisites) visit(prerequisite);
    visiting.delete(id);
    visited.add(id);
    chain.push(id);
  }
  visit(conceptId);
  return chain;
}

export function dependentConcepts(conceptId) {
  return CONCEPTS.filter((concept) => concept.prerequisites.includes(conceptId)).map((concept) => concept.id);
}

function recordsForConcept(conceptId, responseState) {
  return Object.values(responseState || {}).filter((record) =>
    Array.isArray(record.conceptIds) && record.conceptIds.includes(conceptId)
  );
}

function labsForConcept(conceptId) {
  return Object.values(LABS).filter((lab) => lab.conceptIds.includes(conceptId));
}

function labForMisconception(record) {
  return record && record.misconceptionId && record.labId ? record.labId : null;
}

export function isLabVerifiedForConcept(conceptId, labState = {}) {
  return labsForConcept(conceptId).some((lab) => labState[lab.id] && labState[lab.id].verified);
}

export function conceptMasteryEvidence(conceptId, responseState = {}, labState = {}) {
  if (!CONCEPT_MAP[conceptId]) throw new Error(`Unknown concept ${conceptId}`);
  const records = recordsForConcept(conceptId, responseState);
  const unresolvedMisconceptions = records.filter((record) => {
    if (record.correct) return false;
    const labId = labForMisconception(record);
    return !(labId && labState[labId] && labState[labId].verified);
  });
  const highConfidenceCorrect = records.filter((record) => record.correct && record.confidence >= 70);
  const lowConfidenceCorrect = records.filter((record) => record.correct && record.confidence < 70);
  const wrongButReconciled = records.filter((record) => {
    if (record.correct) return false;
    const labId = labForMisconception(record);
    return Boolean(labId && labState[labId] && labState[labId].verified);
  });
  const verifiedLab = isLabVerifiedForConcept(conceptId, labState);
  return {
    records,
    unresolvedMisconceptions,
    highConfidenceCorrect,
    lowConfidenceCorrect,
    wrongButReconciled,
    verifiedLab
  };
}

export function isConceptMastered(conceptId, responseState = {}, labState = {}) {
  const evidence = conceptMasteryEvidence(conceptId, responseState, labState);
  if (evidence.unresolvedMisconceptions.length) return false;
  if (!evidence.records.length && !evidence.verifiedLab) return false;
  if (evidence.verifiedLab) return true;
  return evidence.highConfidenceCorrect.length > 0 && evidence.lowConfidenceCorrect.length === 0;
}

export function conceptState(conceptId, responseState = {}, labState = {}) {
  const concept = CONCEPT_MAP[conceptId];
  if (!concept) throw new Error(`Unknown concept ${conceptId}`);
  const evidence = conceptMasteryEvidence(conceptId, responseState, labState);
  const prerequisiteStates = concept.prerequisites.map((prerequisite) => ({
    id: prerequisite,
    mastered: isConceptMastered(prerequisite, responseState, labState)
  }));
  const blocked = prerequisiteStates.some((entry) => !entry.mastered);
  let state = 'untested';
  if (evidence.unresolvedMisconceptions.length) {
    state = 'active-misconception';
  } else if (isConceptMastered(conceptId, responseState, labState)) {
    state = 'mastered';
  } else if (evidence.lowConfidenceCorrect.length || evidence.highConfidenceCorrect.length) {
    state = 'fragile';
  } else if (blocked) {
    state = 'blocked';
  }
  return {
    id: conceptId,
    state,
    blocked,
    prerequisiteStates,
    evidence
  };
}

export function graphStates(responseState = {}, labState = {}) {
  const states = {};
  for (const concept of CONCEPTS) {
    states[concept.id] = conceptState(concept.id, responseState, labState);
  }
  return states;
}

export function masteryCounts(responseState = {}, labState = {}) {
  const states = graphStates(responseState, labState);
  const counts = {
    total: CONCEPTS.length,
    mastered: 0,
    activeMisconception: 0,
    fragile: 0,
    blocked: 0,
    untested: 0
  };
  for (const entry of Object.values(states)) {
    if (entry.state === 'mastered') counts.mastered += 1;
    else if (entry.state === 'active-misconception') counts.activeMisconception += 1;
    else if (entry.state === 'fragile') counts.fragile += 1;
    else if (entry.state === 'blocked') counts.blocked += 1;
    else counts.untested += 1;
  }
  return counts;
}
