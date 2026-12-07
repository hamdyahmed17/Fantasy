// ==========================================================================
// PITCHCRAFT — HAUTE FOOTBALL & FANTASY ARCHITECTURE
// Creative Direction: Apple Minimalism × Elite European Football Branding
// ==========================================================================

let footballers = [];
let managers = [];
const MAX_SQUAD_CAPACITY = 15;
const MIN_SQUAD_CAPACITY = 11;
const DEFAULT_FORMATION = "4-3-3";
const INITIAL_BUDGET_CAP = 100000;

let currentUser = { id: 2, name: "Hamdy", budget: 100000, squad: [], formation: DEFAULT_FORMATION, pitchLineup: [] };
let selectedRoleFilter = "ALL";
let selectedInvStatusFilter = "ALL";
let selectedInvPosFilter = "ALL";
let isBackendLive = false;
let activeSwapSourceSlot = null;
let currentModalSlotIndex = null;
let currentModalPlayer = null;
let draggedSlotIndex = null;

// Real 11-Player Tactical Formation Plans (10 outfield + 1 GK = 11)
const formationDefinitions = {
  "4-3-3": {
    name: "4-3-3 Total Football",
    desc: "Full 11-man tactical geometry: 3 Forwards, 3 Midfielders, 4 Defenders, 1 Goalkeeper.",
    coords: "TOTAL FOOTBALL 4-3-3 &bull; 45°27'N 9°16'E",
    strata: [
      { id: "slots-attack", label: "Forward", caption: "ATTACK", pos: "FWD", slots: 3 },
      { id: "slots-att-mid", label: "Attacking Mid", caption: "ATTACKING MID", pos: "MID", slots: 0 },
      { id: "slots-midfield", label: "Midfielder", caption: "MIDFIELD", pos: "MID", slots: 3 },
      { id: "slots-defense", label: "Defender", caption: "DEFENSE", pos: "DEF", slots: 4 },
      { id: "slots-gk", label: "Goalkeeper", caption: "GOALKEEPER", pos: "GK", slots: 1 }
    ]
  },
  "4-4-2": {
    name: "4-4-2 Classic Shape",
    desc: "Balanced 11-man twin-striker setup: 2 Forwards, 4 Midfielders, 4 Defenders, 1 Goalkeeper.",
    coords: "CLASSIC SHAPE 4-4-2 &bull; 45°27'N 9°16'E",
    strata: [
      { id: "slots-attack", label: "Forward", caption: "ATTACK", pos: "FWD", slots: 2 },
      { id: "slots-att-mid", label: "Attacking Mid", caption: "ATTACKING MID", pos: "MID", slots: 0 },
      { id: "slots-midfield", label: "Midfielder", caption: "MIDFIELD", pos: "MID", slots: 4 },
      { id: "slots-defense", label: "Defender", caption: "DEFENSE", pos: "DEF", slots: 4 },
      { id: "slots-gk", label: "Goalkeeper", caption: "GOALKEEPER", pos: "GK", slots: 1 }
    ]
  },
  "4-2-3-1": {
    name: "4-2-3-1 Playmaker",
    desc: "Modern 11-man double-pivot: 1 Striker, 3 Attacking Mids, 2 Holding Mids, 4 Defenders, 1 Goalkeeper.",
    coords: "PLAYMAKER 4-2-3-1 &bull; 45°27'N 9°16'E",
    strata: [
      { id: "slots-attack", label: "Striker", caption: "STRIKER", pos: "FWD", slots: 1 },
      { id: "slots-att-mid", label: "Attacking Mid", caption: "ATTACKING MID", pos: "MID", slots: 3 },
      { id: "slots-midfield", label: "Holding Mid", caption: "HOLDING MID", pos: "MID", slots: 2 },
      { id: "slots-defense", label: "Defender", caption: "DEFENSE", pos: "DEF", slots: 4 },
      { id: "slots-gk", label: "Goalkeeper", caption: "GOALKEEPER", pos: "GK", slots: 1 }
    ]
  },
  "3-5-2": {
    name: "3-5-2 Fluid Wingers",
    desc: "Midfield overload 11-man plan: 2 Forwards, 5 Midfielders, 3 Defenders, 1 Goalkeeper.",
    coords: "FLUID WINGERS 3-5-2 &bull; 45°27'N 9°16'E",
    strata: [
      { id: "slots-attack", label: "Forward", caption: "ATTACK", pos: "FWD", slots: 2 },
      { id: "slots-att-mid", label: "Attacking Mid", caption: "ATTACKING MID", pos: "MID", slots: 0 },
      { id: "slots-midfield", label: "Midfielder", caption: "MIDFIELD", pos: "MID", slots: 5 },
      { id: "slots-defense", label: "Defender", caption: "DEFENSE", pos: "DEF", slots: 3 },
      { id: "slots-gk", label: "Goalkeeper", caption: "GOALKEEPER", pos: "GK", slots: 1 }
    ]
  },
  "3-4-3": {
    name: "3-4-3 High Attack",
    desc: "Front-foot 11-man attacking shape: 3 Forwards, 4 Midfielders, 3 Defenders, 1 Goalkeeper.",
    coords: "HIGH ATTACK 3-4-3 &bull; 45°27'N 9°16'E",
    strata: [
      { id: "slots-attack", label: "Forward", caption: "ATTACK", pos: "FWD", slots: 3 },
      { id: "slots-att-mid", label: "Attacking Mid", caption: "ATTACKING MID", pos: "MID", slots: 0 },
      { id: "slots-midfield", label: "Midfielder", caption: "MIDFIELD", pos: "MID", slots: 4 },
      { id: "slots-defense", label: "Defender", caption: "DEFENSE", pos: "DEF", slots: 3 },
      { id: "slots-gk", label: "Goalkeeper", caption: "GOALKEEPER", pos: "GK", slots: 1 }
    ]
  },
  "4-5-1": {
    name: "4-5-1 Midfield Control",
    desc: "Possession 11-man engine: 1 Forward, 5 Midfielders, 4 Defenders, 1 Goalkeeper.",
    coords: "CONTROL 4-5-1 &bull; 45°27'N 9°16'E",
    strata: [
      { id: "slots-attack", label: "Forward", caption: "ATTACK", pos: "FWD", slots: 1 },
      { id: "slots-att-mid", label: "Attacking Mid", caption: "ATTACKING MID", pos: "MID", slots: 0 },
      { id: "slots-midfield", label: "Midfielder", caption: "MIDFIELD", pos: "MID", slots: 5 },
      { id: "slots-defense", label: "Defender", caption: "DEFENSE", pos: "DEF", slots: 4 },
      { id: "slots-gk", label: "Goalkeeper", caption: "GOALKEEPER", pos: "GK", slots: 1 }
    ]
  },
  "5-3-2": {
    name: "5-3-2 Wingback Counter",
    desc: "Counter-attacking 11-man wall: 2 Forwards, 3 Midfielders, 5 Defenders, 1 Goalkeeper.",
    coords: "WINGBACK 5-3-2 &bull; 45°27'N 9°16'E",
    strata: [
      { id: "slots-attack", label: "Forward", caption: "ATTACK", pos: "FWD", slots: 2 },
      { id: "slots-att-mid", label: "Attacking Mid", caption: "ATTACKING MID", pos: "MID", slots: 0 },
      { id: "slots-midfield", label: "Midfielder", caption: "MIDFIELD", pos: "MID", slots: 3 },
      { id: "slots-defense", label: "Defender", caption: "DEFENSE", pos: "DEF", slots: 5 },
      { id: "slots-gk", label: "Goalkeeper", caption: "GOALKEEPER", pos: "GK", slots: 1 }
    ]
  },
  "5-4-1": {
    name: "5-4-1 Defensive Fortress",
    desc: "Compact 11-man defensive block: 1 Forward, 4 Midfielders, 5 Defenders, 1 Goalkeeper.",
    coords: "FORTRESS 5-4-1 &bull; 45°27'N 9°16'E",
    strata: [
      { id: "slots-attack", label: "Forward", caption: "ATTACK", pos: "FWD", slots: 1 },
      { id: "slots-att-mid", label: "Attacking Mid", caption: "ATTACKING MID", pos: "MID", slots: 0 },
      { id: "slots-midfield", label: "Midfielder", caption: "MIDFIELD", pos: "MID", slots: 4 },
      { id: "slots-defense", label: "Defender", caption: "DEFENSE", pos: "DEF", slots: 5 },
      { id: "slots-gk", label: "Goalkeeper", caption: "GOALKEEPER", pos: "GK", slots: 1 }
    ]
  },
  "FREE": {
    name: "FREE Custom Plan",
    desc: "Unrestricted 11-man tactical canvas: drag and move every player freely anywhere on the pitch.",
    coords: "FREEFORM CANVAS &bull; MOVE EVERY PLAYER FREELY",
    isFree: true,
    strata: [
      { id: "slots-attack", label: "Player", caption: "FREEFORM", pos: "FWD", slots: 3 },
      { id: "slots-att-mid", label: "Player", caption: "FREEFORM", pos: "MID", slots: 0 },
      { id: "slots-midfield", label: "Player", caption: "FREEFORM", pos: "MID", slots: 3 },
      { id: "slots-defense", label: "Player", caption: "FREEFORM", pos: "DEF", slots: 4 },
      { id: "slots-gk", label: "Goalkeeper", caption: "FREEFORM", pos: "GK", slots: 1 }
    ]
  }
};

const DEFAULT_FREE_COORDS = [
  [22.0, 16.0], [50.0, 14.0], [78.0, 16.0],
  [24.0, 42.0], [50.0, 44.0], [76.0, 42.0],
  [16.0, 68.0], [38.5, 70.0], [61.5, 70.0], [84.0, 68.0],
  [50.0, 88.0]
];

function ensureFreePositions(user) {
  if (!user) return DEFAULT_FREE_COORDS.map(p => [...p]);
  if (!Array.isArray(user.freePositions) || user.freePositions.length !== MIN_SQUAD_CAPACITY) {
    user.freePositions = DEFAULT_FREE_COORDS.map((p, idx) => {
      const existing = Array.isArray(user.freePositions) ? user.freePositions[idx] : null;
      return (Array.isArray(existing) && existing.length >= 2) ? [Number(existing[0]), Number(existing[1])] : [...p];
    });
  }
  return user.freePositions;
}

function getFormationKey(fmt) {
  if (!fmt) return DEFAULT_FORMATION;
  if (fmt.toUpperCase() === "FREE") return "FREE";
  return formationDefinitions[fmt] ? fmt : DEFAULT_FORMATION;
}

function getFormationDef(fmt) {
  return formationDefinitions[getFormationKey(fmt)];
}

// Editorial Photography & Provenance Mapping for Elite European Footballers (100% Football Curated)
const playerMetadataMap = {
  "Mohamed Salah": {
    ovr: 91,
    country: "Egypt",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=700&q=80"
  },
  "Erling Haaland": {
    ovr: 91,
    country: "Norway",
    image: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?auto=format&fit=crop&w=700&q=80"
  },
  "Vinicius Jr": {
    ovr: 90,
    country: "Brazil",
    image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=700&q=80"
  },
  "Bukayo Saka": {
    ovr: 88,
    country: "England",
    image: "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=700&q=80"
  },
  "Jude Bellingham": {
    ovr: 89,
    country: "England",
    image: "https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&w=700&q=80"
  },
  "Kevin De Bruyne": {
    ovr: 89,
    country: "Belgium",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=700&q=80"
  },
  "Rodri": {
    ovr: 88,
    country: "Spain",
    image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=700&q=80"
  },
  "Pedri": {
    ovr: 86,
    country: "Spain",
    image: "https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=700&q=80"
  },
  "Martin Odegaard": {
    ovr: 86,
    country: "Norway",
    image: "https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&w=700&q=80"
  },
  "Virgil van Dijk": {
    ovr: 87,
    country: "Netherlands",
    image: "https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=700&q=80"
  },
  "William Saliba": {
    ovr: 85,
    country: "France",
    image: "https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=700&q=80"
  },
  "Antonio Rudiger": {
    ovr: 85,
    country: "Germany",
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=700&q=80"
  },
  "Antonio Rüdiger": {
    ovr: 85,
    country: "Germany",
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=700&q=80"
  },
  "Kyle Walker": {
    ovr: 83,
    country: "England",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=700&q=80"
  },
  "Alisson Becker": {
    ovr: 87,
    country: "Brazil",
    image: "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=700&q=80"
  },
  "Thibaut Courtois": {
    ovr: 87,
    country: "Belgium",
    image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=700&q=80"
  },
  "David Raya": {
    ovr: 84,
    country: "Spain",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=700&q=80"
  }
};

