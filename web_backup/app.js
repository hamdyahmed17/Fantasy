// ==========================================================================
// APEX ELITE — PROFESSIONAL JAVASCRIPT ENGINE (LINKED TO JAVA BACKEND)
// ==========================================================================

let footballers = [];
let managers = [];
let currentUser = { id: 2, name: "Hamdy", budget: 100000, squad: [] };
let selectedRoleFilter = "ALL";
let isBackendLive = false;

const MAX_SQUAD_CAPACITY = 5;
const INITIAL_BUDGET_CAP = 100000;

// Overall Ratings (OVR) mapping for FIFA Ultimate Team style cards
const playerOvrMap = {
  "Mohamed Salah": 91,
  "Erling Haaland": 91,
  "Vinicius Jr": 90,
  "Jude Bellingham": 89,
  "Kevin De Bruyne": 89,
  "Bukayo Saka": 88,
  "Rodri": 88,
  "Virgil van Dijk": 87,
  "Alisson Becker": 87,
  "Thibaut Courtois": 87,
  "Pedri": 86,
  "Martin Odegaard": 86,
  "William Saliba": 85,
  "Antonio Rüdiger": 85,
  "David Raya": 84,
  "Kyle Walker": 83
};

// DOM Cache
const serverCapsule = document.getElementById("server-capsule");
const serverStatusLabel = document.getElementById("server-status-label");
const hudBudgetDisplay = document.getElementById("hud-budget-display");
const hudBudgetBar = document.getElementById("hud-budget-bar");
const hudPointsDisplay = document.getElementById("hud-points-display");
const hudRankDisplay = document.getElementById("hud-rank-display");
const sideManagerName = document.getElementById("side-manager-name");
const sideAvatarChar = document.getElementById("side-avatar-char");
const railSquadCount = document.getElementById("rail-squad-count");

// Pitch Slots
const slotsFwd = document.getElementById("slots-fwd");
const slotsMid = document.getElementById("slots-mid");
const slotsDef = document.getElementById("slots-def");
const slotsGk = document.getElementById("slots-gk");

// Roster & Financials
const squadTableRows = document.getElementById("squad-table-rows");
const emptySquadState = document.getElementById("empty-squad-state");
const rosterBadgePill = document.getElementById("roster-badge-pill");
const finProgressFill = document.getElementById("fin-progress-fill");
const finPercentText = document.getElementById("fin-percent-text");
const finSquadVal = document.getElementById("fin-squad-val");
const finCashVal = document.getElementById("fin-cash-val");
const fairplayCardAlert = document.getElementById("fairplay-card-alert");

// Market Elements
const marketSearchInput = document.getElementById("market-search-input");
const btnClearSearch = document.getElementById("btn-clear-search");
const selectLeague = document.getElementById("select-league");
const selectSort = document.getElementById("select-sort");
const futCardsGrid = document.getElementById("fut-cards-grid");
const roleFilterBtns = document.querySelectorAll(".role-pill-btn");

// Standings
const fullStandingsTbody = document.getElementById("full-standings-tbody");

// Match Sim
const selectSimPlayer = document.getElementById("select-sim-player");
const inputGoals = document.getElementById("input-goals");
const hudPtsBoost = document.getElementById("hud-pts-boost");
const hudValBoost = document.getElementById("hud-val-boost");
const formMatchSim = document.getElementById("form-match-sim");
const matchFeedTimeline = document.getElementById("match-feed-timeline");

// Golden Roulette
const btnOpenRoulette = document.getElementById("btn-open-roulette");
const modalRoulette = document.getElementById("modal-roulette");
const btnCloseRoulette = document.getElementById("btn-close-roulette");
const actionSpinRoulette = document.getElementById("action-spin-roulette");
const rouletteCanvas = document.getElementById("roulette-canvas");
const roulettePrizeBanner = document.getElementById("roulette-prize-banner");
const roulettePrizeText = document.getElementById("roulette-prize-text");

// Confetti Canvas
const confettiCanvas = document.getElementById("confetti-canvas");
const toastHub = document.getElementById("toast-hub");

