(() => {
  'use strict';

  // ==================== CONFIGURATION ====================
  const GAME_VERSION = 'v1.3';

  const DOC_TYPES = {
    annex: {
      code: 'ANNEX VII',
      short: 'A7',
      color: '#10b981',
      glow: 'rgba(16, 185, 129, 0.7)',
      baseCallSec: 1.25,
      simSeconds: 18,
      timeoutSec: 28,
      reward: 24,
      minParticipants: 2,
      maxParticipants: 4, // Simple ×2 up to complex ×4 Annex VII!
    },
    movement: {
      code: 'MOVEMENT',
      short: 'MOV',
      color: '#f97316',
      glow: 'rgba(249, 115, 22, 0.75)',
      baseCallSec: 2.9,
      simSeconds: 140,
      timeoutSec: 46,
      reward: 48,
      minParticipants: 2,
      maxParticipants: 4,
    },
    notif: {
      code: 'NOTIFIZIERUNG',
      short: 'NOTIF',
      color: '#eab308',
      glow: 'rgba(234, 179, 8, 0.8)',
      baseCallSec: 5.2,
      simSeconds: 295,
      timeoutSec: 72,
      reward: 95,
      minParticipants: 2,
      maxParticipants: 5, // Can involve up to 5 operators!
    },
  };

  // Authentic DIWASS Movement & Annex VII lifecycle phases
  const MOVEMENT_PHASE_LABELS = {
    ANLAGE: { short: 'ANL', label: 'Anlage (Wartet)' },
    ANMELDEN: { short: 'ANM', label: 'Anmelden (Schranke-Halt)' },
    MOVING: { short: 'MOV', label: 'Moving (Transit)' },
    RECEIVED: { short: 'REC', label: 'Received (Waage-Halt)' },
    COMPLETION: { short: 'END', label: 'Completion (Tor-Halt)' },
    DONE: { short: '✓', label: 'Abgeschlossen (Ausfahrt)' },
  };

  // Multi-level Central System Upgrades (Lv 0 -> 3) with 10–28s implementation time!
  const CENTRAL_UPGRADES = [
    {
      id: 'fastlane',
      name: '🚀 Fast-Lane',
      costs: [120, 210, 340],
      trainSecs: [10, 18, 26],
      descs: [
        'Lv.1: Schaltet "A7" frei +10% Call-Tempo.',
        'Lv.2: +22% Call-Tempo auf allen API-Keys.',
        'Lv.3: +35% Call-Tempo & schnellerer Stau-Abbau.',
      ],
    },
    {
      id: 'dedup',
      name: '⚡ Deduplication',
      costs: [180, 290, 440],
      trainSecs: [12, 20, 28],
      descs: [
        'Lv.1: Verschmilzt bis zu 2 identische Polls auf demselben Key.',
        'Lv.2: Verschmilzt ALLE identischen Polls auf demselben Key.',
        'Lv.3: Cross-Key Dedup! Verschmilzt über alle API-Keys!',
      ],
    },
    {
      id: 'nightbatch',
      name: '🌙 Night-Batch',
      costs: [150, 250, 380],
      trainSecs: [11, 18, 26],
      descs: [
        'Lv.1: Schaltet "🌙 HOLD" frei (Notifs warten tagsüber).',
        'Lv.2: Nacht-Turbo ×0.46 + 50% langsamerer Hold-Timeout.',
        'Lv.3: Mega-Nacht-Turbo ×0.36 + Hold friert Timeout ein!',
      ],
    },
    {
      id: 'rebalance',
      name: '🔀 Key-Control',
      costs: [160, 260, 400],
      trainSecs: [10, 17, 25],
      descs: [
        'Lv.1: Firmen per Klick zwischen API-Keys umhängen.',
        'Lv.2: API-Key Split-Kosten -20% & +6 Stau-Toleranz (36).',
        'Lv.3: Split-Kosten -40% & +12 Stau-Toleranz (42) pro Key.',
      ],
    },
    {
      id: 'circuit',
      name: '🛡 Circuit Breaker',
      costs: [190, 300, 450],
      trainSecs: [13, 21, 29],
      descs: [
        'Lv.1: Auto-Kick nach 2.2s & +20% Timeout-Puffer.',
        'Lv.2: Auto-Kick nach 1.1s & +40% Timeout-Puffer.',
        'Lv.3: Sofort-Kick (0.4s), +65% Puffer & -50% Hänger!',
      ],
    },
    {
      id: 'autoschema',
      name: '🧩 Auto-Schema',
      costs: [170, 280, 420],
      trainSecs: [12, 20, 30],
      descs: [
        'Lv.1: Schema-Patch gratis & 400-Fehler -50% SLA-Strafe.',
        'Lv.2: Automatische Migration in 2.2s.',
        'Lv.3: Zero-Downtime (0.3s) + €35 Bonus pro Schema-Update!',
      ],
    },
  ];

  // Multi-level Document-Type Skills (Lv 0 -> 3) with 10–26s implementation time!
  const DOC_SKILLS = [
    {
      id: 'annex_speed',
      docClass: 'doc-annex',
      name: '🟢 A7 Kompression',
      costs: [110, 190, 300],
      trainSecs: [10, 16, 24],
      descs: [
        'Lv.1: Annex VII -18% Call-Zeit & +€6 Bonus.',
        'Lv.2: Annex VII -32% Call-Zeit & +€12 Bonus.',
        'Lv.3: Annex VII -45% Call-Zeit & +€20 Bonus.',
      ],
    },
    {
      id: 'annex_timeout',
      docClass: 'doc-annex',
      name: '🟢 A7 Frist-Puffer',
      costs: [100, 175, 270],
      trainSecs: [10, 16, 22],
      descs: [
        'Lv.1: Annex VII Timeout +30% länger.',
        'Lv.2: Annex VII Timeout +65% länger.',
        'Lv.3: Annex VII Timeout +100% (verhungern kaum noch!).',
      ],
    },
    {
      id: 'mov_speed',
      docClass: 'doc-movement',
      name: '🟠 MOV Delta-Sync',
      costs: [130, 220, 340],
      trainSecs: [12, 19, 26],
      descs: [
        'Lv.1: Movement-Calls -16% schneller.',
        'Lv.2: Movement-Calls -30% schneller & weniger Updates.',
        'Lv.3: Movement-Calls -42% schneller & +€15 Bonus.',
      ],
    },
    {
      id: 'mov_compact',
      docClass: 'doc-movement',
      name: '🟠 MOV Anti-Bloat',
      costs: [150, 250, 380],
      trainSecs: [12, 20, 28],
      descs: [
        'Lv.1: Notif-Aufblähung sinkt auf +24% pro Movement.',
        'Lv.2: Notif-Aufblähung sinkt auf +17% pro Movement.',
        'Lv.3: Notif-Aufblähung sinkt auf nur +10% pro Movement!',
      ],
    },
    {
      id: 'notif_chunk',
      docClass: 'doc-notif',
      name: '🟡 NOTIF Chunking',
      costs: [160, 270, 410],
      trainSecs: [13, 21, 29],
      descs: [
        'Lv.1: Notif-Calls -16% schneller & -20% Hänger.',
        'Lv.2: Notif-Calls -30% schneller & -40% Hänger.',
        'Lv.3: Notif-Calls -42% schneller & -60% Hänger.',
      ],
    },
    {
      id: 'notif_cap',
      docClass: 'doc-notif',
      name: '🟡 Action-Timeout',
      costs: [170, 280, 430],
      trainSecs: [14, 22, 30],
      descs: [
        'Lv.1: Call-Timeout 06:00 → 08:00 & Archiv €35.',
        'Lv.2: Call-Timeout 08:00 → 10:30 & Archiv €25.',
        'Lv.3: Call-Timeout 10:30 → 14:00 & Archiv nur €15!',
      ],
    },
  ];

  const MAX_API_KEYS = 6;
  const SCHEMA_PATCH_COST = 25;
  const SCHEMA_ANNOUNCE_LEAD = 10;  // 10s advance notice before EU switches schema
  const SCHEMA_PATCH_DURATION = 5;  // 5s to patch local systems
  const DAY_CYCLE_SECONDS = 90;
  const NOTIF_DROP_SLA_PENALTY = 14; // Per participating firm when dropping a Notification
  const DOC_DROP_SLA_PENALTY = 10;   // On owning firm when right-click dropping a single doc

  // Reduced notification weights so Notifications stay rare, heavy, and high-stakes
  const INCOMING_OPERATORS = [
    {
      id: 'E',
      name: 'BioPapier GmbH',
      specLabel: '⚡ Annex-Flut',
      specClass: 'annex',
      volumeLabel: 'Sehr Hoch',
      volumeLevel: 3,
      baseIntervalSec: 14.5,
      weights: { annex: 0.88, movement: 0.11, notif: 0.01 },
      color: '#ec4899',
      bonus: 75,
    },
    {
      id: 'F',
      name: 'MetallSchmelze',
      specLabel: '📦 Notif-Schwer',
      specClass: 'notif',
      volumeLabel: 'Mittel',
      volumeLevel: 2,
      baseIntervalSec: 21,
      weights: { annex: 0.28, movement: 0.44, notif: 0.28 },
      color: '#14b8a6',
      bonus: 95,
    },
    {
      id: 'G',
      name: 'EuroTank Logistik',
      specLabel: '🚛 Carrier',
      specClass: 'movement',
      volumeLabel: 'Hoch',
      volumeLevel: 3,
      baseIntervalSec: 14,
      weights: { annex: 0.34, movement: 0.60, notif: 0.06 },
      color: '#f43f5e',
      bonus: 90,
    },
    {
      id: 'H',
      name: 'AltÖl Chemie AG',
      specLabel: '☢️ Notif-Gigant',
      specClass: 'notif',
      volumeLabel: 'Hoch',
      volumeLevel: 3,
      baseIntervalSec: 18.5,
      weights: { annex: 0.22, movement: 0.46, notif: 0.32 },
      color: '#eab308',
      bonus: 120,
    },
    {
      id: 'I',
      name: 'Wertstoff Express',
      specLabel: '⚡ Massen-Annex',
      specClass: 'annex',
      volumeLabel: 'Extrem',
      volumeLevel: 3,
      baseIntervalSec: 12.0,
      weights: { annex: 0.92, movement: 0.07, notif: 0.01 },
      color: '#6366f1',
      bonus: 110,
    },
  ];

  // ==================== PROCEDURAL WEBAUDIO MICRO-SFX ====================
  let audioCtx = null;
  let soundEnabled = true;

  function playSfx(kind) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (kind === 'deliver') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (kind === 'dedup') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.14);
        gain.gain.setValueAtTime(0.065, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      } else if (kind === 'kick' || kind === 'pin' || kind === 'startTrain') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (kind === 'split' || kind === 'levelup') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.17);
        gain.gain.setValueAtTime(0.065, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (kind === 'railbell') {
        // Two-tone railway crossing warning bell!
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(660, now + 0.14);
        osc.frequency.setValueAtTime(880, now + 0.28);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.43);
      } else if (kind === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(115, now + 0.16);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      }
    } catch (_) {}
  }

  // ==================== STATE & DOM CACHING ====================
  let state = null;
  let activeDockTab = 'central';
  let renderedDockTab = null; // Ensures upgrade buttons are created ONCE per tab -> 100% responsive clicks!
  let lastSigs = { keys: '', notifs: '', log: '', onb: '' };

  let lastFrameTs = 0;
  let uiAccum = 0;

  let canvas = null;
  let ctx = null;
  let cw = 1200;
  let ch = 480;
  let dpr = 1;
  let layout = {
    operators: {},
    keys: {},
    diwass: { x: 0, y: 0, r: 50 },
    fanout: { x: 0, y: 0, r: 21 },
    hitTargets: [],
  };
  let hoveredTarget = null;
  let mousePos = { x: -1000, y: -1000 };

  const ambientStars = Array.from({ length: 55 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.7 + Math.random() * 1.5,
    twinkle: Math.random() * Math.PI * 2,
  }));

  let fx = { packets: [], rings: [], bolts: [], sparks: [], floats: [] };
  function resetFx() {
    fx = { packets: [], rings: [], bolts: [], sparks: [], floats: [] };
  }

  function createInitialState() {
    return {
      running: false,
      paused: false,
      gameOver: false,
      gameOverTitle: '',
      gameOverReason: '',
      speed: 1,
      elapsed: 0,
      animTime: 0,
      timeOfDay: 8 / 24,
      dayCount: 1,
      isNight: false,
      nightBlend: 0,

      money: 190,
      delivered: 0,
      dedupSaved: 0,
      timeouts: 0,
      droppedCount: 0,
      schemaErrors: 0,

      euSchemaMinor: 3,
      localSchemaMinor: 3,
      announcedSchemaMinor: null, // Set during 10s advance notice
      schemaSwitchIn: 0,
      schemaPatching: null,       // { targetMinor, elapsed, duration }
      nextSchemaChangeIn: 45,

      nextDocCounter: { annex: 1, movement: 1, notif: 1 },
      nextJobId: 1,
      nextKeyNum: 3,
      nextIncomingIndex: 0,
      nextOperatorIn: 40,
      pendingOnboarding: null, // { tpl, remaining }

      // EU Crisis Events
      nextEventIn: 36,
      activeEvent: null, // { type: 'maintenance'|'rush'|'audit', remaining, duration, opId?, goal?, progress? }

      // Leveled upgrades & live implementation timers
      levels: {
        fastlane: 0,
        dedup: 0,
        nightbatch: 0,
        rebalance: 0,
        circuit: 0,
        autoschema: 0,
        annex_speed: 0,
        annex_timeout: 0,
        mov_speed: 0,
        mov_compact: 0,
        notif_chunk: 0,
        notif_cap: 0,
      },
      training: {}, // { [upgradeId]: { elapsed, duration, targetLvl } }

      operators: [
        {
          id: 'A',
          name: 'GrünSchrott',
          specLabel: '⚡ Annex',
          specClass: 'annex',
          volumeLabel: 'Hoch',
          volumeLevel: 3,
          baseIntervalSec: 15.0,
          nextSpawnIn: 4.5,
          weights: { annex: 0.87, movement: 0.12, notif: 0.01 },
          color: '#38bdf8',
          keyId: 'K1',
          sla: 100,
          delivered: 0,
          pulse: 0,
          pulseColor: '#10b981',
        },
        {
          id: 'B',
          name: 'TransCargo',
          specLabel: '🚛 Carrier',
          specClass: 'movement',
          volumeLabel: 'Mittel',
          volumeLevel: 2,
          baseIntervalSec: 19,
          nextSpawnIn: 8.5,
          weights: { annex: 0.42, movement: 0.53, notif: 0.05 },
          color: '#a855f7',
          keyId: 'K1',
          sla: 100,
          delivered: 0,
          pulse: 0,
          pulseColor: '#10b981',
        },
        {
          id: 'C',
          name: 'SonderChem',
          specLabel: '📦 Notifs',
          specClass: 'notif',
          volumeLabel: 'Niedrig',
          volumeLevel: 1,
          baseIntervalSec: 26,
          nextSpawnIn: 14,
          weights: { annex: 0.30, movement: 0.42, notif: 0.28 },
          color: '#10b981',
          keyId: 'K1',
          sla: 100,
          delivered: 0,
          pulse: 0,
          pulseColor: '#10b981',
        },
        {
          id: 'D',
          name: 'HafenLogistik',
          specLabel: '🔄 Mix',
          specClass: 'mixed',
          volumeLabel: 'Mittel',
          volumeLevel: 2,
          baseIntervalSec: 21,
          nextSpawnIn: 10,
          weights: { annex: 0.56, movement: 0.37, notif: 0.07 },
          color: '#f59e0b',
          keyId: 'K2',
          sla: 100,
          delivered: 0,
          pulse: 0,
          pulseColor: '#10b981',
        },
      ],

      apiKeys: [
        { id: 'K1', name: 'KEY #1', mode: 'FIFO', holdNotifDay: false, activeCall: null, queue: [], dedupPulse: 0, overflowTimer: 0 },
        { id: 'K2', name: 'KEY #2', mode: 'FIFO', holdNotifDay: false, activeCall: null, queue: [], dedupPulse: 0, overflowTimer: 0 },
      ],

      notifications: [],
      movements: {},
      trucks: [],            // Live physical trucks synced 1:1 to Annex VII & Movement docs!
      activeTrain: null,     // Visual 10-wagon freight train + 5s railway crossing alarm!
      barrierOpenTimer: 0,
      completionGateTimer: 0,
      budgetPopTimer: 0,
      trainQueues: [],
      crossKeyCache: {},
      logs: [],
      alertMsg: '',
      alertType: 'danger',
      alertTimer: 0,
      diwassPulse: 0,
      fanoutPulse: 0,
      lastFanoutCount: 0,
      diwassErrorPulse: 0,
    };
  }

  // ==================== DERIVED SKILL / SLA HELPERS ====================
  function lvl(id) { return state.levels[id] || 0; }
  function getOperator(id) { return state.operators.find((o) => o.id === id); }
  function getApiKey(id) { return state.apiKeys.find((k) => k.id === id); }
  function getNotifByDocId(docId) { return state.notifications.find((n) => n.docId === docId); }
  function getBloatPerMovement() { return [0.32, 0.24, 0.17, 0.10][lvl('mov_compact')] ?? 0.10; }
  function getActionTimeoutSec() { return [15.5, 20.5, 26.5, 35.0][lvl('notif_cap')] ?? 35.0; }
  function getActionTimeoutSimSec() { return [360, 480, 630, 840][lvl('notif_cap')] ?? 840; }
  function getCloseNotifCost() { return [45, 35, 25, 15][lvl('notif_cap')] ?? 15; }
  function getNotifBloatMultiplier(docId) {
    const n = getNotifByDocId(docId);
    return n ? 1 + n.movementsCount * getBloatPerMovement() : 1.0;
  }
  function getEstimatedNotifDuration(docId) {
    const bloat = getNotifBloatMultiplier(docId);
    return DOC_TYPES.notif.baseCallSec * getLatencyMultiplier() * getGlobalSpeedMultiplier() * getDocSpeedMultiplier('notif') * bloat;
  }
  function getMaxActiveNotifs() { return state.dayCount >= 3 ? 3 : 2; }
  function getSplitKeyCost() {
    const base = 220 + (state.apiKeys.length - 2) * 110;
    const disc = [1.0, 1.0, 0.80, 0.60][lvl('rebalance')] ?? 0.60;
    return Math.round(base * disc);
  }
  function getMaxQueueCapacity() { return 30 + ([0, 0, 6, 12][lvl('rebalance')] ?? 12); }
  function getEndgamePressure() {
    // Continuous endless pressure ramp: Day 1 ~1.0x, Day 2 ~1.28x, Day 3 ~1.65x, Day 4 ~2.15x, Day 5+ keeps climbing!
    const dayProgress = Math.max(0, (state.dayCount - 1) + (state.timeOfDay - 8 / 24));
    const base = 1 + dayProgress * 0.28 + Math.pow(Math.max(0, dayProgress - 1.5), 1.45) * 0.18;
    // Extra endgame push once player has heavily leveled skills
    const totalLvls = Object.values(state.levels).reduce((a, b) => a + b, 0);
    const skillBonus = totalLvls >= 14 ? (totalLvls - 13) * 0.06 : 0;
    return Math.max(1.0, base + skillBonus);
  }
  function getDocComplexityMult(participantCount) {
    // Fewer participants (×2) = simpler/faster; more participants (×4/×5) = heavier/slower!
    if (participantCount <= 2) return 0.85;
    if (participantCount === 3) return 1.05;
    if (participantCount === 4) return 1.28;
    return 1.48;
  }
  function getTimeoutBonus(type) {
    const circuitMult = [1.0, 1.20, 1.40, 1.65][lvl('circuit')] ?? 1.65;
    const annexMult = type === 'annex' ? ([1.0, 1.30, 1.65, 2.0][lvl('annex_timeout')] ?? 2.0) : 1.0;
    return circuitMult * annexMult;
  }
  function getLatencyMultiplier() {
    if (!state.isNight) return 1.95;
    return [0.58, 0.54, 0.46, 0.36][lvl('nightbatch')] ?? 0.36;
  }
  function getGlobalSpeedMultiplier() { return [1.0, 0.90, 0.78, 0.65][lvl('fastlane')] ?? 0.65; }
  function getDocSpeedMultiplier(type) {
    if (type === 'annex') return [1.0, 0.82, 0.68, 0.55][lvl('annex_speed')] ?? 0.55;
    if (type === 'movement') return [1.0, 0.84, 0.70, 0.58][lvl('mov_speed')] ?? 0.58;
    return [1.0, 0.84, 0.70, 0.58][lvl('notif_chunk')] ?? 0.58;
  }
  function getDocRewardBonus(type) {
    if (type === 'annex') return [0, 6, 12, 20][lvl('annex_speed')] ?? 20;
    if (type === 'movement') return lvl('mov_speed') >= 3 ? 15 : 0;
    return 0;
  }
  function getSchemaPatchCost() { return lvl('autoschema') >= 1 ? 0 : SCHEMA_PATCH_COST; }

  function adjustOperatorSla(opId, delta, reasonText = '') {
    const op = getOperator(opId);
    if (!op) return;
    op.sla = Math.max(0, Math.min(100, op.sla + delta));
    if (delta < 0) {
      op.pulse = 0.75;
      op.pulseColor = '#ef4444';
      const pos = layout.operators[opId];
      if (pos && reasonText) {
        spawnFloat(pos.rightX + 8, pos.cy - 10, reasonText, '#fca5a5');
      }
    }
    if (op.sla <= 0) {
      triggerGameOver(
        `💥 VERTRAGSVERLUST: OP-${op.id} ${op.name}!`,
        `Die SLA von OP-${op.id} ${op.name} ist auf 0% gefallen – die Firma hat gekündigt und das EU-Bußgeld hat die Leitstelle gesprengt!`
      );
    }
  }

  function getMinFirmSla() {
    if (!state.operators.length) return 100;
    return state.operators.reduce((m, o) => Math.min(m, o.sla), 100);
  }

  function formatClock(timeOfDay) {
    const totalMinutes = Math.floor(timeOfDay * 24 * 60) % (24 * 60);
    return `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;
  }

  function formatSimTimer(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function addLog(text, level = 'info') {
    state.logs.unshift({ time: formatClock(state.timeOfDay), text, level });
    if (state.logs.length > 24) state.logs.pop();
  }

  function showAlert(msg, type = 'danger', duration = 6) {
    state.alertMsg = msg;
    state.alertType = type;
    state.alertTimer = duration;
  }

  function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function pickParticipants(senderId, minCount, maxCount) {
    const capMax = Math.min(state.operators.length, maxCount);
    const capMin = Math.min(capMax, minCount);
    // Weighted toward simpler ×2/×3 early, shifting toward complex ×4/×5 as Endgame pressure climbs!
    const pressure = getEndgamePressure();
    let count = capMin;
    const r = Math.random();
    if (capMax >= 5 && r < Math.min(0.32, 0.08 * pressure)) count = 5;
    else if (capMax >= 4 && r < Math.min(0.58, 0.22 * pressure)) count = 4;
    else if (capMax >= 3 && r < 0.72) count = 3;
    else count = capMin;
    count = Math.max(capMin, Math.min(capMax, count));

    const set = new Set([senderId]);
    const pool = state.operators.map((o) => o.id).filter((id) => id !== senderId);
    while (set.size < count && pool.length > 0) {
      set.add(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    return Array.from(set);
  }

  function triggerGameOver(title, reason) {
    if (state.gameOver) return;
    state.gameOver = true;
    state.gameOverTitle = title;
    state.gameOverReason = reason;
    playSfx('error');
    showGameOver();
  }

  // ==================== VISUAL FX SPAWNERS ====================
  function spawnPacket(x0, y0, x1, y1, type, opts = {}) {
    const cfg = DOC_TYPES[type] || DOC_TYPES.annex;
    fx.packets.push({
      x0, y0, x1, y1, type,
      color: opts.color || cfg.color,
      t: 0,
      duration: opts.duration || 0.52,
      arcY: opts.arcY || 0,
      bounce: !!opts.bounce,
      isUpdate: !!opts.isUpdate,
      size: opts.size || (type === 'notif' ? 8.5 : type === 'movement' ? 6.5 : 5.2),
      trail: [],
    });
  }

  function spawnRing(x, y, color, maxR = 62, duration = 0.55) {
    fx.rings.push({ x, y, color, r: 10, maxR, t: 0, duration });
  }

  function spawnSparks(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 95;
      fx.sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color, r: 1.5 + Math.random() * 2.2, t: 0, duration: 0.35 + Math.random() * 0.25 });
    }
  }

  function spawnBolt(x0, y0, x1, y1, color = '#38bdf8') {
    const pts = [{ x: x0, y: y0 }];
    for (let i = 1; i < 6; i++) {
      const u = i / 6;
      pts.push({ x: x0 + (x1 - x0) * u + (Math.random() - 0.5) * 12, y: y0 + (y1 - y0) * u + (Math.random() - 0.5) * 24 });
    }
    pts.push({ x: x1, y: y1 });
    fx.bolts.push({ pts, color, t: 0, duration: 0.44 });
  }

  function spawnFloat(x, y, text, color = '#e6eefb') {
    fx.floats.push({ x, y, text, color, t: 0, duration: 1.25 });
  }

  function addMoney(amount) {
    if (amount <= 0) return;
    state.money += amount;
    state.budgetPopTimer = 0.28;
  }

  // ==================== LIVE TRUCKS SYNCED 1:1 TO DOCUMENTS ====================
  function findTruck(docId) {
    return state.trucks.find((t) => t.docId === docId);
  }

  function ensureTruckForDoc(docId, type, operatorId, phase, multiplier = 2) {
    if (type !== 'annex' && type !== 'movement') return null;
    let truck = findTruck(docId);
    if (!truck) {
      if (state.trucks.length >= 36) {
        const doneIdx = state.trucks.findIndex((t) => t.done);
        if (doneIdx !== -1) state.trucks.splice(doneIdx, 1);
        else state.trucks.shift();
      }
      const lane = state.trucks.length % 2;
      const waitingCount = state.trucks.filter((t) => t.phase === 'ANMELDEN' && t.lane === lane).length;
      truck = {
        docId,
        type,
        operatorId,
        multiplier,
        lane,
        x: 0.015,
        targetX: Math.max(0.035, 0.165 - waitingCount * 0.046),
        phase: 'ANMELDEN',
        waitingDir: 'OUT',
        errorTimer: 0,
        done: false,
        fadeOut: 1.0,
      };
      state.trucks.push(truck);
    } else if (phase) {
      updateTruckPhase(docId, phase);
    }
    return truck;
  }

  function updateTruckPhase(docId, phase) {
    const truck = findTruck(docId);
    if (!truck || truck.phase === 'DROPPED') return;

    if (phase === 'ERROR') {
      truck.errorTimer = 3.2;
      return;
    }
    if (phase === 'DROPPED') {
      truck.phase = 'DROPPED';
      truck.done = true;
      truck.errorTimer = 1.5;
      return;
    }

    if (phase === 'ANMELDEN' || phase === 'ANLAGE') {
      if (truck.phase === 'ANMELDEN') {
        const idx = state.trucks.filter((t) => t.phase === 'ANMELDEN' && t.lane === truck.lane).indexOf(truck);
        truck.targetX = Math.max(0.035, 0.165 - Math.max(0, idx) * 0.046);
      }
    } else if (phase === 'MOVING' || phase === 'UPDATE') {
      if (truck.phase === 'ANMELDEN') state.barrierOpenTimer = 1.25;
      truck.phase = 'MOVING';
      truck.targetX = Math.min(0.58, Math.max(0.32, truck.x + 0.17 + Math.random() * 0.06));
    } else if (phase === 'RECEIVED') {
      if (truck.phase === 'ANMELDEN') state.barrierOpenTimer = 1.25;
      truck.phase = 'RECEIVED';
      const idx = state.trucks.filter((t) => t.phase === 'RECEIVED' && t.lane === truck.lane && t !== truck).length;
      truck.targetX = Math.max(0.65, 0.755 - idx * 0.042);
    } else if (phase === 'COMPLETION') {
      if (truck.phase === 'ANMELDEN') state.barrierOpenTimer = 1.25;
      truck.phase = 'COMPLETION';
      const idx = state.trucks.filter((t) => t.phase === 'COMPLETION' && t.lane === truck.lane && t !== truck).length;
      truck.targetX = Math.max(0.83, 0.905 - idx * 0.040);
    } else if (phase === 'DONE') {
      state.completionGateTimer = 1.35;
      truck.phase = 'DONE';
      truck.targetX = 1.14;
      truck.done = true;
    }
  }

  function stepTrucks(simDt) {
    if (state.barrierOpenTimer > 0) state.barrierOpenTimer = Math.max(0, state.barrierOpenTimer - simDt);
    if (state.completionGateTimer > 0) state.completionGateTimer = Math.max(0, state.completionGateTimer - simDt);
    if (state.budgetPopTimer > 0) state.budgetPopTimer = Math.max(0, state.budgetPopTimer - simDt);

    const waitingMap = {};
    state.apiKeys.forEach((k) => {
      if (k.activeCall) waitingMap[k.activeCall.docId] = k.activeCall.direction;
      k.queue.forEach((j) => {
        if (!waitingMap[j.docId]) waitingMap[j.docId] = j.direction;
      });
    });

    // Dynamically pack trucks neatly behind all 3 physical checkpoints (Schranke, Waage, Ausgangstor)
    [0, 1].forEach((lane) => {
      let anmSlot = 0;
      let recSlot = 0;
      let compSlot = 0;
      state.trucks.forEach((t) => {
        if (t.lane !== lane) return;
        if (t.phase === 'ANMELDEN') {
          t.targetX = Math.max(0.035, 0.165 - anmSlot * 0.046);
          anmSlot++;
        } else if (t.phase === 'RECEIVED') {
          t.targetX = Math.max(0.65, 0.755 - recSlot * 0.042);
          recSlot++;
        } else if (t.phase === 'COMPLETION') {
          t.targetX = Math.max(0.83, 0.905 - compSlot * 0.040);
          compSlot++;
        }
      });
    });

    for (let i = state.trucks.length - 1; i >= 0; i--) {
      const t = state.trucks[i];
      t.waitingDir = waitingMap[t.docId] || null;
      if (t.errorTimer > 0) t.errorTimer = Math.max(0, t.errorTimer - simDt);

      if (t.phase === 'DROPPED') {
        t.fadeOut -= simDt * 0.85;
        if (t.fadeOut <= 0) state.trucks.splice(i, 1);
        continue;
      }

      const speed = t.phase === 'DONE' ? 0.34 : t.type === 'annex' ? 0.21 : 0.145;
      const effSpeed = t.errorTimer > 0 ? speed * 0.15 : speed;
      const diff = t.targetX - t.x;
      if (Math.abs(diff) > 0.002) {
        t.x += Math.sign(diff) * Math.min(Math.abs(diff), effSpeed * simDt);
      }

      if (t.done && t.x >= 1.10) {
        state.trucks.splice(i, 1);
      }
    }
  }

  // ==================== DOCUMENT SPAWNING & QUEUING ====================
  function enqueueJob(job) {
    const op = getOperator(job.operatorId);
    if (!op) return;
    const key = getApiKey(op.keyId);
    if (!key) return;
    key.queue.push(job);
  }

  function createOutboundDocument(type, opts = {}) {
    const cfg = DOC_TYPES[type];
    const sender = opts.senderId ? getOperator(opts.senderId) : pickRandom(state.operators);
    const isUpdate = !!opts.isUpdate;
    let docId = opts.docId;
    if (!docId) {
      const num = state.nextDocCounter[type]++;
      docId = `${cfg.short}-${String(num).padStart(2, '0')}`;
      if (type === 'movement' && opts.parentNotifId) {
        docId = `MOV ${opts.parentNotifId}#${opts.movIndex}`;
      }
    }

    const participants = opts.participants
      ? [...opts.participants]
      : pickParticipants(sender.id, cfg.minParticipants, cfg.maxParticipants);

    let phase = opts.phase || (type === 'movement' ? 'ANMELDEN' : type === 'annex' ? (isUpdate ? 'UPDATE' : 'ANLAGE') : 'ANTRAG');

    // Register multi-phase lifecycle with physical truck halts & document updates!
    // Movement: ANMELDEN -> MOVING (1-2x) -> RECEIVED (Halt + Update) -> COMPLETION (Halt + Update) -> DONE
    // Road Annex VII: ANLAGE -> RECEIVED (Halt + Update) -> COMPLETION (Halt + Update) -> DONE
    if (type === 'movement' && !state.movements[docId]) {
      const movingSteps = Math.random() < 0.50 ? ['MOVING', 'MOVING'] : ['MOVING'];
      state.movements[docId] = {
        docId,
        type: 'movement',
        parentNotifId: opts.parentNotifId || null,
        participants,
        stages: ['ANMELDEN', ...movingSteps, 'RECEIVED', 'COMPLETION'],
        stageIdx: 0,
        deliveredForStage: [],
        awaitingArrival: false,
        dwellTimer: 0,
        nextPhaseIn: 0,
        completed: false,
      };
      phase = 'ANMELDEN';
    } else if (type === 'annex' && !opts.isTrain && !state.movements[docId]) {
      state.movements[docId] = {
        docId,
        type: 'annex',
        parentNotifId: null,
        participants,
        stages: ['ANLAGE', 'RECEIVED', 'COMPLETION'],
        stageIdx: 0,
        deliveredForStage: [],
        awaitingArrival: false,
        dwellTimer: 0,
        nextPhaseIn: 0,
        completed: false,
      };
      phase = 'ANLAGE';
    }

    const maxTimeout = Math.round(cfg.timeoutSec * getTimeoutBonus(type));

    const job = {
      id: state.nextJobId++,
      docId,
      type,
      direction: 'OUT',
      isUpdate,
      phase,
      multiplier: participants.length,
      operatorId: sender.id,
      participants,
      parentNotifId: opts.parentNotifId || null,
      retries: 0,
      timeout: maxTimeout,
      maxTimeout,
      pinned: false,
      dedupTargets: [sender.id],
    };

    if (type === 'notif' && !isUpdate) {
      state.notifications.unshift({
        docId,
        participants,
        deliveredTo: [],
        movementsCount: 0,
        movementsSpawned: 0,
        nextMovementIn: 0,
        active: false,
        closed: false,
        dropped: false,
        status: 'IN QUEUE',
      });
      if (state.notifications.length > 8) {
        state.notifications = state.notifications.filter((n, idx) => idx < 5 || !n.closed);
      }
    }

    enqueueJob(job);

    // Create or sync the physical truck on the lower Highway (freight train wagons stay on Gleis 1!)
    if (!opts.isTrain) {
      ensureTruckForDoc(docId, type, sender.id, phase, participants.length);
    }

    const opPos = layout.operators[sender.id];
    const keyPos = layout.keys[sender.keyId];
    if (opPos && keyPos) {
      spawnPacket(opPos.rightX, opPos.outY, keyPos.pipeLeftX, keyPos.sendY, type, { duration: 0.42, isUpdate });
    }
    return docId;
  }

  function spawnDocumentForOperator(op) {
    const activeNotifs = state.notifications.filter((n) => !n.closed);
    const roll = Math.random();
    let type = 'annex';
    if (roll < op.weights.annex) type = 'annex';
    else if (roll < op.weights.annex + op.weights.movement) type = 'movement';
    else type = 'notif';

    // Cap simultaneous Notifications so they stay rare & memorable!
    if (type === 'notif' && activeNotifs.length >= getMaxActiveNotifs()) {
      type = Math.random() < 0.65 ? 'movement' : 'annex';
    }

    if (type === 'movement') {
      const targetNotif =
        state.notifications.find((n) => n.active && !n.closed && n.participants.includes(op.id)) ||
        state.notifications.find((n) => n.active && !n.closed);
      if (targetNotif) {
        // Spawn a brand-new Movement starting in phase ANMELDEN (subsequent phases run automatically!)
        const partCount = Math.min(state.operators.length, Math.max(2, targetNotif.participants.length - (Math.random() < 0.4 ? 1 : 0)));
        const participants = targetNotif.participants.includes(op.id)
          ? targetNotif.participants.slice(0, partCount)
          : [op.id, ...targetNotif.participants.slice(0, Math.max(1, partCount - 1))];
        createOutboundDocument('movement', {
          senderId: op.id,
          participants,
          parentNotifId: targetNotif.docId,
          movIndex: ++targetNotif.movementsSpawned,
          isUpdate: false,
          phase: 'ANMELDEN',
        });
        return;
      }
      type = activeNotifs.length === 0 && op.weights.notif >= 0.2 ? 'notif' : 'annex';
    }

    // Fresh road documents start as + NEU; RECEIVED & COMPLETION stages generate authentic ↻ UPD updates!
    createOutboundDocument(type, { senderId: op.id, isUpdate: false });
  }

  // ==================== FIRM ONBOARDING (PLAYER CHOICE!) ====================
  function triggerFirmOnboardingOffer() {
    if (state.nextIncomingIndex >= INCOMING_OPERATORS.length || state.pendingOnboarding) return;
    const tpl = INCOMING_OPERATORS[state.nextIncomingIndex];
    state.pendingOnboarding = { tpl, remaining: 20 };
    playSfx('split');
    addLog(`🏢 Neue Firma bewirbt sich: OP-${tpl.id} ${tpl.name} (${tpl.specLabel}) — API-Key wählen!`, 'info');
    renderUI();
  }

  function acceptFirmOnKey(keyId) {
    if (!state.pendingOnboarding) return;
    const { tpl } = state.pendingOnboarding;
    const targetKey = getApiKey(keyId) || state.apiKeys[0];
    state.pendingOnboarding = null;
    state.nextIncomingIndex++;
    state.nextOperatorIn = 48 + state.nextIncomingIndex * 7;

    const newOp = {
      ...tpl,
      keyId: targetKey.id,
      sla: 100,
      nextSpawnIn: 4.5,
      delivered: 0,
      pulse: 1.0,
      pulseColor: '#38bdf8',
    };
    state.operators.push(newOp);
    state.money += tpl.bonus;
    computeLayout();
    playSfx('levelup');

    const pos = layout.operators[newOp.id];
    if (pos) {
      spawnRing(pos.cx, pos.cy, newOp.color, 55, 0.7);
      spawnFloat(pos.rightX + 12, pos.cy - 10, `🏢 +OP-${newOp.id} (+€${tpl.bonus})`, newOp.color);
    }
    addLog(`✅ OP-${newOp.id} ${newOp.name} auf ${targetKey.name} registriert (+€${tpl.bonus} Bonus)!`, 'good');
    renderUI();
  }

  // ==================== EU CRISIS EVENTS (INCL. 10-ANNEX-VII FREIGHT TRAIN!) ====================
  function triggerFreightTrainEvent() {
    const annexOps = state.operators.filter((o) => o.weights.annex >= 0.5);
    const op = annexOps.length ? pickRandom(annexOps) : pickRandom(state.operators);
    const trainId = Math.floor(10 + Math.random() * 89);
    const wagonCount = 10;
    const participants = pickParticipants(op.id, 2, 2);
    const docIds = Array.from({ length: wagonCount }, (_, i) => `ZUG${trainId}-A7.${String(i + 1).padStart(2, '0')}`);

    state.activeTrain = {
      trainId,
      opId: op.id,
      warningSec: 5.0,
      x: -0.06,
      wagons: wagonCount,
      spawnedCreate: 0,
      spawnedUpdate: 0,
      participants,
      docIds,
    };

    state.activeEvent = { type: 'train', duration: 22, remaining: 22, opId: op.id, wagons: wagonCount, trainId };
    playSfx('railbell');
    const pos = layout.operators[op.id];
    if (pos) {
      spawnRing(pos.cx, pos.cy, '#10b981', 75, 0.8);
      spawnFloat(pos.rightX + 24, pos.cy - 16, `🚨 ZUG #${trainId} IN 5s!`, '#fde047');
    }
    addLog(`🚨 ZUG-ALARM! GÜTERZUG #${trainId} (${wagonCount}× Annex VII) rollt in 5s bei OP-${op.id} ${op.name} ein!`, 'bad');
  }

  function triggerRandomEuEvent() {
    if (state.activeEvent) return;
    // Don't drop a Freight Train right at the start of Day 1 before the player can prepare!
    const trainUnlocked = state.dayCount >= 2 || state.elapsed >= 75;
    const pool = !trainUnlocked
      ? ['maintenance', 'rush', 'audit']
      : state.dayCount >= 3
      ? ['train', 'train', 'maintenance', 'rush', 'audit']
      : ['train', 'maintenance', 'rush', 'audit'];
    const type = pickRandom(pool);

    if (type === 'train') {
      triggerFreightTrainEvent();
    } else if (type === 'maintenance') {
      state.activeEvent = { type: 'maintenance', duration: 9, remaining: 9 };
      playSfx('error');
      addLog('🔧 EU-WARTUNGSFENSTER (9s): DIWASS nimmt vorübergehend keine Calls entgegen!', 'bad');
      showAlert('🔧 SPONTANES DIWASS-WARTUNGSFENSTER (9s) – Rückstau droht!', 'danger', 5);
    } else if (type === 'rush') {
      const op = pickRandom(state.operators);
      state.activeEvent = { type: 'rush', duration: 14, remaining: 14, opId: op.id };
      playSfx('kick');
      addLog(`📦 QUARTALSENDE: OP-${op.id} ${op.name} feuert 14s lang doppeltes Volumen!`, 'warn');
      showAlert(`📦 QUARTALSENDE-ANSTURM: OP-${op.id} ${op.name} sendet 2× so schnell!`, 'danger', 5);
    } else {
      state.activeEvent = { type: 'audit', duration: 36, remaining: 36, goal: 6, progress: 0 };
      playSfx('split');
      addLog('🕵️ EU-AUDIT: Stelle 6 Dokumente ohne Timeout zu → +€160 & +10% Firmen-SLA!', 'dedup');
      showAlert('🕵️ EU-AUDIT-AUFTRAG: 6 Zustellungen ohne Timeout = +€160 Bonus!', 'info', 6);
    }
  }

  // ==================== DIWASS FAN-OUT & COMPLETION ====================
  function handleCallSuccess(key, call) {
    const cfg = DOC_TYPES[call.type];
    const keyPos = layout.keys[key.id];
    const dPos = layout.diwass;
    const fPos = layout.fanout;

    // Schema mismatch -> 400 BAD REQUEST
    if (state.localSchemaMinor < state.euSchemaMinor) {
      state.schemaErrors++;
      call.retries++;
      call.timeout = Math.round(call.maxTimeout * 0.65);
      call.pinned = false;
      key.queue.push(call);
      const slaPenalty = lvl('autoschema') >= 1 ? 1.5 : 3.0;
      adjustOperatorSla(call.operatorId, -slaPenalty);
      updateTruckPhase(call.docId, 'ERROR');
      state.diwassErrorPulse = 0.8;
      playSfx('error');
      if (keyPos) {
        spawnPacket(keyPos.gateX + keyPos.gateR, keyPos.sendY, dPos.x - dPos.r, dPos.y - 12, call.type, {
          color: '#ef4444', bounce: true, duration: 0.48,
        });
        spawnSparks(dPos.x - dPos.r, dPos.y - 12, '#ef4444', 12);
        spawnFloat(dPos.x - dPos.r - 10, dPos.y - 26, '400 SCHEMA!', '#fca5a5');
      }
      addLog(`400 BAD REQUEST: ${call.docId} (v2.${state.localSchemaMinor} ≠ v2.${state.euSchemaMinor}) → RE-QUEUE!`, 'bad');
      return;
    }

    if (call.direction === 'OUT') {
      state.diwassPulse = 0.8;
      state.fanoutPulse = 0.9;
      const fanCount = call.participants.length;
      state.lastFanoutCount = fanCount;

      if (keyPos) {
        spawnPacket(keyPos.gateX + keyPos.gateR, keyPos.sendY, dPos.x - dPos.r, dPos.y - 10, call.type, {
          duration: 0.32, arcY: -18, isUpdate: call.isUpdate,
        });
      }
      spawnRing(dPos.x, dPos.y, cfg.color, dPos.r + 36, 0.6);
      spawnRing(fPos.x, fPos.y, '#38bdf8', 38, 0.55);
      spawnFloat(fPos.x, fPos.y - 24, `×${fanCount} VERTEILUNG!`, '#38bdf8');

      if (call.type === 'notif') {
        const notif = getNotifByDocId(call.docId);
        if (notif && !notif.closed) notif.status = `FAN-OUT ×${fanCount}`;
      }

      // Movement on a Notification -> counts once on ANMELDEN (new movement) to bloat parent Notification!
      if (call.type === 'movement' && call.parentNotifId && call.phase === 'ANMELDEN') {
        const notif = getNotifByDocId(call.parentNotifId);
        if (notif && !notif.closed) {
          notif.movementsCount++;
          const bloat = getNotifBloatMultiplier(notif.docId);
          const estDur = getEstimatedNotifDuration(notif.docId);
          const actionTimeout = getActionTimeoutSec();
          notif.status = `AKTIV (×${bloat.toFixed(1)} Latenz)`;

          if (estDur > actionTimeout) {
            showAlert(`⚠️ ${notif.docId} (${notif.movementsCount} MOV) überschreitet tagsüber das Action-Timeout → 504 Re-Queue! Nachts abholen, Timeout skillen oder droppen!`, 'danger', 7);
            addLog(`🐘 ${notif.docId} (${notif.movementsCount} MOV, ×${bloat.toFixed(1)}) sprengt jetzt das Action-Timeout tagsüber!`, 'warn');
          } else if (estDur > actionTimeout * 0.78) {
            addLog(`🐘 ${notif.docId} wächst auf ${notif.movementsCount} MOV (×${bloat.toFixed(1)} Latenz).`, 'warn');
          }

          const skipRequery = lvl('mov_speed') >= 2 && Math.random() < 0.45;
          if (!skipRequery) {
            const reQueryOps = notif.participants.slice(0, notif.movementsCount >= 4 && lvl('mov_speed') < 2 ? 2 : 1);
            reQueryOps.forEach((opId) => {
              const notifTimeout = Math.round(DOC_TYPES.notif.timeoutSec * getTimeoutBonus('notif'));
              enqueueJob({
                id: state.nextJobId++,
                docId: notif.docId,
                type: 'notif',
                direction: 'IN',
                isUpdate: true, // Visually marked as ↻ UPDATE!
                operatorId: opId,
                participants: notif.participants,
                parentNotifId: null,
                retries: 0,
                timeout: notifTimeout,
                maxTimeout: notifTimeout,
                pinned: false,
                dedupTargets: [opId],
              });
            });
          }
        }
      }

      const sameKeyCount = call.participants.filter((pid) => getOperator(pid)?.keyId === key.id).length;
      if (fanCount >= 3 && sameKeyCount >= 3 && lvl('dedup') === 0) {
        addLog(`💥 Fan-Out ×${fanCount} für ${call.docId}: ${sameKeyCount} Polls knallen auf ${key.name}!`, 'warn');
      } else {
        addLog(`☁️ DIWASS verteilt ${call.docId}${call.isUpdate ? ' (↻UPD)' : ''} → ×${fanCount} (${call.participants.join(', ')})`, 'info');
      }

      call.participants.forEach((opId, idx) => {
        const maxTimeout = Math.round(cfg.timeoutSec * 1.15 * getTimeoutBonus(call.type));
        enqueueJob({
          id: state.nextJobId++,
          docId: call.docId,
          type: call.type,
          direction: 'IN',
          isUpdate: call.isUpdate,
          phase: call.phase,
          multiplier: call.participants.length,
          operatorId: opId,
          participants: call.participants,
          parentNotifId: call.parentNotifId,
          retries: 0,
          timeout: maxTimeout,
          maxTimeout,
          pinned: false,
          dedupTargets: [opId],
        });

        const targetOp = getOperator(opId);
        const tKeyPos = targetOp ? layout.keys[targetOp.keyId] : null;
        if (tKeyPos) {
          spawnPacket(fPos.x, fPos.y, tKeyPos.pipeRightX, tKeyPos.pollY, call.type, {
            duration: 0.50 + idx * 0.07, arcY: 22 + idx * 8, isUpdate: call.isUpdate,
          });
        }
      });
    } else {
      // INBOUND POLL COMPLETE -> Deliver to Operator Inbox(es)!
      const targetSet = new Set(call.dedupTargets || [call.operatorId]);

      // Deduplication Lv.3 (MAX): store in Cross-Key Cache & sweep any stragglers across ALL API-Keys!
      if (lvl('dedup') >= 3) {
        state.crossKeyCache[call.docId] = state.elapsed + 10;
        let extraSaved = 0;
        state.apiKeys.forEach((otherKey) => {
          for (let i = otherKey.queue.length - 1; i >= 0; i--) {
            const qj = otherKey.queue[i];
            if (qj.direction === 'IN' && qj.docId === call.docId) {
              targetSet.add(qj.operatorId);
              otherKey.queue.splice(i, 1);
              extraSaved++;
              const otherKp = layout.keys[otherKey.id];
              if (keyPos && otherKp && otherKey.id !== key.id) {
                spawnBolt(otherKp.gateX, otherKp.pollY, keyPos.gateX, keyPos.pollY, '#38bdf8');
              }
            }
          }
        });
        if (extraSaved > 0) {
          state.dedupSaved += extraSaved;
          key.dedupPulse = 1.0;
        }
      }

      const targets = Array.from(targetSet);
      const isDedup = targets.length > 1;
      let earned = 0;

      targets.forEach((opId) => {
        const op = getOperator(opId);
        const opPos = layout.operators[opId];
        if (op) {
          op.delivered++;
          op.sla = Math.min(100, op.sla + 1.4);
          op.pulse = 0.85;
          op.pulseColor = isDedup ? '#38bdf8' : '#10b981';
          if (keyPos && opPos) {
            if (isDedup) spawnBolt(keyPos.pipeLeftX, keyPos.pollY, opPos.rightX, opPos.inY, '#38bdf8');
            else spawnPacket(keyPos.pipeLeftX, keyPos.pollY, opPos.rightX, opPos.inY, call.type, {
              color: '#38bdf8', duration: 0.36, isUpdate: call.isUpdate,
            });
            spawnSparks(opPos.rightX, opPos.inY, isDedup ? '#38bdf8' : '#10b981', 6);
          }
        }
        state.delivered++;
        const pay = Math.round(cfg.reward / Math.max(1, call.participants.length * 0.6)) + getDocRewardBonus(call.type);
        earned += pay;
        addMoney(pay);

        // Track EU Audit progress!
        if (state.activeEvent && state.activeEvent.type === 'audit') {
          state.activeEvent.progress++;
          if (state.activeEvent.progress >= state.activeEvent.goal) {
            state.money += 160;
            state.operators.forEach((o) => { o.sla = Math.min(100, o.sla + 10); });
            state.activeEvent = null;
            playSfx('levelup');
            spawnRing(dPos.x, dPos.y, '#4ade80', 95, 0.75);
            spawnFloat(dPos.x, dPos.y - 68, '🕵️ AUDIT BESTANDEN +€160!', '#4ade80');
            addLog('🏆 EU-AUDIT BESTANDEN! +€160 Bonus & +10% SLA für alle Firmen!', 'good');
          }
        }

        if (call.type === 'notif' && !call.isUpdate) {
          const notif = getNotifByDocId(call.docId);
          if (notif && !notif.closed && !notif.deliveredTo.includes(opId)) {
            notif.deliveredTo.push(opId);
            if (notif.deliveredTo.length >= notif.participants.length && !notif.active) {
              notif.active = true;
              notif.nextMovementIn = 7;
              notif.status = 'AKTIV (×1.0 Latenz)';
              addLog(`📦 ${notif.docId} aktiv! Laufende Movements blähen sie ab jetzt auf.`, 'good');
            }
          }
        }

        // Advance Movement & Road Annex VII Lifecycles (with real halts + updates at RECEIVED & COMPLETION!)
        if ((call.type === 'movement' || call.type === 'annex') && state.movements[call.docId]) {
          const mov = state.movements[call.docId];
          if (!mov.completed && mov.stages[mov.stageIdx] === call.phase && !mov.deliveredForStage.includes(opId)) {
            mov.deliveredForStage.push(opId);
            if (mov.deliveredForStage.length >= mov.participants.length) {
              if (mov.stageIdx >= mov.stages.length - 1) {
                mov.completed = true;
                mov.awaitingArrival = false;
                const bonus = mov.type === 'annex' ? 18 : 35 + mov.participants.length * 10;
                addMoney(bonus);
                updateTruckPhase(mov.docId, 'DONE');
                if (keyPos) spawnFloat(keyPos.gateX, keyPos.cy - 54, `✅ ${mov.docId} COMPLETION (+€${bonus})`, '#4ade80');
                addLog(`✅ ${mov.docId} abgeschlossen (Completion)! Ausfahrt frei +€${bonus}.`, 'good');
              } else {
                mov.stageIdx++;
                mov.deliveredForStage = [];
                const nextStage = mov.stages[mov.stageIdx];
                updateTruckPhase(mov.docId, nextStage);
                // Truck rolls to the next checkpoint (MOVING / RECEIVED Waage / COMPLETION Tor), stops, then fires the update!
                mov.awaitingArrival = true;
                mov.dwellTimer = nextStage === 'MOVING' ? 1.8 : 0.65;
                mov.nextPhaseIn = 9.5;
              }
            }
          }
        }
      });

      if (isDedup) {
        const saved = targets.length - 1;
        earned += saved * 12;
        state.money += saved * 12;
        playSfx('dedup');
        if (keyPos) spawnFloat(keyPos.gateX, keyPos.cy - 44, `⚡ DEDUP -${saved} (+€${earned})`, '#38bdf8');
      } else {
        playSfx('deliver');
        if (keyPos) spawnFloat(keyPos.gateX - 16, keyPos.cy - 36, `+€${earned}`, '#4ade80');
      }
    }
  }

  // ==================== SCHEDULING & DEDUPLICATION ====================
  function pickNextJobForKey(key) {
    if (key.queue.length === 0) return null;
    const pinnedIdx = key.queue.findIndex((j) => j.pinned);
    if (pinnedIdx !== -1) return key.queue.splice(pinnedIdx, 1)[0];

    const eligible = [];
    key.queue.forEach((job, idx) => {
      const isHeld = key.holdNotifDay && !state.isNight && job.type === 'notif' && job.timeout > 16;
      if (!isHeld) eligible.push({ job, idx });
    });
    if (eligible.length === 0) return null;

    let chosen = eligible[0];
    if (key.mode === 'ANNEX') {
      chosen = eligible.find((e) => e.job.type === 'annex') || eligible.find((e) => e.job.type === 'movement') || eligible[0];
    } else if (key.mode === 'SEND') {
      chosen = eligible.find((e) => e.job.direction === 'OUT') || eligible[0];
    } else if (key.mode === 'POLL') {
      chosen = eligible.find((e) => e.job.direction === 'IN') || eligible[0];
    } else if (key.mode === 'URGENT') {
      chosen = eligible.reduce((best, cur) => (cur.job.timeout < best.job.timeout ? cur : best), eligible[0]);
    }
    return key.queue.splice(chosen.idx, 1)[0];
  }

  function startNextCallIfIdle(key) {
    if (key.activeCall || key.queue.length === 0) return;
    if (state.activeEvent && state.activeEvent.type === 'maintenance') return;

    const dedupLvl = lvl('dedup');

    // Loop briefly in case Cross-Key Dedup Lv.3 immediately resolves/piggybacks the popped job so key stays busy!
    let job = null;
    for (let guard = 0; guard < 12; guard++) {
      if (key.queue.length === 0) return;
      const candidate = pickNextJobForKey(key);
      if (!candidate) return;

      if (dedupLvl >= 3 && candidate.direction === 'IN') {
        const kp = layout.keys[key.id];

        // 1) Cross-Key Active Call Piggyback: another API-Key is ALREADY polling this exact docId!
        const runningKey = state.apiKeys.find(
          (ok) => ok.id !== key.id && ok.activeCall && ok.activeCall.direction === 'IN' && ok.activeCall.docId === candidate.docId
        );
        if (runningKey) {
          const tSet = new Set(runningKey.activeCall.dedupTargets || [runningKey.activeCall.operatorId]);
          tSet.add(candidate.operatorId);
          runningKey.activeCall.dedupTargets = Array.from(tSet);
          state.dedupSaved++;
          key.dedupPulse = 1.0;
          runningKey.dedupPulse = 1.0;
          const rkp = layout.keys[runningKey.id];
          if (kp && rkp) {
            spawnBolt(kp.pipeRightX, kp.pollY, rkp.gateX, rkp.cy, '#38bdf8');
            spawnFloat(rkp.gateX, rkp.cy - 48, `⚡ CROSS-KEY MERGE (${candidate.docId})!`, '#38bdf8');
          }
          addLog(`⚡ CROSS-KEY DEDUP: ${candidate.docId} (OP-${candidate.operatorId}) an laufenden Call auf ${runningKey.name} angehängt!`, 'dedup');
          playSfx('dedup');
          continue; // key stays FREE -> immediately pick next job!
        }

        // 2) Cross-Key Cache Hit (recently polled on another key within 10s -> 0ms instant delivery!)
        if (state.crossKeyCache[candidate.docId] && state.crossKeyCache[candidate.docId] > state.elapsed) {
          state.dedupSaved++;
          key.dedupPulse = 1.0;
          if (kp) {
            spawnRing(kp.gateX, kp.cy, '#38bdf8', 48, 0.45);
            spawnFloat(kp.gateX, kp.cy - 36, `⚡ CROSS-KEY CACHE 0ms!`, '#38bdf8');
          }
          addLog(`⚡ CROSS-KEY CACHE: ${candidate.docId} (OP-${candidate.operatorId}) in 0ms intern zugestellt!`, 'dedup');
          handleCallSuccess(key, { ...candidate, dedupTargets: [candidate.operatorId] });
          continue; // key stays FREE -> immediately pick next job!
        }
      }

      job = candidate;
      break;
    }

    if (!job) return;

    // 3) Queue-Sweep Deduplication (Lv.1: +1 same key, Lv.2: all same key, Lv.3: ALL API-Keys!)
    if (dedupLvl >= 1 && job.direction === 'IN') {
      const duplicates = [];
      const keysToScan = dedupLvl >= 3 ? state.apiKeys : [key];
      const maxMerge = dedupLvl === 1 ? 1 : 99;

      for (const scanKey of keysToScan) {
        for (let i = scanKey.queue.length - 1; i >= 0; i--) {
          if (duplicates.length >= maxMerge) break;
          const other = scanKey.queue[i];
          if (other.direction === 'IN' && other.docId === job.docId) {
            duplicates.push({ job: other, fromKey: scanKey });
            scanKey.queue.splice(i, 1);
          }
        }
      }

      if (duplicates.length > 0) {
        const targetSet = new Set(job.dedupTargets || [job.operatorId]);
        const kp = layout.keys[key.id];
        let crossKeyCount = 0;
        duplicates.forEach((d) => {
          targetSet.add(d.job.operatorId);
          const otherKp = layout.keys[d.fromKey.id];
          if (kp && otherKp && d.fromKey.id !== key.id) {
            crossKeyCount++;
            d.fromKey.dedupPulse = 1.0;
            spawnBolt(otherKp.pipeRightX, otherKp.pollY, kp.gateX, kp.cy, '#38bdf8');
          }
        });
        job.dedupTargets = Array.from(targetSet);
        state.dedupSaved += duplicates.length;
        key.dedupPulse = 1.0;
        if (kp) {
          spawnRing(kp.gateX, kp.cy, '#38bdf8', 58, 0.6);
          spawnBolt(kp.pipeLeftX + 18, kp.pollY, kp.gateX, kp.cy, '#38bdf8');
          if (crossKeyCount > 0) {
            spawnFloat(kp.gateX, kp.cy - 48, `⚡ CROSS-KEY DEDUP -${duplicates.length}!`, '#38bdf8');
          }
        }
        addLog(
          `⚡ DEDUP${crossKeyCount > 0 ? ' (CROSS-KEY)' : ''}: ${job.docId} nur 1× statt ${job.dedupTargets.length}× gepollt!`,
          'dedup'
        );
      }
    }

    const cfg = DOC_TYPES[job.type];
    const bloatMult = job.type === 'notif' ? getNotifBloatMultiplier(job.docId) : 1.0;
    const complexityMult = getDocComplexityMult(job.participants ? job.participants.length : 2);
    const duration =
      cfg.baseCallSec *
      getLatencyMultiplier() *
      getGlobalSpeedMultiplier() *
      getDocSpeedMultiplier(job.type) *
      complexityMult *
      bloatMult;

    let willStallAt = -1;
    if (!state.isNight && job.type !== 'annex') {
      const circuitReduction = lvl('circuit') >= 3 ? 0.5 : 1.0;
      const chunkReduction = job.type === 'notif' ? ([1.0, 0.80, 0.60, 0.40][lvl('notif_chunk')] ?? 0.40) : 1.0;
      const baseChance = job.type === 'notif' ? Math.min(0.65, 0.30 + (bloatMult - 1) * 0.15) : 0.16;
      if (Math.random() < baseChance * circuitReduction * chunkReduction) {
        willStallAt = 0.35 + Math.random() * 0.35;
      }
    }

    const autoKickDelays = [99, 2.2, 1.1, 0.4];
    key.activeCall = {
      ...job,
      bloatMult,
      duration,
      actionTimeoutSec: getActionTimeoutSec(),
      elapsed: 0,
      stalled: false,
      stallAutoTimer: autoKickDelays[lvl('circuit')] ?? 0.4,
      willStallAt,
      simTotal: Math.round(cfg.simSeconds * (state.isNight ? 0.35 : 1.0) * bloatMult * getDocSpeedMultiplier(job.type)),
    };
  }

  // ==================== SIMULATION STEP ====================
  function stepSimulation(dt) {
    state.animTime += dt;
    state.nightBlend += ((state.isNight ? 1 : 0) - state.nightBlend) * Math.min(1, dt * 1.8);

    updateFx(dt);
    if (!state.running || state.paused || state.gameOver) return;
    const simDt = dt * state.speed;
    state.elapsed += simDt;

    if (state.alertTimer > 0) state.alertTimer = Math.max(0, state.alertTimer - dt);
    if (state.diwassPulse > 0) state.diwassPulse = Math.max(0, state.diwassPulse - dt);
    if (state.fanoutPulse > 0) state.fanoutPulse = Math.max(0, state.fanoutPulse - dt);
    if (state.diwassErrorPulse > 0) state.diwassErrorPulse = Math.max(0, state.diwassErrorPulse - dt);
    state.operators.forEach((op) => { if (op.pulse > 0) op.pulse = Math.max(0, op.pulse - dt * 1.6); });
    state.apiKeys.forEach((k) => { if (k.dedupPulse > 0) k.dedupPulse = Math.max(0, k.dedupPulse - dt * 1.5); });

    // 1. Upgrade Implementation / Training Timers (10–30s)
    Object.keys(state.training).forEach((upgId) => {
      const tr = state.training[upgId];
      tr.elapsed += simDt;
      if (tr.elapsed >= tr.duration) {
        delete state.training[upgId];
        completeUpgradeTraining(upgId, tr.targetLvl);
      }
    });

    // 2. Day / Night Cycle
    const prevNight = state.isNight;
    state.timeOfDay += simDt / DAY_CYCLE_SECONDS;
    if (state.timeOfDay >= 1) {
      state.timeOfDay -= 1;
      state.dayCount++;
      addLog(`📅 TAG ${state.dayCount} beginnt! Auftragsdruck steigt.`, 'info');
    }

    const hour = state.timeOfDay * 24;
    state.isNight = hour >= 20 || hour < 6;
    if (prevNight !== state.isNight) {
      document.body.classList.toggle('phase-night', state.isNight);
      document.body.classList.toggle('phase-day', !state.isNight);
      if (state.isNight) {
        addLog('🌙 NACHT-FENSTER AKTIV: Batch-Turbo gestartet!', 'good');
        showAlert('🌙 NACHT-BATCH-FENSTER: API-Latenz sinkt drastisch!', 'info', 5);
      } else {
        addLog('☀️ TAG-SCHICHT: Hohe EU-API-Latenz & Hänger möglich.', 'warn');
        showAlert('☀️ TAG-SPITZENLAST: Hohe EU-API-Latenz!', 'danger', 5);
      }
    }

    // 3. EU Crisis Events (faster cadence in Endgame!)
    if (state.activeEvent) {
      state.activeEvent.remaining -= simDt;
      if (state.activeEvent.remaining <= 0) {
        const finished = state.activeEvent;
        state.activeEvent = null;
        if (finished.type === 'maintenance') {
          addLog('✅ DIWASS-Wartung beendet – Leitungen wieder offen!', 'good');
        } else if (finished.type === 'audit') {
          addLog('⌛ EU-Audit abgelaufen (nicht genug Zustellungen).', 'warn');
        }
      }
    } else {
      state.nextEventIn -= simDt;
      if (state.nextEventIn <= 0) {
        triggerRandomEuEvent();
        const p = getEndgamePressure();
        state.nextEventIn = Math.max(22, (50 + Math.random() * 18) / Math.sqrt(p));
      }
    }

    // 4. Schema Changes (10s advance announcement -> 5s patch window!)
    if (state.announcedSchemaMinor !== null) {
      state.schemaSwitchIn -= simDt;
      if (state.schemaSwitchIn <= 0) {
        const nextVer = state.announcedSchemaMinor;
        state.euSchemaMinor = nextVer;
        state.announcedSchemaMinor = null;
        state.nextSchemaChangeIn = 52 + Math.random() * 24;

        if (state.localSchemaMinor >= state.euSchemaMinor) {
          addLog(`✅ EU schaltet auf Schema v2.${state.euSchemaMinor} um – dein System war rechtzeitig gepatcht!`, 'good');
          spawnRing(layout.diwass.x, layout.diwass.y, '#10b981', 78, 0.6);
          if (lvl('autoschema') >= 3) {
            state.money += 35;
            spawnFloat(layout.diwass.x, layout.diwass.y - 68, '🧩 ZERO-DOWNTIME +€35', '#38bdf8');
          }
        } else {
          state.diwassErrorPulse = 1.0;
          playSfx('error');
          addLog(`🚨 BREAKING CHANGE: EU erzwingt jetzt v2.${state.euSchemaMinor}! 400-Fehler bis Patch fertig!`, 'bad');
          showAlert(`🚨 EU-SCHEMA v2.${state.euSchemaMinor} AKTIV! Calls scheitern mit 400 bis dein Patch fertig ist!`, 'danger', 9);
        }
      }
    } else {
      state.nextSchemaChangeIn -= simDt;
      if (state.nextSchemaChangeIn <= 0) {
        state.announcedSchemaMinor = state.euSchemaMinor + 1;
        state.schemaSwitchIn = SCHEMA_ANNOUNCE_LEAD;
        const schemaLvl = lvl('autoschema');
        if (schemaLvl >= 2) {
          const dur = schemaLvl >= 3 ? 1.5 : SCHEMA_PATCH_DURATION;
          state.schemaPatching = { targetMinor: state.announcedSchemaMinor, elapsed: 0, duration: dur };
          addLog(`📢 EU kündigt Schema v2.${state.announcedSchemaMinor} in 10s an → Auto-Schema startet Patch (${dur}s)!`, 'dedup');
        } else {
          playSfx('kick');
          addLog(`📢 VORANKÜNDIGUNG: EU wechselt in 10s auf Schema v2.${state.announcedSchemaMinor}! Jetzt vorab patchen (5s)!`, 'warn');
          showAlert(`📢 EU-SCHEMA-WECHSEL auf v2.${state.announcedSchemaMinor} in 10s! Klicke jetzt auf PATCH (dauert 5s)!`, 'info', 9);
        }
      }
    }

    // Active 5-second local schema patching progress
    if (state.schemaPatching) {
      state.schemaPatching.elapsed += simDt;
      if (state.schemaPatching.elapsed >= state.schemaPatching.duration) {
        const doneVer = state.schemaPatching.targetMinor;
        state.schemaPatching = null;
        state.localSchemaMinor = Math.max(state.localSchemaMinor, doneVer);
        if (state.localSchemaMinor >= state.euSchemaMinor) state.alertTimer = 0;
        playSfx('deliver');
        spawnRing(layout.diwass.x, layout.diwass.y, '#38bdf8', 85, 0.65);
        const preText = doneVer > state.euSchemaMinor ? `✅ BEREIT FÜR v2.${doneVer}!` : `✅ SCHEMA v2.${doneVer} LIVE!`;
        spawnFloat(layout.diwass.x, layout.diwass.y - 68, preText, '#38bdf8');
        addLog(`✅ Lokales System erfolgreich auf Schema v2.${doneVer} gepatcht!`, 'good');
      }
    }

    // 5. Incoming Firm Onboarding Choice
    if (state.pendingOnboarding) {
      state.pendingOnboarding.remaining -= dt; // Real-time seconds so player has fair time to pick
      if (state.pendingOnboarding.remaining <= 0) {
        const leastLoaded = state.apiKeys.reduce((best, k) => {
          const cCur = state.operators.filter((o) => o.keyId === k.id).length;
          const cBest = state.operators.filter((o) => o.keyId === best.id).length;
          return cCur < cBest ? k : best;
        }, state.apiKeys[0]);
        acceptFirmOnKey(leastLoaded.id);
      }
    } else if (state.nextIncomingIndex < INCOMING_OPERATORS.length) {
      state.nextOperatorIn -= simDt;
      if (state.nextOperatorIn <= 0) {
        triggerFirmOnboardingOffer();
      }
    }

    // 6. Per-Operator Specialized Spawning (Scales continuously with Endgame Pressure!)
    const rushOpId = state.activeEvent && state.activeEvent.type === 'rush' ? state.activeEvent.opId : null;
    const pressure = getEndgamePressure();
    state.operators.forEach((op) => {
      const rate = (op.id === rushOpId ? 2.1 : 1.0) * pressure;
      op.nextSpawnIn -= simDt * rate;
      if (op.nextSpawnIn <= 0) {
        spawnDocumentForOperator(op);
        const phaseFactor = state.isNight ? 1.15 : 0.94;
        op.nextSpawnIn = op.baseIntervalSec * phaseFactor * (0.82 + Math.random() * 0.36);
      }
    });

    // 6b. Physical 10-Wagon Freight Train (5s Alarm -> Rolls across track spawning 10 Annex VII + 10 Updates!)
    if (state.activeTrain) {
      const tr = state.activeTrain;
      if (tr.warningSec > 0) {
        const prevWhole = Math.ceil(tr.warningSec);
        tr.warningSec = Math.max(0, tr.warningSec - simDt);
        if (Math.ceil(tr.warningSec) < prevWhole && tr.warningSec > 0 && Math.ceil(tr.warningSec) === 2) {
          playSfx('railbell');
        }
      } else {
        tr.x += simDt * 0.10;
        const wagonSpacing = 0.072;
        while (tr.spawnedCreate < tr.wagons) {
          const wagonFrontX = tr.x - 0.07 - tr.spawnedCreate * wagonSpacing;
          if (wagonFrontX >= 0.04) {
            const docId = tr.docIds[tr.spawnedCreate++];
            createOutboundDocument('annex', {
              docId,
              senderId: tr.opId,
              participants: tr.participants,
              isUpdate: false,
              isTrain: true,
              phase: 'ANLAGE',
            });
          } else break;
        }
        while (tr.spawnedUpdate < tr.wagons) {
          const wagonFrontX = tr.x - 0.07 - tr.spawnedUpdate * wagonSpacing;
          if (wagonFrontX >= 0.72) {
            const docId = tr.docIds[tr.spawnedUpdate++];
            createOutboundDocument('annex', {
              docId,
              senderId: tr.opId,
              participants: tr.participants,
              isUpdate: true,
              isTrain: true,
              phase: 'UPDATE',
            });
          } else break;
        }
        const lastWagonTailX = tr.x - 0.07 - tr.wagons * wagonSpacing;
        if (lastWagonTailX > 1.08) {
          state.activeTrain = null;
        }
      }
    }

    // Step live physical trucks on the Highway!
    stepTrucks(simDt);

    // 6c. Checkpoint-Arrival Lifecycle Updates (Truck halts at MOVING / RECEIVED / COMPLETION -> fires real DIWASS ↻ Update!)
    Object.values(state.movements).forEach((mov) => {
      if (mov.completed || !mov.awaitingArrival) return;
      mov.nextPhaseIn -= simDt;
      const truck = findTruck(mov.docId);
      const arrived = !truck || Math.abs(truck.targetX - truck.x) <= 0.012;
      if (arrived) {
        mov.dwellTimer -= simDt;
      }
      if ((arrived && mov.dwellTimer <= 0) || mov.nextPhaseIn <= 0) {
        mov.awaitingArrival = false;
        mov.nextPhaseIn = 0;
        const nextPhase = mov.stages[mov.stageIdx];
        const senderId = pickRandom(mov.participants);
        createOutboundDocument(mov.type || 'movement', {
          docId: mov.docId,
          senderId,
          participants: mov.participants,
          parentNotifId: mov.parentNotifId,
          isUpdate: true,
          phase: nextPhase,
        });
        if (truck && layout.road) {
          const rd = layout.road;
          const laneYs = [rd.highwayTop + rd.highwayH * 0.28, rd.highwayTop + rd.highwayH * 0.72];
          const shortTag = nextPhase === 'RECEIVED' ? '↑ REC UPD' : nextPhase === 'COMPLETION' ? '↑ END UPD' : '↑ MOV UPD';
          const tagCol = nextPhase === 'RECEIVED' ? '#38bdf8' : nextPhase === 'COMPLETION' ? '#34d399' : '#fdba74';
          spawnFloat(Math.round(truck.x * cw), Math.round(laneYs[truck.lane] - 12), shortTag, tagCol);
        }
      }
    });

    // 7. Ongoing Movements from active Notifications (speeds up slightly in Endgame)
    state.notifications.forEach((notif) => {
      if (!notif.active || notif.closed) return;
      notif.nextMovementIn -= simDt * Math.min(2.2, 0.85 + pressure * 0.25);
      if (notif.nextMovementIn <= 0) {
        notif.nextMovementIn = 13 + Math.random() * 6;
        createOutboundDocument('movement', {
          senderId: pickRandom(notif.participants),
          participants: notif.participants.slice(0, Math.min(4, notif.participants.length)),
          parentNotifId: notif.docId,
          movIndex: ++notif.movementsSpawned,
          isUpdate: false,
          phase: 'ANMELDEN',
        });
      }
    });

    // 8. Process API-Key Bottlenecks
    const isMaint = state.activeEvent && state.activeEvent.type === 'maintenance';
    const maxCap = getMaxQueueCapacity();

    state.apiKeys.forEach((key) => {
      const kp = layout.keys[key.id];

      for (let i = key.queue.length - 1; i >= 0; i--) {
        const job = key.queue[i];
        const isHeld = key.holdNotifDay && !state.isNight && job.type === 'notif';
        let timeoutRate = isMaint ? 0.45 : 1.0;
        if (isHeld) {
          if (lvl('nightbatch') >= 3) timeoutRate = 0.0;
          else if (lvl('nightbatch') >= 2) timeoutRate *= 0.5;
        }
        job.timeout -= simDt * timeoutRate;

        if (job.timeout <= 0) {
          state.timeouts++;
          job.retries++;
          job.pinned = false;
          key.queue.splice(i, 1);

          if (state.activeEvent && state.activeEvent.type === 'audit') {
            state.activeEvent = null;
            addLog('❌ EU-Audit gescheitert wegen Timeout!', 'bad');
          }

          if (kp) {
            const laneY = job.direction === 'OUT' ? kp.sendY : kp.pollY;
            spawnPacket(kp.pipeRightX - 10, laneY, kp.pipeLeftX + 12, laneY, job.type, {
              color: '#ef4444', arcY: job.direction === 'OUT' ? -36 : 36, duration: 0.62,
            });
            spawnSparks(kp.pipeRightX - 10, laneY, '#ef4444', 8);
            spawnFloat((kp.pipeLeftX + kp.pipeRightX) / 2, kp.cy - 34, '⏱ TIMEOUT → RE-QUEUE!', '#fca5a5');
          }

          job.timeout = Math.round(DOC_TYPES[job.type].timeoutSec * 0.85 * getTimeoutBonus(job.type));
          job.isUpdate = true;
          key.queue.push(job);
          updateTruckPhase(job.docId, 'ERROR');
          addLog(`⏱ QUEUE-TIMEOUT: ${job.docId} (OP-${job.operatorId}) → zurück in ${key.name} (-3% SLA)`, 'bad');
          adjustOperatorSla(job.operatorId, -3);
        }
      }

      // Queue Overflow -> Game Over if full for 4 seconds!
      if (key.queue.length >= maxCap) {
        key.overflowTimer = (key.overflowTimer || 0) + simDt;
        const opsOnKey = state.operators.filter((o) => o.keyId === key.id);
        opsOnKey.forEach((o) => adjustOperatorSla(o.id, -simDt * 1.2));
        if (key.overflowTimer >= 4.0) {
          triggerGameOver(
            `💥 QUEUE-ÜBERLAUF auf ${key.name}!`,
            `Die Queue auf ${key.name} hat das Maximum (${maxCap} Dokumente) überschritten und das System zum Absturz gebracht! Splitte API-Keys rechtzeitig oder wirf überlange Dokumente per Drop raus.`
          );
          return;
        }
      } else {
        key.overflowTimer = Math.max(0, (key.overflowTimer || 0) - simDt * 1.5);
      }

      if (key.activeCall && !isMaint) {
        const call = key.activeCall;
        if (call.stalled) {
          if (lvl('circuit') >= 1) {
            call.stallAutoTimer -= simDt;
            if (call.stallAutoTimer <= 0) kickStalledCall(key.id, true);
          }
        } else {
          call.elapsed += simDt;
          const pct = call.elapsed / call.duration;

          // ACTION CALL TIMEOUT! If the active call runs longer than the configured Action-Timeout -> 504 RE-QUEUE!
          if (call.elapsed >= call.actionTimeoutSec) {
            state.timeouts++;
            key.activeCall = null;
            call.retries++;
            call.pinned = false;
            call.isUpdate = true;
            call.timeout = Math.round(DOC_TYPES[call.type].timeoutSec * 0.85 * getTimeoutBonus(call.type));
            key.queue.push(call);
            updateTruckPhase(call.docId, 'ERROR');
            playSfx('error');
            if (kp) {
              const ly = call.direction === 'OUT' ? kp.sendY : kp.pollY;
              spawnPacket(kp.gateX, kp.cy, kp.pipeLeftX + 12, ly, call.type, {
                color: '#ef4444', arcY: -44, duration: 0.65,
              });
              spawnSparks(kp.gateX, kp.cy, '#ef4444', 12);
              spawnFloat(kp.gateX, kp.cy - 44, '504 ACTION-TIMEOUT → RE-QUEUE!', '#fca5a5');
            }
            addLog(
              `🔥 504 ACTION-TIMEOUT: ${call.docId} (OP-${call.operatorId}) war zu langsam (> ${formatSimTimer(getActionTimeoutSimSec())}) → RE-QUEUE!`,
              'bad'
            );
            adjustOperatorSla(call.operatorId, -4);
          } else if (call.willStallAt > 0 && pct >= call.willStallAt) {
            call.stalled = true;
            call.willStallAt = -1;
            const autoKickDelays = [99, 2.2, 1.1, 0.4];
            call.stallAutoTimer = autoKickDelays[lvl('circuit')] ?? 0.4;
            if (kp) spawnFloat(kp.gateX, kp.cy - 44, '🧊 5-MIN HÄNGER!', '#f87171');
            addLog(`🧊 5-MIN-HÄNGER auf ${key.name} bei ${call.docId}!`, 'warn');
          } else if (call.elapsed >= call.duration) {
            const finished = call;
            key.activeCall = null;
            handleCallSuccess(key, finished);
          }
        }
      }

      startNextCallIfIdle(key);
    });
  }

  function updateFx(dt) {
    for (let i = fx.packets.length - 1; i >= 0; i--) {
      const p = fx.packets[i];
      p.t += dt / p.duration;
      if (p.t >= 1) { fx.packets.splice(i, 1); continue; }
      const u = p.bounce ? (p.t < 0.5 ? p.t * 2 : (1 - p.t) * 2) : p.t;
      const mx = (p.x0 + p.x1) / 2;
      const my = (p.y0 + p.y1) / 2 + p.arcY;
      const inv = 1 - u;
      p.cx = inv * inv * p.x0 + 2 * inv * u * mx + u * u * p.x1;
      p.cy = inv * inv * p.y0 + 2 * inv * u * my + u * u * p.y1;
      p.trail.push({ x: p.cx, y: p.cy });
      if (p.trail.length > 7) p.trail.shift();
    }
    for (let i = fx.rings.length - 1; i >= 0; i--) {
      const r = fx.rings[i];
      r.t += dt / r.duration;
      if (r.t >= 1) fx.rings.splice(i, 1);
      else r.r = 10 + (r.maxR - 10) * (1 - Math.pow(1 - r.t, 2));
    }
    for (let i = fx.bolts.length - 1; i >= 0; i--) {
      fx.bolts[i].t += dt / fx.bolts[i].duration;
      if (fx.bolts[i].t >= 1) fx.bolts.splice(i, 1);
    }
    for (let i = fx.sparks.length - 1; i >= 0; i--) {
      const s = fx.sparks[i];
      s.t += dt / s.duration;
      if (s.t >= 1) { fx.sparks.splice(i, 1); continue; }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
    }
    for (let i = fx.floats.length - 1; i >= 0; i--) {
      const f = fx.floats[i];
      f.t += dt / f.duration;
      f.y -= 24 * dt;
      if (f.t >= 1) fx.floats.splice(i, 1);
    }
  }

  // ==================== PLAYER ACTIONS ====================
  function prioritizeJob(keyId, jobId) {
    const key = getApiKey(keyId);
    if (!key) return;
    const idx = key.queue.findIndex((j) => j.id === jobId);
    if (idx === -1) return;
    const [job] = key.queue.splice(idx, 1);
    job.pinned = true;
    key.queue.unshift(job);
    playSfx('pin');
    const kp = layout.keys[keyId];
    if (kp) spawnFloat(kp.gateX - 60, kp.cy - 28, `📌 ${job.docId} VOR!`, '#38bdf8');
    renderUI();
  }

  function dropSingleJob(keyId, jobId) {
    const key = getApiKey(keyId);
    if (!key) return;
    const idx = key.queue.findIndex((j) => j.id === jobId);
    if (idx === -1) return;
    const [job] = key.queue.splice(idx, 1);
    state.droppedCount++;
    if (state.movements[job.docId]) state.movements[job.docId].completed = true;
    updateTruckPhase(job.docId, 'DROPPED');
    playSfx('error');
    const kp = layout.keys[keyId];
    if (kp) {
      const ly = job.direction === 'OUT' ? kp.sendY : kp.pollY;
      spawnSparks(kp.pipeRightX - 30, ly, '#ef4444', 10);
      spawnFloat(kp.pipeRightX - 30, ly - 16, `🚫 DROP ${job.docId}`, '#fca5a5');
    }
    addLog(`🚫 ${job.docId} bewusst verworfen (OP-${job.operatorId} -${DOC_DROP_SLA_PENALTY}% SLA).`, 'warn');
    adjustOperatorSla(job.operatorId, -DOC_DROP_SLA_PENALTY, `-${DOC_DROP_SLA_PENALTY}% SLA`);
    renderUI();
  }

  function dropActiveCall(keyId) {
    const key = getApiKey(keyId);
    if (!key || !key.activeCall) return;
    const call = key.activeCall;
    key.activeCall = null;
    state.droppedCount++;
    if (state.movements[call.docId]) state.movements[call.docId].completed = true;
    updateTruckPhase(call.docId, 'DROPPED');
    playSfx('error');
    const kp = layout.keys[keyId];
    if (kp) {
      spawnSparks(kp.gateX, kp.cy, '#ef4444', 12);
      spawnFloat(kp.gateX, kp.cy - 42, `🚫 ABGEBROCHEN ${call.docId}`, '#fca5a5');
    }
    const targets = call.dedupTargets || [call.operatorId];
    addLog(`🚫 Laufenden Call ${call.docId} abgebrochen & verworfen (OP-${targets.join(',')} -${DOC_DROP_SLA_PENALTY}% SLA).`, 'warn');
    targets.forEach((opId) => adjustOperatorSla(opId, -DOC_DROP_SLA_PENALTY, `-${DOC_DROP_SLA_PENALTY}% SLA`));
    renderUI();
  }

  function dropNotification(docId) {
    const notif = getNotifByDocId(docId);
    if (!notif || notif.closed) return;
    notif.closed = true;
    notif.active = false;
    notif.dropped = true;
    notif.status = 'VERWORFEN';
    state.droppedCount++;
    playSfx('error');

    // Immediately purge ALL queued and active calls of this bloated Notification across all API-Keys!
    let purged = 0;
    state.apiKeys.forEach((key) => {
      if (key.activeCall && key.activeCall.docId === docId) {
        key.activeCall = null;
        purged++;
      }
      for (let i = key.queue.length - 1; i >= 0; i--) {
        if (key.queue[i].docId === docId) {
          key.queue.splice(i, 1);
          purged++;
        }
      }
    });

    spawnRing(layout.diwass.x, layout.diwass.y, '#ef4444', 75, 0.55);
    spawnFloat(layout.diwass.x, layout.diwass.y - 65, `🚫 ${docId} DROPPED (-${purged} Calls)`, '#fca5a5');
    addLog(
      `🚫 ${docId} bewusst verworfen! ${purged} Calls gelöscht, aber Beteiligte (${notif.participants.join(', ')}) verlieren je -${NOTIF_DROP_SLA_PENALTY}% SLA!`,
      'warn'
    );
    notif.participants.forEach((opId) => adjustOperatorSla(opId, -NOTIF_DROP_SLA_PENALTY, `-${NOTIF_DROP_SLA_PENALTY}% SLA`));
    renderUI();
  }

  function kickStalledCall(keyId, auto = false) {
    const key = getApiKey(keyId);
    if (!key || !key.activeCall || !key.activeCall.stalled) return;
    key.activeCall.stalled = false;
    key.activeCall.elapsed = Math.min(key.activeCall.duration * 0.92, key.activeCall.elapsed + 0.55);
    playSfx('kick');
    const kp = layout.keys[keyId];
    if (kp) {
      spawnRing(kp.gateX, kp.cy, '#f59e0b', 56, 0.45);
      spawnSparks(kp.gateX, kp.cy, '#fbbf24', 10);
      spawnFloat(kp.gateX, kp.cy - 44, auto ? '🛡 AUTO-KICK!' : '⚡ KICKED!', '#fde047');
    }
    addLog(auto ? `🛡 Circuit Breaker löst Hänger auf ${key.name}!` : `⚡ Force-Retry auf ${key.name}!`, 'good');
    renderUI();
  }

  function setKeyMode(keyId, mode) {
    const key = getApiKey(keyId);
    if (!key) return;
    if (mode === 'ANNEX' && lvl('fastlane') < 1) return;
    key.mode = mode;
    renderUI();
  }

  function toggleHoldNotif(keyId) {
    const key = getApiKey(keyId);
    if (!key || lvl('nightbatch') < 1) return;
    key.holdNotifDay = !key.holdNotifDay;
    renderUI();
  }

  function closeNotification(docId) {
    const notif = getNotifByDocId(docId);
    const cost = getCloseNotifCost();
    if (!notif || notif.closed || state.money < cost) return;
    state.money -= cost;
    notif.closed = true;
    notif.active = false;
    notif.status = 'ARCHIVIERT';
    notif.participants.forEach((opId) => adjustOperatorSla(opId, +5));
    playSfx('deliver');
    spawnRing(layout.diwass.x, layout.diwass.y, '#10b981', 75, 0.55);
    spawnFloat(layout.diwass.x, layout.diwass.y - 68, `🗄️ ${notif.docId} ARCHIVIERT`, '#34d399');
    addLog(`🗄️ ${notif.docId} bei ${notif.movementsCount} MOV sauber archiviert (€${cost})!`, 'good');
    renderUI();
  }

  function patchLocalSchema() {
    if (state.schemaPatching) return;
    const targetMinor = Math.max(state.euSchemaMinor, state.announcedSchemaMinor || state.euSchemaMinor);
    if (state.localSchemaMinor >= targetMinor) return;
    const baseCost = getSchemaPatchCost();
    const cost = state.money >= baseCost ? baseCost : 0;
    state.money -= cost;
    const dur = lvl('autoschema') >= 3 ? 1.5 : SCHEMA_PATCH_DURATION;
    state.schemaPatching = { targetMinor, elapsed: 0, duration: dur };
    playSfx('startTrain');
    addLog(`⏳ Starte Schema-Patch auf v2.${targetMinor} (${dur}s, ${cost ? '€' + cost : 'Gratis'})…`, 'info');
    renderUI();
  }

  function reassignOperatorKey(opId) {
    if (lvl('rebalance') < 1) return;
    const op = getOperator(opId);
    if (!op) return;
    const curIdx = state.apiKeys.findIndex((k) => k.id === op.keyId);
    const nextKey = state.apiKeys[(curIdx + 1) % state.apiKeys.length];
    const oldKey = state.apiKeys[curIdx];
    if (nextKey.id === oldKey.id) return;

    for (let i = oldKey.queue.length - 1; i >= 0; i--) {
      if (oldKey.queue[i].operatorId === op.id) nextKey.queue.push(oldKey.queue.splice(i, 1)[0]);
    }
    op.keyId = nextKey.id;
    op.pulse = 0.8;
    op.pulseColor = '#38bdf8';
    playSfx('pin');
    const opPos = layout.operators[op.id];
    const newK = layout.keys[nextKey.id];
    if (opPos && newK) {
      spawnBolt(opPos.rightX, opPos.cy, newK.pipeLeftX, newK.cy, op.color);
      spawnFloat(opPos.rightX + 20, opPos.cy - 14, `→ ${nextKey.name}`, '#38bdf8');
    }
    addLog(`🔀 OP-${op.id} ${op.name} auf ${nextKey.name} umgehängt!`, 'info');
    renderUI();
  }

  function splitApiKey(keyId) {
    if (state.apiKeys.length >= MAX_API_KEYS) return;
    const oldKey = getApiKey(keyId);
    if (!oldKey) return;
    const opsOnKey = state.operators.filter((o) => o.keyId === keyId);
    if (opsOnKey.length < 2) return;
    const cost = getSplitKeyCost();
    if (state.money < cost) return;

    state.money -= cost;
    const newId = `K${state.nextKeyNum}`;
    const newName = `KEY #${state.nextKeyNum}`;
    state.nextKeyNum++;

    const newKey = { id: newId, name: newName, mode: oldKey.mode, holdNotifDay: oldKey.holdNotifDay, activeCall: null, queue: [], dedupPulse: 1.0, overflowTimer: 0 };
    state.apiKeys.push(newKey);

    const sorted = [...opsOnKey].sort((a, b) => b.weights.annex - a.weights.annex);
    const movingOps = sorted.slice(Math.ceil(sorted.length / 2));
    const movingIds = new Set(movingOps.map((o) => o.id));
    movingOps.forEach((op) => { op.keyId = newId; });

    for (let i = oldKey.queue.length - 1; i >= 0; i--) {
      if (movingIds.has(oldKey.queue[i].operatorId)) newKey.queue.push(oldKey.queue.splice(i, 1)[0]);
    }

    computeLayout();
    playSfx('split');
    const kp = layout.keys[newId];
    if (kp) {
      spawnRing(kp.gateX, kp.cy, '#38bdf8', 80, 0.7);
      spawnSparks(kp.gateX, kp.cy, '#38bdf8', 16);
      spawnFloat(kp.gateX, kp.cy - 44, `✂️ ${newName} ERSTELLT!`, '#38bdf8');
    }
    addLog(`✂️ ${oldKey.name} gesplittet → ${newName} (${movingOps.map((o) => 'OP-' + o.id).join(', ')})`, 'good');
    showAlert(`✂️ ${oldKey.name} in ${newName} gesplittet!`, 'info', 4);
    renderUI();
  }

  function startUpgradeTraining(upgradeId) {
    const all = [...CENTRAL_UPGRADES, ...DOC_SKILLS];
    const upg = all.find((u) => u.id === upgradeId);
    if (!upg || state.training[upgradeId]) return;
    const curLvl = lvl(upgradeId);
    if (curLvl >= upg.costs.length) return;
    const cost = upg.costs[curLvl];
    if (state.money < cost) return;

    state.money -= cost;
    const duration = upg.trainSecs[curLvl];
    state.training[upgradeId] = { elapsed: 0, duration, targetLvl: curLvl + 1 };
    playSfx('startTrain');
    addLog(`⏳ Implementiere ${upg.name} Lv.${curLvl + 1} (${duration}s)…`, 'info');
    renderUpgradesInPlace();
    renderHud();
  }

  function completeUpgradeTraining(upgradeId, nextLvl) {
    const all = [...CENTRAL_UPGRADES, ...DOC_SKILLS];
    const upg = all.find((u) => u.id === upgradeId);
    state.levels[upgradeId] = nextLvl;
    playSfx('levelup');

    if (upgradeId === 'fastlane' && nextLvl === 1) {
      state.apiKeys.forEach((k) => { k.mode = 'ANNEX'; });
    } else if (upgradeId === 'nightbatch' && nextLvl === 1) {
      state.apiKeys.forEach((k) => { k.holdNotifDay = true; });
    } else if (upgradeId === 'autoschema' && nextLvl >= 2 && state.localSchemaMinor < state.euSchemaMinor) {
      state.localSchemaMinor = state.euSchemaMinor;
    }

    if (upg) {
      addLog(`✅ ${upg.name} Lv.${nextLvl} ist jetzt LIVE!`, 'dedup');
      spawnRing(layout.diwass.x, layout.diwass.y, '#38bdf8', 75, 0.55);
      spawnFloat(cw * 0.5, ch - 46, `✅ ${upg.name} Lv.${nextLvl} LIVE!`, '#38bdf8');
    }
    renderUI();
  }

  // ==================== CANVAS LAYOUT & DRAWING ====================
  function resizeCanvas() {
    const stage = document.getElementById('canvas-stage');
    if (!stage || !canvas) return;
    const rect = stage.getBoundingClientRect();
    cw = Math.max(640, Math.floor(rect.width));
    ch = Math.max(260, Math.floor(rect.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    computeLayout();
  }

  function computeLayout() {
    if (!state) return;
    const padTop = 20;
    const legendPad = 28;
    const roadH = Math.min(132, Math.max(98, Math.round(ch * 0.29)));
    const roadTop = ch - legendPad - roadH;
    const usableH = Math.max(150, roadTop - padTop - 10);

    layout.road = {
      top: roadTop,
      height: roadH,
      highwayTop: roadTop + 18,
      highwayH: Math.round((roadH - 22) * 0.62),
      railTop: roadTop + 18 + Math.round((roadH - 22) * 0.62) + 5,
      railH: Math.max(24, Math.round((roadH - 22) * 0.34)),
      barrierX: Math.round(cw * 0.205),
      scaleX1: Math.round(cw * 0.655),
      scaleX2: Math.round(cw * 0.785),
      compX1: Math.round(cw * 0.825),
      compX2: Math.round(cw * 0.935),
      compGateX: Math.round(cw * 0.942),
    };

    const opW = Math.min(182, Math.max(148, cw * 0.15));
    const opX = 14;
    const opCount = state.operators.length;
    const opGap = opCount > 5 ? 4 : 6;
    const opH = Math.min(58, Math.max(32, (usableH - opGap * (opCount - 1)) / opCount));
    const opTotalH = opCount * opH + (opCount - 1) * opGap;
    const opStartY = padTop + (usableH - opTotalH) / 2;

    layout.operators = {};
    state.operators.forEach((op, idx) => {
      const y = opStartY + idx * (opH + opGap);
      layout.operators[op.id] = {
        x: opX, y, w: opW, h: opH,
        cx: opX + opW / 2, cy: y + opH / 2,
        outY: y + opH * 0.32, inY: y + opH * 0.66, rightX: opX + opW,
      };
    });

    const pipeLeftX = opX + opW + Math.max(46, cw * 0.05);
    const gateX = cw * 0.64;
    const keyCount = state.apiKeys.length;
    const keySpacing = usableH / keyCount;
    const gateR = Math.min(28, Math.max(19, keySpacing * 0.23));
    const laneOffset = Math.min(21, Math.max(13, keySpacing * 0.17));
    const laneH = Math.min(26, Math.max(17, laneOffset * 1.45));

    layout.keys = {};
    state.apiKeys.forEach((key, idx) => {
      const cy = padTop + keySpacing * (idx + 0.5);
      layout.keys[key.id] = {
        pipeLeftX, pipeRightX: gateX - gateR - 10,
        gateX, cy, sendY: cy - laneOffset, pollY: cy + laneOffset, laneH, gateR,
      };
    });

    const dR = Math.min(48, Math.max(36, usableH * 0.165));
    layout.diwass = { x: cw * 0.88, y: padTop + usableH * 0.36, r: dR };
    layout.fanout = { x: cw * 0.80, y: padTop + usableH * 0.80, r: 19 };
  }

  function drawRoundedRect(x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawHexagon(cx, cy, r, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawStar(cx, cy, outerR, innerR, points = 5) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.closePath();
  }

  function drawDocToken(cx, cy, type, size, opts = {}) {
    const cfg = DOC_TYPES[type];
    ctx.save();
    ctx.shadowColor = opts.urgent ? '#ef4444' : opts.pinned ? '#38bdf8' : cfg.glow;
    ctx.shadowBlur = opts.hover ? 16 : opts.pinned ? 13 : 8;
    const fill = opts.urgent && Math.sin(state.animTime * 12) > 0 ? '#ef4444' : cfg.color;

    // UPDATE visual distinction: outer dashed cyan sync ring!
    if (opts.isUpdate) {
      ctx.save();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 2.5]);
      ctx.beginPath();
      ctx.arc(cx, cy, size * 1.48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (type === 'annex') {
      const w = size * 2.2;
      const h = size * 1.3;
      drawRoundedRect(cx - w / 2, cy - h / 2, w, h, h / 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = opts.pinned ? 2 : 1.1;
      ctx.strokeStyle = opts.pinned ? '#e0f2fe' : '#a7f3d0';
      ctx.stroke();
    } else if (type === 'movement') {
      const s = size * 1.75;
      drawRoundedRect(cx - s / 2, cy - s / 2, s, s, 3.5);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = opts.pinned ? 2 : 1.1;
      ctx.strokeStyle = opts.pinned ? '#e0f2fe' : '#fed7aa';
      ctx.stroke();
    } else {
      const bloat = opts.bloat || 1;
      const r = size * (1.22 + Math.min(0.4, (bloat - 1) * 0.2));
      drawHexagon(cx, cy, r, Math.PI / 6);
      const grad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, 2, cx, cy, r);
      if (bloat >= 2.5) {
        grad.addColorStop(0, '#fde047');
        grad.addColorStop(0.6, '#f97316');
        grad.addColorStop(1, '#dc2626');
      } else {
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.7, '#eab308');
        grad.addColorStop(1, '#b45309');
      }
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = opts.pinned ? 2 : 1.3;
      ctx.strokeStyle = opts.pinned ? '#e0f2fe' : '#fef9c3';
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
    if (opts.label) {
      ctx.fillStyle = '#070d19';
      ctx.font = `800 ${Math.max(9.5, Math.round(size * 1.05))}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(opts.label, Math.round(cx), Math.round(cy + 0.5));
    }

    // Crisp NEW (+) vs UPDATE (↻) mini-indicator in upper-right corner!
    if (opts.showKindBadge) {
      const bx = Math.round(cx + size * 1.15);
      const by = Math.round(cy - size * 0.9);
      ctx.fillStyle = opts.isUpdate ? '#0284c7' : '#059669';
      ctx.beginPath();
      ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 8.5px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(opts.isUpdate ? '↻' : '+', bx, by + 0.5);
    }

    // Per-Document Participant Multiplier badge (×2..×5) in upper-left corner!
    if (opts.multiplier && opts.multiplier >= 2) {
      const mx = Math.round(cx - size * 1.15);
      const my = Math.round(cy - size * 0.9);
      ctx.fillStyle = opts.multiplier >= 4 ? '#b91c1c' : opts.multiplier === 3 ? '#b45309' : '#1e293b';
      drawRoundedRect(mx - 7.5, my - 5.5, 15, 11, 3);
      ctx.fill();
      ctx.fillStyle = opts.multiplier >= 4 ? '#fee2e2' : opts.multiplier === 3 ? '#fef08a' : '#f1f5f9';
      ctx.font = '800 8.5px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`×${opts.multiplier}`, mx, my + 0.5);
    }

    ctx.restore();
  }

  function drawNeonTruck(x, y, truck, isHover) {
    const isMov = truck.type === 'movement';
    const isErr = truck.errorTimer > 0;
    const isDone = truck.phase === 'DONE';
    const isMovingNow = Math.abs(truck.targetX - truck.x) > 0.014;
    const isHaltedAtCheckpoint = !isMovingNow && !isDone && (truck.phase === 'ANMELDEN' || truck.phase === 'RECEIVED' || truck.phase === 'COMPLETION');
    const w = isMov ? 40 : 28;
    const h = isMov ? 16 : 13;
    const bodyCol = isErr
      ? '#ef4444'
      : isDone
      ? '#34d399'
      : truck.phase === 'RECEIVED' && isHaltedAtCheckpoint
      ? '#38bdf8'
      : isMov
      ? '#f97316'
      : '#10b981';

    ctx.save();
    ctx.globalAlpha = Math.max(0, truck.fadeOut);

    if (isMovingNow && !isErr) {
      ctx.strokeStyle = bodyCol;
      ctx.globalAlpha = 0.45 * truck.fadeOut;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - w / 2 - 3, y - 3); ctx.lineTo(x - w / 2 - 14, y - 3);
      ctx.moveTo(x - w / 2 - 5, y + 3); ctx.lineTo(x - w / 2 - 18, y + 3);
      ctx.stroke();
      ctx.globalAlpha = Math.max(0, truck.fadeOut);
    }

    ctx.shadowColor = isHover ? '#38bdf8' : bodyCol;
    ctx.shadowBlur = isHover ? 16 : isErr ? 14 : 7;

    const trailerW = isMov ? w * 0.68 : w * 0.66;
    const cabW = w - trailerW - 2;
    const leftX = x - w / 2;
    const topY = y - h / 2;

    drawRoundedRect(leftX, topY, trailerW, h, 3);
    ctx.fillStyle = isErr ? 'rgba(127, 29, 29, 0.85)' : 'rgba(12, 22, 42, 0.92)';
    ctx.fill();
    ctx.lineWidth = isHover ? 2 : 1.5;
    ctx.strokeStyle = isHover ? '#e0f2fe' : bodyCol;
    ctx.stroke();

    drawRoundedRect(leftX + trailerW + 2, topY + 2, cabW, h - 2, 2.5);
    ctx.fillStyle = isErr ? 'rgba(153, 27, 27, 0.9)' : 'rgba(18, 32, 60, 0.95)';
    ctx.fill();
    ctx.strokeStyle = isHover ? '#e0f2fe' : bodyCol;
    ctx.stroke();

    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(leftX + trailerW + cabW - 2.5, topY + 4, 3, 4.5);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#070d19';
    ctx.strokeStyle = bodyCol;
    ctx.lineWidth = 1.2;
    const wheels = isMov ? [leftX + 6, leftX + trailerW - 5, leftX + w - 4] : [leftX + 6, leftX + w - 5];
    wheels.forEach((wx) => {
      ctx.beginPath();
      ctx.arc(wx, topY + h + 1, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    if ((truck.waitingDir || isHaltedAtCheckpoint) && !isDone) {
      const ledCol = truck.waitingDir === 'OUT'
        ? '#c084fc'
        : truck.waitingDir === 'IN'
        ? '#38bdf8'
        : '#fbbf24';
      const pulse = 0.65 + 0.35 * Math.sin(state.animTime * 9);
      ctx.save();
      ctx.globalAlpha = pulse * truck.fadeOut;
      ctx.fillStyle = ledCol;
      ctx.shadowColor = ledCol;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(leftX + trailerW + cabW * 0.5, topY - 2, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = isErr ? '#fecaca' : isDone ? '#a7f3d0' : isMov ? '#fed7aa' : '#6ee7b7';
    ctx.font = '800 8.5px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isDone ? '✓' : isMov ? 'MOV' : 'A7', Math.round(leftX + trailerW / 2), Math.round(topY + h / 2 + 0.5));

    if (isErr && Math.sin(state.animTime * 14) > -0.3) {
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('⚠️', Math.round(x), Math.round(topY - 8));
    }

    ctx.restore();
  }

  function renderLogisticsBand(tokenPosMap) {
    const rd = layout.road;
    if (!rd) return;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, rd.top);
    ctx.lineTo(cw - 14, rd.top);
    ctx.stroke();

    const pills = [
      { x: cw * 0.10, text: 'ANMELDEN (HALT)', col: '#fca5a5', bg: 'rgba(127, 29, 29, 0.5)', border: '#ef4444' },
      { x: cw * 0.43, text: 'MOVING', col: '#fdba74', bg: 'rgba(124, 45, 18, 0.45)', border: '#f97316' },
      { x: cw * 0.72, text: 'RECEIVED (HALT)', col: '#bae6fd', bg: 'rgba(12, 74, 110, 0.58)', border: '#38bdf8' },
      { x: cw * 0.88, text: 'COMPLETION (HALT)', col: '#6ee7b7', bg: 'rgba(6, 78, 59, 0.58)', border: '#34d399' },
    ];
    pills.forEach((p) => {
      ctx.font = '800 9px "Segoe UI", system-ui, sans-serif';
      const tw = ctx.measureText(p.text).width + 14;
      drawRoundedRect(Math.round(p.x - tw / 2), rd.top + 2, Math.round(tw), 14, 7);
      ctx.fillStyle = p.bg;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = p.border;
      ctx.stroke();
      ctx.fillStyle = p.col;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.text, Math.round(p.x), rd.top + 9.5);
    });

    ctx.fillStyle = 'rgba(8, 15, 30, 0.92)';
    ctx.fillRect(0, rd.highwayTop, cw, rd.highwayH);
    ctx.strokeStyle = 'rgba(99, 130, 185, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, rd.highwayTop); ctx.lineTo(cw, rd.highwayTop);
    ctx.moveTo(0, rd.highwayTop + rd.highwayH); ctx.lineTo(cw, rd.highwayTop + rd.highwayH);
    ctx.stroke();

    const roadMidY = rd.highwayTop + rd.highwayH / 2;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(rd.barrierX + 8, roadMidY);
    ctx.lineTo(cw, roadMidY);
    ctx.stroke();
    ctx.setLineDash([]);

    const gateOpen = state.barrierOpenTimer > 0;
    ctx.save();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(rd.barrierX - 3, rd.highwayTop + rd.highwayH - 10, 6, 10);
    ctx.translate(rd.barrierX, rd.highwayTop + rd.highwayH - 6);
    ctx.rotate(gateOpen ? -1.15 : 0);
    ctx.strokeStyle = gateOpen ? '#34d399' : '#ef4444';
    ctx.shadowColor = gateOpen ? '#34d399' : '#ef4444';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -(rd.highwayH - 8));
    ctx.stroke();
    ctx.restore();

    const hasReceived = state.trucks.some((t) => t.phase === 'RECEIVED');
    ctx.save();
    ctx.fillStyle = hasReceived ? 'rgba(14, 116, 144, 0.28)' : 'rgba(14, 116, 144, 0.12)';
    ctx.fillRect(rd.scaleX1, rd.highwayTop + 1, rd.scaleX2 - rd.scaleX1, rd.highwayH - 2);
    ctx.strokeStyle = '#38bdf8';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = hasReceived ? 14 : 6;
    ctx.lineWidth = 2;
    ctx.strokeRect(rd.scaleX1, rd.highwayTop - 2, rd.scaleX2 - rd.scaleX1, rd.highwayH + 4);
    if (hasReceived) {
      const scanX = rd.scaleX1 + ((state.animTime * 60) % (rd.scaleX2 - rd.scaleX1));
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(scanX, rd.highwayTop); ctx.lineTo(scanX, rd.highwayTop + rd.highwayH);
      ctx.stroke();
    }
    ctx.restore();

    // COMPLETION Checkpoint Zone & Animated Exit Barrier!
    const hasCompletionWait = state.trucks.some((t) => t.phase === 'COMPLETION');
    const compOpen = state.completionGateTimer > 0;
    ctx.save();
    ctx.fillStyle = hasCompletionWait ? 'rgba(6, 95, 70, 0.30)' : 'rgba(6, 78, 59, 0.12)';
    ctx.fillRect(rd.compX1, rd.highwayTop + 1, rd.compX2 - rd.compX1, rd.highwayH - 2);
    ctx.strokeStyle = compOpen ? '#4ade80' : hasCompletionWait ? '#fbbf24' : '#34d399';
    ctx.shadowColor = compOpen ? '#4ade80' : hasCompletionWait ? '#fbbf24' : '#34d399';
    ctx.shadowBlur = hasCompletionWait || compOpen ? 14 : 5;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(rd.compX1, rd.highwayTop - 2, rd.compX2 - rd.compX1, rd.highwayH + 4);
    ctx.restore();

    // Animated Completion Exit Barrier at compGateX
    ctx.save();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(rd.compGateX - 3, rd.highwayTop + rd.highwayH - 10, 6, 10);
    ctx.translate(rd.compGateX, rd.highwayTop + rd.highwayH - 6);
    ctx.rotate(compOpen ? -1.15 : 0);
    ctx.strokeStyle = compOpen ? '#4ade80' : '#f59e0b';
    ctx.shadowColor = compOpen ? '#4ade80' : '#f59e0b';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -(rd.highwayH - 8));
    ctx.stroke();
    ctx.restore();

    const truckPosMap = {};
    const laneYs = [rd.highwayTop + rd.highwayH * 0.28, rd.highwayTop + rd.highwayH * 0.72];
    state.trucks.forEach((t) => {
      const tx = Math.round(t.x * cw);
      const ty = Math.round(laneYs[t.lane]);
      truckPosMap[t.docId] = { x: tx, y: ty };
      const isHover =
        (hoveredTarget && hoveredTarget.kind === 'truck' && hoveredTarget.docId === t.docId) ||
        (hoveredTarget && hoveredTarget.kind === 'job' && hoveredTarget.docId === t.docId);

      drawNeonTruck(tx, ty, t, isHover);

      const phaseLabel = MOVEMENT_PHASE_LABELS[t.phase] ? MOVEMENT_PHASE_LABELS[t.phase].label : t.phase;
      layout.hitTargets.push({
        kind: 'truck',
        docId: t.docId,
        x: tx - 22, y: ty - 11, w: 44, h: 22,
        tooltip: `<strong>🚚 ${t.docId}</strong> (${t.type === 'movement' ? 'Movement-LKW' : 'Annex-VII-Transporter'})<br>Phase: <strong>${phaseLabel}</strong> · Beteiligte: ×${t.multiplier}<br>${t.errorTimer > 0 ? '<span style="color:#fca5a5">⚠️ Panne wegen Timeout/Schema-Fehler!</span>' : t.waitingDir ? `Wartet auf ${t.waitingDir === 'OUT' ? '↑ VERSAND' : '↓ DIWASS-POLL'}` : 'Freie Fahrt ✓'}`,
      });
    });

    const railMidY = rd.railTop + rd.railH / 2;
    ctx.fillStyle = 'rgba(5, 10, 20, 0.92)';
    ctx.fillRect(0, rd.railTop, cw, rd.railH);

    ctx.strokeStyle = 'rgba(71, 85, 105, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let sx = 8; sx < cw; sx += 14) {
      ctx.moveTo(sx, rd.railTop + 3);
      ctx.lineTo(sx, rd.railTop + rd.railH - 3);
    }
    ctx.stroke();

    ctx.strokeStyle = state.activeTrain ? 'rgba(52, 211, 153, 0.65)' : 'rgba(100, 116, 139, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, rd.railTop + 5); ctx.lineTo(cw, rd.railTop + 5);
    ctx.moveTo(0, rd.railTop + rd.railH - 5); ctx.lineTo(cw, rd.railTop + rd.railH - 5);
    ctx.stroke();

    const trainAlert = !!state.activeTrain;
    const blinkOn = trainAlert && Math.sin(state.animTime * 14) > 0;
    ctx.save();
    ctx.strokeStyle = blinkOn ? '#ff4d4d' : trainAlert ? '#991b1b' : '#475569';
    ctx.lineWidth = 2.2;
    if (blinkOn) { ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 12; }
    const cx = rd.barrierX;
    const cy = rd.railTop - 2;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy - 5); ctx.lineTo(cx + 5, cy + 5);
    ctx.moveTo(cx + 5, cy - 5); ctx.lineTo(cx - 5, cy + 5);
    ctx.stroke();
    ctx.restore();

    if (state.activeTrain && state.activeTrain.warningSec <= 0) {
      const tr = state.activeTrain;
      const locoX = tr.x * cw;
      const wagonW = cw * 0.064;
      const wagonGap = cw * 0.008;
      const trainH = Math.max(16, rd.railH - 6);
      const ty = railMidY - trainH / 2;

      ctx.save();
      if (locoX > -80 && locoX < cw + 80) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
        drawRoundedRect(locoX - wagonW * 1.15, ty, wagonW * 1.15, trainH, 4);
        ctx.fillStyle = '#0f2544';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = '#7dd3fc';
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(locoX - 5, ty + 3, 4, trainH - 6);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '800 8.5px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`#${tr.trainId}`, Math.round(locoX - wagonW * 0.6), Math.round(railMidY + 0.5));
      }

      for (let i = 0; i < tr.wagons; i++) {
        const wx = locoX - wagonW * 1.15 - (i + 1) * (wagonW + wagonGap);
        if (wx + wagonW < -10 || wx > cw + 10) continue;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 8;
        drawRoundedRect(wx, ty + 1, wagonW, trainH - 2, 3);
        ctx.fillStyle = 'rgba(6, 78, 59, 0.88)';
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = '#34d399';
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#a7f3d0';
        ctx.font = '800 8px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('A7', Math.round(wx + wagonW / 2), Math.round(railMidY + 0.5));
      }
      ctx.restore();
    } else if (!state.activeTrain) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.font = '700 9.5px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('GLEIS 1 — GÜTERZUG-SPUR (FREI)', 16, Math.round(railMidY + 3));
    }

    const hoveredDocId = hoveredTarget && (hoveredTarget.kind === 'job' || hoveredTarget.kind === 'truck')
      ? hoveredTarget.docId
      : null;
    if (hoveredDocId && tokenPosMap[hoveredDocId] && truckPosMap[hoveredDocId]) {
      const p1 = tokenPosMap[hoveredDocId];
      const p2 = truckPosMap[hoveredDocId];
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.bezierCurveTo(p1.x, (p1.y + p2.y) / 2, p2.x, (p1.y + p2.y) / 2, p2.x, p2.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(p1.x, p1.y, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(p2.x, p2.y, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function renderCanvas() {
    if (!ctx || !state) return;
    computeLayout();
    layout.hitTargets = [];
    const tokenPosMap = {};

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Background + Day/Night Atmosphere
    const nb = state.nightBlend;
    const bgGrad = ctx.createLinearGradient(0, 0, cw, ch);
    bgGrad.addColorStop(0, nb > 0.5 ? '#050a18' : '#0a1224');
    bgGrad.addColorStop(1, nb > 0.5 ? '#081028' : '#070d1a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cw, ch);

    const dayGlow = ctx.createRadialGradient(cw * 0.2, 0, 10, cw * 0.2, 0, cw * 0.48);
    dayGlow.addColorStop(0, `rgba(245, 158, 11, ${(0.14 * (1 - nb)).toFixed(3)})`);
    dayGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = dayGlow;
    ctx.fillRect(0, 0, cw, ch);

    const nightGlow = ctx.createRadialGradient(cw * 0.85, ch * 0.2, 10, cw * 0.85, ch * 0.2, cw * 0.52);
    nightGlow.addColorStop(0, `rgba(56, 189, 248, ${(0.18 * nb).toFixed(3)})`);
    nightGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = nightGlow;
    ctx.fillRect(0, 0, cw, ch);

    ctx.strokeStyle = nb > 0.5 ? 'rgba(99, 102, 241, 0.065)' : 'rgba(56, 189, 248, 0.05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < cw; x += 28) { ctx.moveTo(x, 0); ctx.lineTo(x, ch); }
    for (let y = 0; y < ch; y += 28) { ctx.moveTo(0, y); ctx.lineTo(cw, y); }
    ctx.stroke();

    if (nb > 0.05) {
      ambientStars.forEach((s) => {
        const alpha = nb * (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(state.animTime * 2.2 + s.twinkle)));
        ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, Math.PI * 2); ctx.fill();
      });
    }

    ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(186, 210, 245, 0.85)';
    ctx.textAlign = 'left';
    ctx.fillText('1. OPERATOREN & FIRMEN-SLA', 16, 13);
    const firstK = layout.keys[state.apiKeys[0].id];
    ctx.fillText('2. DUAL-QUEUES (↑ VERSAND / ↓ DIWASS-POLL)', Math.round(firstK.pipeLeftX), 13);
    ctx.textAlign = 'center';
    ctx.fillText('3. API-KEY (1 CALL)', Math.round(cw * 0.64), 13);
    ctx.fillText('4. DIWASS & FAN-OUT BUS', Math.round(layout.diwass.x), 13);

    const isMaint = state.activeEvent && state.activeEvent.type === 'maintenance';
    const rushOpId = state.activeEvent && state.activeEvent.type === 'rush' ? state.activeEvent.opId : null;
    const dashOffset = isMaint ? 0 : -(state.animTime * (state.isNight ? 48 : 22));
    const dPos = layout.diwass;
    const fPos = layout.fanout;

    // 2. Operator <-> API-Key Dual Cables
    state.operators.forEach((op) => {
      const p1 = layout.operators[op.id];
      const k = layout.keys[op.keyId];
      if (!p1 || !k) return;
      const mx = (p1.rightX + k.pipeLeftX) / 2;

      ctx.strokeStyle = '#a855f7';
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(p1.rightX, p1.outY);
      ctx.bezierCurveTo(mx, p1.outY, mx, k.sendY, k.pipeLeftX, k.sendY);
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.globalAlpha = 0.30;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 6]);
      ctx.lineDashOffset = -dashOffset;
      ctx.beginPath();
      ctx.moveTo(k.pipeLeftX, k.pollY);
      ctx.bezierCurveTo(mx, k.pollY, mx, p1.inY, p1.rightX, p1.inY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });

    // 3. Outbound Bus (Violet): API-Keys -> DIWASS
    state.apiKeys.forEach((key) => {
      const kp = layout.keys[key.id];
      const x0 = kp.gateX + kp.gateR;
      const y0 = kp.sendY;
      const x1 = dPos.x - dPos.r - 4;
      const y1 = dPos.y - 10;
      const mx = (x0 + x1) / 2;
      const isSending = key.activeCall && key.activeCall.direction === 'OUT';

      ctx.strokeStyle = isSending ? '#c084fc' : '#6d28d9';
      ctx.globalAlpha = isSending ? 0.35 : 0.16;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(mx, y0, mx, y1, x1, y1);
      ctx.stroke();

      ctx.globalAlpha = isSending ? 0.9 : 0.45;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = dashOffset * 1.4;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(mx, y0, mx, y1, x1, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });

    // 4. Fan-Out Return Bus (Cyan): DIWASS -> Splitter -> Lower POLL Tubes
    ctx.strokeStyle = '#38bdf8';
    ctx.globalAlpha = state.fanoutPulse > 0 ? 0.9 : 0.45;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = dashOffset * 1.5;
    ctx.beginPath();
    ctx.moveTo(dPos.x, dPos.y + dPos.r + 4);
    ctx.quadraticCurveTo(dPos.x, fPos.y, fPos.x + fPos.r, fPos.y);
    ctx.stroke();
    ctx.setLineDash([]);

    state.apiKeys.forEach((key) => {
      const kp = layout.keys[key.id];
      const pollCount = key.queue.filter((j) => j.direction === 'IN').length;
      const x0 = fPos.x - fPos.r;
      const y0 = fPos.y;
      const x1 = kp.gateX + kp.gateR;
      const y1 = kp.pollY;
      const mx = (x0 + x1) / 2;

      ctx.strokeStyle = '#38bdf8';
      ctx.globalAlpha = pollCount > 0 || state.fanoutPulse > 0 ? 0.32 : 0.14;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(mx, y0, mx, y1, x1, y1);
      ctx.stroke();

      ctx.globalAlpha = pollCount > 0 || state.fanoutPulse > 0 ? 0.85 : 0.4;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = dashOffset * 1.4;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(mx, y0, mx, y1, x1, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });

    // Fan-Out Splitter Node
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = state.fanoutPulse > 0 ? 22 : 10;
    drawHexagon(fPos.x, fPos.y, fPos.r + (state.fanoutPulse > 0 ? 3 : 0), Math.PI / 6);
    ctx.fillStyle = state.fanoutPulse > 0 ? '#0369a1' : '#0f1d38';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.lastFanoutCount ? `×${state.lastFanoutCount}` : '×N', Math.round(fPos.x), Math.round(fPos.y - 3));
    ctx.font = '700 8.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText('FAN-OUT', Math.round(fPos.x), Math.round(fPos.y + 9));
    ctx.restore();

    // 5. Operator Hubs with Per-Firm SLA Bar & Rush Aura!
    state.operators.forEach((op) => {
      const box = layout.operators[op.id];
      const key = getApiKey(op.keyId);
      const outCnt = key ? key.queue.filter((j) => j.operatorId === op.id && j.direction === 'OUT').length : 0;
      const inCnt = key ? key.queue.filter((j) => j.operatorId === op.id && j.direction === 'IN').length : 0;
      const isHover = hoveredTarget && hoveredTarget.kind === 'operator' && hoveredTarget.id === op.id;
      const isRush = op.id === rushOpId;
      const lowSla = op.sla < 40;

      ctx.save();
      if (op.pulse > 0 || isHover || isRush || lowSla) {
        ctx.shadowColor = isRush ? '#fbbf24' : lowSla ? '#ef4444' : isHover ? '#38bdf8' : op.pulseColor;
        ctx.shadowBlur = isRush ? 18 : lowSla ? 16 : isHover ? 15 : 14 * op.pulse;
      }
      drawRoundedRect(box.x, box.y, box.w, box.h, 8);
      ctx.fillStyle = isRush ? 'rgba(120, 53, 15, 0.55)' : isHover ? '#1a2b4d' : 'rgba(15, 24, 46, 0.94)';
      ctx.fill();
      ctx.lineWidth = isRush || lowSla || isHover ? 1.8 : 1.1;
      ctx.strokeStyle = isRush ? '#fbbf24' : lowSla ? '#ef4444' : isHover ? '#38bdf8' : 'rgba(52, 80, 132, 0.75)';
      ctx.stroke();
      ctx.restore();

      drawRoundedRect(box.x, box.y, 4, box.h, 3);
      ctx.fillStyle = op.color;
      ctx.fill();

      ctx.fillStyle = '#a855f7';
      ctx.beginPath(); ctx.arc(box.rightX, box.outY, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(box.rightX, box.inY, 3, 0, Math.PI * 2); ctx.fill();

      const badgeR = Math.min(10, box.h * 0.21);
      ctx.fillStyle = op.color;
      ctx.beginPath();
      ctx.arc(box.x + 16, box.y + box.h * 0.30, badgeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#070d19';
      ctx.font = `800 ${Math.max(10, Math.round(badgeR * 1.15))}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(op.id, Math.round(box.x + 16), Math.round(box.y + box.h * 0.30 + 0.5));

      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8fafc';
      ctx.font = `700 ${box.h < 44 ? 10.5 : 11.5}px "Segoe UI", system-ui, sans-serif`;
      ctx.fillText(isRush ? `🔥 ${op.name}` : op.name, Math.round(box.x + 30), Math.round(box.y + box.h * 0.28));

      ctx.textAlign = 'right';
      ctx.fillStyle = lvl('rebalance') >= 1 ? '#fde047' : '#cbd5e1';
      ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(key ? key.name : op.keyId, Math.round(box.x + box.w - 8), Math.round(box.y + box.h * 0.28));

      // Middle row: Specialization + Queue counts
      ctx.textAlign = 'left';
      ctx.fillStyle = op.specClass === 'annex' ? '#6ee7b7' : op.specClass === 'notif' ? '#fef08a' : op.specClass === 'movement' ? '#fdba74' : '#bae6fd';
      ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(op.specLabel, Math.round(box.x + 10), Math.round(box.y + box.h * 0.61));

      ctx.textAlign = 'right';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`↑${outCnt} ↓${inCnt} · ${Math.round(op.sla)}%`, Math.round(box.x + box.w - 8), Math.round(box.y + box.h * 0.61));

      // Bottom Per-Firm SLA Bar!
      const barX = box.x + 10;
      const barW = box.w - 18;
      const barY = box.y + box.h - 8;
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      drawRoundedRect(barX, barY, barW, 4, 2);
      ctx.fill();
      ctx.fillStyle = op.sla < 35 ? '#ef4444' : op.sla < 65 ? '#f59e0b' : '#10b981';
      drawRoundedRect(barX, barY, Math.max(2, barW * (op.sla / 100)), 4, 2);
      ctx.fill();

      layout.hitTargets.push({
        kind: 'operator',
        id: op.id,
        x: box.x, y: box.y, w: box.w, h: box.h,
        tooltip: `<strong>OP-${op.id} ${op.name}</strong><br>Firmen-SLA: <strong>${Math.round(op.sla)}%</strong> (0% = Kündigung!)<br>${op.specLabel} · Vol: ${op.volumeLabel} · ✓ ${op.delivered} Docs${lvl('rebalance') >= 1 ? '<br><span style="color:#38bdf8">Klicken: auf nächsten API-Key umhängen</span>' : ''}`,
      });
    });

    // 6. Dual-Track Queue Conduits + API-Key Gateways
    state.apiKeys.forEach((key) => {
      const kp = layout.keys[key.id];
      const pipeW = kp.pipeRightX - kp.pipeLeftX;
      const lh = kp.laneH;
      const sendJobs = key.queue.filter((j) => j.direction === 'OUT');
      const pollJobs = key.queue.filter((j) => j.direction === 'IN');
      const maxCap = getMaxQueueCapacity();
      const qRatio = Math.min(1, key.queue.length / maxCap);
      const qFull = key.queue.length >= maxCap;
      const qHigh = qRatio >= 0.75;

      // Full-width visual Queue Capacity Fill Bar above the dual pipes (fills 0% -> 100% up to 30!)
      const capBarY = kp.sendY - lh / 2 - 4;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      drawRoundedRect(kp.pipeLeftX + 6, capBarY, pipeW - 12, 3.5, 2);
      ctx.fill();
      if (qRatio > 0) {
        const fillCol = qFull ? '#ef4444' : qHigh ? '#f59e0b' : '#38bdf8';
        ctx.fillStyle = fillCol;
        if (qFull) {
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 10;
        }
        drawRoundedRect(kp.pipeLeftX + 6, capBarY, Math.max(4, (pipeW - 12) * qRatio), 3.5, 2);
        ctx.fill();
      }
      // Subtle 1/3 and 2/3 capacity ticks (e.g. 10 / 20 / 30)
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(kp.pipeLeftX + 6 + (pipeW - 12) * 0.333, capBarY, 1, 3.5);
      ctx.fillRect(kp.pipeLeftX + 6 + (pipeW - 12) * 0.666, capBarY, 1, 3.5);
      ctx.restore();

      const drawLane = (jobs, centerY, isSend) => {
        const yTop = centerY - lh / 2;
        const accent = isSend ? '#a855f7' : '#38bdf8';
        const laneShareRatio = Math.min(1, jobs.length / Math.max(10, maxCap * 0.55));
        const congested = qFull || qHigh || laneShareRatio >= 0.82;

        drawRoundedRect(kp.pipeLeftX, yTop, pipeW, lh, lh / 2);
        ctx.fillStyle = qFull
          ? 'rgba(127, 29, 29, 0.42)'
          : congested
          ? 'rgba(127, 29, 29, 0.28)'
          : isSend ? 'rgba(46, 16, 101, 0.32)' : 'rgba(12, 42, 74, 0.38)';
        ctx.fill();

        // Inner right-to-left visual fill glow inside the pipe proportional to queue fullness!
        const visualFill = Math.max(laneShareRatio * 0.9, qRatio * (jobs.length > 0 ? 0.92 : 0.35));
        if (visualFill > 0.04) {
          ctx.save();
          drawRoundedRect(kp.pipeLeftX + 1, yTop + 1, pipeW - 2, lh - 2, lh / 2);
          ctx.clip();
          const fillW = (pipeW - 2) * Math.min(1, visualFill);
          const grad = ctx.createLinearGradient(kp.pipeRightX - fillW, 0, kp.pipeRightX, 0);
          if (qFull) {
            grad.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
            grad.addColorStop(1, 'rgba(239, 68, 68, 0.58)');
          } else if (congested) {
            grad.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
            grad.addColorStop(1, 'rgba(239, 68, 68, 0.38)');
          } else {
            grad.addColorStop(0, isSend ? 'rgba(168, 85, 247, 0.06)' : 'rgba(56, 189, 248, 0.06)');
            grad.addColorStop(1, isSend ? 'rgba(168, 85, 247, 0.24)' : 'rgba(56, 189, 248, 0.24)');
          }
          ctx.fillStyle = grad;
          ctx.fillRect(kp.pipeRightX - 1 - fillW, yTop + 1, fillW, lh - 2);
          ctx.restore();
        }

        drawRoundedRect(kp.pipeLeftX, yTop, pipeW, lh, lh / 2);
        ctx.lineWidth = qFull ? 2.1 : congested ? 1.6 : 1.1;
        ctx.strokeStyle = qFull
          ? (Math.sin(state.animTime * 12) > 0 ? '#ef4444' : '#fca5a5')
          : congested
          ? 'rgba(239, 68, 68, 0.8)'
          : isSend ? 'rgba(168, 85, 247, 0.5)' : 'rgba(56, 189, 248, 0.55)';
        ctx.stroke();

        ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = isSend ? '#e9d5ff' : '#bae6fd';
        ctx.fillText(
          isSend ? `↑ VERSAND (${jobs.length}) →` : `← ↓ DIWASS-POLL (${jobs.length})`,
          Math.round(kp.pipeLeftX + 10),
          Math.round(isSend ? yTop - 7 : yTop + lh + 11)
        );

        // Dense wall-to-wall token packing: shows up to full maxCap (30+) visibly stuffed across the pipe!
        const usableW = Math.max(80, pipeW - 28);
        const visCount = Math.min(jobs.length, maxCap);
        const naturalStep = 26;
        let spacing = 0;
        if (visCount > 1) {
          if ((visCount - 1) * naturalStep <= usableW) {
            spacing = qHigh && visCount >= 6
              ? Math.min(34, usableW / (visCount - 1))
              : naturalStep;
          } else {
            spacing = usableW / (visCount - 1);
          }
        }
        const dense = visCount > 1 && spacing < 18.5;

        // Draw back-to-front so front-most tokens (closest to gateway) stay cleanly on top & clickable!
        for (let i = visCount - 1; i >= 0; i--) {
          const job = jobs[i];
          const tx = kp.pipeRightX - 15 - i * spacing;
          const ty = centerY;
          const pct = Math.max(0, Math.min(1, job.timeout / job.maxTimeout));
          const urgent = pct < 0.3;
          const bloat = job.type === 'notif' ? getNotifBloatMultiplier(job.docId) : 1;
          const held = key.holdNotifDay && !state.isNight && job.type === 'notif' && job.timeout > 16;
          const isHover = hoveredTarget && hoveredTarget.kind === 'job' && hoveredTarget.jobId === job.id;

          ctx.save();
          if (held) ctx.globalAlpha = 0.45;
          const mult = job.multiplier || (job.participants ? job.participants.length : 2);
          const tokenSize = isHover ? 9.5 : dense ? 6.4 : 7.8;
          const showDetail = !dense || i < 4 || isHover;
          drawDocToken(tx, ty, job.type, tokenSize, {
            urgent, pinned: job.pinned, bloat, hover: isHover,
            isUpdate: job.isUpdate,
            showKindBadge: showDetail,
            multiplier: showDetail ? mult : 0,
            label: showDetail ? job.operatorId : '',
          });

          const bw = dense ? 11 : 16;
          ctx.fillStyle = 'rgba(0,0,0,0.6)';
          ctx.fillRect(tx - bw / 2, ty + lh * 0.38, bw, 2.5);
          ctx.fillStyle = pct < 0.3 ? '#ef4444' : pct < 0.6 ? '#f59e0b' : accent;
          ctx.fillRect(tx - bw / 2, ty + lh * 0.38, bw * pct, 2.5);
          ctx.restore();

          const phaseInfo = job.phase && MOVEMENT_PHASE_LABELS[job.phase]
            ? ` · Phase: <strong>${MOVEMENT_PHASE_LABELS[job.phase].label}</strong>`
            : job.phase ? ` · ${job.phase}` : '';
          const compMult = getDocComplexityMult(mult);
          const compLabel = mult >= 4 ? 'Schwer' : mult === 3 ? 'Mittel' : 'Einfach';

          tokenPosMap[job.docId] = { x: tx, y: ty };

          const hitW = dense ? Math.max(12, spacing + 2) : 26;
          layout.hitTargets.push({
            kind: 'job',
            keyId: key.id,
            jobId: job.id,
            docId: job.docId,
            x: tx - hitW / 2, y: ty - lh / 2, w: hitW, h: lh,
            tooltip: `<strong>${job.docId}</strong> · ${job.isUpdate ? '<span style="color:#38bdf8">↻ UPDATE</span>' : '<span style="color:#4ade80">+ NEU</span>'}${phaseInfo}<br>Beteiligte: <strong>×${mult} (${compLabel}, ×${compMult.toFixed(2)} Dauer)</strong> · OP-${job.operatorId}${bloat > 1.05 ? ` · 🐘×${bloat.toFixed(1)}` : ''}<br>Timeout: <strong>${Math.ceil(job.timeout)}s</strong><br><span style="color:#38bdf8">Linksklick: Vorziehen 📌</span> · <span style="color:#fca5a5">Rechtsklick: Drop (-${DOC_DROP_SLA_PENALTY}% SLA)</span>`,
          });
        }

        if (jobs.length > visCount) {
          ctx.fillStyle = '#fca5a5';
          ctx.font = '800 9px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`+${jobs.length - visCount}`, kp.pipeLeftX + 6, centerY + 3);
        }
      };

      drawLane(sendJobs, kp.sendY, true);
      drawLane(pollJobs, kp.pollY, false);

      // API-Key Radial Gateway & Queue Capacity Status
      const call = key.activeCall;
      const stalled = !!(call && call.stalled);
      const willTimeout = !!(call && call.duration > call.actionTimeoutSec);
      const dirColor = !call ? '#f59e0b' : call.direction === 'OUT' ? '#c084fc' : '#38bdf8';
      const isGateHover = hoveredTarget && hoveredTarget.kind === 'gate' && hoveredTarget.keyId === key.id;

      // Total queue capacity counter above the dual pipes
      ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = qFull ? '#fca5a5' : qHigh ? '#fde047' : '#cbd5e1';
      ctx.fillText(
        qFull
          ? `🚨 VOLL ${key.queue.length}/${maxCap} · OVERFLOW IN ${Math.max(0.1, 4 - (key.overflowTimer || 0)).toFixed(1)}s!`
          : `KAPAZITÄT: ${key.queue.length}/${maxCap}`,
        Math.round(kp.pipeRightX),
        Math.round(kp.sendY - lh / 2 - 7)
      );

      ctx.save();
      ctx.shadowColor = stalled || qFull ? '#ef4444' : key.dedupPulse > 0 ? '#38bdf8' : dirColor;
      ctx.shadowBlur = stalled || qFull ? 22 : isGateHover ? 20 : 12;
      ctx.beginPath();
      ctx.arc(kp.gateX, kp.cy, kp.gateR, 0, Math.PI * 2);
      ctx.fillStyle = stalled || qFull ? '#2c0f16' : '#0f1b34';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = stalled || qFull ? '#ef4444' : dirColor;
      ctx.stroke();
      ctx.restore();

      if (call) {
        const pct = Math.min(1, call.elapsed / call.duration);
        ctx.beginPath();
        ctx.arc(kp.gateX, kp.cy, kp.gateR + 4.5, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.strokeStyle = stalled || willTimeout ? '#ef4444' : DOC_TYPES[call.type].color;
        ctx.stroke();

        drawDocToken(kp.gateX, kp.cy - 1, call.type, kp.gateR * 0.34, {
          urgent: stalled || willTimeout, bloat: call.bloatMult || 1, isUpdate: call.isUpdate,
          label: call.dedupTargets && call.dedupTargets.length > 1 ? `×${call.dedupTargets.length}` : call.operatorId,
        });

        const remSim = Math.max(0, call.simTotal * (1 - pct));
        ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        if (stalled) {
          ctx.fillStyle = '#fecaca';
          ctx.fillText('⚡ KLICK KICK!', Math.round(kp.gateX), Math.round(kp.cy + kp.gateR + 16));
        } else if (willTimeout) {
          ctx.fillStyle = '#fecaca';
          ctx.fillText(`⚠️ >TIMEOUT (${formatSimTimer(remSim)})`, Math.round(kp.gateX), Math.round(kp.cy + kp.gateR + 16));
        } else {
          ctx.fillStyle = dirColor;
          ctx.fillText(`${call.direction === 'OUT' ? '↑SEND' : '↓POLL'} ${formatSimTimer(remSim)}`, Math.round(kp.gateX), Math.round(kp.cy + kp.gateR + 16));
        }
      } else {
        ctx.font = `${Math.round(kp.gateR * 0.8)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isMaint ? '🔧' : '🔑', Math.round(kp.gateX), Math.round(kp.cy + 1));
        ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = isMaint ? '#fde047' : '#94a3b8';
        ctx.fillText(isMaint ? 'WARTUNG' : 'IDLE', Math.round(kp.gateX), Math.round(kp.cy + kp.gateR + 15));
      }

      ctx.font = '800 11px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText(key.name, Math.round(kp.gateX), Math.round(kp.cy - kp.gateR - 10));

      layout.hitTargets.push({
        kind: 'gate',
        keyId: key.id,
        x: kp.gateX - kp.gateR - 8, y: kp.cy - kp.gateR - 8,
        w: (kp.gateR + 8) * 2, h: (kp.gateR + 8) * 2,
        tooltip: call
          ? `<strong>${key.name}</strong> · ${call.direction === 'OUT' ? '↑ VERSAND' : '↓ POLL'} ${call.docId}${call.isUpdate ? ' (↻UPD)' : ''}<br>${willTimeout ? '<span style="color:#fca5a5">⚠️ Dauert länger als Action-Timeout → 504 Re-Queue!</span><br>' : ''}${stalled ? '<span style="color:#fca5a5">🧊 5-MIN HÄNGER! Linksklick: Kick!</span><br>' : ''}<span style="color:#fca5a5">Rechtsklick: Call abbrechen &amp; droppen (-${DOC_DROP_SLA_PENALTY}% SLA)</span>`
          : `<strong>${key.name}</strong> · ${isMaint ? 'Wartungsfenster aktiv' : `Bereit (${key.mode}) · Queue ${key.queue.length}/${maxCap}`}`,
      });
    });

    // 7. EU DIWASS 12-STAR REACTOR
    const mismatch = state.localSchemaMinor < state.euSchemaMinor;
    const announced = state.announcedSchemaMinor !== null;
    const dr = dPos.r + (state.diwassPulse > 0 ? Math.sin(state.diwassPulse * Math.PI) * 5 : 0);

    ctx.save();
    ctx.beginPath();
    ctx.arc(dPos.x, dPos.y, dr + 11, 0, Math.PI * 2);
    ctx.lineWidth = mismatch || isMaint || announced ? 3.2 : 1.8;
    ctx.setLineDash(mismatch || isMaint || announced ? [8, 6] : [14, 6]);
    ctx.lineDashOffset = state.animTime * (mismatch ? 45 : announced ? 30 : 15);
    ctx.strokeStyle = isMaint ? '#f59e0b' : mismatch ? '#ef4444' : announced ? '#fbbf24' : 'rgba(56, 189, 248, 0.55)';
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.shadowColor = isMaint ? '#f59e0b' : mismatch ? '#ef4444' : announced ? '#fbbf24' : state.diwassPulse > 0 ? '#fbbf24' : '#2563eb';
    ctx.shadowBlur = mismatch || isMaint || announced ? 26 : 20;
    const coreGrad = ctx.createRadialGradient(dPos.x - dr * 0.2, dPos.y - dr * 0.2, 5, dPos.x, dPos.y, dr);
    coreGrad.addColorStop(0, isMaint ? '#92400e' : mismatch ? '#991b1b' : '#2563eb');
    coreGrad.addColorStop(0.7, isMaint ? '#451a03' : mismatch ? '#450a0a' : '#1e3a8a');
    coreGrad.addColorStop(1, '#0b1429');
    ctx.beginPath();
    ctx.arc(dPos.x, dPos.y, dr, 0, Math.PI * 2);
    ctx.fillStyle = coreGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isMaint ? '#fbbf24' : mismatch ? '#fca5a5' : announced ? '#fde047' : '#60a5fa';
    ctx.stroke();
    ctx.restore();

    const starOrbit = dr * 0.72;
    const starSpeed = isMaint ? 0 : state.isNight ? 0.9 : 0.22;
    for (let i = 0; i < 12; i++) {
      const a = state.animTime * starSpeed + (i * Math.PI * 2) / 12;
      drawStar(dPos.x + Math.cos(a) * starOrbit, dPos.y + Math.sin(a) * starOrbit, 4.4, 2.0, 5);
      ctx.fillStyle = mismatch ? '#fca5a5' : '#fbbf24';
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(isMaint ? '🔧 WARTUNG' : 'DIWASS', Math.round(dPos.x), Math.round(dPos.y - 7));
    ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = isMaint ? '#fef08a' : mismatch ? '#fecaca' : announced ? '#fef08a' : '#e0f2fe';
    ctx.fillText(
      isMaint
        ? `${Math.ceil(state.activeEvent.remaining)}s`
        : announced
        ? `v2.${state.announcedSchemaMinor} IN ${Math.max(1, Math.ceil(state.schemaSwitchIn))}s`
        : `XSD v2.${state.euSchemaMinor}${mismatch ? '!' : ''}`,
      Math.round(dPos.x),
      Math.round(dPos.y + 9)
    );

    ctx.fillStyle = state.isNight ? '#7dd3fc' : '#fde047';
    ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(state.isNight ? `🌙 BATCH ×${getLatencyMultiplier().toFixed(2)}` : '☀️ LAG ×2.0', Math.round(dPos.x), Math.round(dPos.y - dr - 20));

    // 8. Live Physical Highway, Phase Trucks, 20-Wagon Rail Track & Hover Sync Lines!
    renderLogisticsBand(tokenPosMap);

    // 9. FX Layer
    fx.rings.forEach((r) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = r.color; ctx.globalAlpha = Math.max(0, 1 - r.t); ctx.lineWidth = 3 * (1 - r.t);
      ctx.stroke(); ctx.restore();
    });
    fx.bolts.forEach((b) => {
      ctx.save();
      ctx.strokeStyle = b.color; ctx.shadowColor = b.color; ctx.shadowBlur = 14;
      ctx.lineWidth = 2.6 * (1 - b.t * 0.6); ctx.globalAlpha = 1 - b.t;
      ctx.beginPath();
      b.pts.forEach((pt, idx) => { if (idx === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
      ctx.stroke(); ctx.restore();
    });
    fx.packets.forEach((p) => {
      if (p.cx === undefined) return;
      if (p.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = p.color; ctx.lineWidth = p.size * 0.85; ctx.lineCap = 'round'; ctx.globalAlpha = 0.38;
        ctx.beginPath();
        p.trail.forEach((pt, idx) => { if (idx === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
        ctx.stroke(); ctx.restore();
      }
      drawDocToken(p.cx, p.cy, p.type, p.size, { urgent: p.color === '#ef4444', isUpdate: p.isUpdate });
    });
    fx.sparks.forEach((s) => {
      ctx.save(); ctx.globalAlpha = 1 - s.t; ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    fx.floats.forEach((f) => {
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.pow(f.t, 1.8));
      ctx.font = '800 10.5px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#050a14'; ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });

    ctx.restore();
  }

  // ==================== RESPONSIVE IN-PLACE HTML RENDERING ====================
  function renderUI() {
    renderHud();
    renderOnboardingCard();
    renderEventPill();
    renderKeyControlsBar();
    renderNotificationsStrip();
    renderLogStrip();
    renderUpgradesInPlace();
  }

  function renderHud() {
    document.getElementById('day-icon').textContent = state.isNight ? '🌙' : '☀️';
    document.getElementById('day-label').textContent = `TAG ${state.dayCount} · ${formatClock(state.timeOfDay)}`;
    document.getElementById('phase-badge').textContent = state.isNight
      ? `NACHT: TURBO (×${getLatencyMultiplier().toFixed(2)})`
      : 'TAG: LANGSAM (×2.0)';

    const schemaCard = document.getElementById('schema-card');
    const mismatch = state.localSchemaMinor < state.euSchemaMinor;
    const announced = state.announcedSchemaMinor !== null;
    const patching = !!state.schemaPatching;
    const targetMinor = Math.max(state.euSchemaMinor, state.announcedSchemaMinor || state.euSchemaMinor);
    const needsPatch = state.localSchemaMinor < targetMinor;

    schemaCard.classList.toggle('mismatch', mismatch);
    schemaCard.classList.toggle('announced', !mismatch && announced && needsPatch && !patching);
    schemaCard.classList.toggle('patching', patching);

    const schemaLabel = document.getElementById('schema-label');
    schemaLabel.textContent = announced
      ? `EU → v2.${state.announcedSchemaMinor} IN ${Math.max(1, Math.ceil(state.schemaSwitchIn))}s`
      : 'EU SCHEMA';

    document.getElementById('eu-schema').textContent = `v2.${state.euSchemaMinor}`;
    const localEl = document.getElementById('local-schema');
    localEl.textContent = state.localSchemaMinor > state.euSchemaMinor
      ? `v2.${state.localSchemaMinor} ✓`
      : `v2.${state.localSchemaMinor}`;
    localEl.className = mismatch ? 'schema-bad' : 'schema-ok';

    const patchBar = document.getElementById('schema-patch-bar');
    const patchFill = document.getElementById('schema-patch-fill');
    if (patching) {
      patchBar.classList.remove('hidden');
      patchFill.style.width = `${Math.min(100, (state.schemaPatching.elapsed / state.schemaPatching.duration) * 100).toFixed(1)}%`;
    } else {
      patchBar.classList.add('hidden');
    }

    const patchBtn = document.getElementById('btn-patch-schema');
    patchBtn.classList.toggle('hidden', !needsPatch && !patching);
    patchBtn.classList.toggle('prepatch', !mismatch && announced && !patching);
    patchBtn.disabled = patching;
    if (patching) {
      const rem = Math.max(0.1, state.schemaPatching.duration - state.schemaPatching.elapsed);
      patchBtn.textContent = `⏳ ${rem.toFixed(1)}s`;
    } else {
      const pCost = getSchemaPatchCost();
      const costTxt = pCost === 0 ? '€0' : state.money >= pCost ? `€${pCost}` : '€0';
      patchBtn.textContent = `PATCH ${costTxt} (5s)`;
    }

    document.getElementById('game-version').textContent = GAME_VERSION;
    document.getElementById('hud-money').textContent = `€ ${state.money}`;
    const budgetCard = document.getElementById('budget-card');
    if (budgetCard) budgetCard.classList.toggle('earn-pop', state.budgetPopTimer > 0);
    document.getElementById('hud-delivered').textContent = state.delivered;
    document.getElementById('hud-dedup').textContent = `⚡${state.dedupSaved}`;
    document.getElementById('hud-timeouts').textContent = state.timeouts;

    const pVal = getEndgamePressure();
    const pEl = document.getElementById('hud-pressure');
    pEl.textContent = `×${pVal.toFixed(2)}`;
    pEl.classList.toggle('extreme', pVal >= 2.0);

    document.getElementById('op-count').textContent = state.operators.length;
    document.getElementById('next-op-hint').textContent = state.pendingOnboarding
      ? 'WAHL!'
      : state.nextIncomingIndex < INCOMING_OPERATORS.length
      ? `+1 in ${Math.max(1, Math.ceil(state.nextOperatorIn))}s`
      : 'MAX';

    const minSla = Math.round(getMinFirmSla());
    document.getElementById('hud-sla-text').textContent = `${minSla}%`;
    const slaBar = document.getElementById('hud-sla-bar');
    slaBar.style.width = `${minSla}%`;
    slaBar.className = 'bar-fill sla-fill' + (minSla < 35 ? ' crit' : minSla < 65 ? ' warn' : '');

    const banner = document.getElementById('alert-banner');
    if (state.alertTimer > 0 && state.alertMsg) {
      banner.classList.remove('hidden');
      banner.classList.toggle('info', state.alertType === 'info');
      document.getElementById('alert-text').textContent = state.alertMsg;
    } else {
      banner.classList.add('hidden');
    }

    const hint = document.getElementById('rebalance-hint');
    if (lvl('rebalance') >= 1) {
      hint.textContent = '🔀 Firma anklicken = Umhängen';
      hint.classList.add('unlocked');
    } else {
      hint.textContent = '🔒 Key-Control Lv.1';
      hint.classList.remove('unlocked');
    }

    const pauseBtn = document.getElementById('btn-pause');
    pauseBtn.textContent = state.paused ? '▶' : '⏸';
    pauseBtn.classList.toggle('active', state.paused);
    const speedBtn = document.getElementById('btn-speed');
    speedBtn.textContent = `${state.speed}×`;
    speedBtn.classList.toggle('active', state.speed > 1);
  }

  function renderOnboardingCard() {
    const card = document.getElementById('onboarding-card');
    if (!state.pendingOnboarding) {
      card.classList.add('hidden');
      lastSigs.onb = '';
      return;
    }
    card.classList.remove('hidden');
    const { tpl, remaining } = state.pendingOnboarding;
    document.getElementById('onb-timer').textContent = `${Math.max(1, Math.ceil(remaining))}s`;

    const sig = `${tpl.id}:${state.apiKeys.map((k) => k.id + ':' + state.operators.filter((o) => o.keyId === k.id).length).join(',')}`;
    if (sig === lastSigs.onb) return;
    lastSigs.onb = sig;

    document.getElementById('onb-title').textContent = `OP-${tpl.id} ${tpl.name}`;
    document.getElementById('onb-meta').textContent = `${tpl.specLabel} · Vol: ${tpl.volumeLabel} · +€${tpl.bonus} Bonus`;
    document.getElementById('onb-actions').innerHTML = state.apiKeys
      .map((k) => {
        const cnt = state.operators.filter((o) => o.keyId === k.id).length;
        return `<button class="onb-key-btn" data-action="onboard" data-key="${k.id}">🔑 ${k.name} (${cnt} OPs)</button>`;
      })
      .join('');
  }

  function renderEventPill() {
    const trainBanner = document.getElementById('train-alarm-banner');
    if (trainBanner) {
      if (state.activeTrain) {
        trainBanner.classList.remove('hidden');
        const tr = state.activeTrain;
        const op = getOperator(tr.opId);
        const txt = tr.warningSec > 0
          ? `🚨 ZUG-ALARM! GÜTERZUG #${tr.trainId} (${op ? op.name : ''}) — ${tr.wagons}× ANNEX VII ROLLT IN ${Math.ceil(tr.warningSec)}s EIN!`
          : `🚂 GÜTERZUG #${tr.trainId} AUF GLEIS 1 — ${tr.spawnedCreate}/${tr.wagons} ANLAGEN · ${tr.spawnedUpdate}/${tr.wagons} UPDATES!`;
        document.getElementById('train-alarm-text').textContent = txt;
      } else {
        trainBanner.classList.add('hidden');
      }
    }

    const pill = document.getElementById('event-pill');
    const ev = state.activeEvent;
    if (!ev || ev.type === 'train') {
      pill.classList.add('hidden');
      return;
    }
    pill.classList.remove('hidden', 'audit', 'rush', 'train');
    const sec = Math.max(1, Math.ceil(ev.remaining));
    if (ev.type === 'maintenance') {
      document.getElementById('event-pill-icon').textContent = '🔧';
      document.getElementById('event-pill-title').textContent = 'DIWASS WARTUNGSFENSTER';
      document.getElementById('event-pill-sub').textContent = `Calls pausiert · noch ${sec}s`;
    } else if (ev.type === 'rush') {
      pill.classList.add('rush');
      const op = getOperator(ev.opId);
      document.getElementById('event-pill-icon').textContent = '📦';
      document.getElementById('event-pill-title').textContent = `QUARTALSENDE: OP-${ev.opId} ${op ? op.name : ''}`;
      document.getElementById('event-pill-sub').textContent = `2× Dokument-Menge · noch ${sec}s`;
    } else {
      pill.classList.add('audit');
      document.getElementById('event-pill-icon').textContent = '🕵️';
      document.getElementById('event-pill-title').textContent = `EU-AUDIT: ${ev.progress}/${ev.goal} DOCS OHNE TIMEOUT`;
      document.getElementById('event-pill-sub').textContent = `Belohnung: +€160 & +10% SLA · noch ${sec}s`;
    }
  }

  function renderKeyControlsBar() {
    const splitCost = getSplitKeyCost();
    const canAffordSplit = state.money >= splitCost;
    const sig = state.apiKeys
      .map((k) => {
        const ops = state.operators.filter((o) => o.keyId === k.id).map((o) => o.id).join(',');
        const outC = k.queue.filter((j) => j.direction === 'OUT').length;
        const inC = k.queue.filter((j) => j.direction === 'IN').length;
        const st = k.activeCall && k.activeCall.stalled ? 1 : 0;
        return `${k.id}|${ops}|${outC}|${inC}|${k.mode}|${k.holdNotifDay}|${st}|${canAffordSplit}|${lvl('fastlane')}|${lvl('nightbatch')}|${splitCost}`;
      })
      .join(';');
    if (sig === lastSigs.keys) return;
    lastSigs.keys = sig;

    const bar = document.getElementById('key-controls-bar');
    bar.innerHTML = state.apiKeys
      .map((key) => {
        const ops = state.operators.filter((o) => o.keyId === key.id).map((o) => o.id);
        const outC = key.queue.filter((j) => j.direction === 'OUT').length;
        const inC = key.queue.filter((j) => j.direction === 'IN').length;
        const stalled = !!(key.activeCall && key.activeCall.stalled);
        const canSplit = ops.length >= 2 && state.apiKeys.length < MAX_API_KEYS;
        const splitBtn = canSplit
          ? `<button class="btn-split-key" data-action="split" data-key="${key.id}" ${!canAffordSplit ? 'disabled' : ''}>✂️€${splitCost}</button>`
          : '';
        const kickBtn = stalled
          ? `<button class="btn-kick-mini" data-action="kick" data-key="${key.id}">⚡KICK</button>`
          : '';

        return `
          <div class="key-ctrl-row ${stalled ? 'stalled' : ''}">
            <div class="key-ctrl-left">
              <span class="key-ctrl-name">${key.name}</span>
              <span class="key-ctrl-ops">[${ops.join(',')}] ↑${outC} ↓${inC}</span>
            </div>
            <div class="key-modes">
              ${kickBtn}
              ${splitBtn}
              <button class="mode-btn ${key.mode === 'FIFO' ? 'active' : ''}" data-action="mode" data-key="${key.id}" data-mode="FIFO">FIFO</button>
              <button class="mode-btn ${key.mode === 'SEND' ? 'active' : ''}" data-action="mode" data-key="${key.id}" data-mode="SEND">↑SEND</button>
              <button class="mode-btn ${key.mode === 'POLL' ? 'active' : ''}" data-action="mode" data-key="${key.id}" data-mode="POLL">↓POLL</button>
              <button class="mode-btn ${key.mode === 'ANNEX' ? 'active' : ''}" data-action="mode" data-key="${key.id}" data-mode="ANNEX" ${lvl('fastlane') >= 1 ? '' : 'disabled'}>A7</button>
              <button class="mode-btn ${key.mode === 'URGENT' ? 'active' : ''}" data-action="mode" data-key="${key.id}" data-mode="URGENT">URG</button>
              <button class="mode-btn ${key.holdNotifDay ? 'active' : ''}" data-action="hold" data-key="${key.id}" ${lvl('nightbatch') >= 1 ? '' : 'disabled'}>🌙</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderNotificationsStrip() {
    const actionTimeout = getActionTimeoutSec();
    const timeoutSimStr = formatSimTimer(getActionTimeoutSimSec());
    const closeCost = getCloseNotifCost();
    const canAfford = state.money >= closeCost;
    const activeNotifs = state.notifications.filter((n) => !n.closed);
    document.getElementById('notif-count').textContent = `${activeNotifs.length} (Max ${timeoutSimStr})`;

    const sig = state.notifications
      .slice(0, 6)
      .map((n) => `${n.docId}|${n.movementsCount}|${n.active}|${n.closed}|${n.status}|${canAfford}|${actionTimeout}|${closeCost}|${state.isNight}`)
      .join(';');
    if (sig === lastSigs.notifs) return;
    lastSigs.notifs = sig;

    const el = document.getElementById('notifications-list');
    if (state.notifications.length === 0) {
      el.innerHTML = '<div class="empty-msg">Noch keine aktiven Notifizierungen…</div>';
      return;
    }
    el.innerHTML = state.notifications
      .slice(0, 6)
      .map((n) => {
        const bloat = getNotifBloatMultiplier(n.docId);
        const estDur = getEstimatedNotifDuration(n.docId);
        const ratio = estDur / actionTimeout;
        const pct = Math.min(100, Math.round(ratio * 100));
        const overTimeout = !n.closed && ratio > 1.0;
        const nearTimeout = !n.closed && !overTimeout && ratio > 0.72;
        const cls = n.closed ? 'archived' : overTimeout ? 'critical' : nearTimeout ? 'warn' : '';
        const estSimStr = formatSimTimer(Math.round(DOC_TYPES.notif.simSeconds * (state.isNight ? 0.35 : 1.0) * bloat * getDocSpeedMultiplier('notif')));

        let rightCtrl = `<span>${n.status}</span>`;
        if (!n.closed) {
          const archBtn = n.active
            ? `<button class="btn-archive" data-action="archive" data-notif="${n.docId}" ${canAfford ? '' : 'disabled'} title="Sauber abschließen (+5% SLA, €${closeCost})">🗄️ €${closeCost}</button>`
            : '';
          const dropBtn = `<button class="btn-drop" data-action="dropNotif" data-notif="${n.docId}" title="Bewusst aus allen Queues werfen (-${NOTIF_DROP_SLA_PENALTY}% SLA je Beteiligtem)">🚫 Drop</button>`;
          rightCtrl = `<div class="notif-actions">${archBtn}${dropBtn}</div>`;
        }

        return `
          <div class="notif-row ${cls}">
            <div class="notif-row-top">
              <span>${n.docId} · ${n.movementsCount} MOV</span>
              <span class="notif-bloat-tag">${overTimeout ? '🔥 ' : '🐘 '}~${estSimStr} (×${bloat.toFixed(1)})</span>
            </div>
            <div class="bloat-bar"><div class="bloat-fill ${overTimeout ? 'crit' : ''}" style="width:${pct}%"></div></div>
            <div class="notif-row-sub">
              <span>OP: ${n.participants.join(', ')}</span>
              ${rightCtrl}
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderLogStrip() {
    const el = document.getElementById('event-log');
    if (!el) return;
    const sig = state.logs.slice(0, 10).map((l) => l.time + l.text).join('|');
    if (sig === lastSigs.log) return;
    lastSigs.log = sig;
    el.innerHTML = state.logs
      .slice(0, 10)
      .map((l) => `<div class="log-entry ${l.level}">[${l.time}] ${l.text}</div>`)
      .join('');
  }

  // Zero-DOM-churn upgrade cards! Built once per tab switch, then updated in place -> instant clicks!
  function renderUpgradesInPlace() {
    document.getElementById('tab-central').classList.toggle('active', activeDockTab === 'central');
    document.getElementById('tab-docs').classList.toggle('active', activeDockTab === 'docs');

    const list = activeDockTab === 'central' ? CENTRAL_UPGRADES : DOC_SKILLS;
    const grid = document.getElementById('upgrades-grid');

    if (renderedDockTab !== activeDockTab) {
      renderedDockTab = activeDockTab;
      grid.innerHTML = list
        .map(
          (u) => `
          <button class="upgrade-btn ${u.docClass || ''}" data-action="upgrade" data-upg="${u.id}">
            <div class="upg-top">
              <span class="upg-name">${u.name}</span>
              <span class="upg-cost"></span>
            </div>
            <div class="lvl-pips"></div>
            <div class="upg-desc"></div>
            <div class="train-bar hidden"><div class="train-fill" style="width:0%"></div></div>
          </button>`
        )
        .join('');
    }

    list.forEach((u) => {
      const btn = grid.querySelector(`[data-upg="${u.id}"]`);
      if (!btn) return;
      const cur = lvl(u.id);
      const max = u.costs.length;
      const maxed = cur >= max;
      const tr = state.training[u.id];
      const cost = maxed ? 0 : u.costs[cur];
      const disabled = maxed || !!tr || state.money < cost;

      btn.disabled = disabled;
      btn.classList.toggle('maxed', maxed);
      btn.classList.toggle('training', !!tr);

      const costEl = btn.querySelector('.upg-cost');
      if (tr) {
        const rem = Math.max(1, Math.ceil(tr.duration - tr.elapsed));
        costEl.textContent = `⏳ ${rem}s`;
      } else {
        costEl.textContent = maxed ? '★ MAX' : `€${cost}`;
      }

      const pipsEl = btn.querySelector('.lvl-pips');
      const pipsSig = `${cur}/${max}`;
      if (pipsEl.dataset.sig !== pipsSig) {
        pipsEl.dataset.sig = pipsSig;
        pipsEl.innerHTML =
          Array.from({ length: max }, (_, idx) => `<span class="pip ${idx < cur ? 'filled' : ''}"></span>`).join('') +
          `<span class="lvl-text">Lv.${cur}/${max}</span>`;
      }

      const descEl = btn.querySelector('.upg-desc');
      const descText = tr
        ? `Implementiere Lv.${tr.targetLvl}… (${Math.round((tr.elapsed / tr.duration) * 100)}%)`
        : maxed
        ? u.descs[max - 1]
        : `${u.descs[cur]} (${u.trainSecs[cur]}s)`;
      if (descEl.textContent !== descText) descEl.textContent = descText;

      const trainBar = btn.querySelector('.train-bar');
      const trainFill = btn.querySelector('.train-fill');
      if (tr) {
        trainBar.classList.remove('hidden');
        trainFill.style.width = `${Math.min(100, (tr.elapsed / tr.duration) * 100).toFixed(1)}%`;
      } else {
        trainBar.classList.add('hidden');
      }
    });
  }

  function showGameOver() {
    document.getElementById('gameover-title').textContent = state.gameOverTitle || '💥 COMPLIANCE-KOLLAPS!';
    document.getElementById('gameover-reason').textContent = state.gameOverReason || 'Die Queues sind übergelaufen.';
    document.getElementById('gameover-stats').innerHTML = `
      <div class="stat-box"><div class="val">Tag ${state.dayCount}</div><div class="lbl">Überlebt</div></div>
      <div class="stat-box"><div class="val">${state.delivered}</div><div class="lbl">Zugestellt</div></div>
      <div class="stat-box"><div class="val">⚡${state.dedupSaved}</div><div class="lbl">Dedup gespart</div></div>
      <div class="stat-box"><div class="val">${state.timeouts}</div><div class="lbl">Timeouts</div></div>
    `;
    document.getElementById('gameover-overlay').classList.remove('hidden');
  }

  // ==================== CANVAS INTERACTION ====================
  function findHitTarget(x, y) {
    for (let i = layout.hitTargets.length - 1; i >= 0; i--) {
      const t = layout.hitTargets[i];
      if (x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) return t;
    }
    return null;
  }

  function updateTooltip() {
    const tip = document.getElementById('canvas-tooltip');
    if (!hoveredTarget || !hoveredTarget.tooltip) {
      tip.classList.add('hidden');
      canvas.style.cursor = 'default';
      return;
    }
    canvas.style.cursor =
      hoveredTarget.kind === 'job' ||
      (hoveredTarget.kind === 'gate' && getApiKey(hoveredTarget.keyId)?.activeCall?.stalled) ||
      (hoveredTarget.kind === 'operator' && lvl('rebalance') >= 1)
        ? 'pointer'
        : 'default';

    tip.innerHTML = hoveredTarget.tooltip;
    tip.classList.remove('hidden');
    tip.style.left = `${Math.min(cw - 255, Math.max(10, mousePos.x + 14))}px`;
    tip.style.top = `${Math.min(ch - 92, Math.max(10, mousePos.y - 12))}px`;
  }

  function bindEvents() {
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mousePos.x = e.clientX - rect.left;
      mousePos.y = e.clientY - rect.top;
      hoveredTarget = findHitTarget(mousePos.x, mousePos.y);
      updateTooltip();
    });

    canvas.addEventListener('mouseleave', () => {
      hoveredTarget = null;
      document.getElementById('canvas-tooltip').classList.add('hidden');
    });

    canvas.addEventListener('click', (e) => {
      if (!state.running || state.gameOver) return;
      const rect = canvas.getBoundingClientRect();
      const hit = findHitTarget(e.clientX - rect.left, e.clientY - rect.top);
      if (!hit) return;

      if (hit.kind === 'job') prioritizeJob(hit.keyId, hit.jobId);
      else if (hit.kind === 'gate') kickStalledCall(hit.keyId, false);
      else if (hit.kind === 'operator') reassignOperatorKey(hit.id);
    });

    // Right-click a queued document OR an active running call on Canvas to DROP it (-10% firm SLA)!
    canvas.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (!state.running || state.gameOver) return;
      const rect = canvas.getBoundingClientRect();
      const hit = findHitTarget(e.clientX - rect.left, e.clientY - rect.top);
      if (hit && hit.kind === 'job') {
        dropSingleJob(hit.keyId, hit.jobId);
      } else if (hit && hit.kind === 'gate') {
        dropActiveCall(hit.keyId);
      }
    });

    document.querySelectorAll('.dock-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDockTab = btn.dataset.tab;
        renderUpgradesInPlace();
      });
    });

    document.getElementById('btn-start-game').addEventListener('click', () => {
      document.getElementById('modal-overlay').classList.add('hidden');
      if (!state.running) {
        state.running = true;
        state.paused = false;
        addLog('🚀 Leitstelle aktiv! Achte auf die Firmen-SLA links & Implementierungszeiten unten.', 'good');
        createOutboundDocument('annex', { senderId: 'A', participants: ['A', 'B'] });
        createOutboundDocument('notif', { senderId: 'C', participants: ['A', 'B', 'C', 'D'] });
        renderUI();
      } else {
        state.paused = false;
        renderUI();
      }
    });

    document.getElementById('btn-help').addEventListener('click', () => {
      state.paused = true;
      document.getElementById('modal-overlay').classList.remove('hidden');
      renderUI();
    });

    document.getElementById('btn-sound').addEventListener('click', (e) => {
      soundEnabled = !soundEnabled;
      e.currentTarget.textContent = soundEnabled ? '🔊' : '🔇';
      e.currentTarget.classList.toggle('active', soundEnabled);
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      if (!state.running || state.gameOver) return;
      state.paused = !state.paused;
      renderUI();
    });

    document.getElementById('btn-speed').addEventListener('click', () => {
      state.speed = state.speed === 1 ? 2 : 1;
      renderUI();
    });

    document.getElementById('btn-patch-schema').addEventListener('click', patchLocalSchema);

    const restartGame = () => {
      document.getElementById('gameover-overlay').classList.add('hidden');
      document.getElementById('modal-overlay').classList.add('hidden');
      document.body.classList.remove('phase-night');
      document.body.classList.add('phase-day');
      state = createInitialState();
      resetFx();
      lastSigs = { keys: '', notifs: '', log: '', onb: '' };
      renderedDockTab = null;
      state.running = true;
      computeLayout();
      addLog('🚀 Neue Schicht gestartet! Viel Erfolg gegen DIWASS!', 'good');
      createOutboundDocument('annex', { senderId: 'A', participants: ['A', 'B'] });
      createOutboundDocument('notif', { senderId: 'C', participants: ['A', 'B', 'C', 'D'] });
      renderUI();
    };

    document.getElementById('btn-restart').addEventListener('click', restartGame);
    document.getElementById('btn-play-again').addEventListener('click', restartGame);

    document.getElementById('app').addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'kick') kickStalledCall(target.dataset.key, false);
      else if (action === 'mode') setKeyMode(target.dataset.key, target.dataset.mode);
      else if (action === 'hold') toggleHoldNotif(target.dataset.key);
      else if (action === 'upgrade') startUpgradeTraining(target.dataset.upg);
      else if (action === 'archive') closeNotification(target.dataset.notif);
      else if (action === 'dropNotif') dropNotification(target.dataset.notif);
      else if (action === 'split') splitApiKey(target.dataset.key);
      else if (action === 'onboard') acceptFirmOnKey(target.dataset.key);
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && state.running && !state.gameOver) {
        e.preventDefault();
        state.paused = !state.paused;
        renderUI();
      }
    });

    window.addEventListener('resize', resizeCanvas);
  }

  // ==================== MAIN 60 FPS LOOP ====================
  function loop(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    const dt = Math.min(0.1, (ts - lastFrameTs) / 1000);
    lastFrameTs = ts;

    stepSimulation(dt);
    renderCanvas();

    uiAccum += dt;
    if (uiAccum >= 0.14) {
      uiAccum = 0;
      renderUI();
    }

    requestAnimationFrame(loop);
  }

  // ==================== BOOT ====================
  canvas = document.getElementById('flow-canvas');
  ctx = canvas.getContext('2d');
  state = createInitialState();
  resizeCanvas();
  bindEvents();
  renderUI();
  renderCanvas();
  requestAnimationFrame(loop);
})();