// DOM Elements
const backendStatusBadge = document.getElementById("backend-status-badge");
const backendStatusText = document.getElementById("backend-status-text");
const hudBudgetText = document.getElementById("hud-budget-text");
const hudScoreText = document.getElementById("hud-score-text");
const kpiBudgetDisplay = document.getElementById("kpi-budget-display");
const kpiSquadDisplay = document.getElementById("kpi-squad-display");
const kpiRankDisplay = document.getElementById("kpi-rank-display");
const kpiValuationDisplay = document.getElementById("kpi-valuation-display");

// Pitch Slots
const slotsAttack = document.getElementById("slots-attack");
const slotsAttMid = document.getElementById("slots-att-mid");
const slotsMidfield = document.getElementById("slots-midfield");
const slotsDefense = document.getElementById("slots-defense");
const slotsGk = document.getElementById("slots-gk");

// Roster & Telemetry
const rosterTbody = document.getElementById("roster-tbody");
const emptyRosterState = document.getElementById("empty-roster-state");
const rosterCounterBadge = document.getElementById("roster-counter-badge");
const budgetBurnFill = document.getElementById("budget-burn-fill");
const budgetAvailPercent = document.getElementById("budget-avail-percent");
const statSquadValue = document.getElementById("stat-squad-value");
const statNetCash = document.getElementById("stat-net-cash");
const auditAlertBox = document.getElementById("audit-alert-box");

// Market Elements
const marketSearchField = document.getElementById("market-search-field");
const btnResetSearch = document.getElementById("btn-reset-search");
const marketLeagueSelect = document.getElementById("market-league-select");
const marketSortSelect = document.getElementById("market-sort-select");
const marketCardsGrid = document.getElementById("market-cards-grid");
const segmentPillBtns = document.querySelectorAll(".segment-pill-btn");

// Championship Standings
const fullStandingsTbody = document.getElementById("full-standings-tbody");

// Matchday Center (Admin)
const simPlayerSelect = document.getElementById("sim-player-select");
const simGoalsInput = document.getElementById("sim-goals-input");
const previewPtsBoost = document.getElementById("preview-pts-boost");
const previewValBoost = document.getElementById("preview-val-boost");
const matchSimForm = document.getElementById("match-sim-form");
const timelineScrollFeed = document.getElementById("timeline-scroll-feed");

// The Heritage Draft Modal
const btnTriggerRoulette = document.getElementById("btn-trigger-roulette");
const modalRoulette = document.getElementById("modal-roulette");
const btnCloseRoulette = document.getElementById("btn-close-roulette");
const btnSpinRoulette = document.getElementById("btn-spin-roulette");
const rouletteCanvas = document.getElementById("roulette-canvas");
const roulettePrizeCard = document.getElementById("roulette-prize-card");
const roulettePrizeText = document.getElementById("roulette-prize-text");

// Confetti & Toast Shelf
const confettiCanvas = document.getElementById("confetti-canvas");
const toastShelf = document.getElementById("toast-shelf");

// ==========================================================================
// TACTILE WEB AUDIO SYNTHESIZER (ZERO EXTERNAL ASSETS)
// ==========================================================================
let audioCtxInstance = null;

function getAudioContext() {
  if (!audioCtxInstance) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioCtxInstance = new AudioCtx();
  }
  if (audioCtxInstance.state === "suspended") {
    audioCtxInstance.resume();
  }
  return audioCtxInstance;
}

function playMechanicalTick() {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.03);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.032);
  } catch (e) {}
}

function playCelebrationChord() {
  try {
    const ctx = getAudioContext();
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.045, ctx.currentTime + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.04 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.04);
      osc.stop(ctx.currentTime + idx * 0.04 + 0.5);
    });
  } catch (e) {}
}

// ==========================================================================
// MINIMALIST CELEBRATION BURST
// ==========================================================================
let confettiParticles = [];
let confettiAnimId = null;

function triggerConfettiBurst() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  const ctx = confettiCanvas.getContext("2d");
  const palette = ["#C6F36A", "#F4F3EF", "#929995", "#151917", "#ffffff"];

  confettiParticles = [];
  for (let i = 0; i < 75; i++) {
    confettiParticles.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.5) * 14 - 3,
      size: Math.random() * 6 + 3,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1,
      decay: Math.random() * 0.018 + 0.012
    });
  }

  if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

  function loop() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    let active = 0;

    confettiParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3;
      p.alpha -= p.decay;

      if (p.alpha > 0) {
        active++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.7);
        ctx.restore();
      }
    });

    if (active > 0) {
      confettiAnimId = requestAnimationFrame(loop);
    } else {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  loop();
}

// ==========================================================================
// DATA SYNCHRONIZATION WITH JAVA BACKEND
// ==========================================================================
async function syncDataWithBackend() {
  try {
    const res = await fetch("/api/status");
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();

    footballers = data.footballers || [];
    managers = data.managers || [];

    const me = managers.find(m => m.name.toLowerCase().includes("hamdy") || m.id === 2);
    if (me) currentUser = me;

    isBackendLive = true;
    backendStatusBadge.className = "backend-live-indicator";
    backendStatusText.textContent = "Port 8080 Live";
    renderMasterUI();
  } catch (err) {
    isBackendLive = false;
    backendStatusBadge.className = "backend-live-indicator";
    backendStatusText.textContent = "Standalone Demo";
    loadDefaultSeed();
    renderMasterUI();
  }
}

function loadDefaultSeed() {
  if (footballers.length === 0) {
    footballers = [
      { id: 1, name: "Mohamed Salah", club: "Liverpool", league: "Premier League", pos: "FWD", price: 16000, points: 35, goals: 7 },
      { id: 2, name: "Erling Haaland", club: "Manchester City", league: "Premier League", pos: "FWD", price: 15000, points: 30, goals: 6 },
      { id: 3, name: "Vinicius Jr", club: "Real Madrid", league: "La Liga", pos: "FWD", price: 14500, points: 28, goals: 5 },
      { id: 4, name: "Bukayo Saka", club: "Arsenal", league: "Premier League", pos: "FWD", price: 12000, points: 20, goals: 4 },
      { id: 5, name: "Jude Bellingham", club: "Real Madrid", league: "La Liga", pos: "MID", price: 13000, points: 22, goals: 4 },
      { id: 6, name: "Kevin De Bruyne", club: "Manchester City", league: "Premier League", pos: "MID", price: 12500, points: 18, goals: 2 },
      { id: 7, name: "Rodri", club: "Manchester City", league: "Premier League", pos: "MID", price: 11000, points: 15, goals: 2 },
      { id: 8, name: "Pedri", club: "Barcelona", league: "La Liga", pos: "MID", price: 10500, points: 14, goals: 1 },
      { id: 9, name: "Martin Odegaard", club: "Arsenal", league: "Premier League", pos: "MID", price: 11000, points: 16, goals: 2 },
      { id: 10, name: "Virgil van Dijk", club: "Liverpool", league: "Premier League", pos: "DEF", price: 8500, points: 12, goals: 1 },
      { id: 11, name: "William Saliba", club: "Arsenal", league: "Premier League", pos: "DEF", price: 8000, points: 14, goals: 1 },
      { id: 12, name: "Antonio Rudiger", club: "Real Madrid", league: "La Liga", pos: "DEF", price: 8000, points: 11, goals: 0 },
      { id: 13, name: "Kyle Walker", club: "Manchester City", league: "Premier League", pos: "DEF", price: 7500, points: 10, goals: 0 },
      { id: 14, name: "Alisson Becker", club: "Liverpool", league: "Premier League", pos: "GK", price: 6500, points: 15, goals: 0 },
      { id: 15, name: "Thibaut Courtois", club: "Real Madrid", league: "La Liga", pos: "GK", price: 6500, points: 12, goals: 0 },
      { id: 16, name: "David Raya", club: "Arsenal", league: "Premier League", pos: "GK", price: 6000, points: 14, goals: 0 }
    ];
    managers = [
      { id: 2, name: "Hamdy", budget: 100000, squad: [16], formation: DEFAULT_FORMATION, pitchLineup: [0,0,0,0,0,0,0,0,0,0,16], freePositions: DEFAULT_FREE_COORDS.map(p => [...p]) },
      { id: 3, name: "Omar", budget: 15000, squad: [2, 7, 11, 14, 5], formation: DEFAULT_FORMATION, pitchLineup: [] },
      { id: 4, name: "Karim", budget: 12500, squad: [1, 6, 10, 16, 4], formation: DEFAULT_FORMATION, pitchLineup: [] },
      { id: 5, name: "Youssef", budget: 18000, squad: [3, 8, 12, 15, 9], formation: DEFAULT_FORMATION, pitchLineup: [] },
      { id: 6, name: "Mostafa", budget: 61000, squad: [2, 1, 13, 16, 8], formation: DEFAULT_FORMATION, pitchLineup: [] }
    ];
    currentUser = managers[0];
  }
}

// ==========================================================================
// RENDER MASTER UI
// ==========================================================================
function renderMasterUI() {
  renderHeaderAndHeroKPIs();
  renderTacticalPitchField();
  renderRosterTable();
  renderBenchTable();
  renderInventoryView();
  renderFutMarketCards();
  renderLeaderboardPodium();
  populateMatchSimControls();
}

function getPointsSum(mgr) {
  return (mgr.squad || []).reduce((acc, fId) => {
    const f = footballers.find(item => item.id === fId);
    return acc + (f ? f.points : 0);
  }, 0);
}

function getSquadValueSum(mgr) {
  return (mgr.squad || []).reduce((acc, fId) => {
    const f = footballers.find(item => item.id === fId);
    return acc + (f ? f.price : 0);
  }, 0);
}