// ==========================================================================
// AUDIO SYNTHESIZER (ZERO EXTERNAL MP3 ASSETS)
// ==========================================================================
let audioContextInstance = null;

function getAudioContext() {
  if (!audioContextInstance) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    audioContextInstance = new AudioCtx();
  }
  if (audioContextInstance.state === "suspended") {
    audioContextInstance.resume();
  }
  return audioContextInstance;
}

function playMechanicalTick() {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(750, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(250, ctx.currentTime + 0.035);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.04);
  } catch (e) {}
}

function playCelebrationChord() {
  try {
    const ctx = getAudioContext();
    [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, ctx.currentTime + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.05 + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.05);
      osc.stop(ctx.currentTime + idx * 0.05 + 0.55);
    });
  } catch (e) {}
}

// ==========================================================================
// CONFETTI BURST ANIMATION
// ==========================================================================
let confettiParticles = [];
let confettiAnimId = null;

function launchConfettiBurst() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  const ctx = confettiCanvas.getContext("2d");
  const colors = ["#00f59b", "#fbbf24", "#38bdf8", "#f43f5e", "#ffffff", "#a855f7"];

  confettiParticles = [];
  for (let i = 0; i < 90; i++) {
    confettiParticles.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.5) * 16 - 4,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      decay: Math.random() * 0.015 + 0.01
    });
  }

  if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

  function loop() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    let activeCount = 0;

    confettiParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35; // gravity
      p.alpha -= p.decay;

      if (p.alpha > 0) {
        activeCount++;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.7);
        ctx.restore();
      }
    });

    if (activeCount > 0) {
      confettiAnimId = requestAnimationFrame(loop);
    } else {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  loop();
}

// ==========================================================================
// DATA SYNCHRONIZATION WITH JAVA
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
    serverCapsule.className = "server-status-capsule";
    serverCapsule.innerHTML = `<span class="status-pulse-dot"></span><span>Java Backend (Live Port 8080)</span>`;
    renderMasterUI();
  } catch (err) {
    isBackendLive = false;
    serverCapsule.className = "server-status-capsule";
    serverCapsule.style.borderColor = "rgba(251, 191, 36, 0.4)";
    serverCapsule.innerHTML = `<span class="status-pulse-dot" style="background:#fbbf24; box-shadow:0 0 8px #fbbf24;"></span><span style="color:#fbbf24;">Standalone Demo (Option 5 in Java CLI)</span>`;
    loadDefaultSeed();
    renderMasterUI();
  }
}

function loadDefaultSeed() {
  if (footballers.length === 0) {
    footballers = [
      { id: 1, name: "Mohamed Salah", club: "Liverpool", league: "Premier League", pos: "FWD", price: 18000, points: 45, goals: 9 },
      { id: 2, name: "Erling Haaland", club: "Manchester City", league: "Premier League", pos: "FWD", price: 17000, points: 40, goals: 8 },
      { id: 3, name: "Vinicius Jr", club: "Real Madrid", league: "La Liga", pos: "FWD", price: 15500, points: 30, goals: 6 },
      { id: 4, name: "Bukayo Saka", club: "Arsenal", league: "Premier League", pos: "FWD", price: 12500, points: 22, goals: 4 },
      { id: 5, name: "Jude Bellingham", club: "Real Madrid", league: "La Liga", pos: "MID", price: 13500, points: 24, goals: 4 },
      { id: 6, name: "Kevin De Bruyne", club: "Manchester City", league: "Premier League", pos: "MID", price: 12500, points: 18, goals: 2 },
      { id: 7, name: "Rodri", club: "Manchester City", league: "Premier League", pos: "MID", price: 11000, points: 15, goals: 2 },
      { id: 8, name: "Pedri", club: "Barcelona", league: "La Liga", pos: "MID", price: 10500, points: 14, goals: 1 },
      { id: 9, name: "Martin Odegaard", club: "Arsenal", league: "Premier League", pos: "MID", price: 11000, points: 16, goals: 2 },
      { id: 10, name: "Virgil van Dijk", club: "Liverpool", league: "Premier League", pos: "DEF", price: 8500, points: 12, goals: 1 },
      { id: 11, name: "William Saliba", club: "Arsenal", league: "Premier League", pos: "DEF", price: 8000, points: 14, goals: 1 },
      { id: 12, name: "Antonio Rüdiger", club: "Real Madrid", league: "La Liga", pos: "DEF", price: 8000, points: 11, goals: 0 },
      { id: 13, name: "Kyle Walker", club: "Manchester City", league: "Premier League", pos: "DEF", price: 7500, points: 10, goals: 0 },
      { id: 14, name: "Alisson Becker", club: "Liverpool", league: "Premier League", pos: "GK", price: 6500, points: 15, goals: 0 },
      { id: 15, name: "Thibaut Courtois", club: "Real Madrid", league: "La Liga", pos: "GK", price: 6500, points: 12, goals: 0 },
      { id: 16, name: "David Raya", club: "Arsenal", league: "Premier League", pos: "GK", price: 6000, points: 14, goals: 0 }
    ];
    managers = [
      { id: 2, name: "Hamdy", budget: 100000, squad: [] },
      { id: 3, name: "Omar", budget: 15000, squad: [2, 7, 11, 14, 5] },
      { id: 4, name: "Karim", budget: 12500, squad: [1, 6, 10, 16, 4] },
      { id: 5, name: "Youssef", budget: 18000, squad: [3, 8, 12, 15, 9] },
      { id: 6, name: "Mostafa", budget: 11000, squad: [2, 1, 13, 16, 8] }
    ];
    currentUser = managers[0];
  }
}

