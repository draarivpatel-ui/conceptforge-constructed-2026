const G = 9.81;

export const INK = '#132030';
export const PAPER = '#F8F7F4';
export const COPPER = '#C2592B';
export const TEAL = '#0D7377';
export const MUTED = '#66727F';
export const LINE = '#D8D3C8';
export const GOLD = '#A56A16';

export const SIMULATION_DEFINITIONS = {
  impulse: {
    id: 'impulse',
    title: 'Frictionless Puck and Impulse Lab',
    question: 'After the single kick ends on frictionless ice, what will the puck do?',
    predictionOptions: [
      { id: 'constant', text: 'It keeps the same velocity because the net horizontal force is zero.' },
      { id: 'fade', text: 'It gradually slows because the impetus from the kick fades.' },
      { id: 'push', text: 'It needs a continuing forward force to preserve its speed.' }
    ],
    correctPredictionId: 'constant',
    observePrompt: 'Run with friction off, then toggle friction on. Watch the force and velocity vectors independently.',
    reconciliationPrompt: 'Which statement best reconciles the evidence?',
    reconciliationOptions: [
      {
        id: 'newton',
        text: 'Force changes velocity, but no continuing forward force is needed when velocity is constant.',
        correct: true
      },
      {
        id: 'hidden',
        text: 'The puck must hide a small forward force even when the measured net force is zero.',
        correct: false
      },
      {
        id: 'memory',
        text: 'The initial kick stays inside the puck as a force memory until friction removes it.',
        correct: false
      }
    ],
    keywords: ['force', 'velocity', 'zero', 'constant'],
    masteryStatement: 'Zero net force means constant velocity; friction, not fading impetus, changes the motion.'
  },
  circuit: {
    id: 'circuit',
    title: 'Kirchhoff Series-Parallel Circuit Lab',
    question: 'In the series loop, how will the current before the resistor compare with the current after it?',
    predictionOptions: [
      { id: 'same', text: 'The two ammeters will read the same current.' },
      { id: 'less-after', text: 'The downstream ammeter will read less because the resistor consumes current.' },
      { id: 'pile', text: 'Current will pile up before the resistor and then leak through slowly.' }
    ],
    correctPredictionId: 'same',
    observePrompt: 'Run the series circuit, change the resistance, then compare the series loop with the parallel branch view.',
    reconciliationPrompt: 'Which statement best reconciles the evidence?',
    reconciliationOptions: [
      {
        id: 'charge-conserved',
        text: 'Charge is conserved; energy and electric potential change, but series current is identical before and after the resistor.',
        correct: true
      },
      {
        id: 'current-food',
        text: 'The resistor consumes current as fuel while somehow leaving the loop charge neutral.',
        correct: false
      },
      {
        id: 'meter-error',
        text: 'The equal ammeter readings are only a coincidence caused by identical meters.',
        correct: false
      }
    ],
    keywords: ['charge', 'conserved', 'current', 'same'],
    masteryStatement: 'Series current is conserved; the resistor transfers energy and drops potential without consuming charge.'
  },
  thermal: {
    id: 'thermal',
    title: 'Metal versus Wood Thermal Touch Calorimeter',
    question: 'Before contact, how do the temperatures of the aluminum and wood blocks compare after hours in the same room?',
    predictionOptions: [
      { id: 'same-temp', text: 'They are at the same temperature, but touch can still feel different.' },
      { id: 'metal-colder', text: 'The aluminum is colder because it feels colder.' },
      { id: 'wood-warmer', text: 'The wood is warmer because insulation generates heat.' }
    ],
    correctPredictionId: 'same-temp',
    observePrompt: 'Touch both blocks with the 37.0 C probe. Compare heat flux and skin-interface temperature, not temperature folklore.',
    reconciliationPrompt: 'Which statement best reconciles the evidence?',
    reconciliationOptions: [
      {
        id: 'conductivity',
        text: 'Both blocks begin in thermal equilibrium; aluminum feels colder because it conducts heat away from skin faster.',
        correct: true
      },
      {
        id: 'cold-flow',
        text: 'Cold leaves the aluminum and enters the finger, so the sensation directly measures coldness.',
        correct: false
      },
      {
        id: 'wood-source',
        text: 'Wood quietly creates heat, which is why it feels warmer even when untouched.',
        correct: false
      }
    ],
    keywords: ['same', 'temperature', 'conducts', 'heat'],
    masteryStatement: 'Touch senses heat transfer rate and skin-interface change, not object temperature alone.'
  },
  gravity: {
    id: 'gravity',
    title: 'Vacuum versus Air-Drag Drop and Horizontal Launch Lab',
    question: 'In vacuum, how will the 1 kg sphere, 10 kg sphere, and horizontally launched ball fall vertically?',
    predictionOptions: [
      { id: 'same-vertical', text: 'Their vertical acceleration and fall timing match when drag is absent.' },
      { id: 'heavy-first', text: 'The 10 kg sphere falls fastest because weight directly sets speed.' },
      { id: 'launch-delay', text: 'The launched ball falls later because horizontal speed holds it up.' }
    ],
    correctPredictionId: 'same-vertical',
    observePrompt: 'Run in vacuum first, then enable air drag and compare how the situation changes.',
    reconciliationPrompt: 'Which statement best reconciles the evidence?',
    reconciliationOptions: [
      {
        id: 'independence',
        text: 'In vacuum, mass and horizontal motion do not change vertical gravitational acceleration; drag is a separate interaction.',
        correct: true
      },
      {
        id: 'natural-weight',
        text: 'Gravity naturally gives heavier objects a larger acceleration even without air.',
        correct: false
      },
      {
        id: 'horizontal-support',
        text: 'Horizontal velocity supplies an upward support force until the ball slows down.',
        correct: false
      }
    ],
    keywords: ['vacuum', 'same', 'acceleration', 'drag'],
    masteryStatement: 'Ideal free fall is mass independent, and horizontal velocity does not alter vertical gravitational acceleration.'
  }
};