function renderHeaderAndHeroKPIs() {
  const budgetFormatted = `$${currentUser.budget.toLocaleString()}`;
  hudBudgetText.textContent = budgetFormatted;
  const totalPts = getPointsSum(currentUser);
  hudScoreText.innerHTML = `${totalPts} <span class="unit-pts">PTS</span>`;

  if (kpiBudgetDisplay) kpiBudgetDisplay.textContent = budgetFormatted;
  const count = currentUser.squad ? currentUser.squad.length : 0;
  if (kpiSquadDisplay) kpiSquadDisplay.textContent = `${count} / ${MAX_SQUAD_CAPACITY}`;

  const rankSorted = [...managers].sort((a, b) => getPointsSum(b) - getPointsSum(a));
  const myRank = rankSorted.findIndex(m => m.id === currentUser.id);
  if (kpiRankDisplay) {
    kpiRankDisplay.textContent = `#${myRank >= 0 ? myRank + 1 : rankSorted.length} / ${managers.length}`;
  }

  const totalSquadVal = getSquadValueSum(currentUser);
  if (kpiValuationDisplay) {
    kpiValuationDisplay.textContent = `$${totalSquadVal.toLocaleString()}`;
  }

  // Capital progress bar
  const pct = Math.max(0, Math.min(100, Math.round((currentUser.budget / INITIAL_BUDGET_CAP) * 100)));

  // Bento Matrix Telemetry (Overview)
  const bentoBurnFill = document.getElementById("bento-budget-burn-fill");
  const bentoAvailPct = document.getElementById("bento-budget-avail-percent");
  const bentoNetCash = document.getElementById("bento-stat-net-cash");
  const bentoSquadVal = document.getElementById("bento-stat-squad-value");
  const bentoScore = document.getElementById("hud-bento-score");
  const currentFmtStat = document.getElementById("stat-current-formation");

  if (bentoBurnFill) bentoBurnFill.style.width = `${pct}%`;
  if (bentoAvailPct) bentoAvailPct.textContent = `${pct}% LIQUID`;
  if (bentoNetCash) bentoNetCash.textContent = budgetFormatted;
  if (bentoSquadVal) bentoSquadVal.textContent = `$${totalSquadVal.toLocaleString()}`;
  if (bentoScore) bentoScore.textContent = `${totalPts} PTS`;

  const def = getFormationDef(currentUser.formation);
  if (currentFmtStat) currentFmtStat.textContent = def.name.toUpperCase();

  // Keep Overview Hero Satellite & Blueprint Diagram synced with active 11-player plan
  const satTitle = document.getElementById("sat-formation-title");
  const satDesc = document.getElementById("sat-formation-desc");
  const satPreview = document.getElementById("sat-slots-mini-preview");
  if (satTitle) satTitle.textContent = def.name.toUpperCase();
  if (satDesc && def.desc) satDesc.textContent = def.desc;
  if (satPreview) {
    const iconForPos = { FWD: ["attack", "▲"], MID: ["mid", "●"], DEF: ["def", "■"], GK: ["gk", "◆"] };
    satPreview.innerHTML = def.strata.flatMap(row => {
      const [cls, sym] = iconForPos[row.pos] || ["mid", "●"];
      return Array.from({ length: row.slots }, () =>
        `<span class="mini-slot ${cls}" title="${row.label}">${sym}</span>`
      );
    }).join("");
  }

  const bpMini = document.getElementById("blueprint-pitch-mini");
  if (bpMini) {
    const posTotals = { FWD: 0, MID: 0, DEF: 0, GK: 0 };
    def.strata.forEach(r => { posTotals[r.pos] = (posTotals[r.pos] || 0) + r.slots; });
    bpMini.innerHTML = `
      <div class="bp-slot bp-att" title="Forwards">${"▲".repeat(posTotals.FWD)} <span>${posTotals.FWD} FWD</span></div>
      <div class="bp-slot bp-mid1" title="Midfielders">${"●".repeat(posTotals.MID)} <span>${posTotals.MID} MID</span></div>
      <div class="bp-slot bp-def" title="Defenders">${"■".repeat(posTotals.DEF)} <span>${posTotals.DEF} DEF</span></div>
      <div class="bp-slot bp-gk" title="Goalkeeper">◆ <span>${posTotals.GK} GK</span></div>
    `;
  }

  const activeFmtKey = getFormationKey(currentUser.formation);
  document.querySelectorAll(".f-chip[data-formation]").forEach(chip => {
    chip.classList.toggle("active", chip.dataset.formation === activeFmtKey);
  });

  // Sync Overview Spotlight & Star Tickers with live footballer valuations & points
  if (footballers.length > 0) {
    const topPerformers = [...footballers].sort((a, b) => b.points - a.points || b.price - a.price);
    const mvp = topPerformers[0];
    if (mvp) {
      const mvpMeta = playerMetadataMap[mvp.name] || { ovr: 85 + Math.min(6, mvp.goals) };
      const spotName = document.getElementById("sat-spotlight-name");
      const spotClub = document.getElementById("sat-spotlight-club");
      const spotOvr = document.getElementById("sat-spotlight-ovr");
      const spotPrice = document.getElementById("sat-spotlight-price");
      const spotPts = document.getElementById("sat-spotlight-pts");
      if (spotName) spotName.textContent = mvp.name.toUpperCase();
      if (spotClub) spotClub.textContent = `${mvp.club.toUpperCase()} // ${mvp.pos}`;
      if (spotOvr) spotOvr.textContent = `${mvpMeta.ovr} OVR`;
      if (spotPrice) spotPrice.textContent = `$${mvp.price.toLocaleString()}`;
      if (spotPts) spotPts.textContent = `+${mvp.points} PTS`;
    }

    const tickerWrap = document.getElementById("overview-star-tickers");
    if (tickerWrap) {
      const clubAbbr = {
        "Liverpool": "LIV",
        "Manchester City": "MCI",
        "Real Madrid": "RMA",
        "Arsenal": "ARS",
        "Barcelona": "FCB"
      };
      tickerWrap.innerHTML = topPerformers.slice(0, 3).map(f => `
        <div class="star-ticker-item">
          <span class="sti-name">${f.name.toUpperCase()}</span>
          <span class="sti-club">${clubAbbr[f.club] || f.club.slice(0, 3).toUpperCase()}</span>
          <span class="sti-price">$${f.price.toLocaleString()}</span>
          <span class="sti-pts lime-accent">+${f.points} PTS</span>
        </div>
      `).join("");
    }
  }

  // Arena Sidebar Telemetry (Tactics)
  const sidebarBurnFill = document.getElementById("sidebar-budget-burn-fill") || budgetBurnFill;
  const sidebarAvailPct = document.getElementById("sidebar-budget-avail-percent") || budgetAvailPercent;
  const sidebarNetCash = document.getElementById("sidebar-stat-net-cash") || statNetCash;
  const sidebarSquadVal = document.getElementById("sidebar-stat-squad-value") || statSquadValue;

  if (sidebarBurnFill) sidebarBurnFill.style.width = `${pct}%`;
  if (sidebarAvailPct) sidebarAvailPct.textContent = `${pct}% LIQUID`;
  if (sidebarNetCash) sidebarNetCash.textContent = budgetFormatted;
  if (sidebarSquadVal) sidebarSquadVal.textContent = `$${totalSquadVal.toLocaleString()}`;
}

// ==========================================================================
// TACTICAL PITCH ARENA (DYNAMIC FORMATION PLANS & FREE DRAG/SWAP)
// ==========================================================================
function resizePlanSelect() {
  const selectEl = document.getElementById("formation-plan-select");
  if (!selectEl) return;

  if (window.innerWidth <= 1040) {
    selectEl.style.width = "100%";
    return;
  }

  const selectedOpt = selectEl.options[selectEl.selectedIndex];
  if (!selectedOpt) return;

  const cs = window.getComputedStyle(selectEl);
  const canvas = resizePlanSelect._canvas || (resizePlanSelect._canvas = document.createElement("canvas"));
  const ctx = canvas.getContext("2d");
  ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const textWidth = ctx.measureText(selectedOpt.textContent || "").width;

  const padLeft = parseFloat(cs.paddingLeft) || 12;
  const padRight = parseFloat(cs.paddingRight) || 12;
  const arrowAllowance = 28;
  const desiredWidth = Math.ceil(textWidth + padLeft + padRight + arrowAllowance);

  const metaWidth = selectEl.closest(".formation-metadata")?.clientWidth || 0;
  const labelWidth = selectEl.previousElementSibling?.getBoundingClientRect().width || 0;
  const maxWidth = metaWidth > 0 ? Math.max(220, metaWidth - labelWidth - 12) : desiredWidth;

  selectEl.style.width = `${Math.min(desiredWidth, maxWidth)}px`;
}

function createPitchSlotElement({ slotIndex, slotPos, slotLabel, player, isFree }) {
  if (player) {
    const token = document.createElement("div");
    const isSwapSource = activeSwapSourceSlot === slotIndex;
    const isOutOfPos = !isFree && player.pos !== slotPos;
    token.className = "player-pitch-token"
      + (isFree ? " freeform-pitch-node" : "")
      + (isSwapSource ? " swap-source-active" : "")
      + (isOutOfPos ? " token-oop" : "");
    if (!isFree) token.setAttribute("draggable", "true");
    token.dataset.slotIndex = slotIndex;
    token.dataset.slotPos = isFree ? player.pos : slotPos;
    token.dataset.slotLabel = isFree ? "Free Slot" : slotLabel;
    token.dataset.playerId = player.id;
    token.title = isFree
      ? `${player.name} (${player.pos}) — Drag freely anywhere or click for options`
      : `${player.name} (${player.pos} in ${slotPos} slot) — Drag to swap or click for options`;

    const lastName = player.name.split(" ").slice(-1)[0];
    const roleTag = isFree ? player.pos : (isOutOfPos ? `${player.pos}→${slotPos}` : slotPos);
    token.innerHTML = `
      <span class="token-role-pill">${roleTag}</span>
      <div class="token-name">${lastName}</div>
      <div class="token-club">${player.club}</div>
      <div class="token-data-strip">
        <span class="token-pts">${player.points} PTS</span>
        <span class="token-price">$${Math.round(player.price / 1000)}k</span>
      </div>
    `;

    const handleClick = () => {
      if (activeSwapSourceSlot !== null) {
        if (activeSwapSourceSlot === slotIndex) {
          activeSwapSourceSlot = null;
          renderTacticalPitchField();
          displayToast("Position swap cancelled.", "info");
        } else {
          executeSlotSwap(activeSwapSourceSlot, slotIndex);
        }
      } else {
        openTokenActionModal(player, slotIndex, isFree ? "ANY" : slotPos, isFree ? "Free Position" : slotLabel);
      }
    };

    if (!isFree) {
      token.addEventListener("click", (e) => {
        e.stopPropagation();
        handleClick();
      });
      setupTokenDragAndDrop(token, slotIndex);
    }
    return { el: token, handleClick };
  }

  const emptySlot = document.createElement("div");
  const isSwapTarget = activeSwapSourceSlot !== null;
  emptySlot.className = "empty-pitch-slot"
    + (isFree ? " freeform-pitch-node" : "")
    + (isSwapTarget ? " swap-target-ready" : "");
  emptySlot.dataset.slotIndex = slotIndex;
  emptySlot.innerHTML = `
    <span class="eps-plus">+</span>
    <span class="eps-pos-name">${isSwapTarget ? "Move Here" : (isFree ? `Free Slot ${slotIndex + 1}` : `Assign ${slotLabel}`)}</span>
  `;

  const handleClick = () => {
    if (activeSwapSourceSlot !== null) {
      executeSlotSwap(activeSwapSourceSlot, slotIndex);
    } else {
      openSlotPickerModal(slotIndex, isFree ? "ANY" : slotPos, isFree ? `Free Slot #${slotIndex + 1}` : slotLabel);
    }
  };

  if (!isFree) {
    emptySlot.addEventListener("click", handleClick);
    setupEmptySlotDragAndDrop(emptySlot, slotIndex);
  }
  return { el: emptySlot, handleClick };
}