// ==========================================================================
// RENDER MASTER UI
// ==========================================================================
function renderMasterUI() {
  renderCommandHeader();
  renderTacticalPitchField();
  renderRosterHub();
  renderFutMarketCards();
  renderLeaderboardArena();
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

function renderCommandHeader() {
  hudBudgetDisplay.textContent = `$${currentUser.budget.toLocaleString()}`;
  const totalPts = getPointsSum(currentUser);
  hudPointsDisplay.innerHTML = `${totalPts} <span class="pts-tag">PTS</span>`;

  sideManagerName.textContent = currentUser.name;
  sideAvatarChar.textContent = (currentUser.name || "H").charAt(0).toUpperCase();

  const count = currentUser.squad ? currentUser.squad.length : 0;
  railSquadCount.textContent = `${count}/${MAX_SQUAD_CAPACITY}`;

  const rankSorted = [...managers].sort((a, b) => getPointsSum(b) - getPointsSum(a));
  const myRank = rankSorted.findIndex(m => m.id === currentUser.id);
  hudRankDisplay.textContent = `RANK #${myRank >= 0 ? myRank + 1 : rankSorted.length}`;

  const pct = Math.max(0, Math.min(100, Math.round((currentUser.budget / INITIAL_BUDGET_CAP) * 100)));
  hudBudgetBar.style.width = `${pct}%`;

  // Financial card in Stadium View
  finPercentText.textContent = `${pct}% AVAILABLE`;
  finProgressFill.style.width = `${pct}%`;
  finCashVal.textContent = `$${currentUser.budget.toLocaleString()}`;
  const totalSquadVal = getSquadValueSum(currentUser);
  finSquadVal.textContent = `$${totalSquadVal.toLocaleString()}`;
}

// ==========================================================================
// TACTICAL PITCH VIEW
// ==========================================================================
function renderTacticalPitchField() {
  slotsFwd.innerHTML = "";
  slotsMid.innerHTML = "";
  slotsDef.innerHTML = "";
  slotsGk.innerHTML = "";

  const squadPlayers = (currentUser.squad || []).map(id => footballers.find(f => f.id === id)).filter(Boolean);

  const fwds = squadPlayers.filter(f => f.pos === "FWD");
  const mids = squadPlayers.filter(f => f.pos === "MID");
  const defs = squadPlayers.filter(f => f.pos === "DEF");
  const gks = squadPlayers.filter(f => f.pos === "GK");

  renderSlotRow(slotsFwd, fwds, 1, "FWD");
  renderSlotRow(slotsMid, mids, 2, "MID");
  renderSlotRow(slotsDef, defs, 1, "DEF");
  renderSlotRow(slotsGk, gks, 1, "GK");
}

function renderSlotRow(container, playersInRow, targetSlots, posLabel) {
  playersInRow.forEach(f => {
    const token = document.createElement("div");
    token.className = `pitch-player-kit kit-${f.pos}`;
    const initial = f.name.split(" ").slice(-1)[0].charAt(0);
    token.innerHTML = `
      <div class="kit-badge-circle">${initial}</div>
      <div class="kit-player-name">${f.name.split(" ").slice(-1)[0]}</div>
      <div class="kit-player-club">${f.club}</div>
      <div class="kit-stat-tags">
        <span class="text-gold">${f.points}p</span>
        <span class="text-neon">$${Math.round(f.price/1000)}k</span>
      </div>
    `;
    token.addEventListener("click", () => {
      triggerTransferOut(f);
    });
    container.appendChild(token);
  });

  const slotsNeeded = Math.max(0, targetSlots - playersInRow.length);
  for (let i = 0; i < slotsNeeded; i++) {
    const emptySlot = document.createElement("div");
    emptySlot.className = "pitch-empty-slot";
    emptySlot.innerHTML = `
      <span class="pes-icon">+</span>
      <span class="pes-pos">${posLabel}</span>
    `;
    emptySlot.addEventListener("click", () => {
      setMarketRoleFilter(posLabel);
      navigateToTab("view-market");
    });
    container.appendChild(emptySlot);
  }
}

// ==========================================================================
// ROSTER HUB TABLE
// ==========================================================================
function renderRosterHub() {
  squadTableRows.innerHTML = "";
  const squad = (currentUser.squad || []).map(id => footballers.find(f => f.id === id)).filter(Boolean);

  rosterBadgePill.textContent = `${squad.length} / ${MAX_SQUAD_CAPACITY} SIGNED`;

  if (squad.length === 0) {
    emptySquadState.classList.remove("hidden");
    return;
  }
  emptySquadState.classList.add("hidden");

  squad.forEach(f => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="player-pro-identity">
          <div class="ppi-initial">${f.name.charAt(0)}</div>
          <div>
            <div class="ppi-name">${f.name}</div>
            <div class="ppi-club">${f.club} &bull; ${f.league}</div>
          </div>
        </div>
      </td>
      <td><span class="role-tag role-${f.pos}">${f.pos}</span></td>
      <td><strong class="text-neon text-mono">$${f.price.toLocaleString()}</strong></td>
      <td><strong class="text-gold text-mono">${f.points} pts</strong></td>
      <td style="text-align: right;">
        <button class="btn-elite btn-danger-soft btn-xs" onclick="triggerTransferOutById(${f.id})">
          Sell Refund
        </button>
      </td>
    `;
    squadTableRows.appendChild(tr);
  });
}

// ==========================================================================
// FUT HOLOGRAPHIC MARKET CARDS
// ==========================================================================
function renderFutMarketCards() {
  futCardsGrid.innerHTML = "";
  const query = (marketSearchInput.value || "").toLowerCase().trim();
  const league = selectLeague.value;
  const sort = selectSort.value;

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
    futCardsGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--text-faint);">
        <h3>No Players Found</h3>
        <p>Try refining your search keyword or clearing the role filter.</p>
      </div>
    `;
    return;
  }

  list.forEach(f => {
    const isOwned = (currentUser.squad || []).includes(f.id);
    const ovr = playerOvrMap[f.name] || (80 + Math.min(10, f.goals * 2));

    const card = document.createElement("div");
    card.className = "fut-card";
    card.innerHTML = `
      <div>
        <div class="fut-card-head">
          <div class="fut-ovr-box">
            <div class="fut-ovr-num">${ovr}</div>
            <div class="fut-ovr-pos">${f.pos}</div>
          </div>
          <div class="fut-info-box">
            <div class="fut-player-name">${f.name}</div>
            <div class="fut-player-club">${f.club} • ${f.league}</div>
          </div>
        </div>

        <div class="fut-stats-strip">
          <div class="fss-cell">
            <div class="fss-lbl">GOALS</div>
            <div class="fss-val">${f.goals}</div>
          </div>
          <div class="fss-cell">
            <div class="fss-lbl">FANTASY PTS</div>
            <div class="fss-val gold">${f.points}</div>
          </div>
          <div class="fss-cell">
            <div class="fss-lbl">FORM</div>
            <div class="fss-val text-neon">▲ ${(7.8 + (f.goals * 0.2)).toFixed(1)}</div>
          </div>
        </div>
      </div>

      <div class="fut-card-footer">
        <div>
          <div class="val-subtitle">VALUATION</div>
          <div class="valuation-num">$${f.price.toLocaleString()}</div>
        </div>

        <div>
          ${isOwned
            ? `<button class="btn-elite btn-danger-soft btn-sm" onclick="triggerTransferOutById(${f.id})">In Squad (Sell)</button>`
            : `<button class="btn-elite btn-neon btn-sm" onclick="triggerTransferIn(${f.id})">Sign Player ➔</button>`
          }
        </div>
      </div>
    `;
    futCardsGrid.appendChild(card);
  });
}

function setMarketRoleFilter(role) {
  selectedRoleFilter = role;
  roleFilterBtns.forEach(btn => {
    if (btn.getAttribute("data-role") === role) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
  renderFutMarketCards();
}

// ==========================================================================
// CHAMPIONS LEADERBOARD ARENA
// ==========================================================================
function renderLeaderboardArena() {
  const ranked = [...managers].map(m => ({
    ...m,
    totalPoints: getPointsSum(m)
  })).sort((a, b) => b.totalPoints - a.totalPoints);

  // 1st Place (Gold)
  if (ranked[0]) {
    document.getElementById("pod-name-1").textContent = ranked[0].name;
    document.getElementById("pod-pts-1").textContent = `${ranked[0].totalPoints} PTS`;
    document.getElementById("pod-avatar-1").textContent = ranked[0].name.charAt(0).toUpperCase();
  }
  // 2nd Place (Silver)
  if (ranked[1]) {
    document.getElementById("pod-name-2").textContent = ranked[1].name;
    document.getElementById("pod-pts-2").textContent = `${ranked[1].totalPoints} PTS`;
    document.getElementById("pod-avatar-2").textContent = ranked[1].name.charAt(0).toUpperCase();
  }
  // 3rd Place (Bronze)
  if (ranked[2]) {
    document.getElementById("pod-name-3").textContent = ranked[2].name;
    document.getElementById("pod-pts-3").textContent = `${ranked[2].totalPoints} PTS`;
    document.getElementById("pod-avatar-3").textContent = ranked[2].name.charAt(0).toUpperCase();
  }

  // Full League Standings Table
  fullStandingsTbody.innerHTML = "";
  ranked.forEach((m, idx) => {
    const isMe = m.id === currentUser.id;
    const tr = document.createElement("tr");
    if (isMe) tr.style.backgroundColor = "rgba(0, 245, 155, 0.12)";

    const statusBadge = (idx === 0)
      ? '<span class="pill-counter">CHAMPION 🏆</span>'
      : (idx < 3 ? '<span class="pill-purple">PODIUM</span>' : '<span class="tag-subtle">CONTENDER</span>');

    tr.innerHTML = `
      <td><strong style="color: ${idx < 3 ? '#fbbf24' : '#94a3b8'};">#${idx + 1}</strong></td>
      <td>
        <strong style="color: ${isMe ? '#00f59b' : '#fff'};">${m.name} ${isMe ? '(You)' : ''}</strong>
      </td>
      <td>${(m.squad || []).length} / ${MAX_SQUAD_CAPACITY}</td>
      <td class="text-mono text-neon">$${m.budget.toLocaleString()}</td>
      <td><strong class="text-gold text-mono" style="font-size: 1.05rem;">${m.totalPoints} pts</strong></td>
      <td style="text-align: right;">${statusBadge}</td>
    `;
    fullStandingsTbody.appendChild(tr);
  });
}

// ==========================================================================
// MATCHDAY CENTER (ADMIN)
// ==========================================================================
function populateMatchSimControls() {
  selectSimPlayer.innerHTML = "";
  footballers.forEach(f => {
    const opt = document.createElement("option");
    opt.value = f.id;
    opt.textContent = `${f.name} (${f.club} • Current: ${f.points} pts, $${f.price.toLocaleString()})`;
    selectSimPlayer.appendChild(opt);
  });
  updateMatchImpactHUD();
}

window.adjustGoals = function(delta) {
  let val = parseInt(inputGoals.value) + delta;
  if (val < 1) val = 1;
  if (val > 5) val = 5;
  inputGoals.value = val;
  updateMatchImpactHUD();
  playMechanicalTick();
};

selectSimPlayer.addEventListener("change", updateMatchImpactHUD);

function updateMatchImpactHUD() {
  const goals = parseInt(inputGoals.value || 1);
  hudPtsBoost.textContent = `+${goals * 5} Points`;
  hudValBoost.textContent = `+$${(goals * 1000).toLocaleString()}`;
}

formMatchSim.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fId = parseInt(selectSimPlayer.value);
  const goals = parseInt(inputGoals.value);

  if (isBackendLive) {
    try {
      const res = await fetch(`/api/match?footballerId=${fId}&goals=${goals}`, { method: "POST" });
      const data = await res.json();
      displayToast(data.message, "success");
      playCelebrationChord();
      launchConfettiBurst();
      await syncDataWithBackend();
      addMatchEventLog(fId, goals);
      return;
    } catch (err) {
      console.warn("Backend match call failed, applying locally:", err);
    }
  }

  // Local fallback
  const f = footballers.find(item => item.id === fId);
  if (f) {
    f.goals += goals;
    f.points += goals * 5;
    f.price += goals * 1000;
    displayToast(`Recorded ${goals} goal(s) for ${f.name}! (+${goals*5} pts, +$${(goals*1000).toLocaleString()})`, "success");
    playCelebrationChord();
    launchConfettiBurst();
    addMatchEventLog(fId, goals);
    renderMasterUI();
  }
});

function addMatchEventLog(fId, goals) {
  const f = footballers.find(item => item.id === fId);
  if (!f) return;
  const item = document.createElement("div");
  item.className = "timeline-event";
  item.innerHTML = `
    <div class="event-icon">⚡</div>
    <div class="event-details">
      <div class="event-headline">${f.name} scored ${goals} goal(s) today!</div>
      <div class="event-sub">Awarded +${goals*5} pts • Market value updated to $${f.price.toLocaleString()}</div>
    </div>
  `;
  matchFeedTimeline.insertBefore(item, matchFeedTimeline.firstChild);
}

window.resetActivityFeed = function() {
  matchFeedTimeline.innerHTML = "";
};

// ==========================================================================
// TRANSFERS (BUY / SELL WITH JAVA LINK)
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
      console.warn("Backend transfer error, fallback:", err);
    }
  }

  // Local fallback
  if ((currentUser.squad || []).includes(footballerId)) {
    displayToast("Player already in squad!", "error");
    return;
  }
  if ((currentUser.squad || []).length >= MAX_SQUAD_CAPACITY) {
    displayToast(`Squad is full! Max ${MAX_SQUAD_CAPACITY} players allowed.`, "error");
    return;
  }
  if (currentUser.budget < f.price) {
    displayToast(`Insufficient budget! Required $${f.price.toLocaleString()}, have $${currentUser.budget.toLocaleString()}`, "error");
    return;
  }

  currentUser.budget -= f.price;
  currentUser.squad.push(f.id);
  displayToast(`Signed ${f.name} for $${f.price.toLocaleString()}!`, "success");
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
      console.warn("Backend transfer out error, fallback:", err);
    }
  }

  currentUser.budget += player.price;
  currentUser.squad = currentUser.squad.filter(id => id !== player.id);
  displayToast(`Sold ${player.name}. Refunded $${player.price.toLocaleString()} to budget.`, "info");
  playMechanicalTick();
  renderMasterUI();
};

