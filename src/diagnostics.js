export const LAB_ORDER = ['impulse', 'circuit', 'thermal', 'gravity'];

export const LABS = {
  impulse: {
    id: 'impulse',
    title: 'Frictionless Puck and Impulse Lab',
    shortTitle: 'Puck impulse',
    domain: 'Newtonian Mechanics',
    falsifies: 'motion requires continuous force',
    conceptIds: ['vectors', 'net-force', 'acceleration', 'constant-velocity-inertia']
  },
  circuit: {
    id: 'circuit',
    title: 'Kirchhoff Series-Parallel Circuit Lab',
    shortTitle: 'Circuit current',
    domain: 'DC Electric Circuits',
    falsifies: 'current gets used up in a resistor',
    conceptIds: ['charge-conservation', 'series-current', 'voltage-drop', 'power']
  },
  thermal: {
    id: 'thermal',
    title: 'Metal versus Wood Thermal Touch Calorimeter',
    shortTitle: 'Thermal touch',
    domain: 'Thermal Physics',
    falsifies: 'metal is colder than wood at room temperature',
    conceptIds: ['thermal-energy', 'specific-heat', 'thermal-conductivity', 'equilibrium']
  },
  gravity: {
    id: 'gravity',
    title: 'Vacuum versus Air-Drag Drop and Horizontal Launch Lab',
    shortTitle: 'Falling motion',
    domain: 'Gravity and Motion',
    falsifies: 'heavier objects fall faster',
    conceptIds: ['projectile-independence']
  }
};