function setupFreeformPointerDrag(el, slotIndex, freeCanvas, onClick) {
  let startX = 0;
  let startY = 0;
  let origX = 50;
  let origY = 50;
  let hasDragged = false;
  let activePointerId = null;

  el.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    e.stopPropagation();
    e.preventDefault();
    const coords = ensureFreePositions(currentUser);
    [origX, origY] = coords[slotIndex];
    startX = e.clientX;
    startY = e.clientY;
    hasDragged = false;
    activePointerId = e.pointerId;
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
  });

  el.addEventListener("pointermove", (e) => {
    if (activePointerId !== e.pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!hasDragged && Math.hypot(dx, dy) < 6) return;

    if (!hasDragged) {
      hasDragged = true;
      el.classList.add("free-dragging");
    }

    const rect = freeCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const minX = rect.width < 460 ? 12 : 8;
    const maxX = rect.width < 460 ? 88 : 92;
    const newX = Math.max(minX, Math.min(maxX, Math.round((origX + (dx / rect.width) * 100) * 10) / 10));
    const newY = Math.max(8, Math.min(92, Math.round((origY + (dy / rect.height) * 100) * 10) / 10));

    el.style.left = `${newX}%`;
    el.style.top = `${newY}%`;
    currentUser.freePositions[slotIndex] = [newX, newY];
  });

  const finishDrag = (e) => {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;
    try { el.releasePointerCapture(e.pointerId); } catch (_) {}
    el.classList.remove("free-dragging");

    if (hasDragged) {
      const [fx, fy] = currentUser.freePositions[slotIndex];
      if (isBackendLive) {
        fetch(`/api/tactics?playerId=${currentUser.id}&action=moveFreeSlot&slotIndex=${slotIndex}&x=${fx}&y=${fy}`, { method: "POST" })
          .catch(err => console.warn("Backend free move error:", err));
      }
      playMechanicalTick();
    } else {
      onClick();
    }
  };

  el.addEventListener("pointerup", finishDrag);
  el.addEventListener("pointercancel", finishDrag);
}

function renderTacticalPitchField() {
  const currentFmtKey = getFormationKey(currentUser.formation);
  const def = getFormationDef(currentFmtKey);
  const isFreeMode = Boolean(def.isFree);

  const planSelect = document.getElementById("formation-plan-select");
  if (planSelect && planSelect.value !== currentFmtKey) {
    planSelect.value = currentFmtKey;
  }
  resizePlanSelect();
  const coordsEl = document.getElementById("pitch-plan-coordinates");
  if (coordsEl) coordsEl.innerHTML = def.coords;

  const btnResetFree = document.getElementById("btn-reset-free-layout");
  if (btnResetFree) {
    btnResetFree.style.display = isFreeMode ? "inline-flex" : "none";
  }

  // Clear rows & free canvas
  slotsAttack.innerHTML = "";
  if (slotsAttMid) slotsAttMid.innerHTML = "";
  slotsMidfield.innerHTML = "";
  slotsDefense.innerHTML = "";
  slotsGk.innerHTML = "";

  const strataOverlay = document.querySelector(".tactical-strata-overlay");
  const freeCanvas = document.getElementById("freeform-pitch-canvas");
  if (freeCanvas) freeCanvas.innerHTML = "";

  const pitchEl = document.querySelector(".signature-dark-pitch");
  const visibleRows = def.strata.filter(r => r.slots > 0).length;
  if (pitchEl) {
    pitchEl.classList.toggle("pitch-five-strata", !isFreeMode && visibleRows >= 5);
    pitchEl.classList.toggle("pitch-free-mode", isFreeMode);
  }

  // Ensure lineup consistency: size matches required slots, empty slots represented as 0
  const totalSlots = def.strata.reduce((acc, r) => acc + r.slots, 0);
  if (!Array.isArray(currentUser.pitchLineup)) {
    currentUser.pitchLineup = [];
  }
  while (currentUser.pitchLineup.length < totalSlots) {
    currentUser.pitchLineup.push(0);
  }
  if (currentUser.pitchLineup.length > totalSlots) {
    currentUser.pitchLineup = currentUser.pitchLineup.slice(0, totalSlots);
  }

  if (isFreeMode && freeCanvas) {
    if (strataOverlay) strataOverlay.style.display = "none";
    freeCanvas.style.display = "block";

    const banner = document.createElement("div");
    banner.className = "freeform-hud-banner";
    banner.textContent = "FREEFORM MODE • DRAG ANY PLAYER ANYWHERE • TAP FOR ACTIONS";
    freeCanvas.appendChild(banner);

    const coords = ensureFreePositions(currentUser);
    for (let slotIdx = 0; slotIdx < totalSlots; slotIdx++) {
      const assignedPlayerId = currentUser.pitchLineup[slotIdx];
      const player = (assignedPlayerId && (currentUser.squad || []).includes(assignedPlayerId))
        ? footballers.find(f => f.id === assignedPlayerId)
        : null;

      const { el, handleClick } = createPitchSlotElement({
        slotIndex: slotIdx,
        slotPos: "ANY",
        slotLabel: "Free Slot",
        player,
        isFree: true
      });
      const [x, y] = coords[slotIdx];
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      setupFreeformPointerDrag(el, slotIdx, freeCanvas, handleClick);
      freeCanvas.appendChild(el);
    }
    return;
  }

  if (strataOverlay) strataOverlay.style.display = "flex";
  if (freeCanvas) freeCanvas.style.display = "none";

  let globalSlotIndex = 0;

  def.strata.forEach(rowDef => {
    const container = document.getElementById(rowDef.id);
    if (!container) return;
    container.parentElement.style.display = rowDef.slots === 0 ? "none" : "flex";
    container.dataset.slots = String(rowDef.slots);
    const captionEl = container.previousElementSibling;
    if (captionEl && rowDef.caption) {
      captionEl.textContent = rowDef.caption;
    }

    for (let i = 0; i < rowDef.slots; i++) {
      const thisSlotIndex = globalSlotIndex++;
      const assignedPlayerId = currentUser.pitchLineup[thisSlotIndex];
      const player = (assignedPlayerId && (currentUser.squad || []).includes(assignedPlayerId)) 
        ? footballers.find(f => f.id === assignedPlayerId) 
        : null;

      const { el } = createPitchSlotElement({
        slotIndex: thisSlotIndex,
        slotPos: rowDef.pos,
        slotLabel: rowDef.label,
        player,
        isFree: false
      });
      container.appendChild(el);
    }
  });
}

function setupTokenDragAndDrop(token, slotIndex) {
  token.addEventListener("dragstart", (e) => {
    draggedSlotIndex = slotIndex;
    token.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", slotIndex.toString());
  });

  token.addEventListener("dragend", () => {
    token.classList.remove("dragging");
    document.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
    draggedSlotIndex = null;
  });

  token.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    token.classList.add("drag-over");
  });

  token.addEventListener("dragleave", () => {
    token.classList.remove("drag-over");
  });

  token.addEventListener("drop", (e) => {
    e.preventDefault();
    token.classList.remove("drag-over");
    if (draggedSlotIndex !== null && draggedSlotIndex !== slotIndex) {
      executeSlotSwap(draggedSlotIndex, slotIndex);
    }
  });
}

function setupEmptySlotDragAndDrop(emptySlot, slotIndex) {
  emptySlot.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    emptySlot.classList.add("drag-over");
  });

  emptySlot.addEventListener("dragleave", () => {
    emptySlot.classList.remove("drag-over");
  });

  emptySlot.addEventListener("drop", (e) => {
    e.preventDefault();
    emptySlot.classList.remove("drag-over");
    if (draggedSlotIndex !== null && draggedSlotIndex !== slotIndex) {
      executeSlotSwap(draggedSlotIndex, slotIndex);
    }
  });
}

async function executeSlotSwap(slotA, slotB) {
  activeSwapSourceSlot = null;
  if (!Array.isArray(currentUser.pitchLineup)) currentUser.pitchLineup = [];

  const maxSlot = Math.max(slotA, slotB);
  while (currentUser.pitchLineup.length <= maxSlot) {
    currentUser.pitchLineup.push(null);
  }

  const temp = currentUser.pitchLineup[slotA];
  currentUser.pitchLineup[slotA] = currentUser.pitchLineup[slotB];
  currentUser.pitchLineup[slotB] = temp;

  if (isBackendLive) {
    try {
      await fetch(`/api/tactics?playerId=${currentUser.id}&action=swapSlots&slot1=${slotA}&slot2=${slotB}`, { method: "POST" });
    } catch (err) {
      console.warn("Backend swap error:", err);
    }
  }

  playMechanicalTick();
  displayToast("Positions updated on tactical pitch!", "success");
  renderMasterUI();
}

// ==========================================================================
// ROSTER TABLE & BENCH DEPTH TELEMETRY
// ==========================================================================
function renderRosterTable() {
  rosterTbody.innerHTML = "";
  const startingIds = (currentUser.pitchLineup || []).filter(id => id > 0 && (currentUser.squad || []).includes(id));
  const starters = startingIds.map(id => footballers.find(f => f.id === id)).filter(Boolean);

  const def = getFormationDef(currentUser.formation);
  const totalSlots = def.strata.reduce((acc, r) => acc + r.slots, 0);
  rosterCounterBadge.textContent = `${starters.length} / ${totalSlots} STARTERS`;

  if (starters.length === 0) {
    emptyRosterState.classList.remove("hidden");
    return;
  }
  emptyRosterState.classList.add("hidden");

  starters.forEach(f => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="table-player-cell">
          <div class="tpc-avatar">${f.name.charAt(0)}</div>
          <div>
            <div class="tpc-name">${f.name}</div>
            <div class="tpc-meta">${f.club} &bull; ${f.league}</div>
          </div>
        </div>
      </td>
      <td><span class="pos-badge">${f.pos}</span></td>
      <td><span style="font-family: var(--font-mono); color: var(--color-signature-lime); font-weight: 600;">$${f.price.toLocaleString()}</span></td>
      <td><span style="font-family: var(--font-mono); color: var(--color-warm-white);">${f.points}</span></td>
      <td style="text-align: right;">
        <button class="btn-release-action" onclick="benchPlayerById(${f.id})" style="margin-right: 6px;">
          Bench
        </button>
        <button class="btn-release-action" onclick="triggerTransferOutById(${f.id})">
          Release
        </button>
      </td>
    `;
    rosterTbody.appendChild(tr);
  });
}

function renderBenchTable() {
  const benchTbody = document.getElementById("bench-tbody");
  const emptyBenchState = document.getElementById("empty-bench-state");
  const benchCounterBadge = document.getElementById("bench-counter-badge");
  if (!benchTbody) return;

  benchTbody.innerHTML = "";
  const startingIds = new Set((currentUser.pitchLineup || []).filter(id => id > 0 && (currentUser.squad || []).includes(id)));
  const benchPlayers = (currentUser.squad || [])
    .filter(id => !startingIds.has(id))
    .map(id => footballers.find(f => f.id === id))
    .filter(Boolean);

  if (benchCounterBadge) benchCounterBadge.textContent = `${benchPlayers.length} BENCH`;

  if (benchPlayers.length === 0) {
    if (emptyBenchState) emptyBenchState.classList.remove("hidden");
    return;
  }
  if (emptyBenchState) emptyBenchState.classList.add("hidden");

  benchPlayers.forEach(f => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="table-player-cell">
          <div class="tpc-avatar">${f.name.charAt(0)}</div>
          <div>
            <div class="tpc-name">${f.name}</div>
            <div class="tpc-meta">${f.club} &bull; ${f.league}</div>
          </div>
        </div>
      </td>
      <td><span class="pos-badge">${f.pos}</span></td>
      <td><span style="font-family: var(--font-mono); color: var(--color-signature-lime); font-weight: 600;">$${f.price.toLocaleString()}</span></td>
      <td><span style="font-family: var(--font-mono); color: var(--color-warm-white);">${f.points}</span></td>
      <td style="text-align: right;">
        <button class="btn-release-action" style="background: rgba(198, 243, 106, 0.12); border-color: var(--border-lime-subtle); color: var(--color-signature-lime); margin-right: 6px;" onclick="deployBenchPlayerToPitch(${f.id})">
          Deploy
        </button>
        <button class="btn-release-action" onclick="triggerTransferOutById(${f.id})">
          Release
        </button>
      </td>
    `;
    benchTbody.appendChild(tr);
  });
}