// ==========================================================================
// FAIR PLAY AUDIT (BONUS)
// ==========================================================================
document.getElementById("action-audit-fairplay").addEventListener("click", () => {
  const violations = [];
  if (currentUser.budget < 0) violations.push("Negative Balance: Manager in debt.");
  if ((currentUser.squad || []).length < MAX_SQUAD_CAPACITY) {
    violations.push(`Incomplete Squad: Has ${currentUser.squad.length} / ${MAX_SQUAD_CAPACITY} players.`);
  }

  const clubCounts = {};
  (currentUser.squad || []).forEach(id => {
    const f = footballers.find(item => item.id === id);
    if (f) clubCounts[f.club] = (clubCounts[f.club] || 0) + 1;
  });
  for (const c in clubCounts) {
    if (clubCounts[c] > 3) violations.push(`Club Quota Exceeded: ${clubCounts[c]} players from ${c} (Max 3).`);
  }

  fairplayCardAlert.classList.remove("hidden");
  if (violations.length === 0) {
    fairplayCardAlert.style.background = "rgba(0, 245, 155, 0.12)";
    fairplayCardAlert.style.border = "1px solid rgba(0, 245, 155, 0.35)";
    fairplayCardAlert.style.color = "#00f59b";
    fairplayCardAlert.innerHTML = "<strong>✅ 100% Fair Play Verified:</strong> Squad complies with all tournament regulations, quota ceilings and financial fair play!";
    displayToast("Fair Play Verified!", "success");
    playCelebrationChord();
  } else {
    fairplayCardAlert.style.background = "rgba(244, 63, 94, 0.12)";
    fairplayCardAlert.style.border = "1px solid rgba(244, 63, 94, 0.35)";
    fairplayCardAlert.style.color = "#fda4af";
    fairplayCardAlert.innerHTML = "<strong>⚠️ Fair Play Notice:</strong><br>" + violations.map(v => `&bull; ${v}`).join("<br>");
    displayToast("Fair play violations detected!", "error");
  }
});