export class ImpulsePuckSimulation {
  constructor(options = {}) {
    this.mass = options.mass ?? 1.4;
    this.frictionEnabled = Boolean(options.frictionEnabled);
    this.frictionCoefficient = options.frictionCoefficient ?? 0.18;
    this.position = { x: 0, y: 0 };
    this.velocity = { x: 0, y: 0 };
    this.time = 0;
    this.impulses = [
      { start: 0.25, end: 0.43, force: { x: 22, y: 0 }, label: 'initial kick', used: false }
    ];
    this.maxTrackLength = 10;
    this.velocityHistory = [];
    this.forceHistory = [];
  }

  setFriction(enabled) {
    this.frictionEnabled = Boolean(enabled);
  }

  setMass(mass) {
    const value = Number(mass);
    if (Number.isFinite(value) && value > 0) this.mass = value;
  }

  addSidewaysImpulse() {
    const start = Math.max(this.time + 0.15, 1.1);
    const already = this.impulses.some((impulse) => impulse.label === 'sideways impulse');
    if (!already) {
      this.impulses.push({ start, end: start + 0.16, force: { x: 0, y: 12 }, label: 'sideways impulse', used: false });
    }
  }

  activeAppliedForce() {
    let x = 0;
    let y = 0;
    for (const impulse of this.impulses) {
      if (this.time >= impulse.start && this.time <= impulse.end) {
        x += impulse.force.x;
        y += impulse.force.y;
      }
    }
    return { x, y };
  }

  frictionForce() {
    const speed = Math.hypot(this.velocity.x, this.velocity.y);
    if (!this.frictionEnabled || speed < 1e-9) return { x: 0, y: 0 };
    const magnitude = this.frictionCoefficient * this.mass * G;
    return {
      x: -magnitude * this.velocity.x / speed,
      y: -magnitude * this.velocity.y / speed
    };
  }

  netForce() {
    const applied = this.activeAppliedForce();
    const friction = this.frictionForce();
    return { x: applied.x + friction.x, y: applied.y + friction.y };
  }

  step(dt) {
    const force = this.netForce();
    const ax = force.x / this.mass;
    const ay = force.y / this.mass;
    this.velocity.x += ax * dt;
    this.velocity.y += ay * dt;
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
    this.time += dt;
    this.velocityHistory.push({ t: this.time, v: Math.hypot(this.velocity.x, this.velocity.y) });
    this.forceHistory.push({ t: this.time, f: Math.hypot(force.x, force.y) });
    if (this.velocityHistory.length > 360) this.velocityHistory.shift();
    if (this.forceHistory.length > 360) this.forceHistory.shift();
    if (this.position.x > this.maxTrackLength) {
      this.position.x = this.maxTrackLength;
      this.velocity.x = 0;
      this.velocity.y = 0;
    }
  }

  telemetry() {
    const applied = this.activeAppliedForce();
    const friction = this.frictionForce();
    const net = this.netForce();
    return {
      time: this.time,
      x: this.position.x,
      y: this.position.y,
      vx: this.velocity.x,
      vy: this.velocity.y,
      speed: Math.hypot(this.velocity.x, this.velocity.y),
      appliedForce: Math.hypot(applied.x, applied.y),
      frictionForce: Math.hypot(friction.x, friction.y),
      netForce: Math.hypot(net.x, net.y),
      acceleration: Math.hypot(net.x / this.mass, net.y / this.mass),
      mass: this.mass,
      frictionEnabled: this.frictionEnabled
    };
  }

  reset() {
    const mass = this.mass;
    const friction = this.frictionEnabled;
    Object.assign(this, new ImpulsePuckSimulation({ mass, frictionEnabled: friction, frictionCoefficient: this.frictionCoefficient }));
  }
}

export class CircuitSimulation {
  constructor(options = {}) {
    this.voltage = options.voltage ?? 9;
    this.resistance = options.resistance ?? 90;
    this.secondaryResistance = options.secondaryResistance ?? 180;
    this.topology = options.topology ?? 'series';
    this.time = 0;
    this.chargePhase = 0;
    this.currentHistory = [];
  }

  setResistance(value) {
    const numeric = Number(value);
    if (Number.isFinite(numeric) && numeric > 1) this.resistance = numeric;
  }