// ==========================================================================
// PLAYER INVENTORY VIEW (DEDICATED FULL SQUAD DIRECTORY)
// ==========================================================================
function renderInventoryView() {
  const invGrid = document.getElementById("inventory-cards-grid");
  const emptyState = document.getElementById("empty-inventory-state");
  if (!invGrid) return;

  invGrid.innerHTML = "";
  const owned = (currentUser.squad || []).map(id => footballers.find(f => f.id === id)).filter(Boolean);

  // Update Inventory Telemetry KPIs
  const totalCountEl = document.getElementById("inv-total-count");
  if (totalCountEl) totalCountEl.textContent = `${owned.length} / ${MAX_SQUAD_CAPACITY}`;

  const navBadgeEl = document.getElementById("nav-inventory-badge");
  if (navBadgeEl) navBadgeEl.textContent = owned.length;

  const totalVal = getSquadValueSum(currentUser);
  const valEl = document.getElementById("inv-squad-valuation");
  if (valEl) valEl.textContent = `$${totalVal.toLocaleString()}`;

  const totalPts = getPointsSum(currentUser);
  const ptsEl = document.getElementById("inv-total-points");
  if (ptsEl) ptsEl.textContent = `${totalPts} PTS`;

  const startersCount = (currentUser.pitchLineup || []).filter(id => id > 0 && (currentUser.squad || []).includes(id)).length;
  const startersEl = document.getElementById("inv-starters-count");
  if (startersEl) startersEl.textContent = `${startersCount} Starting`;

  const benchCount = Math.max(0, owned.length - startersCount);
  const benchEl = document.getElementById("inv-bench-count");
  if (benchEl) benchEl.textContent = `${benchCount} Bench`;

  if (owned.length === 0) {
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }
  if (emptyState) emptyState.classList.add("hidden");

  // Filtering
  const query = (document.getElementById("inventory-search-field")?.value || "").toLowerCase().trim();
  const sort = document.getElementById("inventory-sort-select")?.value || "val-desc";

  let list = owned.filter(f => {
    const isStarter = (currentUser.pitchLineup || []).includes(f.id);
    const matchStatus = (selectedInvStatusFilter === "ALL") ||
      (selectedInvStatusFilter === "STARTERS" && isStarter) ||
      (selectedInvStatusFilter === "BENCH" && !isStarter);
    const matchPos = (selectedInvPosFilter === "ALL") || (f.pos === selectedInvPosFilter);
    const matchQ = f.name.toLowerCase().includes(query) || f.club.toLowerCase().includes(query) || f.league.toLowerCase().includes(query);
    return matchStatus && matchPos && matchQ;
  });

  if (sort === "val-desc") list.sort((a, b) => b.price - a.price);
  else if (sort === "val-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "pts-desc") list.sort((a, b) => b.points - a.points);
  else if (sort === "goals-desc") list.sort((a, b) => b.goals - a.goals);
  else if (sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));

  list.forEach(f => {
    const isStarter = (currentUser.pitchLineup || []).includes(f.id);
    const meta = playerMetadataMap[f.name] || {
      ovr: 80 + Math.min(10, f.goals * 2),
      country: "Europe",
      image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=700&q=80"
    };

    const card = document.createElement("div");
    card.className = "editorial-player-card";
    card.innerHTML = `
      <div class="card-photo-wrapper">
        <img 
          src="${meta.image}" 
          alt="${f.name}" 
          class="card-player-image" 
          loading="lazy"
          onerror="this.onerror=null; this.src='preview_hero.png';"
        >
        <div class="card-photo-scrim"></div>
        <div class="card-header-overlay">
          <div class="ovr-rating-box">
            <span class="ovr-num">${meta.ovr}</span>
            <span class="ovr-pos">${f.pos}</span>
          </div>
          <div class="club-crest-capsule">${f.club}</div>
        </div>
      </div>

      <div class="card-content-body">
        <div class="card-player-identity">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
            <h3 class="card-pname">${f.name}</h3>
            ${isStarter 
              ? `<span class="status-badge-starter">✦ Pitch Starter</span>` 
              : `<span class="status-badge-bench">⎘ Bench Reserve</span>`}
          </div>
          <div class="card-pmeta">${f.club} &bull; ${f.league} &bull; ${meta.country}</div>
        </div>

        <div class="card-telemetry-strip">
          <div class="cts-cell">
            <span class="cts-label">GOALS</span>
            <span class="cts-val">${f.goals}</span>
          </div>
          <div class="cts-cell">
            <span class="cts-label">POINTS</span>
            <span class="cts-val">${f.points}</span>
          </div>
          <div class="cts-cell">
            <span class="cts-label">RATING</span>
            <span class="cts-val lime-accent">${(7.8 + (f.goals * 0.15)).toFixed(1)}</span>
          </div>
        </div>

        <div class="card-footer-action">
          <div class="card-valuation-group">
            <span class="cv-caption">VALUATION</span>
            <span class="cv-headline">$${f.price.toLocaleString()}</span>
          </div>
          <div class="card-inventory-actions">
            ${isStarter
              ? `<button class="btn-card-action" onclick="benchPlayerById(${f.id})">Bench</button>`
              : `<button class="btn-card-action" style="border-color: var(--color-signature-lime); color: var(--color-signature-lime);" onclick="deployBenchPlayerToPitch(${f.id})">Put on Pitch</button>`
            }
            <button class="btn-card-action btn-card-danger" onclick="triggerTransferOutById(${f.id})">Sell</button>
          </div>
        </div>
      </div>
    `;
    invGrid.appendChild(card);
  });
}