// Auto-fill recommended
document.getElementById("action-quick-squad").addEventListener("click", () => {
  if ((currentUser.squad || []).length >= MAX_SQUAD_CAPACITY) {
    displayToast("Squad is already full!", "info");
    return;
  }
  const affordable = footballers.filter(f => !currentUser.squad.includes(f.id) && f.price <= currentUser.budget);
  if (affordable.length === 0) {
    displayToast("No affordable footballers found.", "error");
    return;
  }
  const pick = affordable[Math.floor(Math.random() * affordable.length)];
  triggerTransferIn(pick.id);
});

// ==========================================================================
// GOLDEN ROULETTE (BONUS)
// ==========================================================================
let isRouletteSpinning = false;
let rouletteAngle = 0;
const rouletteSlices = [
  { name: "Salah", color: "#f43f5e" },
  { name: "Haaland", color: "#38bdf8" },
  { name: "Vinicius", color: "#a855f7" },
  { name: "Bellingham", color: "#fbbf24" },
  { name: "Saka", color: "#ef4444" },
  { name: "Alisson", color: "#00f59b" }
];

function drawRouletteWheel() {
  const ctx = rouletteCanvas.getContext("2d");
  const count = rouletteSlices.length;
  const arc = (2 * Math.PI) / count;
  const radius = rouletteCanvas.width / 2;

  ctx.clearRect(0, 0, rouletteCanvas.width, rouletteCanvas.height);
  ctx.save();
  ctx.translate(radius, radius);
  ctx.rotate(rouletteAngle);

  for (let i = 0; i < count; i++) {
    const a = i * arc;
    ctx.beginPath();
    ctx.fillStyle = rouletteSlices[i].color;
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius - 6, a, a + arc);
    ctx.lineTo(0, 0);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Player text
    ctx.save();
    ctx.rotate(a + arc / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 16px 'Plus Jakarta Sans', sans-serif";
    ctx.shadowColor = "rgba(0, 0, 0, 0.8)";
    ctx.shadowBlur = 6;
    ctx.fillText(rouletteSlices[i].name, radius - 30, 6);
    ctx.restore();
  }

  // Golden Center Pin
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, 2 * Math.PI);
  ctx.fillStyle = "#070c18";
  ctx.fill();
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.restore();
}