  setVoltage(value) {
    const numeric = Number(value);
    if (Number.isFinite(numeric) && numeric > 0) this.voltage = numeric;
  }

  setTopology(topology) {
    if (topology === 'series' || topology === 'parallel') this.topology = topology;
  }

  currents() {
    if (this.topology === 'parallel') {
      const primary = this.voltage / this.resistance;
      const secondary = this.voltage / this.secondaryResistance;
      return {
        before: primary + secondary,
        after: primary + secondary,
        primaryBranch: primary,
        secondaryBranch: secondary,
        total: primary + secondary
      };
    }
    const current = this.voltage / this.resistance;
    return {
      before: current,
      after: current,
      primaryBranch: current,
      secondaryBranch: 0,
      total: current
    };
  }

  step(dt) {
    const currents = this.currents();
    this.time += dt;
    this.chargePhase = (this.chargePhase + currents.total * dt * 2.7) % 1;
    this.currentHistory.push({ t: this.time, before: currents.before, after: currents.after, total: currents.total });
    if (this.currentHistory.length > 360) this.currentHistory.shift();
  }

  telemetry() {
    const currents = this.currents();
    const voltageDrop = currents.primaryBranch * this.resistance;
    return {
      time: this.time,
      voltage: this.voltage,
      resistance: this.resistance,
      secondaryResistance: this.secondaryResistance,
      topology: this.topology,
      currentBefore: currents.before,
      currentAfter: currents.after,
      primaryBranch: currents.primaryBranch,
      secondaryBranch: currents.secondaryBranch,
      totalCurrent: currents.total,
      voltageDrop,
      power: voltageDrop * currents.primaryBranch,
      chargePhase: this.chargePhase
    };
  }

  reset() {
    this.time = 0;
    this.chargePhase = 0;
    this.currentHistory = [];
  }
}

const MATERIALS = {
  aluminum: {
    key: 'aluminum',
    label: 'Aluminum',
    conductivity: 167,
    specificHeat: 900,
    effusivity: 10500,
    color: '#9FA8B2',
    dark: '#5C6873'
  },
  wood: {
    key: 'wood',
    label: 'Wood',
    conductivity: 0.15,
    specificHeat: 1700,
    effusivity: 620,
    color: '#B98A55',
    dark: '#76512C'
  }
};

export class ThermalTouchSimulation {
  constructor(options = {}) {
    this.initialTemp = options.initialTemp ?? 22;
    this.fingerTemp = options.fingerTemp ?? 37;
    this.skinEffusivity = options.skinEffusivity ?? 1250;
    this.touching = false;
    this.time = 0;
    this.touchTime = 0;
    this.materials = MATERIALS;
    this.samples = { aluminum: [], wood: [] };
  }

  setTouching(touching) {
    const next = Boolean(touching);
    if (next && !this.touching) this.touchTime = 0;
    this.touching = next;
  }

  contactTemperature(materialKey) {
    const material = this.materials[materialKey];
    return (
      (this.skinEffusivity * this.fingerTemp + material.effusivity * this.initialTemp) /
      (this.skinEffusivity + material.effusivity)
    );
  }

  interfaceTemperature(materialKey) {
    if (!this.touching) return this.initialTemp;
    const material = this.materials[materialKey];
    const contact = this.contactTemperature(materialKey);
    const tau = materialKey === 'aluminum' ? 7.5 : 4.5;
    const finiteBlockRise = (this.fingerTemp - contact) * 0.22 * (1 - Math.exp(-this.touchTime / tau));
    return contact + finiteBlockRise;
  }

  heatFlux(materialKey) {
    if (!this.touching) return 0;
    const material = this.materials[materialKey];
    const drivingDifference = Math.max(0, this.fingerTemp - this.interfaceTemperature(materialKey));
    const penetrationSlowing = 1 / Math.sqrt(Math.max(0.18, this.touchTime + 0.18));
    const normalizedConductivity = Math.sqrt(Math.max(0.012, material.conductivity));
    return 42 * normalizedConductivity * drivingDifference * penetrationSlowing;
  }

  coreTemperature(materialKey) {
    if (!this.touching) return this.initialTemp;
    const fluxIntegralFactor = this.materials[materialKey].conductivity > 1 ? 0.018 : 0.006;
    return this.initialTemp + fluxIntegralFactor * Math.min(this.touchTime, 20);
  }

  step(dt) {
    this.time += dt;
    if (this.touching) this.touchTime += dt;
    for (const key of Object.keys(this.samples)) {
      this.samples[key].push({
        t: this.time,
        interface: this.interfaceTemperature(key),
        flux: this.heatFlux(key),
        core: this.coreTemperature(key)
      });
      if (this.samples[key].length > 360) this.samples[key].shift();
    }
  }