// ==========================================================================
// EDITORIAL TRANSFER MARKET CARDS (HIGH-END PHOTOGRAPHY)
// ==========================================================================
function renderFutMarketCards() {
  marketCardsGrid.innerHTML = "";
  const query = (marketSearchField.value || "").toLowerCase().trim();
  const league = marketLeagueSelect.value;
  const sort = marketSortSelect.value;

  let list = footballers.filter(f => {
    const matchQ = f.name.toLowerCase().includes(query) || f.club.toLowerCase().includes(query);
    const matchL = league === "ALL" || f.league === league;
    const matchP = selectedRoleFilter === "ALL" || f.pos === selectedRoleFilter;
    return matchQ && matchL && matchP;
  });

  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  else if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "points-desc") list.sort((a, b) => b.points - a.points);
  else if (sort === "goals-desc") list.sort((a, b) => b.goals - a.goals);

  if (list.length === 0) {
    marketCardsGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--color-muted-silver);">
        <h3 style="font-family: var(--font-editorial-headline); font-size: 1.4rem; color: var(--color-warm-white); margin-bottom: 8px;">No Contracts Found</h3>
        <p>Refine your search parameters or reset the role filter.</p>
      </div>
    `;
    return;
  }

  list.forEach(f => {
    const isOwned = (currentUser.squad || []).includes(f.id);
    const meta = playerMetadataMap[f.name] || {
      ovr: 80 + Math.min(10, f.goals * 2),
      country: "Europe",
      image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=700&q=80"
    };

    const card = document.createElement("div");
    card.className = "editorial-player-card";
    card.innerHTML = `
      <div class="card-photo-wrapper">
        <img 
          src="${meta.image}" 
          alt="${f.name}" 
          class="card-player-image" 
          loading="lazy"
          onerror="this.onerror=null; this.src='preview_hero.png';"
        >
        <div class="card-photo-scrim"></div>
        <div class="card-header-overlay">
          <div class="ovr-rating-box">
            <span class="ovr-num">${meta.ovr}</span>
            <span class="ovr-pos">${f.pos}</span>
          </div>
          <div class="club-crest-capsule">${f.club}</div>
        </div>
      </div>

      <div class="card-content-body">
        <div class="card-player-identity">
          <h3 class="card-pname">${f.name}</h3>
          <div class="card-pmeta">${f.club} &bull; ${f.league}</div>
        </div>

        <div class="card-telemetry-strip">
          <div class="cts-cell">
            <span class="cts-label">GOALS</span>
            <span class="cts-val">${f.goals}</span>
          </div>
          <div class="cts-cell">
            <span class="cts-label">POINTS</span>
            <span class="cts-val">${f.points}</span>
          </div>
          <div class="cts-cell">
            <span class="cts-label">RATING</span>
            <span class="cts-val lime-accent">${(7.8 + (f.goals * 0.15)).toFixed(1)}</span>
          </div>
        </div>

        <div class="card-footer-action">
          <div class="card-valuation-group">
            <span class="cv-caption">VALUATION</span>
            <span class="cv-headline">$${f.price.toLocaleString()}</span>
          </div>
          <div>
            ${isOwned
              ? `<button class="btn-owned-state" onclick="triggerTransferOutById(${f.id})">In Squad &bull; Sell</button>`
              : `<button class="btn-sign-contract" onclick="triggerTransferIn(${f.id})">Acquire Contract</button>`
            }
          </div>
        </div>
      </div>
    `;
    marketCardsGrid.appendChild(card);
  });
}

function setMarketRoleFilter(role) {
  selectedRoleFilter = role;
  segmentPillBtns.forEach(btn => {
    if (btn.getAttribute("data-pos") === role) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
  renderFutMarketCards();
}

// ==========================================================================
// CHAMPIONSHIP ARENA (MONOLITHIC PODIUM & STANDINGS)
// ==========================================================================
function renderLeaderboardPodium() {
  const ranked = [...managers].map(m => ({
    ...m,
    totalPoints: getPointsSum(m)
  })).sort((a, b) => b.totalPoints - a.totalPoints);

  // 1st Place (Gold Champion)
  if (ranked[0]) {
    document.getElementById("podium-name-1").textContent = ranked[0].name;
    document.getElementById("podium-pts-1").textContent = `${ranked[0].totalPoints} PTS`;
    document.getElementById("podium-char-1").textContent = ranked[0].name.charAt(0).toUpperCase();
  }
  // 2nd Place (Silver)
  if (ranked[1]) {
    document.getElementById("podium-name-2").textContent = ranked[1].name;
    document.getElementById("podium-pts-2").textContent = `${ranked[1].totalPoints} PTS`;
    document.getElementById("podium-char-2").textContent = ranked[1].name.charAt(0).toUpperCase();
  }
  // 3rd Place (Bronze)
  if (ranked[2]) {
    document.getElementById("podium-name-3").textContent = ranked[2].name;
    document.getElementById("podium-pts-3").textContent = `${ranked[2].totalPoints} PTS`;
    document.getElementById("podium-char-3").textContent = ranked[2].name.charAt(0).toUpperCase();
  }

  // Full League Standings Table
  fullStandingsTbody.innerHTML = "";
  ranked.forEach((m, idx) => {
    const isMe = m.id === currentUser.id;
    const tr = document.createElement("tr");
    if (isMe) {
      tr.style.background = "rgba(198, 243, 106, 0.05)";
      tr.style.borderLeft = "2px solid var(--color-signature-lime)";
    }

    const rankDisplay = (idx + 1).toString().padStart(2, "0");
    const statusText = (idx === 0) 
      ? '<span style="color: var(--color-signature-lime); font-weight: 700;">CHAMPION ✦</span>'
      : (idx < 3 ? '<span style="color: var(--color-warm-white); font-weight: 600;">PODIUM</span>' : '<span style="color: var(--color-muted-silver);">CONTENDER</span>');

    tr.innerHTML = `
      <td><span style="font-family: var(--font-mono); font-weight: 700; color: ${idx === 0 ? 'var(--color-signature-lime)' : 'var(--color-muted-silver)'};">${rankDisplay}</span></td>
      <td>
        <strong style="color: ${isMe ? 'var(--color-signature-lime)' : 'var(--color-warm-white)'}; font-size: 0.95rem;">${m.name} ${isMe ? '(You)' : ''}</strong>
      </td>
      <td><span style="font-family: var(--font-mono); color: var(--color-muted-silver);">${(m.squad || []).length} / ${MAX_SQUAD_CAPACITY}</span></td>
      <td><span style="font-family: var(--font-mono); color: var(--color-signature-lime);">$${m.budget.toLocaleString()}</span></td>
      <td><span style="font-family: var(--font-mono); color: var(--color-warm-white); font-weight: 700; font-size: 1rem;">${m.totalPoints} PTS</span></td>
      <td style="text-align: right; font-family: var(--font-mono); font-size: 0.72rem; letter-spacing: 0.08em;">${statusText}</td>
    `;
    fullStandingsTbody.appendChild(tr);
  });
}

// ==========================================================================
// MATCHDAY PERFORMANCE ENGINE (ADMIN)
// ==========================================================================
function populateMatchSimControls() {
  simPlayerSelect.innerHTML = "";
  footballers.forEach(f => {
    const opt = document.createElement("option");
    opt.value = f.id;
    opt.textContent = `${f.name} — ${f.club} (Current: ${f.points} pts, $${f.price.toLocaleString()})`;
    simPlayerSelect.appendChild(opt);
  });
  updateMatchImpactHUD();
}

window.stepGoals = function(delta) {
  let val = parseInt(simGoalsInput.value) + delta;
  if (val < 1) val = 1;
  if (val > 5) val = 5;
  simGoalsInput.value = val;
  updateMatchImpactHUD();
  playMechanicalTick();
};

simPlayerSelect.addEventListener("change", updateMatchImpactHUD);

function updateMatchImpactHUD() {
  const goals = parseInt(simGoalsInput.value || 1);
  previewPtsBoost.textContent = `+${goals * 5} Points`;
  previewValBoost.textContent = `+$${(goals * 1000).toLocaleString()}`;
}

matchSimForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fId = parseInt(simPlayerSelect.value);
  const goals = parseInt(simGoalsInput.value);

  if (isBackendLive) {
    try {
      const res = await fetch(`/api/match?footballerId=${fId}&goals=${goals}`, { method: "POST" });
      const data = await res.json();
      displayToast(data.message, "success");
      playCelebrationChord();
      triggerConfettiBurst();
      await syncDataWithBackend();
      addTimelineEvent(fId, goals);
      return;
    } catch (err) {
      console.warn("Backend match call failed, applying locally:", err);
    }
  }

  // Standalone fallback
  const f = footballers.find(item => item.id === fId);
  if (f) {
    f.goals += goals;
    f.points += goals * 5;
    f.price += goals * 1000;
    displayToast(`Recorded ${goals} goal(s) for ${f.name}! (+${goals*5} pts, +$${(goals*1000).toLocaleString()})`, "success");
    playCelebrationChord();
    triggerConfettiBurst();
    addTimelineEvent(fId, goals);
    renderMasterUI();
  }
});

function addTimelineEvent(fId, goals) {
  const f = footballers.find(item => item.id === fId);
  if (!f) return;
  const item = document.createElement("div");
  item.className = "timeline-item";
  item.innerHTML = `
    <div class="ti-bullet">✦</div>
    <div class="ti-body">
      <div class="ti-heading">${f.name} scored ${goals} goal(s)</div>
      <div class="ti-caption">Awarded +${goals*5} pts &bull; Valuation updated to $${f.price.toLocaleString()} in Java structures.</div>
    </div>
  `;
  timelineScrollFeed.insertBefore(item, timelineScrollFeed.firstChild);
}

window.clearActivityTimeline = function() {
  timelineScrollFeed.innerHTML = "";
};

// ==========================================================================
// TRANSFERS (BUY / SELL LINKED TO JAVA STRUCTURES)
// ==========================================================================
window.triggerTransferIn = async function(footballerId) {
  const f = footballers.find(item => item.id === footballerId);
  if (!f) return;

  if (isBackendLive) {
    try {
      const res = await fetch(`/api/buy?playerId=${currentUser.id}&footballerId=${footballerId}`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        displayToast(data.message, "success");
        playCelebrationChord();
        await syncDataWithBackend();
      } else {
        displayToast(data.message, "error");
      }
      return;
    } catch (err) {
      console.warn("Backend buy error, fallback:", err);
    }
  }

  // Standalone fallback
  if ((currentUser.squad || []).includes(footballerId)) {
    displayToast("Player already signed to squad.", "error");
    return;
  }
  if ((currentUser.squad || []).length >= MAX_SQUAD_CAPACITY) {
    displayToast(`Squad limit reached. Maximum ${MAX_SQUAD_CAPACITY} players allowed.`, "error");
    return;
  }
  if (currentUser.budget < f.price) {
    displayToast(`Insufficient liquidity! Required $${f.price.toLocaleString()}, reserve $${currentUser.budget.toLocaleString()}`, "error");
    return;
  }

  currentUser.budget -= f.price;
  currentUser.squad.push(f.id);
  if (!Array.isArray(currentUser.pitchLineup)) currentUser.pitchLineup = [];
  const def = getFormationDef(currentUser.formation);
  const requiredSlots = def.strata.reduce((acc, r) => acc + r.slots, 0);
  if (!currentUser.pitchLineup.includes(f.id)) {
    const emptySlotIdx = currentUser.pitchLineup.indexOf(0);
    if (emptySlotIdx !== -1) {
      currentUser.pitchLineup[emptySlotIdx] = f.id;
    } else if (currentUser.pitchLineup.length < requiredSlots) {
      currentUser.pitchLineup.push(f.id);
    }
  }
  displayToast(`Successfully signed ${f.name} for $${f.price.toLocaleString()}`, "success");
  playCelebrationChord();
  renderMasterUI();
};

window.triggerTransferOutById = function(id) {
  const f = footballers.find(item => item.id === id);
  if (f) triggerTransferOut(f);
};

window.triggerTransferOut = async function(player) {
  if (isBackendLive) {
    try {
      const res = await fetch(`/api/sell?playerId=${currentUser.id}&footballerId=${player.id}`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        displayToast(data.message, "info");
        playMechanicalTick();
        await syncDataWithBackend();
      } else {
        displayToast(data.message, "error");
      }
      return;
    } catch (err) {
      console.warn("Backend sell error, fallback:", err);
    }
  }

  currentUser.budget += player.price;
  currentUser.squad = currentUser.squad.filter(id => id !== player.id);
  currentUser.pitchLineup = (currentUser.pitchLineup || []).filter(id => id !== player.id);
  displayToast(`Released ${player.name}. Refunded $${player.price.toLocaleString()} to capital.`, "info");
  playMechanicalTick();
  renderMasterUI();
};

// ==========================================================================
// UEFA FINANCIAL FAIR PLAY AUDIT
// ==========================================================================
document.getElementById("btn-run-audit").addEventListener("click", () => {
  const violations = [];
  if (currentUser.budget < 0) violations.push("Negative Liquidity: Capital balance is overdrawn.");
  if ((currentUser.squad || []).length < MIN_SQUAD_CAPACITY) {
    violations.push(`Incomplete Starting XI: Has ${currentUser.squad.length} / ${MIN_SQUAD_CAPACITY} contracts required for matchplay.`);
  }

  const counts = {};
  (currentUser.squad || []).forEach(id => {
    const f = footballers.find(item => item.id === id);
    if (f) counts[f.club] = (counts[f.club] || 0) + 1;
  });
  for (const c in counts) {
    if (counts[c] > 3) violations.push(`Club Quota Breach: ${counts[c]} players from ${c} (Regulation ceiling: 3).`);
  }

  auditAlertBox.classList.remove("hidden");
  if (violations.length === 0) {
    auditAlertBox.style.background = "rgba(198, 243, 106, 0.08)";
    auditAlertBox.style.border = "1px solid var(--border-lime-subtle)";
    auditAlertBox.style.color = "var(--color-signature-lime)";
    auditAlertBox.innerHTML = "<strong>✦ UEFA Fair Play Certified:</strong> Squad complies with all tournament regulations, club quotas, and liquidity ceilings.";
    displayToast("Fair Play Certified!", "success");
    playCelebrationChord();
  } else {
    auditAlertBox.style.background = "rgba(244, 63, 94, 0.1)";
    auditAlertBox.style.border = "1px solid rgba(244, 63, 94, 0.35)";
    auditAlertBox.style.color = "#fda4af";
    auditAlertBox.innerHTML = "<strong>⚠ Fair Play Notice:</strong><br>" + violations.map(v => `&bull; ${v}`).join("<br>");
    displayToast("Fair Play violations detected.", "error");
  }
});

function setActiveFormation(newFmt) {
  const validFmt = getFormationKey(newFmt);
  currentUser.formation = validFmt;
  if (isBackendLive) {
    fetch(`/api/tactics?playerId=${currentUser.id}&action=setFormation&formation=${validFmt}`, { method: "POST" })
      .catch(err => console.warn("Backend formation sync error:", err));
  }
  const def = getFormationDef(validFmt);
  displayToast(`Tactical Plan changed to ${def.name}`, "success");
  playMechanicalTick();
  renderMasterUI();
}

// Formation Plan Select Trigger
const planSelectDropdown = document.getElementById("formation-plan-select");
if (planSelectDropdown) {
  planSelectDropdown.addEventListener("change", (e) => setActiveFormation(e.target.value));
}

document.querySelectorAll(".f-chip[data-formation]").forEach(chip => {
  chip.addEventListener("click", (e) => {
    e.stopPropagation();
    setActiveFormation(chip.dataset.formation);
    switchActiveView("view-tactics");
  });
});

// Smart Auto-Select (Intelligently fills the chosen tactical plan from owned inventory)
document.getElementById("btn-smart-fill").addEventListener("click", () => {
  const def = getFormationDef(currentUser.formation);
  const squad = (currentUser.squad || []).map(id => footballers.find(f => f.id === id)).filter(Boolean);

  if (squad.length === 0) {
    // If squad empty, buy first affordable player
    const affordable = footballers.filter(f => f.price <= currentUser.budget);
    if (affordable.length === 0) {
      displayToast("No affordable footballers within current reserve.", "error");
      return;
    }
    const pick = affordable[Math.floor(Math.random() * affordable.length)];
    triggerTransferIn(pick.id);
    return;
  }

  // Smart matching: for each slot in formation strata, find best matching owned player by position
  const newLineup = [];
  const usedIds = new Set();

  def.strata.forEach(rowDef => {
    for (let i = 0; i < rowDef.slots; i++) {
      let match = squad
        .filter(f => !usedIds.has(f.id) && f.pos === rowDef.pos)
        .sort((a, b) => b.points - a.points)[0];

      if (!match) {
        match = squad
          .filter(f => !usedIds.has(f.id))
          .sort((a, b) => b.points - a.points)[0];
      }

      if (match) {
        newLineup.push(match.id);
        usedIds.add(match.id);
      }
    }
  });

  currentUser.pitchLineup = newLineup;
  const assignedCount = newLineup.filter(Boolean).length;
  if (isBackendLive) {
    fetch(`/api/tactics?playerId=${currentUser.id}&action=setLineup&lineup=${newLineup.join(",")}`, { method: "POST" })
      .catch(err => console.warn("Backend lineup sync error:", err));
  }
  displayToast(`Auto-assigned ${assignedCount} starter${assignedCount === 1 ? "" : "s"} to ${def.name}!`, "success");
  playCelebrationChord();
  renderMasterUI();
});

// Reset Freeform Positions
const btnResetFreeLayout = document.getElementById("btn-reset-free-layout");
if (btnResetFreeLayout) {
  btnResetFreeLayout.addEventListener("click", () => {
    currentUser.freePositions = DEFAULT_FREE_COORDS.map(p => [...p]);
    if (isBackendLive) {
      fetch(`/api/tactics?playerId=${currentUser.id}&action=resetFreePositions`, { method: "POST" })
        .catch(err => console.warn("Backend reset free positions error:", err));
    }
    displayToast("Freeform pitch layout reset to balanced XI.", "info");
    playMechanicalTick();
    renderTacticalPitchField();
  });
}

// Bench All Players
const btnBenchAll = document.getElementById("btn-bench-all");
if (btnBenchAll) {
  btnBenchAll.addEventListener("click", () => {
    const activeOnPitch = (currentUser.pitchLineup || []).some(id => id > 0);
    if (!activeOnPitch) {
      displayToast("Pitch is already empty — all players are on the bench.", "info");
      return;
    }
    activeSwapSourceSlot = null;
    currentUser.pitchLineup = [];
    if (isBackendLive) {
      fetch(`/api/tactics?playerId=${currentUser.id}&action=setLineup&lineup=`, { method: "POST" })
        .catch(err => console.warn("Backend bench all error:", err));
    }
    displayToast("All players moved to inventory bench.", "info");
    playMechanicalTick();
    renderMasterUI();
  });
}

// ==========================================================================
// THE HERITAGE DRAFT WHEEL (DYNAMIC POOL & MATHEMATICALLY ALIGNED)
// ==========================================================================
let isRouletteSpinning = false;
let rouletteAngle = 0;
let currentWheelSlices = [];

function refreshWheelCandidates(targetWinner = null) {
  const unowned = footballers.filter(f => !(currentUser.squad || []).includes(f.id));
  let pool = [...unowned];

  if (targetWinner && !pool.some(p => p.id === targetWinner.id)) {
    pool.unshift(targetWinner);
  }

  if (pool.length < 6) {
    const owned = footballers.filter(f => (currentUser.squad || []).includes(f.id));
    for (const p of owned) {
      if (!pool.some(x => x.id === p.id)) pool.push(p);
      if (pool.length >= 6) break;
    }
  }

  if (pool.length === 0) pool = [...footballers];

  const selected = pool.slice(0, 8);
  const colors = ["#151917", "#1E2522", "#131715", "#222A26", "#171D1A", "#1F2723", "#141816", "#202824"];
  const textColors = ["#C6F36A", "#F4F3EF", "#929995", "#C6F36A", "#F4F3EF", "#929995", "#C6F36A", "#F4F3EF"];

  currentWheelSlices = selected.map((f, i) => ({
    player: f,
    name: f.name.split(" ").slice(-1)[0],
    fullName: f.name,
    club: f.club,
    pos: f.pos,
    color: colors[i % colors.length],
    text: textColors[i % textColors.length]
  }));
}

function drawRouletteWheel() {
  if (!rouletteCanvas) return;
  if (!currentWheelSlices || currentWheelSlices.length === 0) {
    refreshWheelCandidates();
  }
  const ctx = rouletteCanvas.getContext("2d");
  const slices = currentWheelSlices;
  const count = slices.length;
  if (count === 0) return;
  const arc = (2 * Math.PI) / count;
  const radius = rouletteCanvas.width / 2;

  ctx.clearRect(0, 0, rouletteCanvas.width, rouletteCanvas.height);
  ctx.save();
  ctx.translate(radius, radius);
  ctx.rotate(rouletteAngle);

  for (let i = 0; i < count; i++) {
    const a = i * arc;
    ctx.beginPath();
    ctx.fillStyle = slices[i].color;
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius - 4, a, a + arc);
    ctx.lineTo(0, 0);
    ctx.fill();

    ctx.strokeStyle = "rgba(244, 243, 239, 0.08)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Player text in editorial typography - mathematically flipped so NEVER upside down
    ctx.save();
    const sliceAngle = a + arc / 2;
    ctx.rotate(sliceAngle);
    ctx.font = "700 12px 'Syne', sans-serif";
    ctx.letterSpacing = "0.06em";
    ctx.fillStyle = slices[i].text;

    let normAngle = sliceAngle % (2 * Math.PI);
    if (normAngle < 0) normAngle += 2 * Math.PI;

    // Slices between PI/2 and 3*PI/2 would be upside down; flip 180 deg to keep baseline upright
    if (normAngle > Math.PI / 2 && normAngle < (3 * Math.PI) / 2) {
      ctx.rotate(Math.PI);
      ctx.textAlign = "left";
      ctx.fillText(slices[i].name.toUpperCase(), -(radius - 28), 4);
    } else {
      ctx.textAlign = "right";
      ctx.fillText(slices[i].name.toUpperCase(), radius - 28, 4);
    }
    ctx.restore();
  }

  // Precision Obsidian Center Hub
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, 2 * Math.PI);
  ctx.fillStyle = "#0B0D0C";
  ctx.fill();
  ctx.strokeStyle = "#C6F36A";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Subtle Center Dot
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, 2 * Math.PI);
  ctx.fillStyle = "#C6F36A";
  ctx.fill();

  ctx.restore();
}

btnTriggerRoulette.addEventListener("click", () => {
  modalRoulette.classList.add("active");
  roulettePrizeCard.classList.add("hidden");
  refreshWheelCandidates();
  drawRouletteWheel();
});

btnCloseRoulette.addEventListener("click", () => {
  if (isRouletteSpinning) return;
  modalRoulette.classList.remove("active");
});

btnSpinRoulette.addEventListener("click", async () => {
  if (isRouletteSpinning) return;

  const unowned = footballers.filter(f => !(currentUser.squad || []).includes(f.id));
  if (unowned.length === 0 && (currentUser.squad || []).length >= MAX_SQUAD_CAPACITY) {
    displayToast("Squad capacity reached and all contracts owned!", "info");
  }

  isRouletteSpinning = true;
  btnSpinRoulette.disabled = true;
  const originalText = btnSpinRoulette.textContent;
  btnSpinRoulette.textContent = "Drafting European Star...";
  roulettePrizeCard.classList.add("hidden");

  let wonPlayer = null;

  // 1. Fetch draft result from backend if live
  if (isBackendLive) {
    try {
      const res = await fetch(`/api/wheel?playerId=${currentUser.id}`, { method: "POST" });
      const data = await res.json();
      if (data.success && data.won) {
        wonPlayer = data.won;
      }
    } catch (err) {
      console.warn("Backend wheel spin failed, using fallback:", err);
    }
  }

  // Standalone fallback pick
  if (!wonPlayer) {
    wonPlayer = unowned.length > 0
      ? unowned[Math.floor(Math.random() * unowned.length)]
      : footballers[Math.floor(Math.random() * footballers.length)];
  }

  // Ensure won player is represented on the wheel
  refreshWheelCandidates(wonPlayer);
  let winIndex = currentWheelSlices.findIndex(s => s.player && s.player.id === wonPlayer.id);
  if (winIndex === -1) {
    currentWheelSlices[0] = {
      player: wonPlayer,
      name: wonPlayer.name.split(" ").slice(-1)[0],
      fullName: wonPlayer.name,
      club: wonPlayer.club,
      pos: wonPlayer.pos,
      color: "#1E2522",
      text: "#C6F36A"
    };
    winIndex = 0;
  }

  const count = currentWheelSlices.length;
  const arc = (2 * Math.PI) / count;
  const sliceCenter = (winIndex + 0.5) * arc;

  // Top pointer is at -PI/2. Needle aligns precisely at slice center:
  // finalAngle = -PI/2 - sliceCenter
  let targetModulo = (-Math.PI / 2 - sliceCenter) % (2 * Math.PI);
  if (targetModulo < 0) targetModulo += 2 * Math.PI;

  let currentNorm = rouletteAngle % (2 * Math.PI);
  if (currentNorm < 0) currentNorm += 2 * Math.PI;

  let delta = (targetModulo - currentNorm) % (2 * Math.PI);
  if (delta < 0) delta += 2 * Math.PI;

  const fullSpins = (5 + Math.floor(Math.random() * 3)) * 2 * Math.PI;
  const totalRotation = delta + fullSpins;
  const startAngle = rouletteAngle;
  const duration = 4200;
  const start = performance.now();
  let lastClick = 0;

  function runSpin(now) {
    const elapsed = now - start;
    const progress = Math.min(1, elapsed / duration);
    const ease = 1 - Math.pow(1 - progress, 3.4); // Apple cubic ease
    rouletteAngle = startAngle + totalRotation * ease;

    if (now - lastClick > 90 * (1 + ease * 3.8)) {
      playMechanicalTick();
      lastClick = now;
    }

    drawRouletteWheel();

    if (progress < 1) {
      requestAnimationFrame(runSpin);
    } else {
      isRouletteSpinning = false;
      btnSpinRoulette.disabled = false;
      btnSpinRoulette.textContent = originalText;
      onRouletteStopped(wonPlayer);
    }
  }

  requestAnimationFrame(runSpin);
});

async function onRouletteStopped(won) {
  playCelebrationChord();
  triggerConfettiBurst();
  roulettePrizeCard.classList.remove("hidden");
  roulettePrizeText.innerHTML = `✦ Heritage Draft Pick Awarded: <strong>${won.name}</strong> (${won.club})`;

  if (isBackendLive) {
    await syncDataWithBackend();
    displayToast(`Drafted ${won.name} to squad for FREE!`, "success");
  } else {
    // Standalone fallback
    if ((currentUser.squad || []).length < MAX_SQUAD_CAPACITY) {
      currentUser.squad.push(won.id);
      displayToast(`Drafted ${won.name} to squad for FREE!`, "success");
    } else {
      currentUser.budget += won.price;
      displayToast(`Squad full! Converted to $${won.price.toLocaleString()} cash purse!`, "success");
    }
    renderMasterUI();
  }
}

// ==========================================================================
// NAVIGATION & VIEW SWITCHING
// ==========================================================================
const navSegmentItems = document.querySelectorAll(".nav-link-btn, .nav-segment-item");
navSegmentItems.forEach(item => {
  item.addEventListener("click", () => {
    const target = item.getAttribute("data-view");
    switchActiveView(target);
    playMechanicalTick();
  });
});

window.switchActiveView = function(viewId) {
  if (activeSwapSourceSlot !== null) {
    activeSwapSourceSlot = null;
  }
  navSegmentItems.forEach(btn => {
    if (btn.getAttribute("data-view") === viewId) btn.classList.add("active");
    else btn.classList.remove("active");
  });

  document.querySelectorAll(".app-view").forEach(panel => {
    if (panel.id === viewId) {
      panel.classList.add("active");
    } else {
      panel.classList.remove("active");
    }
  });

  try {
    history.replaceState(null, '', '#' + viewId);
  } catch (e) {}

  if (viewId === "view-tactics") {
    requestAnimationFrame(resizePlanSelect);
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.addEventListener("resize", resizePlanSelect);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(resizePlanSelect);
}

// Search & Filtering
marketSearchField.addEventListener("input", () => {
  btnResetSearch.style.display = marketSearchField.value ? "block" : "none";
  renderFutMarketCards();
});
btnResetSearch.addEventListener("click", () => {
  marketSearchField.value = "";
  btnResetSearch.style.display = "none";
  renderFutMarketCards();
});

segmentPillBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    segmentPillBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedRoleFilter = btn.getAttribute("data-pos");
    renderFutMarketCards();
    playMechanicalTick();
  });
});

marketLeagueSelect.addEventListener("change", renderFutMarketCards);
marketSortSelect.addEventListener("change", renderFutMarketCards);

// Toast Notification Shelf
function displayToast(msg, type = "info") {
  const toast = document.createElement("div");
  toast.className = `editorial-toast ${type}`;
  toast.innerHTML = `<span style="color: ${type === 'success' ? 'var(--color-signature-lime)' : (type === 'error' ? '#f43f5e' : 'var(--color-muted-silver)')}">✦</span><span>${msg}</span>`;
  toastShelf.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    toast.style.transition = "all 0.25s var(--ease-apple)";
    setTimeout(() => toast.remove(), 260);
  }, 3500);
}

// Initial Synchronous Render with Seed Data
loadDefaultSeed();
renderMasterUI();
drawRouletteWheel();

// Async Data Synchronization with Live Java Backend
syncDataWithBackend();

// URL Deep-Linking & History Support (e.g., #view-tactics, ?view=market)
const urlParams = new URLSearchParams(window.location.search);
const initialViewParam = urlParams.get("view") || window.location.hash.replace("#", "");
if (initialViewParam) {
  const targetId = initialViewParam.startsWith("view-") ? initialViewParam : `view-${initialViewParam}`;
  if (document.getElementById(targetId)) {
    switchActiveView(targetId);
  }
}

// ==========================================================================
// TACTICAL SLOT PICKER & TOKEN ACTION MODALS
// ==========================================================================
const modalSlotPicker = document.getElementById("modal-slot-picker");
const btnCloseSlotPicker = document.getElementById("btn-close-slot-picker");
const btnCancelSlotPicker = document.getElementById("btn-cancel-slot-picker");
const slotPickerTitle = document.getElementById("slot-picker-title");
const slotPickerSubtext = document.getElementById("slot-picker-subtext");
const slotPickerCandidates = document.getElementById("slot-picker-candidates");

const modalTokenAction = document.getElementById("modal-token-action");
const btnCloseTokenAction = document.getElementById("btn-close-token-action");
const tokenActionPlayerName = document.getElementById("token-action-player-name");
const tokenActionPlayerMeta = document.getElementById("token-action-player-meta");
const btnActionSwapSlot = document.getElementById("btn-action-swap-slot");
const btnActionBenchPlayer = document.getElementById("btn-action-bench-player");
const btnActionReplaceInv = document.getElementById("btn-action-replace-inv");
const btnActionReleasePlayer = document.getElementById("btn-action-release-player");

function openSlotPickerModal(slotIndex, posCode, label) {
  currentModalSlotIndex = slotIndex;
  if (!modalSlotPicker) return;
  modalSlotPicker.classList.add("active");
  if (slotPickerTitle) slotPickerTitle.textContent = `Assign ${label} (Slot #${slotIndex + 1})`;
  if (slotPickerSubtext) slotPickerSubtext.textContent = `Select an owned footballer from your inventory to deploy into this tactical position.`;
  if (slotPickerCandidates) slotPickerCandidates.innerHTML = "";

  const startersSet = new Set(currentUser.pitchLineup || []);
  const benchPlayers = (currentUser.squad || [])
    .filter(id => !startersSet.has(id))
    .map(id => footballers.find(f => f.id === id))
    .filter(Boolean)
    .sort((a, b) => {
      const aMatch = a.pos === posCode ? 1 : 0;
      const bMatch = b.pos === posCode ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return b.points - a.points;
    });

  if (benchPlayers.length === 0) {
    if (slotPickerCandidates) {
      slotPickerCandidates.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 36px 16px; color: var(--color-muted-silver);">
          <p style="margin-bottom: 14px; font-size: 0.95rem;">All your contracted footballers are currently on the pitch!</p>
          <button class="btn-apple-primary" onclick="modalSlotPicker.classList.remove('active'); switchActiveView('view-market');">
            Sign More Players on Transfer Market
          </button>
        </div>
      `;
    }
    return;
  }

  const isAnyFit = posCode === "ANY";
  if (slotPickerSubtext) {
    slotPickerSubtext.textContent = isAnyFit
      ? "Select any owned footballer from your inventory to place on this free pitch spot."
      : "Select an owned footballer from your inventory to deploy into this tactical position.";
  }

  benchPlayers.forEach(f => {
    const isMatchingPos = isAnyFit || f.pos === posCode;
    const badgeLabel = isAnyFit ? f.pos : (isMatchingPos ? `${f.pos} • FIT` : f.pos);
    const card = document.createElement("div");
    card.className = "slot-candidate-card" + (!isAnyFit && isMatchingPos ? " slot-candidate-match" : "");
    card.innerHTML = `
      <div class="slot-cand-header">
        <span class="pos-badge" style="${isMatchingPos ? 'background: rgba(198, 243, 106, 0.18); color: var(--color-signature-lime);' : ''}">${badgeLabel}</span>
        <span style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--color-signature-lime); font-weight: 700;">$${f.price.toLocaleString()}</span>
      </div>
      <div>
        <div class="slot-cand-name">${f.name}</div>
        <div class="slot-cand-club">${f.club} &bull; ${f.points} PTS</div>
      </div>
      <button class="btn-apple-secondary" style="margin-top: 4px; padding: 4px 10px; font-size: 0.75rem;">
        Assign to Position
      </button>
    `;
    card.addEventListener("click", () => {
      currentUser.pitchLineup[slotIndex] = f.id;
      if (isBackendLive) {
        fetch(`/api/tactics?playerId=${currentUser.id}&action=assignSlot&slotIndex=${slotIndex}&footballerId=${f.id}`, { method: "POST" })
          .catch(err => console.warn("Backend assign error:", err));
      }
      displayToast(`Assigned ${f.name} to ${label}!`, "success");
      modalSlotPicker.classList.remove("active");
      playCelebrationChord();
      renderMasterUI();
    });
    slotPickerCandidates.appendChild(card);
  });
}

let currentModalSlotPos = null;
let currentModalSlotLabel = "Position";

function openTokenActionModal(player, slotIndex, slotPos = null, slotLabel = "Position") {
  currentModalSlotIndex = slotIndex;
  currentModalPlayer = player;
  currentModalSlotPos = slotPos || player.pos;
  currentModalSlotLabel = slotLabel || "Position";
  if (!modalTokenAction) return;

  modalTokenAction.classList.add("active");
  if (tokenActionPlayerName) tokenActionPlayerName.textContent = player.name;
  if (tokenActionPlayerMeta) tokenActionPlayerMeta.textContent = `${player.pos} • ${player.club} • $${player.price.toLocaleString()} • ${player.points} PTS (Slot #${slotIndex + 1} · ${currentModalSlotLabel})`;
}

if (btnCloseSlotPicker) btnCloseSlotPicker.addEventListener("click", () => modalSlotPicker.classList.remove("active"));
if (btnCancelSlotPicker) btnCancelSlotPicker.addEventListener("click", () => modalSlotPicker.classList.remove("active"));

if (btnCloseTokenAction) btnCloseTokenAction.addEventListener("click", () => modalTokenAction.classList.remove("active"));

// Close modals on backdrop click or Escape key (unless roulette wheel is actively spinning)
[
  { el: modalSlotPicker, canClose: () => true },
  { el: modalTokenAction, canClose: () => true },
  { el: modalRoulette, canClose: () => !isRouletteSpinning }
].forEach(({ el, canClose }) => {
  if (!el) return;
  el.addEventListener("click", (e) => {
    if (e.target === el && canClose()) {
      el.classList.remove("active");
    }
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (modalTokenAction?.classList.contains("active")) modalTokenAction.classList.remove("active");
  if (modalSlotPicker?.classList.contains("active")) modalSlotPicker.classList.remove("active");
  if (modalRoulette?.classList.contains("active") && !isRouletteSpinning) modalRoulette.classList.remove("active");
  if (activeSwapSourceSlot !== null) {
    activeSwapSourceSlot = null;
    renderTacticalPitchField();
    displayToast("Position swap cancelled.", "info");
  }
});

if (btnActionSwapSlot) {
  btnActionSwapSlot.addEventListener("click", () => {
    activeSwapSourceSlot = currentModalSlotIndex;
    modalTokenAction.classList.remove("active");
    renderTacticalPitchField();
    displayToast(`Swap Mode: Click any slot to swap with ${currentModalPlayer.name} (Esc to cancel).`, "info");
    playMechanicalTick();
  });
}

if (btnActionBenchPlayer) {
  btnActionBenchPlayer.addEventListener("click", () => {
    modalTokenAction.classList.remove("active");
    benchPlayerById(currentModalPlayer.id);
  });
}

if (btnActionReplaceInv) {
  btnActionReplaceInv.addEventListener("click", () => {
    modalTokenAction.classList.remove("active");
    openSlotPickerModal(currentModalSlotIndex, currentModalSlotPos || currentModalPlayer.pos, currentModalSlotLabel);
  });
}

if (btnActionReleasePlayer) {
  btnActionReleasePlayer.addEventListener("click", () => {
    modalTokenAction.classList.remove("active");
    triggerTransferOutById(currentModalPlayer.id);
  });
}

window.benchPlayerById = async function(id) {
  if (Array.isArray(currentUser.pitchLineup)) {
    const idx = currentUser.pitchLineup.indexOf(id);
    if (idx !== -1) {
      currentUser.pitchLineup[idx] = 0;
    }
  }
  if (isBackendLive) {
    try {
      await fetch(`/api/tactics?playerId=${currentUser.id}&action=removeFromPitch&footballerId=${id}`, { method: "POST" });
    } catch (err) {
      console.warn("Backend bench error:", err);
    }
  }
  const f = footballers.find(item => item.id === id);
  displayToast(`${f ? f.name : "Player"} moved to inventory bench.`, "info");
  playMechanicalTick();
  renderMasterUI();
};

window.deployBenchPlayerToPitch = async function(id) {
  if (!Array.isArray(currentUser.pitchLineup)) currentUser.pitchLineup = [];
  const def = getFormationDef(currentUser.formation);
  const totalSlots = def.strata.reduce((acc, r) => acc + r.slots, 0);

  // If player is already on pitch in another slot, clear that slot
  const existingIdx = currentUser.pitchLineup.indexOf(id);
  if (existingIdx !== -1) {
    currentUser.pitchLineup[existingIdx] = 0;
  }

  let targetSlot = -1;
  for (let i = 0; i < totalSlots; i++) {
    if (!currentUser.pitchLineup[i]) {
      targetSlot = i;
      break;
    }
  }

  if (targetSlot === -1) {
    targetSlot = Math.max(0, totalSlots - 1);
  }
  currentUser.pitchLineup[targetSlot] = id;

  if (isBackendLive) {
    try {
      await fetch(`/api/tactics?playerId=${currentUser.id}&action=assignSlot&slotIndex=${targetSlot}&footballerId=${id}`, { method: "POST" });
    } catch (err) {
      console.warn("Backend deploy error:", err);
    }
  }

  const f = footballers.find(item => item.id === id);
  displayToast(`Deployed ${f ? f.name : "Player"} into starting lineup!`, "success");
  playCelebrationChord();
  renderMasterUI();
};

// ==========================================================================
// PLAYER INVENTORY FILTERS & SEARCH LISTENERS
// ==========================================================================
const invSearchField = document.getElementById("inventory-search-field");
const btnResetInvSearch = document.getElementById("btn-reset-inv-search");
const invSortSelect = document.getElementById("inventory-sort-select");

if (invSearchField) {
  invSearchField.addEventListener("input", () => {
    if (btnResetInvSearch) btnResetInvSearch.style.display = invSearchField.value ? "block" : "none";
    renderInventoryView();
  });
}

if (btnResetInvSearch) {
  btnResetInvSearch.addEventListener("click", () => {
    invSearchField.value = "";
    btnResetInvSearch.style.display = "none";
    renderInventoryView();
  });
}

if (invSortSelect) {
  invSortSelect.addEventListener("change", renderInventoryView);
}

document.querySelectorAll("#inv-status-filter-group .segment-pill-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#inv-status-filter-group .segment-pill-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedInvStatusFilter = btn.getAttribute("data-inv-status");
    renderInventoryView();
    playMechanicalTick();
  });
});

document.querySelectorAll("#inv-pos-filter-group .segment-pill-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#inv-pos-filter-group .segment-pill-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedInvPosFilter = btn.getAttribute("data-inv-pos");
    renderInventoryView();
    playMechanicalTick();
  });
});