export const MISCONCEPTIONS = {
  'impetus-continuous-force': {
    id: 'impetus-continuous-force',
    name: 'Impetus Theory: Motion Requires Continuous Force',
    shortName: 'Continuous force',
    labId: 'impulse',
    conceptIds: ['net-force', 'constant-velocity-inertia'],
    description: 'The learner treats motion itself as evidence that a forward force must keep acting. Newtonian mechanics instead connects force to acceleration, not to constant velocity.',
    socraticHint: 'When the puck glides at constant velocity, what horizontal push is still present? If none is present, what quantity must be zero?',
    evidenceFocus: 'Compare the force vector and velocity vector after the impulse ends, first with friction off and then with friction on.'
  },
  'impetus-decay': {
    id: 'impetus-decay',
    name: 'Impetus Decay: Motion Carries a Gradually Exhausted Push',
    shortName: 'Decaying impetus',
    labId: 'impulse',
    conceptIds: ['net-force', 'constant-velocity-inertia'],
    description: 'The learner imagines the initial kick as a stored push that fades on its own. In an ideal frictionless environment there is no horizontal mechanism that removes velocity.',
    socraticHint: 'If the stored push is really fading, what object or interaction is removing it? What changes when friction is switched on?',
    evidenceFocus: 'Freeze the telemetry at several times after the impulse and compare velocity while the net force remains zero.'
  },
  'force-velocity-proportionality': {
    id: 'force-velocity-proportionality',
    name: 'Force-Velocity Proportionality: Faster Means More Net Force',
    shortName: 'Force equals speed',
    labId: 'impulse',
    conceptIds: ['net-force', 'acceleration'],
    description: 'The learner confuses velocity with the net force that changes velocity. A fast object can have zero net force, while a momentarily slow object can have a large net force.',
    socraticHint: 'Does the puck speed up, slow down, or keep the same speed when the displayed net force is zero?',
    evidenceFocus: 'Watch acceleration, not position alone. The velocity trace remains flat whenever net force is zero.'
  },
  'velocity-replacement': {
    id: 'velocity-replacement',
    name: 'Velocity Replacement: A New Impulse Erases the Old Motion',
    shortName: 'Velocity replacement',
    labId: 'impulse',
    conceptIds: ['vectors', 'net-force', 'acceleration'],
    description: 'The learner treats a sideways impulse as replacing the original velocity instead of adding a perpendicular change in velocity. Momentum components combine as vectors.',
    socraticHint: 'Did the sideways impulse act along the original forward direction? Which component should it change directly?',
    evidenceFocus: 'Use the vector overlay to separate the unchanged forward component from the newly added sideways component.'
  },
  'impulse-permanence': {
    id: 'impulse-permanence',
    name: 'Impulse Permanence: A Brief Push Keeps Accelerating the Object',
    shortName: 'Lasting push',
    labId: 'impulse',
    conceptIds: ['net-force', 'acceleration'],
    description: 'The learner extends a short contact impulse forward in time. After contact ends, the force disappears even though the changed velocity remains.',
    socraticHint: 'At what moment does contact end? Does acceleration continue after that moment or stop with the force?',
    evidenceFocus: 'Compare the brief impulse interval with the long constant-velocity interval that follows it.'
  },
  'mass-inertia-immunity': {
    id: 'mass-inertia-immunity',
    name: 'Mass Immunity: Larger Mass Cannot Be Redirected by an Impulse',
    shortName: 'Mass immunity',
    labId: 'impulse',
    conceptIds: ['vectors', 'acceleration'],
    description: 'The learner treats inertia as immunity to change. Greater mass reduces acceleration for the same impulse, but it does not eliminate the vector change.',
    socraticHint: 'Would doubling the mass make the velocity change zero or only smaller for the same impulse?',
    evidenceFocus: 'Increase mass in the laboratory and compare the smaller, still nonzero sideways velocity component.'
  },
  'mass-dependent-free-fall': {
    id: 'mass-dependent-free-fall',
    name: 'Mass-Dependent Free Fall: Heavier Objects Fall Faster',
    shortName: 'Heavier falls faster',
    labId: 'gravity',
    conceptIds: ['projectile-independence'],
    description: 'The learner generalizes everyday air-drag experience into a rule for gravity itself. In vacuum, gravitational acceleration is independent of mass because greater weight is matched by greater inertia.',
    socraticHint: 'If the ten-kilogram sphere is split mentally into ten one-kilogram parts, when should those parts cease to move together?',
    evidenceFocus: 'Run in vacuum and compare the two vertical position traces at every timestamp.'
  },
  'weight-speed-proportionality': {
    id: 'weight-speed-proportionality',
    name: 'Weight-Speed Proportionality: Weight Directly Sets Falling Speed',
    shortName: 'Weight sets speed',
    labId: 'gravity',
    conceptIds: ['projectile-independence'],
    description: 'The learner treats weight as a speed control rather than as a force whose acceleration also depends on inertia. The mass cancels in the ideal gravitational acceleration.',
    socraticHint: 'Weight grows with mass, but what other quantity resisting acceleration also grows with mass?',
    evidenceFocus: 'Toggle the mass values and observe unchanged vacuum acceleration, then contrast with air drag enabled.'
  },
  'air-drag-universal': {
    id: 'air-drag-universal',
    name: 'Air-Drag Universalization: Everyday Drag Is a Law of Gravity',
    shortName: 'Drag universalized',
    labId: 'gravity',
    conceptIds: ['projectile-independence'],
    description: 'The learner turns a situational air-resistance effect into a universal gravitational rule. The laboratory separates the gravitational baseline from drag as an added interaction.',
    socraticHint: 'Which outcome belongs to gravity alone, and which appears only after air drag is switched on?',
    evidenceFocus: 'Run the same masses in vacuum and in air, comparing the difference rather than relying on memory.'
  },
  'horizontal-shielding': {
    id: 'horizontal-shielding',
    name: 'Horizontal Shielding: Forward Motion Delays Gravity',
    shortName: 'Forward motion shield',
    labId: 'gravity',
    conceptIds: ['projectile-independence'],
    description: 'The learner treats horizontal speed as a distraction or shield against gravity. Perpendicular components of motion are independent in ideal projectile motion.',
    socraticHint: 'Does horizontal velocity point opposite gravity? If not, how could it cancel the downward acceleration?',
    evidenceFocus: 'Compare the horizontally launched ball and the dropped ball at identical times after release.'
  },
  'motion-support': {
    id: 'motion-support',
    name: 'Motion Support: Speed Holds a Projectile Up',
    shortName: 'Speed support',
    labId: 'gravity',
    conceptIds: ['projectile-independence'],
    description: 'The learner imagines speed as a physical support. No upward contact or upward force is created merely by horizontal motion.',
    socraticHint: 'What object pushes upward on the launched ball after it leaves the launcher?',
    evidenceFocus: 'Watch the vertical acceleration telemetry remain downward while horizontal velocity stays nearly constant.'
  },
  'vertical-only-gravity': {
    id: 'vertical-only-gravity',
    name: 'Vertical-Only Gravity: Gravity Chooses Objects Without Horizontal Motion',
    shortName: 'Selective gravity',
    labId: 'gravity',
    conceptIds: ['projectile-independence'],
    description: 'The learner assigns gravity differently to a dropped object and a launched object. The same gravitational field acts on both regardless of horizontal velocity.',
    socraticHint: 'What measurement would show whether gravity switched on later for the launched ball?',
    evidenceFocus: 'Compare the first 0.2 seconds of vertical displacement for the dropped and horizontally launched balls.'
  },
  'current-attenuation': {
    id: 'current-attenuation',
    name: 'Current Attenuation: Resistors Consume Current',
    shortName: 'Current consumed',
    labId: 'circuit',
    conceptIds: ['charge-conservation', 'series-current'],
    description: 'The learner treats current as a consumable supply. In a series circuit, charge conservation makes the same current pass through every point in the loop.',
    socraticHint: 'If charge disappeared inside the resistor, where would it accumulate or go?',
    evidenceFocus: 'Compare Ammeter 1 before the resistor with Ammeter 2 after it while the resistor value changes.'
  },
  'sequential-consumption': {
    id: 'sequential-consumption',
    name: 'Sequential Consumption: Circuit Elements Use Current One After Another',
    shortName: 'Sequential use-up',
    labId: 'circuit',
    conceptIds: ['charge-conservation', 'series-current'],
    description: 'The learner imagines charge arriving with energy and then returning depleted as current. Energy is transferred, but charge itself is not consumed.',
    socraticHint: 'What quantity is lower after the resistor, current or electric potential?',
    evidenceFocus: 'Read the equal ammeters beside the falling potential shown by the voltmeter.'
  },
  'charge-depletion': {
    id: 'charge-depletion',
    name: 'Charge Depletion: Electrons Are Fuel That Gets Used Up',
    shortName: 'Charge as fuel',
    labId: 'circuit',
    conceptIds: ['charge-conservation', 'series-current'],
    description: 'The learner treats electrons as fuel rather than as conserved mobile charge carriers. The battery moves energy through the circuit; it does not destroy charge.',
    socraticHint: 'If electrons were used up, what would happen to the total charge in the wire after several minutes?',
    evidenceFocus: 'Watch the same number of animated carriers enter and leave the resistor during each interval.'
  },
  'voltage-consumption': {
    id: 'voltage-consumption',
    name: 'Voltage Consumption: Potential Difference Is a Substance Spent by Wire Position',
    shortName: 'Voltage substance',
    labId: 'circuit',
    conceptIds: ['voltage-drop', 'series-current'],
    description: 'The learner merges voltage and current into one consumable substance. Voltage is potential difference, while current is the rate of charge flow.',
    socraticHint: 'Which meter compares two points, and which meter measures flow through one point?',
    evidenceFocus: 'Compare the voltmeter across the resistor with the two series ammeters.'
  },
  'current-clumping': {
    id: 'current-clumping',
    name: 'Current Clumping: Current Collects Before Difficult Circuit Elements',
    shortName: 'Current clumps',
    labId: 'circuit',
    conceptIds: ['series-current', 'voltage-drop'],
    description: 'The learner imagines current piling up at a resistor. A uniform steady circuit cannot indefinitely accumulate charge at one location.',
    socraticHint: 'If charge piled up continuously, what would happen to the electric field at that point?',
    evidenceFocus: 'Observe the carrier spacing before and after the resistor remain matched in the series topology.'
  },
  'resistance-generates-current': {
    id: 'resistance-generates-current',
    name: 'Resistance Generation: More Resistance Creates More Current',
    shortName: 'Resistance creates current',
    labId: 'circuit',
    conceptIds: ['voltage-drop', 'power'],
    description: 'The learner reverses the relationship between resistance and current. For a fixed ideal voltage source, increasing series resistance lowers loop current.',
    socraticHint: 'Hold the battery fixed and increase resistance. Does the loop become easier or harder for charge to traverse?',
    evidenceFocus: 'Increase the resistor value and compare current telemetry while watching power dissipation.'
  },
  'temperature-conductivity-conflation': {
    id: 'temperature-conductivity-conflation',
    name: 'Temperature-Conductivity Conflation: Metal Is Colder Because It Feels Colder',
    shortName: 'Feel equals temperature',
    labId: 'thermal',
    conceptIds: ['thermal-energy', 'thermal-conductivity'],
    description: 'The learner equates skin sensation with object temperature. At room temperature both materials are in shared equilibrium, but metal conducts heat away from skin faster.',
    socraticHint: 'What would two thermometers read after the metal and wood have spent hours in the same room?',
    evidenceFocus: 'Check both block temperatures before touch, then compare heat flux and skin-interface temperature after contact.'
  },
  'insulation-warmth-generation': {
    id: 'insulation-warmth-generation',
    name: 'Insulation Warmth Generation: Insulators Create Heat',
    shortName: 'Insulation makes heat',
    labId: 'thermal',
    conceptIds: ['thermal-energy', 'specific-heat'],
    description: 'The learner treats insulation as a heat source. Insulation reduces heat transfer; it does not create thermal energy.',
    socraticHint: 'If wood generated heat continuously, what should happen to its temperature while it sits untouched?',
    evidenceFocus: 'Observe that the untouched wood remains at room temperature rather than warming itself.'
  },
  'cold-as-substance': {
    id: 'cold-as-substance',
    name: 'Cold as a Substance: Cold Flows Into the Hand',
    shortName: 'Cold flows',
    labId: 'thermal',
    conceptIds: ['thermal-energy', 'thermal-conductivity'],
    description: 'The learner treats cold as a transferable substance. Thermal analysis tracks energy transfer from higher temperature to lower temperature.',
    socraticHint: 'Which object has higher temperature at first contact, skin or metal? Which way should thermal energy move?',
    evidenceFocus: 'Follow the heat-flux arrow from the warm finger into the cooler block.'
  },
  'heat-temperature-conflation': {
    id: 'heat-temperature-conflation',
    name: 'Heat-Temperature Conflation: Equal Heat Means Equal Temperature Rise',
    shortName: 'Heat equals temperature',
    labId: 'thermal',
    conceptIds: ['specific-heat', 'thermal-energy'],
    description: 'The learner uses heat and temperature as synonyms. Temperature change also depends on mass and specific heat capacity.',
    socraticHint: 'If the same energy is spread through different materials, must their molecular energy per degree of freedom rise by the same amount?',
    evidenceFocus: 'Compare the temperature response of materials with different specific heat values in the laboratory readout.'
  },
  'material-heat-impermeability': {
    id: 'material-heat-impermeability',
    name: 'Material Heat Impermeability: Metals Cannot Store Thermal Energy',
    shortName: 'Metal stores no heat',
    labId: 'thermal',
    conceptIds: ['specific-heat', 'thermal-conductivity'],
    description: 'The learner confuses low specific heat or fast conduction with inability to store energy. Metals store thermal energy, but equal masses often require less energy for the same temperature change.',
    socraticHint: 'Does a hot metal pan contain thermal energy even though its temperature can change quickly?',
    evidenceFocus: 'Compare energy absorbed with temperature rise rather than looking at temperature alone.'
  },
  'equilibrium-energy-confusion': {
    id: 'equilibrium-energy-confusion',
    name: 'Equilibrium-Energy Confusion: Equilibrium Means Equal Thermal Energy',
    shortName: 'Equal energy error',
    labId: 'thermal',
    conceptIds: ['equilibrium', 'specific-heat'],
    description: 'The learner equates thermal equilibrium with equal stored energy. Equilibrium means no net heat transfer because temperatures are equal, not because total energies are equal.',
    socraticHint: 'What measurable quantity controls the direction of net heat transfer?',
    evidenceFocus: 'Track the interface temperatures approaching a shared value while the material energies remain different.'
  }
};