  telemetry() {
    return {
      time: this.time,
      touchTime: this.touchTime,
      touching: this.touching,
      initialTemp: this.initialTemp,
      fingerTemp: this.fingerTemp,
      aluminum: {
        core: this.coreTemperature('aluminum'),
        interface: this.interfaceTemperature('aluminum'),
        heatFlux: this.heatFlux('aluminum'),
        conductivity: this.materials.aluminum.conductivity,
        specificHeat: this.materials.aluminum.specificHeat
      },
      wood: {
        core: this.coreTemperature('wood'),
        interface: this.interfaceTemperature('wood'),
        heatFlux: this.heatFlux('wood'),
        conductivity: this.materials.wood.conductivity,
        specificHeat: this.materials.wood.specificHeat
      }
    };
  }

  reset() {
    this.touching = false;
    this.time = 0;
    this.touchTime = 0;
    this.samples = { aluminum: [], wood: [] };
  }
}

export class GravityDropSimulation {
  constructor(options = {}) {
    this.g = options.g ?? G;
    this.airDrag = Boolean(options.airDrag);
    this.height = options.height ?? 12;
    this.time = 0;
    this.objects = {
      light: this.makeObject('light', 1, 0, 0, '#0D7377'),
      heavy: this.makeObject('heavy', 10, 0, 0, '#C2592B'),
      projectile: this.makeObject('projectile', 1, 4.2, 0, '#A56A16')
    };
    this.trail = [];
  }

  makeObject(id, mass, vx, x, color) {
    return {
      id,
      mass,
      x,
      y: 0,
      vx,
      vy: 0,
      radius: id === 'heavy' ? 0.34 : 0.24,
      color,
      landed: false
    };
  }

  setAirDrag(enabled) {
    this.airDrag = Boolean(enabled);
  }

  dragAcceleration(object) {
    if (!this.airDrag) return { x: 0, y: 0 };
    const area = object.id === 'heavy' ? 0.09 : 0.045;
    const dragCoefficientTimesArea = 0.47 * area;
    const speedX = object.vx;
    const speedY = object.vy;
    return {
      x: -0.5 * 1.2 * dragCoefficientTimesArea * Math.abs(speedX) * speedX / object.mass,
      y: -0.5 * 1.2 * dragCoefficientTimesArea * Math.abs(speedY) * speedY / object.mass
    };
  }

  stepObject(object, dt) {
    if (object.landed) return;
    const drag = this.dragAcceleration(object);
    object.vx += drag.x * dt;
    object.vy += (this.g + drag.y) * dt;
    object.x += object.vx * dt;
    object.y += object.vy * dt;
    if (object.y >= this.height) {
      object.y = this.height;
      object.vy = 0;
      object.vx = 0;
      object.landed = true;
    }
  }

  step(dt) {
    this.time += dt;
    for (const object of Object.values(this.objects)) this.stepObject(object, dt);
    this.trail.push({
      t: this.time,
      light: this.objects.light.y,
      heavy: this.objects.heavy.y,
      projectile: this.objects.projectile.y,
      projectileX: this.objects.projectile.x
    });
    if (this.trail.length > 360) this.trail.shift();
  }

  telemetry() {
    const out = { time: this.time, airDrag: this.airDrag, height: this.height, objects: {} };
    for (const [key, object] of Object.entries(this.objects)) {
      const drag = this.dragAcceleration(object);
      out.objects[key] = {
        mass: object.mass,
        x: object.x,
        y: object.y,
        vx: object.vx,
        vy: object.vy,
        speed: Math.hypot(object.vx, object.vy),
        accelerationY: object.landed ? 0 : this.g + drag.y,
        landed: object.landed
      };
    }
    return out;
  }

  reset() {
    const drag = this.airDrag;
    Object.assign(this, new GravityDropSimulation({ airDrag: drag, height: this.height, g: this.g }));
  }
}

export function createSimulation(labId) {
  if (labId === 'impulse') return new ImpulsePuckSimulation();
  if (labId === 'circuit') return new CircuitSimulation();
  if (labId === 'thermal') return new ThermalTouchSimulation();
  if (labId === 'gravity') return new GravityDropSimulation();
  throw new Error(`Unknown simulation ${labId}`);
}

export function evaluateReconciliation(labId, value) {
  const definition = SIMULATION_DEFINITIONS[labId];
  if (!definition) throw new Error(`Unknown simulation ${labId}`);
  const text = String(value || '').trim();
  if (!text) return { accepted: false, reason: 'empty' };
  const option = definition.reconciliationOptions.find((candidate) => candidate.id === text);
  if (option) {
    return option.correct
      ? { accepted: true, reason: 'correct-option', optionId: option.id }
      : { accepted: false, reason: 'incorrect-option', optionId: option.id };
  }
  const normalized = text.toLowerCase();
  const hits = definition.keywords.filter((word) => normalized.includes(word));
  const longEnough = normalized.split(/\s+/).filter(Boolean).length >= 8;
  if (longEnough && hits.length >= 2) {
    return { accepted: true, reason: 'written-evidence', keywords: hits };
  }
  return { accepted: false, reason: 'insufficient-evidence', keywords: hits };
}