btnOpenRoulette.addEventListener("click", () => {
  modalRoulette.classList.add("active");
  roulettePrizeBanner.classList.add("hidden");
  drawRouletteWheel();
});

btnCloseRoulette.addEventListener("click", () => {
  modalRoulette.classList.remove("active");
});

actionSpinRoulette.addEventListener("click", () => {
  if (isRouletteSpinning) return;
  isRouletteSpinning = true;
  roulettePrizeBanner.classList.add("hidden");

  const unowned = footballers.filter(f => !(currentUser.squad || []).includes(f.id));
  const wonPlayer = unowned.length > 0 ? unowned[Math.floor(Math.random() * unowned.length)] : footballers[0];

  const totalSpins = 6 + Math.random() * 4;
  const duration = 4600;
  const start = performance.now();
  const initialAngle = rouletteAngle;
  const targetOffset = totalSpins * Math.PI * 2 + Math.random() * Math.PI * 2;

  let lastClick = 0;

  function runSpin(now) {
    const elapsed = now - start;
    const progress = Math.min(1, elapsed / duration);
    const ease = 1 - Math.pow(1 - progress, 3.2); // ease out cubic
    rouletteAngle = initialAngle + targetOffset * ease;

    if (now - lastClick > 110 * (1 + ease * 3.5)) {
      playMechanicalTick();
      lastClick = now;
    }

    drawRouletteWheel();

    if (progress < 1) {
      requestAnimationFrame(runSpin);
    } else {
      isRouletteSpinning = false;
      onRouletteStopped(wonPlayer);
    }
  }

  requestAnimationFrame(runSpin);
});