export const PROBES = [
  {
    id: 'mech-inertia-puck',
    domain: 'Newtonian Mechanics',
    title: 'A puck glides across frictionless ice after one quick kick',
    question: 'After the kick loses contact, what horizontal force is required for the puck to keep moving at constant velocity?',
    setup: 'The surface is idealized as frictionless. Air resistance is negligible. The puck is already moving when the measurement begins.',
    conceptIds: ['net-force', 'acceleration', 'constant-velocity-inertia'],
    labId: 'impulse',
    options: [
      {
        id: 'a',
        text: 'No forward horizontal force is required. Zero net force keeps the velocity constant.',
        correct: true
      },
      {
        id: 'b',
        text: 'A small forward force must keep pushing the puck for as long as it moves.',
        correct: false,
        misconceptionId: 'impetus-continuous-force'
      },
      {
        id: 'c',
        text: 'The original kick supplies a stored force that gradually fades until the puck stops.',
        correct: false,
        misconceptionId: 'impetus-decay'
      },
      {
        id: 'd',
        text: 'The faster the puck moves, the larger the forward net force must be.',
        correct: false,
        misconceptionId: 'force-velocity-proportionality'
      }
    ],
    correctExplanation: 'Constant velocity means zero acceleration, so Newton\'s second law requires zero net horizontal force. Friction is what usually hides this ideal case.',
    socraticHint: 'Separate the cause of the velocity from the force needed to change that velocity.'
  },
  {
    id: 'mech-vector-impulse',
    domain: 'Newtonian Mechanics',
    title: 'A moving puck receives one sideways impulse',
    question: 'The puck already moves east. A brief impulse acts exactly south. What best describes the velocity immediately after contact?',
    setup: 'The impulse is short, the ice is frictionless, and the puck does not rotate.',
    conceptIds: ['vectors', 'net-force', 'acceleration'],
    labId: 'impulse',
    options: [
      {
        id: 'a',
        text: 'The east component remains while a south component is added, so the velocity vectors combine.',
        correct: true
      },
      {
        id: 'b',
        text: 'The south impulse replaces the east velocity because the newest push controls the motion.',
        correct: false,
        misconceptionId: 'velocity-replacement'
      },
      {
        id: 'c',
        text: 'The puck keeps accelerating south long after the brief impulse ends.',
        correct: false,
        misconceptionId: 'impulse-permanence'
      },
      {
        id: 'd',
        text: 'A heavier puck cannot be redirected at all by the sideways impulse.',
        correct: false,
        misconceptionId: 'mass-inertia-immunity'
      }
    ],
    correctExplanation: 'Impulse changes momentum along its own direction. Components perpendicular to that direction remain unchanged in the ideal model.',
    socraticHint: 'Ask which component the southward impulse can change directly and which component it never touches.'
  },
  {
    id: 'grav-vacuum-mass',
    domain: 'Gravity and Motion',
    title: 'Two spheres released together in vacuum',
    question: 'A 1 kg sphere and a 10 kg sphere are released from rest at the same height in vacuum. Ignoring air resistance, which reaches the lower sensor first?',
    setup: 'The chamber is evacuated, both spheres start at rest, and the release mechanism is simultaneous.',
    conceptIds: ['projectile-independence'],
    labId: 'gravity',
    options: [
      {
        id: 'a',
        text: 'They reach the sensor together because their gravitational acceleration is the same.',
        correct: true
      },
      {
        id: 'b',
        text: 'The 10 kg sphere reaches it first because heavier objects naturally fall faster.',
        correct: false,
        misconceptionId: 'mass-dependent-free-fall'
      },
      {
        id: 'c',
        text: 'The 10 kg sphere reaches it first because speed is directly proportional to weight.',
        correct: false,
        misconceptionId: 'weight-speed-proportionality'
      },
      {
        id: 'd',
        text: 'The 1 kg sphere always falls more slowly, just as light objects do in everyday air.',
        correct: false,
        misconceptionId: 'air-drag-universal'
      }
    ],
    correctExplanation: 'In vacuum there is no drag force. Gravitational force scales with mass, and inertia scales with the same mass, so acceleration is independent of mass.',
    socraticHint: 'Compare the gravitational force ratio with the inertia ratio for the two masses.'
  },
  {
    id: 'grav-horizontal-launch',
    domain: 'Gravity and Motion',
    title: 'A dropped ball and a horizontally launched ball',
    question: 'One ball is released from rest while another is launched horizontally from the same height at the same instant. Ignoring air resistance, how do their vertical falls compare?',
    setup: 'Both balls have the same mass and size, begin at the same height, and are released over level ground.',
    conceptIds: ['projectile-independence'],
    labId: 'gravity',
    options: [
      {
        id: 'a',
        text: 'Their vertical positions match at each instant because horizontal and vertical motion are independent.',
        correct: true
      },
      {
        id: 'b',
        text: 'The launched ball falls more slowly because forward motion shields it from gravity.',
        correct: false,
        misconceptionId: 'horizontal-shielding'
      },
      {
        id: 'c',
        text: 'The launched ball stays up longer because its speed physically supports it.',
        correct: false,
        misconceptionId: 'motion-support'
      },
      {
        id: 'd',
        text: 'Gravity acts later on the launched ball because gravity first selects purely vertical motion.',
        correct: false,
        misconceptionId: 'vertical-only-gravity'
      }
    ],
    correctExplanation: 'Horizontal velocity does not cancel or delay vertical gravitational acceleration. The vertical motions are identical in the ideal model.',
    socraticHint: 'Track only the vertical coordinate and ask whether horizontal velocity supplies any upward force.'
  },
  {
    id: 'circ-series-current',
    domain: 'DC Electric Circuits',
    title: 'Two ammeters around one series resistor',
    question: 'In a single-loop series circuit, Ammeter 1 is placed before a resistor and Ammeter 2 after it. How do their steady readings compare?',
    setup: 'The ideal battery, wire, and one resistor form a single closed series loop. The meters have negligible resistance.',
    conceptIds: ['charge-conservation', 'series-current'],
    labId: 'circuit',
    options: [
      {
        id: 'a',
        text: 'The readings are equal because charge is conserved throughout the series loop.',
        correct: true
      },
      {
        id: 'b',
        text: 'Ammeter 2 reads less because the resistor consumes part of the current.',
        correct: false,
        misconceptionId: 'current-attenuation'
      },
      {
        id: 'c',
        text: 'The current becomes weaker downstream as each circuit element uses some of it in sequence.',
        correct: false,
        misconceptionId: 'sequential-consumption'
      },
      {
        id: 'd',
        text: 'Ammeter 2 reads less because electrons are fuel and some are used up inside the resistor.',
        correct: false,
        misconceptionId: 'charge-depletion'
      }
    ],
    correctExplanation: 'Energy is transferred in the resistor, but charge carriers are not consumed. A series loop has one current at every point.',
    socraticHint: 'Distinguish what happens to energy from what happens to the charge carriers themselves.'
  },
  {
    id: 'circ-voltage-power',
    domain: 'DC Electric Circuits',
    title: 'Voltage drop and power in one series loop',
    question: 'A fixed ideal battery drives current through one resistor. If the resistance increases, what happens to loop current and to the electrical potential across that resistor?',
    setup: 'The battery voltage remains fixed. Wire resistance is negligible. The resistor is the only significant load.',
    conceptIds: ['voltage-drop', 'power', 'series-current'],
    labId: 'circuit',
    options: [
      {
        id: 'a',
        text: 'Current decreases, while the resistor still drops essentially the full battery potential and dissipates power according to its operating point.',
        correct: true
      },
      {
        id: 'b',
        text: 'Current increases because greater resistance creates more charge flow.',
        correct: false,
        misconceptionId: 'resistance-generates-current'
      },
      {
        id: 'c',
        text: 'Current and voltage are the same substance, so both are spent equally by position in the wire.',
        correct: false,
        misconceptionId: 'voltage-consumption'
      },
      {
        id: 'd',
        text: 'Current piles up before the resistor because the difficult passage traps it there.',
        correct: false,
        misconceptionId: 'current-clumping'
      }
    ],
    correctExplanation: 'For a fixed voltage source, Ohm\'s law gives I = V/R. Potential energy per charge changes across the resistor while charge flow remains conserved.',
    socraticHint: 'Hold the battery fixed and reason from Ohm\'s law before interpreting the meter readings.'
  },
  {
    id: 'thermal-touch-equilibrium',
    domain: 'Thermal Physics',
    title: 'Metal and wood in the same room',
    question: 'A metal block and a wood block have sat side by side in the same room for hours. Why does the metal usually feel colder when touched?',
    setup: 'Both blocks are large, dry, and in thermal equilibrium with the room before contact. The same finger touches each in turn.',
    conceptIds: ['thermal-energy', 'thermal-conductivity'],
    labId: 'thermal',
    options: [
      {
        id: 'a',
        text: 'They are at the same temperature, but metal conducts heat away from skin faster, cooling the skin interface more strongly.',
        correct: true
      },
      {
        id: 'b',
        text: 'The metal is actually colder because the cold sensation is a direct thermometer reading.',
        correct: false,
        misconceptionId: 'temperature-conductivity-conflation'
      },
      {
        id: 'c',
        text: 'The wood is warmer because insulating materials generate heat.',
        correct: false,
        misconceptionId: 'insulation-warmth-generation'
      },
      {
        id: 'd',
        text: 'Cold flows out of the metal and into the hand.',
        correct: false,
        misconceptionId: 'cold-as-substance'
      }
    ],
    correctExplanation: 'Skin senses the rate and effect of heat transfer, not object temperature directly. Equal equilibrium temperatures can still produce different touch sensations.',
    socraticHint: 'First decide what a thermometer would read, then separately consider how quickly heat leaves the skin.'
  },
  {
    id: 'thermal-specific-heat',
    domain: 'Thermal Physics',
    title: 'Equal heat added to water and aluminum',
    question: 'Equal masses of water and aluminum begin at the same temperature and receive equal quantities of thermal energy without phase change. What happens?',
    setup: 'The masses are equal, heat loss to the surroundings is negligible, and the energy input is identical.',
    conceptIds: ['specific-heat', 'equilibrium', 'thermal-energy'],
    labId: 'thermal',
    options: [
      {
        id: 'a',
        text: 'The aluminum temperature rises more because aluminum has the lower specific heat capacity.',
        correct: true
      },
      {
        id: 'b',
        text: 'Their temperatures rise equally because equal heat always means equal temperature rise.',
        correct: false,
        misconceptionId: 'heat-temperature-conflation'
      },
      {
        id: 'c',
        text: 'The aluminum cannot store thermal energy because metals only conduct heat.',
        correct: false,
        misconceptionId: 'material-heat-impermeability'
      },
      {
        id: 'd',
        text: 'At equilibrium the two materials must contain equal total thermal energy.',
        correct: false,
        misconceptionId: 'equilibrium-energy-confusion'
      }
    ],
    correctExplanation: 'Specific heat capacity relates energy input to temperature change. Equal energy does not impose equal temperature change across different materials.',
    socraticHint: 'Use the energy per mass per degree idea rather than treating heat and temperature as interchangeable words.'
  }
];