function clear(ctx, width, height) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(19, 32, 48, 0.07)';
  ctx.lineWidth = 1;
  for (let x = 24; x < width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 24; y < height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function rounded(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawArrow(ctx, x1, y1, x2, y2, color, label = '', width = 3) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (length < 4) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 10 * Math.cos(angle - Math.PI / 6), y2 - 10 * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - 10 * Math.cos(angle + Math.PI / 6), y2 - 10 * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  if (label) {
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, (x1 + x2) / 2, (y1 + y2) / 2 - 8);
  }
  ctx.restore();
}

function drawLabel(ctx, x, y, text, color = INK, align = 'left', size = 12) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawMeter(ctx, x, y, label, value, unit, color = INK) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 253, 248, 0.86)';
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  rounded(ctx, x, y, 122, 48, 8);
  ctx.fill();
  ctx.stroke();
  drawLabel(ctx, x + 10, y + 17, label, MUTED, 'left', 10);
  drawLabel(ctx, x + 10, y + 37, `${value} ${unit}`, color, 'left', 14);
  ctx.restore();
}

function formatFixed(value, digits = 2) {
  return Number.isFinite(value) ? value.toFixed(digits) : '0.00';
}

function renderImpulse(ctx, sim, width, height) {
  clear(ctx, width, height);
  const telemetry = sim.telemetry();
  const floorY = height * 0.66;
  const scale = Math.min(76, (width - 150) / sim.maxTrackLength);
  const puckX = 62 + telemetry.x * scale;
  const puckY = floorY - 28 - telemetry.y * scale * 0.35;

  ctx.save();
  ctx.fillStyle = '#ECE7DC';
  ctx.fillRect(34, floorY, width - 68, 20);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(34, floorY);
  ctx.lineTo(width - 34, floorY);
  ctx.stroke();
  for (let i = 0; i <= sim.maxTrackLength; i += 1) {
    const x = 62 + i * scale;
    ctx.strokeStyle = 'rgba(19, 32, 48, 0.3)';
    ctx.lineWidth = i % 5 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(x, floorY);
    ctx.lineTo(x, floorY + (i % 5 === 0 ? 14 : 8));
    ctx.stroke();
    if (i % 2 === 0) drawLabel(ctx, x, floorY + 32, `${i} m`, MUTED, 'center', 10);
  }

  ctx.strokeStyle = 'rgba(13, 115, 119, 0.34)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (const point of sim.velocityHistory.slice(-140)) {
    const px = 62 + Math.min(sim.maxTrackLength, point.v * point.t * 0.1) * scale;
    const py = floorY - 28;
    if (point === sim.velocityHistory[0]) ctx.moveTo(px, py);
  }
  ctx.restore();

  ctx.save();
  const gradient = ctx.createRadialGradient(puckX - 8, puckY - 9, 3, puckX, puckY, 28);
  gradient.addColorStop(0, '#F4F0E7');
  gradient.addColorStop(0.48, '#3E5264');
  gradient.addColorStop(1, INK);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(puckX, puckY, 27, 18, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(19, 32, 48, 0.16)';
  ctx.beginPath();
  ctx.ellipse(puckX + 4, floorY + 7, 31, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const vxScale = 34;
  if (Math.abs(telemetry.vx) > 0.03 || Math.abs(telemetry.vy) > 0.03) {
    drawArrow(ctx, puckX, puckY - 30, puckX + telemetry.vx * vxScale, puckY - 30 + telemetry.vy * vxScale, TEAL, `v ${formatFixed(telemetry.speed)} m/s`, 4);
  }
  const forceScale = 5.2;
  if (telemetry.netForce > 0.05) {
    const net = sim.netForce();
    drawArrow(ctx, puckX, puckY + 30, puckX + net.x * forceScale, puckY + 30 + net.y * forceScale, COPPER, `F net ${formatFixed(telemetry.netForce)} N`, 4);
  } else {
    drawLabel(ctx, puckX, puckY + 48, 'F net = 0 N', COPPER, 'center', 13);
  }

  if (telemetry.appliedForce > 0.05) {
    drawLabel(ctx, puckX, puckY - 66, 'contact impulse', COPPER, 'center', 11);
  }

  drawMeter(ctx, 28, 26, 'time', formatFixed(telemetry.time), 's');
  drawMeter(ctx, 160, 26, 'velocity', formatFixed(telemetry.speed), 'm/s', TEAL);
  drawMeter(ctx, 292, 26, 'net force', formatFixed(telemetry.netForce), 'N', COPPER);
  drawMeter(ctx, 424, 26, 'friction', telemetry.frictionEnabled ? 'on' : 'off', '', telemetry.frictionEnabled ? COPPER : TEAL);

  const plotX = width - 250;
  const plotY = 28;
  const plotW = 210;
  const plotH = 112;
  ctx.fillStyle = 'rgba(255, 253, 248, 0.82)';
  ctx.strokeStyle = LINE;
  rounded(ctx, plotX, plotY, plotW, plotH, 8);
  ctx.fill();
  ctx.stroke();
  drawLabel(ctx, plotX + 12, plotY + 18, 'velocity trace', MUTED, 'left', 10);
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const samples = sim.velocityHistory.slice(-220);
  samples.forEach((point, index) => {
    const x = plotX + 14 + (index / Math.max(1, samples.length - 1)) * (plotW - 28);
    const y = plotY + plotH - 16 - Math.min(1, point.v / 5) * (plotH - 42);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();
}

function circuitPointOnLoop(t, x1, y1, x2, y2) {
  const perimeter = 2 * ((x2 - x1) + (y2 - y1));
  let distance = ((t % 1) + 1) % 1 * perimeter;
  const width = x2 - x1;
  const height = y2 - y1;
  if (distance < width) return { x: x1 + distance, y: y1 };
  distance -= width;
  if (distance < height) return { x: x2, y: y1 + distance };
  distance -= height;
  if (distance < width) return { x: x2 - distance, y: y2 };
  distance -= width;
  return { x: x1, y: y2 - distance };
}

function renderCircuit(ctx, sim, width, height) {
  clear(ctx, width, height);
  const telemetry = sim.telemetry();
  const x1 = width * 0.15;
  const x2 = width * 0.84;
  const y1 = height * 0.25;
  const y2 = height * 0.74;
  const midX = (x1 + x2) / 2;

  ctx.save();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1 + 42, y1);
  ctx.lineTo(x2, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x1, y2);
  ctx.lineTo(x1, y1 + 36);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1 + 36);
  ctx.lineTo(x1, y1 - 8);
  ctx.moveTo(x1 + 20, y1 + 18);
  ctx.lineTo(x1 + 20, y1 - 26);
  ctx.stroke();
  drawLabel(ctx, x1 - 8, y1 - 34, `${formatFixed(telemetry.voltage, 1)} V`, INK, 'left', 13);

  const resistorY1 = y1 + 74;
  const resistorY2 = y1 + 156;
  ctx.strokeStyle = COPPER;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x2, resistorY1 - 24);
  const segments = 8;
  for (let i = 0; i <= segments; i += 1) {
    const yy = resistorY1 + (i / segments) * (resistorY2 - resistorY1);
    const xx = x2 + (i % 2 === 0 ? 0 : i === segments ? 0 : i % 4 === 1 ? 22 : -22);
    ctx.lineTo(xx, yy);
  }
  ctx.lineTo(x2, resistorY2 + 24);
  ctx.stroke();
  drawLabel(ctx, x2 - 82, resistorY1 + 28, `${formatFixed(telemetry.resistance, 0)} ohm`, COPPER, 'left', 12);

  function ammeter(x, y, label, value) {
    ctx.fillStyle = PAPER;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawLabel(ctx, x, y - 3, label, INK, 'center', 16);
    drawLabel(ctx, x, y + 17, `${formatFixed(value, 3)} A`, TEAL, 'center', 10);
  }
  ammeter(x2, y1 + 28, 'A1', telemetry.currentBefore);
  ammeter(x2, y2 - 48, 'A2', telemetry.currentAfter);

  ctx.strokeStyle = 'rgba(19, 32, 48, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(x2 - 12, resistorY1);
  ctx.lineTo(x2 - 116, resistorY1);
  ctx.lineTo(x2 - 116, resistorY2);
  ctx.lineTo(x2 - 12, resistorY2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x2 - 116, (resistorY1 + resistorY2) / 2, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawLabel(ctx, x2 - 116, (resistorY1 + resistorY2) / 2 + 4, 'V', GOLD, 'center', 16);
  drawLabel(ctx, x2 - 116, (resistorY1 + resistorY2) / 2 + 45, `${formatFixed(telemetry.voltageDrop, 2)} V`, GOLD, 'center', 11);

  if (telemetry.topology === 'parallel') {
    ctx.strokeStyle = 'rgba(19, 32, 48, 0.66)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1 + 95, y1);
    ctx.lineTo(x1 + 95, (y1 + y2) / 2);
    ctx.lineTo(x2 - 95, (y1 + y2) / 2);
    ctx.lineTo(x2 - 95, y1);
    ctx.stroke();
    ctx.strokeStyle = TEAL;
    ctx.beginPath();
    for (let i = 0; i <= 7; i += 1) {
      const xx = midX - 52 + i * 15;
      const yy = (y1 + y2) / 2 + (i % 2 ? -9 : 9);
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
    drawLabel(ctx, midX - 48, (y1 + y2) / 2 - 22, 'parallel branch', TEAL, 'left', 11);
  }

  const carrierCount = 26;
  for (let i = 0; i < carrierCount; i += 1) {
    const phase = (telemetry.chargePhase + i / carrierCount) % 1;
    const point = circuitPointOnLoop(phase, x1, y1, x2, y2);
    ctx.fillStyle = i % 2 ? TEAL : '#23898D';
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(point.x - 1.2, point.y - 1.2, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMeter(ctx, 28, 26, 'ammeter 1', formatFixed(telemetry.currentBefore, 3), 'A', TEAL);
  drawMeter(ctx, 160, 26, 'ammeter 2', formatFixed(telemetry.currentAfter, 3), 'A', TEAL);
  drawMeter(ctx, 292, 26, 'potential drop', formatFixed(telemetry.voltageDrop, 2), 'V', GOLD);
  drawMeter(ctx, 424, 26, 'power', formatFixed(telemetry.power, 2), 'W', COPPER);
  drawMeter(ctx, width - 150, 26, 'topology', telemetry.topology, '', INK);
  ctx.restore();
}

function temperatureColor(temp, min = 20, max = 38) {
  const t = Math.max(0, Math.min(1, (temp - min) / (max - min)));
  const cool = [74, 96, 111];
  const warm = [194, 89, 43];
  const rgb = cool.map((start, index) => Math.round(start + (warm[index] - start) * t));
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function renderThermalBlock(ctx, x, y, width, height, material, data, touching) {
  ctx.save();
  ctx.fillStyle = material.color;
  ctx.strokeStyle = material.dark;
  ctx.lineWidth = 2;
  rounded(ctx, x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();

  const heatHeight = Math.max(8, Math.min(height - 12, data.heatFlux * 0.55));
  const gradient = ctx.createLinearGradient(0, y, 0, y + height);
  gradient.addColorStop(0, temperatureColor(data.interface));
  gradient.addColorStop(Math.min(1, heatHeight / height), 'rgba(194, 89, 43, 0.22)');
  gradient.addColorStop(1, material.color);
  ctx.fillStyle = gradient;
  rounded(ctx, x + 5, y + 5, width - 10, height - 10, 7);
  ctx.fill();

  ctx.strokeStyle = 'rgba(19, 32, 48, 0.16)';
  ctx.lineWidth = 1;
  for (let yy = y + 22; yy < y + height - 8; yy += 22) {
    ctx.beginPath();
    ctx.moveTo(x + 10, yy);
    ctx.lineTo(x + width - 10, yy);
    ctx.stroke();
  }

  drawLabel(ctx, x + width / 2, y + height + 24, material.label, INK, 'center', 14);
  drawLabel(ctx, x + width / 2, y + height + 44, `core ${formatFixed(data.core, 1)} C`, MUTED, 'center', 11);
  drawLabel(ctx, x + width / 2, y - 14, `interface ${formatFixed(data.interface, 1)} C`, touching ? COPPER : MUTED, 'center', 11);

  if (touching) {
    const arrows = Math.max(2, Math.min(5, Math.round(data.heatFlux / 55)));
    for (let i = 0; i < arrows; i += 1) {
      const ax = x + width * (0.24 + i * 0.16);
      drawArrow(ctx, ax, y - 45, ax, y - 7, COPPER, '', 2.5);
    }
  }
  ctx.restore();
}

function renderThermal(ctx, sim, width, height) {
  clear(ctx, width, height);
  const telemetry = sim.telemetry();
  const leftX = width * 0.15;
  const rightX = width * 0.58;
  const blockW = Math.min(180, width * 0.22);
  const blockH = height * 0.34;
  const blockY = height * 0.43;

  ctx.save();
  drawMeter(ctx, 28, 26, 'room equilibrium', formatFixed(telemetry.initialTemp, 1), 'C');
  drawMeter(ctx, 160, 26, 'probe', formatFixed(telemetry.fingerTemp, 1), 'C', COPPER);
  drawMeter(ctx, 292, 26, 'aluminum flux', formatFixed(telemetry.aluminum.heatFlux, 0), 'W/m2', COPPER);
  drawMeter(ctx, 424, 26, 'wood flux', formatFixed(telemetry.wood.heatFlux, 0), 'W/m2', TEAL);

  renderThermalBlock(ctx, leftX, blockY, blockW, blockH, sim.materials.aluminum, telemetry.aluminum, telemetry.touching);
  renderThermalBlock(ctx, rightX, blockY, blockW, blockH, sim.materials.wood, telemetry.wood, telemetry.touching);

  if (telemetry.touching) {
    for (const x of [leftX + blockW / 2, rightX + blockW / 2]) {
      ctx.fillStyle = '#D8A077';
      ctx.strokeStyle = '#7C4E34';
      ctx.lineWidth = 2;
      rounded(ctx, x - 26, blockY - 108, 52, 105, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.24)';
      rounded(ctx, x - 16, blockY - 98, 12, 74, 6);
      ctx.fill();
    }
  } else {
    drawLabel(ctx, width / 2, blockY - 46, 'probe hovering, no contact', MUTED, 'center', 13);
  }

  const plotX = width * 0.15;
  const plotY = height * 0.84;
  const plotW = width * 0.69;
  const plotH = height * 0.11;
  ctx.fillStyle = 'rgba(255, 253, 248, 0.86)';
  ctx.strokeStyle = LINE;
  rounded(ctx, plotX, plotY, plotW, plotH, 8);
  ctx.fill();
  ctx.stroke();
  drawLabel(ctx, plotX + 12, plotY + 16, 'skin-interface temperature', MUTED, 'left', 10);

  function trace(key, color) {
    const samples = sim.samples[key].slice(-240);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    samples.forEach((point, index) => {
      const x = plotX + 14 + (index / Math.max(1, samples.length - 1)) * (plotW - 28);
      const normalized = Math.max(0, Math.min(1, (point.interface - 21) / 17));
      const y = plotY + plotH - 10 - normalized * (plotH - 28);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  trace('aluminum', COPPER);
  trace('wood', TEAL);
  drawLabel(ctx, plotX + plotW - 16, plotY + 16, 'Al copper line, wood teal line', MUTED, 'right', 9);
  ctx.restore();
}

function renderGravity(ctx, sim, width, height) {
  clear(ctx, width, height);
  const telemetry = sim.telemetry();
  const topY = height * 0.18;
  const groundY = height * 0.78;
  const scaleY = (groundY - topY) / sim.height;
  const lightX = width * 0.23;
  const heavyX = width * 0.38;
  const projectileBaseX = width * 0.52;
  const scaleX = Math.min(32, width * 0.027);

  ctx.save();
  ctx.fillStyle = '#ECE7DC';
  ctx.fillRect(width * 0.12, groundY, width * 0.76, 24);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width * 0.12, groundY);
  ctx.lineTo(width * 0.88, groundY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(19,32,48,0.25)';
  for (let meter = 0; meter <= sim.height; meter += 2) {
    const y = topY + meter * scaleY;
    ctx.beginPath();
    ctx.moveTo(width * 0.12, y);
    ctx.lineTo(width * 0.16, y);
    ctx.stroke();
    drawLabel(ctx, width * 0.105, y + 4, `${meter} m`, MUTED, 'right', 10);
  }

  for (const point of sim.trail.slice(-110)) {
    const alpha = 0.12 + 0.22 * (point.t / Math.max(1, telemetry.time));
    ctx.fillStyle = `rgba(13, 115, 119, ${alpha})`;
    ctx.beginPath();
    ctx.arc(lightX, topY + point.light * scaleY, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(194, 89, 43, ${alpha})`;
    ctx.beginPath();
    ctx.arc(heavyX, topY + point.heavy * scaleY, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(165, 106, 22, ${alpha})`;
    ctx.beginPath();
    ctx.arc(projectileBaseX + point.projectileX * scaleX, topY + point.projectile * scaleY, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function ball(x, object, label) {
    const y = topY + object.y * scaleY;
    const radius = object.radius * 42;
    const gradient = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.35, 2, x, y, radius);
    gradient.addColorStop(0, '#F8F7F4');
    gradient.addColorStop(0.32, object.color);
    gradient.addColorStop(1, INK);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.stroke();
    drawLabel(ctx, x, y + radius + 18, label, INK, 'center', 11);
    if (!object.landed) {
      drawArrow(ctx, x + radius + 8, y, x + radius + 8, y + Math.min(64, object.vy * 9), TEAL, '', 2.5);
    }
    return { x, y, radius };
  }

  const light = telemetry.objects.light;
  const heavy = telemetry.objects.heavy;
  const projectile = telemetry.objects.projectile;
  ball(lightX, { ...sim.objects.light, y: light.y }, '1 kg vertical');
  ball(heavyX, { ...sim.objects.heavy, y: heavy.y }, '10 kg vertical');
  const projectilePixels = ball(projectileBaseX + projectile.x * scaleX, { ...sim.objects.projectile, y: projectile.y }, 'horizontal launch');
  if (!projectile.landed) {
    drawArrow(ctx, projectilePixels.x, projectilePixels.y - 24, projectilePixels.x + Math.min(72, projectile.vx * 12), projectilePixels.y - 24, GOLD, '', 2.5);
  }

  if (!telemetry.airDrag) {
    ctx.strokeStyle = 'rgba(13, 115, 119, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.strokeRect(width * 0.14, topY - 34, width * 0.31, groundY - topY + 68);
    ctx.setLineDash([]);
    drawLabel(ctx, width * 0.15, topY - 42, 'vacuum chamber', TEAL, 'left', 11);
  }

  drawMeter(ctx, 28, 26, 'time', formatFixed(telemetry.time), 's');
  drawMeter(ctx, 160, 26, 'light y', formatFixed(light.y), 'm', TEAL);
  drawMeter(ctx, 292, 26, 'heavy y', formatFixed(heavy.y), 'm', COPPER);
  drawMeter(ctx, 424, 26, 'projectile y', formatFixed(projectile.y), 'm', GOLD);
  drawMeter(ctx, width - 150, 26, 'air drag', telemetry.airDrag ? 'on' : 'off', '', telemetry.airDrag ? COPPER : TEAL);

  const matched = Math.abs(light.y - heavy.y) < 0.002 && Math.abs(light.y - projectile.y) < 0.002;
  drawLabel(ctx, width / 2, height - 24, matched && !telemetry.airDrag ? 'vacuum invariant: y values match' : 'compare vertical displacement and drag contribution', matched && !telemetry.airDrag ? TEAL : MUTED, 'center', 12);
  ctx.restore();
}

export function renderSimulation(ctx, labId, sim, width, height) {
  if (labId === 'impulse') renderImpulse(ctx, sim, width, height);
  else if (labId === 'circuit') renderCircuit(ctx, sim, width, height);
  else if (labId === 'thermal') renderThermal(ctx, sim, width, height);
  else if (labId === 'gravity') renderGravity(ctx, sim, width, height);
  else throw new Error(`Unknown renderer ${labId}`);
}