function onRouletteStopped(won) {
  playCelebrationChord();
  launchConfettiBurst();
  roulettePrizeBanner.classList.remove("hidden");
  roulettePrizeText.innerHTML = `🎉 Congratulations! You won <strong>${won.name}</strong> (${won.club})!`;

  if ((currentUser.squad || []).length < MAX_SQUAD_CAPACITY) {
    currentUser.squad.push(won.id);
    displayToast(`Added ${won.name} to squad for FREE!`, "success");
  } else {
    currentUser.budget += won.price;
    displayToast(`Squad full! Awarded $${won.price.toLocaleString()} cash prize!`, "success");
  }
  renderMasterUI();
}

// ==========================================================================
// NAVIGATION & TABS
// ==========================================================================
const navLinks = document.querySelectorAll(".nav-link");
navLinks.forEach(link => {
  link.addEventListener("click", () => {
    const target = link.getAttribute("data-target");
    navigateToTab(target);
    playMechanicalTick();
  });
});

window.navigateToTab = function(tabId) {
  navLinks.forEach(link => {
    if (link.getAttribute("data-target") === tabId) link.classList.add("active");
    else link.classList.remove("active");
  });

  document.querySelectorAll(".tab-pane").forEach(pane => {
    if (pane.id === tabId) pane.classList.add("active");
    else pane.classList.remove("active");
  });
};

// Search & Filtering
marketSearchInput.addEventListener("input", () => {
  btnClearSearch.style.display = marketSearchInput.value ? "block" : "none";
  renderFutMarketCards();
});
btnClearSearch.addEventListener("click", () => {
  marketSearchInput.value = "";
  btnClearSearch.style.display = "none";
  renderFutMarketCards();
});

roleFilterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    roleFilterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedRoleFilter = btn.getAttribute("data-role");
    renderFutMarketCards();
    playMechanicalTick();
  });
});

selectLeague.addEventListener("change", renderFutMarketCards);
selectSort.addEventListener("change", renderFutMarketCards);

// Toast Notification Hub
function displayToast(msg, type = "info") {
  const toast = document.createElement("div");
  toast.className = `luxury-toast ${type}`;
  toast.innerHTML = `<span>${type === 'success' ? '✔' : (type === 'error' ? '✖' : 'ℹ')}</span><span>${msg}</span>`;
  toastHub.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(40px)";
    toast.style.transition = "all 0.3s ease";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Boot
syncDataWithBackend();
drawRouletteWheel();