export const DOMAIN_ORDER = [
  'Newtonian Mechanics',
  'DC Electric Circuits',
  'Thermal Physics',
  'Gravity and Motion'
];

export function getProbe(probeId) {
  return PROBES.find((probe) => probe.id === probeId) || null;
}

export function getMisconception(misconceptionId) {
  return MISCONCEPTIONS[misconceptionId] || null;
}

export function classifyResponse(probeId, optionId, confidence, timestamp = new Date().toISOString()) {
  const probe = getProbe(probeId);
  if (!probe) {
    throw new Error(`Unknown probe: ${probeId}`);
  }
  const option = probe.options.find((candidate) => candidate.id === optionId);
  if (!option) {
    throw new Error(`Unknown option ${optionId} for probe ${probeId}`);
  }
  const numericConfidence = Number(confidence);
  if (!Number.isFinite(numericConfidence) || numericConfidence < 0 || numericConfidence > 100) {
    throw new Error('Confidence must be a number from 0 to 100');
  }
  const misconception = option.correct ? null : getMisconception(option.misconceptionId);
  if (!option.correct && !misconception) {
    throw new Error(`Incorrect option ${optionId} has no misconception mapping`);
  }
  return {
    probeId,
    optionId,
    correct: Boolean(option.correct),
    confidence: Math.round(numericConfidence),
    misconceptionId: misconception ? misconception.id : null,
    misconceptionName: misconception ? misconception.name : null,
    labId: misconception ? misconception.labId : probe.labId,
    conceptIds: [...probe.conceptIds],
    timestamp
  };
}

export function upsertProbeAttempt(existing, response) {
  const attempts = existing && Array.isArray(existing.attempts) ? [...existing.attempts, response] : [response];
  return {
    ...response,
    attempts,
    firstCorrect: attempts[0].correct,
    firstConfidence: attempts[0].confidence,
    attemptCount: attempts.length
  };
}

export function calibrationQuadrant(correct, confidence, threshold = 70) {
  if (correct && confidence >= threshold) return 'calibrated-mastery';
  if (!correct && confidence >= threshold) return 'overconfident-misconception';
  if (correct && confidence < threshold) return 'tentative-understanding';
  return 'known-gap';
}

export function summarizeCalibration(records, threshold = 70) {
  const summary = {
    'calibrated-mastery': 0,
    'overconfident-misconception': 0,
    'tentative-understanding': 0,
    'known-gap': 0,
    total: 0,
    meanConfidence: 0,
    accuracy: 0
  };
  if (!records.length) return summary;
  let confidenceTotal = 0;
  let correctTotal = 0;
  for (const record of records) {
    const key = calibrationQuadrant(record.correct, record.confidence, threshold);
    summary[key] += 1;
    confidenceTotal += record.confidence;
    correctTotal += record.correct ? 1 : 0;
  }
  summary.total = records.length;
  summary.meanConfidence = confidenceTotal / records.length;
  summary.accuracy = correctTotal / records.length;
  return summary;
}

export function latestResponsesByProbe(responseState) {
  return PROBES.map((probe) => responseState[probe.id]).filter(Boolean);
}

export function isProbeResolvedCorrect(record, labState = {}) {
  if (!record) return false;
  if (record.correct) return true;
  if (!record.misconceptionId) return false;
  const labId = getMisconception(record.misconceptionId)?.labId;
  return Boolean(labId && labState[labId] && labState[labId].verified);
}

export function probePostCorrect(record, labState = {}) {
  return isProbeResolvedCorrect(record, labState);
}

export function misconceptionStatus(misconceptionId, responseState = {}, labState = {}) {
  const misconception = getMisconception(misconceptionId);
  if (!misconception) return 'unknown';
  const records = Object.values(responseState).filter((record) => record.misconceptionId === misconceptionId);
  const verified = Boolean(labState[misconception.labId] && labState[misconception.labId].verified);
  if (verified) return 'verified';
  if (records.length) return 'active';
  return 'latent';
}
