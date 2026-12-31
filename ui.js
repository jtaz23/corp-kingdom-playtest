/**
 * Corp Kingdom — 4-Level Illustrated Hybrid UI & Controller
 * Views:
 *  1) Original Illustrated 4-Level Board (board-4level-original.jpg) with dynamic camera zoom-in on landing
 *  2) Clean 3-Ring Cash-Flow Map (hybrid overlay view)
 *  3) 5-Space Zoom Strip (detailed local view)
 *  4) Level 4 Cyber War — Risk-Style Interactive Territory Map (level4-cyber-war.jpg)
 * Plus: Robot Crew Hangar (Painters, Grass Mowers, HVAC Helpers, Solar Lifters), Trade Companies, Card Lab (360 cards), Trade Modal, Auditor Math, 9-Seat Virtual Office.
 */

const DIE_FACES = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

const OVERLAY_FILL = {
  green: "#166534", red: "#991b1b", yellow: "#92400e", purple: "#581c87", blue: "#1e40af",
};

const RING_BASE_FILL = {
  grind: "#1b3660", suburban: "#144743", corporate: "#332259",
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------- Octagon Perimeter Mapping onto Original Illustrated Board (1000x1000) ---------- */
function octagonPoint(cx, cy, half, chamfer, idx, total) {
  // 8-vertex beveled octagon perimeter starting at top-center going clockwise
  const c = chamfer;
  const h = half;
  const verts = [
    [cx, cy - h],
    [cx + h - c, cy - h],
    [cx + h, cy - h + c],
    [cx + h, cy + h - c],
    [cx + h - c, cy + h],
    [cx - h + c, cy + h],
    [cx - h, cy + h - c],
    [cx - h, cy - h + c],
    [cx - h + c, cy - h],
    [cx, cy - h],
  ];
  const segLens = [];
  let perim = 0;
  for (let i = 0; i < verts.length - 1; i++) {
    const dx = verts[i + 1][0] - verts[i][0];
    const dy = verts[i + 1][1] - verts[i][1];
    const d = Math.hypot(dx, dy);
    segLens.push(d);
    perim += d;
  }
  let target = (idx / total) * perim;
  for (let i = 0; i < segLens.length; i++) {
    if (target <= segLens[i] || i === segLens.length - 1) {
      const t = segLens[i] ? target / segLens[i] : 0;
      return {
        x: verts[i][0] + (verts[i + 1][0] - verts[i][0]) * t,
        y: verts[i][1] + (verts[i + 1][1] - verts[i][1]) * t,
      };
    }
    target -= segLens[i];
  }
  return { x: cx, y: cy - h };
}

const ILLUS_OCT_CFG = {
  grind: { half: 184, chamfer: 46 },
  suburban: { half: 268, chamfer: 70 },
  corporate: { half: 356, chamfer: 94 },
};

function getIllustratedPoint(ring, idx) {
  const rKey = RING_SPACES[ring] ? ring : "corporate";
  const cfg = ILLUS_OCT_CFG[rKey];
  const total = RING_SPACES[rKey].length;
  return octagonPoint(500, 500, cfg.half, cfg.chamfer, idx % total, total);
}

/* ---------- Original SVG Avatar & Robot Badge ---------- */
function renderAvatarSvg(avatarId, size = 34) {
  const a = AVATARS.find((x) => x.id === avatarId) || AVATARS[0];
  let hairSvg = `<path d="M12 19 C12 9 36 9 36 19 Z" fill="${a.hair}"/>`;
  if (a.style === "afro") hairSvg = `<circle cx="24" cy="18" r="14" fill="${a.hair}"/>`;
  else if (a.style === "long" || a.style === "curlyLong" || a.style === "braids") hairSvg = `<rect x="11" y="10" width="26" height="24" rx="10" fill="${a.hair}"/>`;
  else if (a.style === "bun") hairSvg = `<circle cx="24" cy="7" r="6" fill="${a.hair}"/><path d="M12 18 C12 9 36 9 36 18 Z" fill="${a.hair}"/>`;
  else if (a.style === "ponytail") hairSvg = `<circle cx="36" cy="18" r="5" fill="${a.hair}"/><path d="M12 18 C12 9 36 9 36 18 Z" fill="${a.hair}"/>`;
  else if (a.style === "spiky") hairSvg = `<polygon points="12,18 16,8 20,14 24,6 28,14 32,8 36,18" fill="${a.hair}"/>`;

  const glasses = a.glasses
    ? `<rect x="16" y="18" width="6" height="4" rx="1" fill="none" stroke="#111" stroke-width="1.3"/><rect x="26" y="18" width="6" height="4" rx="1" fill="none" stroke="#111" stroke-width="1.3"/><line x1="22" y1="20" x2="26" y2="20" stroke="#111" stroke-width="1.3"/>`
    : "";

  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" style="display:block;flex-shrink:0;">
    <circle cx="24" cy="24" r="22" fill="#0d213f" stroke="#e5be4b" stroke-width="2"/>
    ${hairSvg}
    <path d="M11 42 C13 33 35 33 37 42 Z" fill="${a.shirt}"/>
    <circle cx="24" cy="21" r="10" fill="${a.skin}"/>
    <circle cx="20.5" cy="20" r="1.4" fill="#1a1a1a"/>
    <circle cx="27.5" cy="20" r="1.4" fill="#1a1a1a"/>
    <path d="M20.5 25 Q24 27.5 27.5 25" fill="none" stroke="#5a3322" stroke-width="1.5" stroke-linecap="round"/>
    ${glasses}
  </svg>`;
}

function renderSpaceIconSvg(kind, size = 34) {
  const accent = {
    start_payday: "#22c55e", payday: "#22c55e", side_job: "#fb923c", lower_bill: "#34d399",
    life: "#38bdf8", tax: "#facc15", audit: "#f59e0b", bill: "#f87171",
    stock: "#c084fc", rental: "#a78bfa", business: "#e5be4b", deal_desk: "#f472b6", robot_chaos: "#ef4444",
  }[kind] || "#e5be4b";

  const paths = {
    start_payday: `<circle cx="24" cy="24" r="11" fill="none" stroke="${accent}" stroke-width="2.6"/><path d="M24 16 v16 M20 20 h7 a3 3 0 0 1 0 6 h-6 a3 3 0 0 0 0 6 h7" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>`,
    payday: `<rect x="10" y="15" width="28" height="18" rx="4" fill="none" stroke="${accent}" stroke-width="2.4"/><circle cx="24" cy="24" r="4" fill="${accent}"/>`,
    side_job: `<path d="M26 11 L15 26 H23 L21 37 L33 21 H25 Z" fill="${accent}"/>`,
    lower_bill: `<path d="M14 14 H34 V30 L24 37 L14 30 Z" fill="none" stroke="${accent}" stroke-width="2.4"/><path d="M24 18 V29 M19 25 L24 30 L29 25" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linecap="round"/>`,
    life: `<circle cx="24" cy="22" r="7" fill="none" stroke="${accent}" stroke-width="2.4"/><path d="M14 36 C16 29 32 29 34 36" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linecap="round"/>`,
    tax: `<rect x="14" y="11" width="20" height="26" rx="3" fill="none" stroke="${accent}" stroke-width="2.4"/><line x1="19" y1="18" x2="29" y2="18" stroke="${accent}" stroke-width="2.2"/><line x1="19" y1="24" x2="29" y2="24" stroke="${accent}" stroke-width="2.2"/>`,
    audit: `<circle cx="22" cy="22" r="9" fill="none" stroke="${accent}" stroke-width="2.6"/><line x1="29" y1="29" x2="36" y2="36" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>`,
    bill: `<rect x="11" y="14" width="26" height="20" rx="3" fill="none" stroke="${accent}" stroke-width="2.4"/><path d="M12 16 L24 25 L36 16" fill="none" stroke="${accent}" stroke-width="2.2"/>`,
    stock: `<polyline points="12,32 20,23 26,27 36,15" fill="none" stroke="${accent}" stroke-width="2.8" stroke-linecap="round"/><polyline points="29,15 36,15 36,22" fill="none" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>`,
    rental: `<path d="M12 24 L24 13 L36 24" fill="none" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/><rect x="16" y="24" width="16" height="12" fill="none" stroke="${accent}" stroke-width="2.4"/>`,
    business: `<rect x="12" y="17" width="24" height="18" rx="3" fill="none" stroke="${accent}" stroke-width="2.4"/><path d="M19 17 V13 H29 V17" fill="none" stroke="${accent}" stroke-width="2.4"/>`,
    deal_desk: `<polygon points="24,11 35,20 24,36 13,20" fill="none" stroke="${accent}" stroke-width="2.5"/><line x1="13" y1="20" x2="35" y2="20" stroke="${accent}" stroke-width="2"/>`,
    robot_chaos: `<rect x="14" y="16" width="20" height="16" rx="4" fill="none" stroke="${accent}" stroke-width="2.5"/><line x1="24" y1="10" x2="24" y2="16" stroke="${accent}" stroke-width="2.4"/><circle cx="24" cy="9" r="2.2" fill="${accent}"/><circle cx="20" cy="23" r="2" fill="${accent}"/><circle cx="28" cy="23" r="2" fill="${accent}"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" style="display:block;flex-shrink:0;">
    <rect x="2" y="2" width="44" height="44" rx="12" fill="rgba(6,16,31,0.82)" stroke="${accent}" stroke-width="1.6"/>
    ${paths[kind] || paths.business}
  </svg>`;
}

function renderDiceHandSvg(state = "ready") {
  // Custom illustrated golden-warm hand holding / tossing the die (always unmistakably visible!)
  if (state === "grabbed") {
    return `<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
      <path d="M18 32 C16 22 24 18 30 22 L32 16 C36 14 42 17 42 23 L46 21 C50 22 52 28 49 34 L46 47 C44 55 34 58 24 55 C16 52 14 42 18 32 Z" fill="#f4c794" stroke="#7c2d12" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M26 26 V37 M34 24 V36 M42 26 V37" stroke="#9a3412" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="20" y="48" width="24" height="10" rx="4" fill="#1e3a8a" stroke="#f6dc88" stroke-width="1.8"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
    <path d="M22 34 L16 20 C15 17 19 15 21 18 L27 29 L26 12 C26 9 31 9 31 12 L33 28 L36 11 C37 8 42 9 41 12 L39 29 L45 16 C46 13 51 15 49 18 L43 36 C42 47 36 53 27 52 C19 51 15 44 17 36 L12 31 C10 29 13 25 16 27 Z" fill="#f4c794" stroke="#7c2d12" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="19" y="49" width="22" height="10" rx="4" fill="#1e3a8a" stroke="#f6dc88" stroke-width="1.8"/>
  </svg>`;
}

function getCardArtForEvent(kind, card) {
  const txt = ((card?.title || "") + " " + (card?.text || "")).toLowerCase();
  if (kind === "rental" || txt.includes("3d") || txt.includes("glamping") || txt.includes("container") || txt.includes("apartment") || txt.includes("loft") || txt.includes("rental") || txt.includes("house")) return "art/3d-printed-housing-resort.jpg";
  if (txt.includes("doomscroll") || txt.includes("school") || txt.includes("maker") || txt.includes("mentor") || txt.includes("future-ready") || txt.includes("student")) return "art/youth-future-builders.jpg";
  if (txt.includes("colosseum") || txt.includes("movie") || txt.includes("studio") || txt.includes("premiere") || txt.includes("arena")) return "art/level5-colosseum-studio.jpg";
  if (txt.includes("clinic") || txt.includes("dental") || txt.includes("medical") || txt.includes("surgery")) return "art/medical-ai-robot-surgery.jpg";
  if (txt.includes("guardrail") || txt.includes("runaway") || txt.includes("over-talking") || txt.includes("disrupt") || txt.includes("layoff") || txt.includes("audit") || kind === "tax" || kind === "audit" || kind === "bill") return "art/ai-disruption-ledger.jpg";
  if (kind === "robot_chaos" || txt.includes("cyber") || txt.includes("hack") || txt.includes("war")) return "art/level4-cyber-war.jpg";
  if (txt.includes("paint") || txt.includes("lawn") || txt.includes("mower") || txt.includes("yard") || txt.includes("home")) return "art/robots-painter-mower.jpg";
  if (txt.includes("solar") || txt.includes("hvac") || txt.includes("roof") || txt.includes("panel") || txt.includes("heat pump") || kind === "side_job" || kind === "lower_bill") return "art/robots-solar-hvac.jpg";
  if (kind === "business" || kind === "deal_desk") return "art/level3-robot-empire.jpg";
  if (kind === "stock") return "art/n8n-workflow-studio.jpg";
  return SPACE_META[kind]?.art || "art/hero.jpg";
}

function renderBoardActionPopup() {
  const active = app.players[app.turn];
  if (!active) return "";
  const pr = app.prompt;
  if (pr) {
    const sp = pr.space || RING_SPACES[active.ring]?.[active.pos] || { name: "Board Event", kind: pr.kind };
    const card = pr.card;
    const art = getCardArtForEvent(pr.kind, card);
    const ov = spaceOverlayInfo(active, sp, app.territories, app.market, app.players);
    const kindIcons = {
      start_payday: "💰", payday: "💵", side_job: "⚡", lower_bill: "📉", life: "🃏",
      tax: "🏛", audit: "🔍", bill: "🧾", stock: "📈", rental: "🏠", business: "🏢",
      deal_desk: "💎", robot_chaos: "🤖", family: "👶", marry: "💍", ai_disruption: "⚡", runaway_bot: "🛡",
    };
    const icon = kindIcons[pr.kind] || "🎲";
    const cardTitle = card ? card.title : (pr.kind === "rental" ? "🏠 Rental House / Duplex (7.0% APR Mortgage)" : pr.kind === "stock" ? "📈 Stock Share (Passive Dividend Yield)" : pr.kind === "tax" ? "🏛 Tax Day — Write-Offs & Depreciation" : pr.kind === "family" ? "👶 Family Milestone · Welcome a Child!" : sp.name);
    const incMo = totalIncome(active, app.territories, app.market, app.players);
    const expMo = totalExpenses(active, app.territories);
    const netMo = incMo - expMo;
    const eq = propertyEquity(active, app.market);
    const econLine = `IN: +${money(incMo)}/mo · OUT: -${money(expMo)}/mo · NET: ${netMo >= 0 ? "+" : ""}${money(netMo)}/mo · Equity: ${money(eq.netWorth)}`;
    const cardText = card ? card.text : (pr.kind === "tax" ? "W-2 pay gets taxed first; computers, >6,000 lb work trucks, Solar-AC ($8k rebates), AI Nodes & rentals unlock Sec. 179/depreciation write-offs (est., ask a CPA)." : pr.kind === "family" ? "Food +$100/mo & childcare today — and in Level 4 your child grows up into a +1 Heir Multiplier with $0 monthly bills!" : ov.detail);
    const badgeColor = (pr.kind === "bill" || pr.kind === "tax" || pr.kind === "audit" || pr.kind === "robot_chaos" || pr.kind === "runaway_bot") ? "rgba(185,28,28,0.85)" : "rgba(21,128,61,0.85)";
    const badgeLabel = card && card.cost ? `Cost ${money(card.cost)}${card.monthly ? " → +" + money(card.monthly) + "/mo" : ""}`
      : card && card.cash ? (card.cash > 0 ? "+" + money(card.cash) : money(card.cash))
      : ov.badge;
    return `
      <div class="board-action-popup" role="status" aria-live="polite">
        <img src="${art}" alt="${esc(cardTitle)}"/>
        <div style="min-width:0;">
          <div class="board-action-head">
            <span style="font-size:0.74rem;color:#7dd3fc;font-weight:800;">${icon} ${esc(active.name)} landed on ${esc(sp.name)}${card ? " · Pulled Card!" : ""}</span>
            <span class="pill" style="background:${badgeColor};color:#fff;border-color:rgba(255,255,255,0.35);font-size:0.72rem;">${esc(badgeLabel)}</span>
          </div>
          <div class="board-action-title">${esc(cardTitle)}</div>
          <div class="board-action-sub">${esc(String(cardText || "").slice(0, 125))}${String(cardText || "").length > 125 ? "…" : ""}</div>
          <div style="margin-top:4px;font-size:0.71rem;color:#fde68a;font-weight:700;">📊 ${esc(econLine)}</div>
        </div>
      </div>
    `;
  }
  if (app.log && app.log[0] && app.phase !== "roll") {
    return `
      <div class="board-action-popup" style="grid-template-columns:1fr;padding:8px 12px;">
        <div class="board-action-head">
          <span style="font-size:0.78rem;color:var(--gold-soft);font-weight:800;">🎲 Latest Move: ${esc(active.name)}</span>
          <span class="pill" style="font-size:0.7rem;">Cash: ${money(active.cash)} · Passive: ${money(passiveIncome(active, app.territories, app.market, app.players))}/mo</span>
        </div>
        <div class="board-action-sub">${esc(app.log[0])}</div>
      </div>
    `;
  }
  return "";
}

const IDEAS_STORAGE_KEY = "corp_kingdom_community_ideas";
function loadCommunityIdeas() {
  try { const raw = localStorage.getItem(IDEAS_STORAGE_KEY); return raw ? JSON.parse(raw) : []; } catch { return []; }
}
function saveCommunityIdeas(list) {
  try { localStorage.setItem(IDEAS_STORAGE_KEY, JSON.stringify(list)); } catch {}
}

/* ---------- Main Application State ---------- */
const app = {
  screen: "setup", // setup | rolloff | play
  mode: "full",
  setupPlayers: [
    { name: "Alex", rival: false, avatarId: "b1" },
    { name: "Maya (AI)", rival: true, avatarId: "g1" },
    { name: "Marcus (AI)", rival: true, avatarId: "b2" },
    { name: "Chloe (AI)", rival: true, avatarId: "g2" },
    { name: "Devon (AI)", rival: true, avatarId: "b3" },
    { name: "Zoe (AI)", rival: true, avatarId: "g3" },
  ],
  chosenAvatarId: "b1",
  showCustom: false,
  rolloffData: null,

  // Active Game State
  players: [],
  territories: [],
  market: null,
  turn: 0,
  roundCount: 1,
  phase: "roll", // roll | moving | resolve | won
  die: null,
  dieRolling: false,
  decks: null,
  prompt: null,
  log: [],
  winner: null,
  hvacStory: createInitialHvacStory(),

  // Cyber War Interactive Selection
  selectedTerritoryId: null,
  lastBattle: null,

  // UI View Modes & Camera Zoom
  boardView: "illustrated", // illustrated | rings | zoom | cyberwar
  autoZoomOnLand: true,
  zoomedIn: false,
  cashFlowOverlay: false,
  auditorMode: false,
  allAiAutoPlay: false,
  inspectIdx: 0,
  showOffice: true,
  office3D: true,
  modal: null, // trade | company | robots | stocks | coach | cardlab | victory
  botTimer: null,
  hopTimer: null,
};

function addLog(msg) { app.log = [msg, ...app.log].slice(0, 70); }

function persistState() {
  if (app.screen !== "play" || app.phase === "moving") return;
  saveGame({
    mode: app.mode,
    players: app.players,
    territories: app.territories,
    market: app.market,
    turn: app.turn,
    roundCount: app.roundCount || 1,
    phase: app.phase === "moving" ? "roll" : app.phase,
    die: app.die,
    decks: app.decks,
    prompt: sanitizePromptForSave(app.prompt),
    log: app.log,
    winner: app.winner,
    auditorMode: app.auditorMode,
    boardView: app.boardView,
    selectedTerritoryId: app.selectedTerritoryId,
    lastBattle: app.lastBattle,
    hvacStory: app.hvacStory,
  });
}

function clearTimers() {
  if (app.botTimer) { clearTimeout(app.botTimer); app.botTimer = null; }
  if (app.hopTimer) { clearTimeout(app.hopTimer); app.hopTimer = null; }
}

/* ---------- Game Lifecycle ---------- */
function quickStart(mode = "full") {
  clearTimers();
  app.mode = mode;
  const pickedAv = AVATARS.find((a) => a.id === app.chosenAvatarId) || AVATARS[0];
  const others = AVATARS.filter((a) => a.id !== pickedAv.id);
  const guys = others.filter((a) => a.kind === "boy");
  const girls = others.filter((a) => a.kind === "girl");
  // Balanced 6-player roster: 3 guys + 3 girls using real character names (no "YO"!)
  const aiAvatars = [
    girls[0], guys[0], girls[1], guys[1], pickedAv.kind === "boy" ? girls[2] : guys[2],
  ].filter(Boolean);
  const roster = [
    { name: pickedAv.label, rival: false, avatarId: pickedAv.id },
    ...aiAvatars.slice(0, 5).map((av) => ({ name: av.label + " (AI)", rival: true, avatarId: av.id })),
  ];
  const core6Ids = ["doctor", "dentist", "trainer", "hvac", "solar", "roofer"];
  const core6Jobs = JOBS.filter((j) => core6Ids.includes(j.id));
  const shuffledJobs = shuffle(core6Jobs.length >= 6 ? core6Jobs : JOBS);
  app.players = roster.map((r, i) => makePlayer(i, r.name, r.rival, r.avatarId, shuffledJobs[i], mode));
  app.territories = createInitialTerritories(app.players);
  app.market = createInitialMarket();
  app.decks = createDeckQueues(window.CORPKINGDOM_DECKS);
  app.turn = 0;
  app.roundCount = 1;
  app.phase = "roll";
  app.die = null;
  app.prompt = null;
  app.winner = null;
  app.hvacStory = createInitialHvacStory();
  app.inspectIdx = 0;
  app.modal = null;
  app.zoomedIn = false;
  app.selectedTerritoryId = app.territories.find((t) => t.owner === "p0")?.id || null;
  app.lastBattle = null;
  app.boardView = mode === "sandbox-cyberwar" ? "cyberwar" : "illustrated";
  app.log = [
    "Launched " + RING_LABELS[app.players[0].ring] + "! Jobs rolled automatically.",
    ...app.players.map((p) => p.name + " starts as " + p.jobTitle + " (" + money(p.baseSalary) + " a month, est.)."),
  ];
  app.screen = "play";
  persistState();
  render();
  maybeRunBotTurn();
}

function startHvacStoryMode() {
  clearTimers();
  app.mode = "full";
  const pickedAv = AVATARS.find((a) => a.id === app.chosenAvatarId) || AVATARS[0];
  const others = AVATARS.filter((a) => a.id !== pickedAv.id);
  const guys = others.filter((a) => a.kind === "boy");
  const girls = others.filter((a) => a.kind === "girl");
  const aiAvatars = [
    girls[0], guys[0], girls[1], guys[1], pickedAv.kind === "boy" ? girls[2] : guys[2],
  ].filter(Boolean);
  const hvacJob = JOBS.find((j) => j.id === "hvac") || JOBS[0];
  const otherJobs = shuffle(JOBS.filter((j) => j.id !== "hvac"));
  const roster = [
    { name: pickedAv.label, rival: false, avatarId: pickedAv.id, job: hvacJob },
    ...aiAvatars.slice(0, 5).map((av, idx) => ({ name: av.label + " (AI)", rival: true, avatarId: av.id, job: otherJobs[idx % otherJobs.length] })),
  ];
  app.players = roster.map((r, i) => makePlayer(i, r.name, r.rival, r.avatarId, r.job, "full"));
  app.territories = createInitialTerritories(app.players);
  app.market = createInitialMarket();
  app.decks = createDeckQueues(window.CORPKINGDOM_DECKS);
  app.turn = 0;
  app.roundCount = 1;
  app.phase = "roll";
  app.die = null;
  app.prompt = null;
  app.winner = null;
  app.hvacStory = { ...createInitialHvacStory(), active: true };
  app.inspectIdx = 0;
  app.modal = { kind: "hvac_story" };
  app.zoomedIn = false;
  app.selectedTerritoryId = app.territories.find((t) => t.owner === "p0")?.id || null;
  app.lastBattle = null;
  app.boardView = "illustrated";
  app.log = [
    "❄️ Started HVAC Story: Heatwave Rescue (100% Pretend Ads & Paper Trades Only — Virtual Game Cash)!",
    app.players[0].name + " starts as HVAC Installer (" + money(hvacJob.takeHome) + "/mo est.).",
  ];
  app.screen = "play";
  persistState();
  render();
}

function startCustomRollOff() {
  clearTimers();
  const valid = app.setupPlayers.filter((p) => p.name.trim().length > 0);
  if (valid.length === 0) return;
  const ranked = valid
    .map((p, idx) => ({ idx, p, roll: 1 + Math.floor(Math.random() * 6), tie: Math.random() }))
    .sort((a, b) => b.roll - a.roll || b.tie - a.tie);
  const assignments = [];
  ranked.forEach((entry, rankIdx) => { assignments[entry.idx] = { ...entry, job: JOBS[rankIdx % JOBS.length] }; });
  app.rolloffData = assignments;
  app.screen = "rolloff";
  render();
}

function confirmRollOffAndPlay() {
  if (!app.rolloffData) return;
  app.players = app.rolloffData.map((a, i) => makePlayer(i, a.p.name, a.p.rival, a.p.avatarId, a.job, app.mode));
  app.territories = createInitialTerritories(app.players);
  app.market = createInitialMarket();
  app.decks = createDeckQueues(window.CORPKINGDOM_DECKS);
  app.turn = 0;
  app.roundCount = 1;
  app.phase = "roll";
  app.die = null;
  app.prompt = null;
  app.winner = null;
  app.hvacStory = createInitialHvacStory();
  app.inspectIdx = 0;
  app.modal = null;
  app.zoomedIn = false;
  app.boardView = app.mode === "sandbox-cyberwar" ? "cyberwar" : "illustrated";
  app.log = ["Job Roll-Off complete! Welcome to Corp Kingdom — 4 Levels to Rise Above the Machine."];
  app.screen = "play";
  persistState();
  render();
  maybeRunBotTurn();
}

function resumeSavedGame() {
  const saved = loadGame(window.CORPKINGDOM_DECKS);
  if (!saved) return;
  clearTimers();
  app.mode = saved.mode || "full";
  app.players = saved.players;
  app.territories = saved.territories;
  app.market = saved.market;
  app.turn = saved.turn;
  app.roundCount = saved.roundCount || 1;
  app.phase = saved.phase;
  app.die = saved.die;
  app.decks = saved.decks;
  app.prompt = saved.prompt;
  app.log = saved.log || ["Resumed saved game."];
  app.winner = saved.winner ?? null;
  app.auditorMode = !!saved.auditorMode;
  app.hvacStory = saved.hvacStory || createInitialHvacStory();
  app.selectedTerritoryId = saved.selectedTerritoryId || (app.territories.find((t) => t.owner === app.players[app.turn]?.id)?.id || null);
  app.lastBattle = saved.lastBattle || null;
  app.inspectIdx = app.turn;
  app.modal = app.winner !== null ? { kind: "victory", winnerIdx: app.winner } : null;
  app.zoomedIn = false;
  app.boardView = saved.boardView || (app.players[app.turn]?.ring === "cyberwar" ? "cyberwar" : "illustrated");
  app.screen = "play";
  persistState();
  render();
  maybeRunBotTurn();
}

/* ---------- Die Throw & Space-by-Space Hopping + Auto-Zoom on Landing ---------- */
function throwDie(preRolled = null) {
  if (app.phase !== "roll" || app.winner !== null) return;
  const p = app.players[app.turn];

  // If player is in Level 4 Cyber War, collect territory income + reinforcement squads instead of ring hop!
  if (p.ring === "cyberwar") {
    const owned = app.territories.filter((t) => t.owner === p.id);
    const cf = cashFlow(p, app.territories, app.market, app.players);
    const bonusSquads = Math.max(2, Math.floor(owned.length / 2) + p.robotUpgrades.length);
    let updated = applyCashDelta(p, cf);
    updated.warSquadsReserve += bonusSquads;
    app.players[app.turn] = updated;
    app.phase = "resolve";
    app.prompt = null;
    app.boardView = "cyberwar";
    addLog(updated.name + " collected Cyber War turn income (" + money(cf) + ") + " + bonusSquads + " Robot Squad reinforcements! Deploy & attack territories, then End Turn.");
    checkForWinAndRender();
    return;
  }

  const roll = (Number.isInteger(preRolled) && preRolled >= 1 && preRolled <= 6) ? preRolled : (1 + Math.floor(Math.random() * 6));
  app.die = roll;
  app.dieRolling = true;
  app.zoomedIn = false; // Zoom out while traveling around the ring
  app.phase = "moving";
  app.inspectIdx = app.turn;
  render();

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tumbleDelay = reduced ? 30 : (app.allAiAutoPlay ? 80 : 400);
  const hopDelay = reduced ? 20 : (app.allAiAutoPlay ? 40 : (p.rival ? 100 : 185));

  app.hopTimer = setTimeout(() => {
    app.dieRolling = false;
    let stepsLeft = roll;
    const stepOnce = () => {
      const cur = app.players[app.turn];
      const spaces = RING_SPACES[cur.ring];
      const nextPos = (cur.pos + 1) % spaces.length;
      const passedStart = nextPos === 0;
      let updated = { ...cur, pos: nextPos };

      if (passedStart) {
        if (updated.backToGrindReturn) {
          const ret = updated.backToGrindReturn;
          updated = { ...updated, ring: ret.ring, pos: ret.pos, backToGrindReturn: null };
          addLog(updated.name + " finished the Back to The Grind loop and returned to Level 3!");
          app.players[app.turn] = updated;
          finishLanding(updated);
          return;
        }
        updated.ringLaps += 1;
        updated.totalLaps += 1;
        const { seats, unlocked } = unlockSeatForLap(updated, updated.ring, updated.ringLaps);
        updated.seats = seats;
        const cf = cashFlow(updated, app.territories, app.market, app.players);
        updated = applyCashDelta(updated, cf);
        let note = updated.name + " passed Start! Lap " + updated.ringLaps + " complete: 10% raise to " + money(jobPay(updated)) + " a month + Payday " + money(cf) + ".";
        if (unlocked) note += " Unlocked AI seat: " + unlocked.title + "!";
        addLog(note);

        // Ring 1 -> Ring 2 Transition: $5,000/mo NET Positive Cash Flow after expenses (or Lap 10 max cap so nobody gets stuck!)
        const l1Net = cashFlow(updated, app.territories, app.market, app.players);
        if (app.mode === "full" && updated.ring === "grind" && (l1Net >= 5000 || updated.ringLaps >= 10) && !updated.married) {
          app.players[app.turn] = updated;
          app.phase = "resolve";
          app.zoomedIn = app.autoZoomOnLand && !updated.rival;
          app.prompt = { kind: "marry", space: RING_SPACES.grind[0], flipped: true };
          persistState();
          render();
          maybeRunBotTurn();
          return;
        }
        // Ring 2 -> Ring 3 Robot Empire Transition (2 laps for <2-hour full game)
        if (app.mode === "full" && updated.ring === "suburban" && updated.ringLaps >= 2) {
          updated = { ...updated, ring: "corporate", pos: 0, ringLaps: 0, warSquadsReserve: updated.warSquadsReserve + 2 };
          addLog(updated.name + " ascended to Level 3 · Dealmaker & Robot Empire! Deploy Robot Painters, Mowers, HVAC & Solar Crews.");
          app.players[app.turn] = updated;
          finishLanding(updated);
          return;
        }
        // Ring 3 -> Level 4 Family Legacy Transition (2 laps for <2-hour full game)
        if (app.mode === "full" && updated.ring === "corporate" && updated.ringLaps >= 2) {
          const leg = computeLegacyTransition(updated);
          updated = applyCashDelta(updated, -leg.probateFee);
          updated = { ...updated, ring: "cyberwar", pos: 0, ringLaps: 0, warSquadsReserve: updated.warSquadsReserve + 5 + leg.heirSquads, legacyPassed: true };
          app.players[app.turn] = updated;
          app.phase = "resolve";
          app.prompt = null;
          app.boardView = "cyberwar";
          addLog("👨‍👩‍👧‍👦 " + updated.name + " entered LEVEL 4 FAMILY DYNASTY & CYBER WAR! You + " + leg.heirLabel + " now build side-by-side (+" + (5 + leg.heirSquads) + " Robot Squads, " + leg.discMult + "x Discipline Multiplier" + (leg.probateFee > 0 ? ", -" + money(leg.probateFee) + " Trust setup fee" : ", 100% Trust-protected") + ")!");
          if (!updated.rival) app.modal = { kind: "legacy", playerName: updated.name, leg };
          checkForWinAndRender();
          return;
        }
      }

      app.players[app.turn] = updated;
      stepsLeft -= 1;
      render();
      if (stepsLeft > 0) app.hopTimer = setTimeout(stepOnce, hopDelay);
      else finishLanding(updated);
    };
    stepOnce();
  }, tumbleDelay);
}

function finishLanding(p) {
  const space = RING_SPACES[p.ring][p.pos];
  app.phase = "resolve";
  if (app.autoZoomOnLand && !p.rival && app.boardView === "illustrated") {
    app.zoomedIn = true; // Smoothly zoom into the detailed ring section where player landed!
  }

  let card = null;
  let promptKind = space.kind;
  if ((space.kind === "business" || space.kind === "robot_chaos") && p.businesses.length > 0 && Math.random() < 0.25) {
    promptKind = "runaway_bot";
    card = {
      id: "AI_OVER_TALK",
      title: "Runaway AI Bot — Talking Too Much!",
      text: "Your automated follow-up AI texted leads 6 times overnight and irritated prospects. Roll the Recovery Die to tighten your prompt guardrails and save your leads!",
    };
  } else if (space.kind === "business") {
    const res = drawFromDeck(app.decks, p.ring === "corporate" ? "bizCorp" : "bizSub");
    app.decks = res.decks;
    card = res.card;
  } else if (space.kind === "deal_desk") {
    const res = drawFromDeck(app.decks, "bizCorp");
    app.decks = res.decks;
    card = res.card;
  } else if (space.kind === "robot_chaos") {
    const res = drawFromDeck(app.decks, "robot");
    app.decks = res.decks;
    card = res.card;
  }

  app.prompt = {
    kind: promptKind,
    space,
    flipped: false,
    card,
    subRoll: null,
    extraDrawn: false,
    auditPending: null,
    auditMsg: "",
  };
  persistState();
  render();
  maybeRunBotTurn();
}

function drawExtraOptionCard() {
  if (app.phase !== "resolve" || !app.prompt || app.prompt.extraDrawn) return;
  const p = app.players[app.turn];
  if (!p || !p.extraCardDraw) return;
  const pr = app.prompt;
  let key = null;
  if (pr.kind === "business") key = p.ring === "corporate" ? "bizCorp" : "bizSub";
  else if (pr.kind === "deal_desk") key = "bizCorp";
  else if (pr.kind === "robot_chaos") key = "robot";
  else if (pr.kind === "life" && pr.subRoll) {
    const isSub = p.ring !== "grind";
    key = pr.subRoll <= 3 ? (isSub ? "lifeSubBad" : "lifeGrindBad") : (isSub ? "lifeSubGood" : "lifeGrindGood");
  }
  if (!key) return;
  const res = drawFromDeck(app.decks, key);
  app.decks = res.decks;
  pr.card = res.card;
  pr.extraDrawn = true;
  addLog("⚡ " + p.name + " used Fitness Coach / Ad Agency Extra Card Draw → pulled \"" + res.card.title + "\"!");
  persistState();
  render();
}

function flipLandingCard() {
  if (app.phase !== "resolve" || !app.prompt || app.prompt.flipped) return;
  app.prompt.flipped = true;
  persistState();
  render();
}

/* ---------- Optional Auditor Math Gate & Space Resolution ---------- */
function runWithOptionalAudit(delta, label, onConfirmed) {
  const p = app.players[app.turn];
  if (app.auditorMode && !p.rival && delta !== 0) {
    app.prompt.auditPending = { starting: p.cash, delta, label, onConfirmed };
    app.prompt.auditMsg = "";
    render();
    return;
  }
  onConfirmed();
}

function submitAuditAnswer(answerStr) {
  if (!app.prompt || !app.prompt.auditPending) return;
  const { starting, delta, onConfirmed } = app.prompt.auditPending;
  const res = checkAuditMath(starting, delta, answerStr);
  if (!res.correct) {
    app.prompt.auditMsg = res.summary;
    render();
    return;
  }
  app.prompt.auditPending = null;
  app.prompt.auditMsg = "";
  addLog("Auditor verified: " + res.summary);
  onConfirmed();
}

function applySpaceAction(choice) {
  if (app.phase !== "resolve" || !app.prompt) return;
  const pr = app.prompt;
  const p = app.players[app.turn];

  if (pr.kind === "marry") {
    const big = choice === "big";
    const cost = big ? 6000 : 500;
    const partnerPay = big ? 2800 : 2500;
    runWithOptionalAudit(-cost, big ? "Big Wedding" : "Courthouse Wedding", () => {
      let updated = applyCashDelta(app.players[app.turn], -cost);
      updated = { ...updated, married: true, partnerPay, housing: updated.housing + 400, ring: "suburban", pos: 0, ringLaps: 0 };
      app.players[app.turn] = updated;
      addLog(updated.name + " got married (" + (big ? "Big Wedding" : "Courthouse") + ", costs " + money(cost) + ")! Entered Level 2 · Business Owner!");
      if (updated.aiRisk && !updated.aiDisrupted) {
        app.prompt = { kind: "ai_disruption", space: RING_SPACES.suburban[0], flipped: true };
        persistState();
        render();
        maybeRunBotTurn();
        return;
      }
      app.prompt = null;
      app.zoomedIn = false;
      checkForWinAndRender();
    });
    return;
  }

  if (pr.kind === "ai_disruption") {
    const pivot = PIVOT_JOBS.find((j) => j.id === choice) || PIVOT_JOBS[0];
    const updated = {
      ...p,
      jobId: pivot.id,
      jobTitle: pivot.title,
      baseSalary: pivot.takeHome,
      lossMult: pivot.lossMult,
      aiRisk: false,
      aiDisrupted: true,
    };
    app.players[app.turn] = updated;
    addLog("⚡ AI Job Disruption: " + p.name + "'s old desk job was automated! Switched career to " + pivot.title + " (" + money(jobPay(updated)) + " a month, est.).");
    app.prompt = null;
    app.zoomedIn = false;
    checkForWinAndRender();
    return;
  }

  if (pr.kind === "runaway_bot") {
    if (!pr.subRoll) {
      pr.subRoll = 1 + Math.floor(Math.random() * 6);
      persistState();
      render();
      return;
    }
    const r = pr.subRoll;
    const halve = hasSeat(p, "ops") || ((p.n8nNodes || []).includes("n8n_guardrail"));
    let delta = 0;
    let summary = "";
    if (r === 6) {
      delta = 250;
      summary = "100% fixed! Guardrails locked and referrals added $250 to cash.";
    } else if (r >= 4) {
      delta = halve ? -100 : -200;
      summary = "75% fixed! Minor lead churn cost " + money(Math.abs(delta)) + " in apology credits.";
    } else if (r >= 2) {
      delta = halve ? -225 : -450;
      summary = "40% fixed! Heavy opt-outs cost " + money(Math.abs(delta)) + " to recover lost leads.";
    } else {
      delta = halve ? -375 : -750;
      summary = "0% fixed (Bot Meltdown)! Mass unsubscribes cost " + money(Math.abs(delta)) + " in win-back campaigns.";
    }
    runWithOptionalAudit(delta, "Runaway Bot Recovery", () => {
      app.players[app.turn] = applyCashDelta(app.players[app.turn], delta);
      addLog("🤖 " + p.name + " rolled " + r + " on Runaway AI Bot Recovery: " + summary);
      app.prompt = null;
      checkForWinAndRender();
    });
    return;
  }

  if (pr.kind === "start_payday" || pr.kind === "payday") {
    const cf = cashFlow(p, app.territories, app.market, app.players);
    runWithOptionalAudit(cf, "Payday", () => {
      app.players[app.turn] = applyCashDelta(app.players[app.turn], cf);
      addLog(p.name + " collected Payday: " + (cf >= 0 ? "adds " + money(cf) : "shortfall of " + money(Math.abs(cf))) + ".");
      app.prompt = null;
      checkForWinAndRender();
    });
    return;
  }

  if (pr.kind === "side_job") {
    const amt = sideJobPayout(p);
    runWithOptionalAudit(amt, "Side Job", () => {
      app.players[app.turn] = applyCashDelta(app.players[app.turn], amt);
      addLog(p.name + " completed a Helper Bot Side Job: adds " + money(amt) + " to cash.");
      app.prompt = null;
      checkForWinAndRender();
    });
    return;
  }

  if (pr.kind === "tax") {
    const rawTax = Math.round(jobPay(p) * 0.1);
    const wo = taxWriteOffSummary(p);
    const saved = Math.round(rawTax * wo.reductionPct);
    const tax = Math.max(100, rawTax - saved);
    runWithOptionalAudit(-tax, "Tax Day", () => {
      app.players[app.turn] = applyCashDelta(app.players[app.turn], -tax);
      addLog(p.name + " paid Tax Day: " + money(tax) + (saved > 0 ? " (saved " + money(saved) + " via Sec. 179/depreciation write-offs!)" : " (W-2 rate — buy assets/trucks/computers for write-offs!)"));
      app.prompt = null;
      checkForWinAndRender();
    });
    return;
  }

  if (pr.kind === "family") {
    if (p.kids < 4) {
      app.players[app.turn] = { ...p, kids: p.kids + 1 };
      addLog("👶 " + p.name + " welcomed child #" + (p.kids + 1) + "! Food +$100/mo & childcare now — grows into a Level 4 Heir Multiplier!");
    } else {
      app.players[app.turn] = applyCashDelta(p, 400);
      addLog("👨‍👩‍👧‍👦 " + p.name + " received a $400 Family Tax Credit!");
    }
    app.prompt = null;
    checkForWinAndRender();
    return;
  }

  if (pr.kind === "bill") {
    const cost = Math.round(totalExpenses(p, app.territories) * 0.25);
    runWithOptionalAudit(-cost, "Surprise Bill", () => {
      app.players[app.turn] = applyCashDelta(app.players[app.turn], -cost);
      addLog(p.name + " paid a Surprise Bill: takes " + money(cost) + " from cash.");
      app.prompt = null;
      checkForWinAndRender();
    });
    return;
  }

  if (pr.kind === "lower_bill") {
    app.players[app.turn] = { ...p, billsLowered: p.billsLowered + 125 };
    addLog(p.name + " shopped bills and cut $125 a month off monthly expenses.");
    app.prompt = null;
    checkForWinAndRender();
    return;
  }

  if (pr.kind === "stock" || pr.kind === "rental") {
    if (choice === "pass") {
      addLog(p.name + " passed on the " + pr.kind + " offer.");
      app.prompt = null;
      checkForWinAndRender();
      return;
    }
    const cost = jobPay(p);
    if (p.cash < cost) return;
    runWithOptionalAudit(-cost, pr.kind === "stock" ? "Buy Stock" : "Buy Rental", () => {
      const updated = applyCashDelta(app.players[app.turn], -cost);
      if (pr.kind === "stock") updated.stocks += 1;
      else updated.rentals += 1;
      app.players[app.turn] = updated;
      const earn = pr.kind === "stock" ? stockUnitYield(updated) : rentalUnitYield(updated);
      addLog(updated.name + " bought a " + (pr.kind === "stock" ? "Stock share" : "Rental property") + " (" + plainBuySummary(cost, earn) + ").");
      app.prompt = null;
      checkForWinAndRender();
    });
    return;
  }

  if (pr.kind === "audit") {
    if (!pr.subRoll) { pr.subRoll = 1 + Math.floor(Math.random() * 6); persistState(); render(); return; }
    if (pr.subRoll <= 3) {
      if (hasSeat(p, "bookkeeper") && !p.auditShieldUsed[p.ring]) {
        app.players[app.turn] = { ...p, auditShieldUsed: { ...p.auditShieldUsed, [p.ring]: true } };
        addLog(p.name + " rolled " + pr.subRoll + " on Tax Audit — AI Bookkeeper canceled the penalty!");
        app.prompt = null;
        checkForWinAndRender();
        return;
      }
      const pen = Math.round(jobPay(p) * 0.2);
      runWithOptionalAudit(-pen, "Tax Audit Penalty", () => {
        app.players[app.turn] = applyCashDelta(app.players[app.turn], -pen);
        addLog(p.name + " rolled " + pr.subRoll + " on Tax Audit: takes " + money(pen) + " from cash.");
        app.prompt = null;
        checkForWinAndRender();
      });
    } else {
      addLog(p.name + " rolled " + pr.subRoll + " on Tax Audit and passed clean!");
      app.prompt = null;
      checkForWinAndRender();
    }
    return;
  }

  if (pr.kind === "life") {
    if (!pr.subRoll) {
      const roll = 1 + Math.floor(Math.random() * 6);
      pr.subRoll = roll;
      if (roll === 6) {
        pr.card = { id: "FREE_STOCK", title: "Lucky Break — Free Stock Share!", text: "Rolled a 6 on Life! Receive one free stock share paying 5% of monthly job pay (6% with AI Analyst).", cash: 0, monthly: 0, freeStock: true };
      } else {
        const isSub = p.ring !== "grind";
        const key = roll <= 3 ? (isSub ? "lifeSubBad" : "lifeGrindBad") : (isSub ? "lifeSubGood" : "lifeGrindGood");
        const res = drawFromDeck(app.decks, key);
        app.decks = res.decks;
        pr.card = res.card;
      }
      persistState();
      render();
      return;
    }
    const card = pr.card;
    if (card.freeStock) {
      app.players[app.turn] = { ...p, stocks: p.stocks + 1 };
      addLog(p.name + " rolled a 6 on Life and won a free Stock share!");
      app.prompt = null;
      checkForWinAndRender();
      return;
    }
    if (card.keep && choice === "keep") { keepDrawnCard(card, "life"); return; }
    const liabMult = (card.cash || 0) < 0 ? liabilityLossMult(p) : 1;
    const adjLifeCash = Math.round((card.cash || 0) * liabMult);
    runWithOptionalAudit(adjLifeCash, card.title, () => {
      let cur = applyCashDelta(app.players[app.turn], adjLifeCash);
      if (card.monthly > 0) cur.cardPassiveBonus += card.monthly;
      if (card.monthly < 0) cur.cardExpenseDelta += Math.abs(card.monthly);
      const tLow = (card.title + " " + card.text).toLowerCase();
      if (tLow.includes("baby") || tLow.includes("child")) cur.kids += 1;
      if (tLow.includes("fender") || tLow.includes("accident") || tLow.includes("collision")) cur.accidents += 1;
      let moveNote = "";
      if (pr.subRoll <= 3 && !hasSeat(cur, "legal")) {
        const len = RING_SPACES[cur.ring].length;
        cur.pos = (cur.pos - pr.subRoll + len) % len;
        moveNote = " Moved back " + pr.subRoll + (pr.subRoll === 1 ? " space." : " spaces.");
      } else if (pr.subRoll <= 3 && hasSeat(cur, "legal")) {
        moveNote = " AI Legal blocked backward movement!";
      }
      app.players[app.turn] = cur;
      addLog(cur.name + " resolved Life card \"" + card.title + "\": " + plainCardMoneyLine(card) + moveNote);
      app.prompt = null;
      checkForWinAndRender();
    });
    return;
  }

  if (pr.kind === "business" || pr.kind === "deal_desk") {
    const card = pr.card;
    if (!card) { app.prompt = null; checkForWinAndRender(); return; }
    // Negative business events (e.g. Negative Review Hit with cash < 0 and monthly <= 0) resolve as mandatory hits, not buyable businesses!
    const isNegativeEvent = !card.keep && !card.down && (card.cash || 0) < 0 && (card.monthly || 0) <= 0;
    if (isNegativeEvent) {
      const adj = Math.round((card.cash || 0) * liabilityLossMult(p));
      runWithOptionalAudit(adj, card.title, () => {
        const cur = applyCashDelta(app.players[app.turn], adj);
        if (card.monthly < 0) cur.cardExpenseDelta += Math.abs(card.monthly);
        app.players[app.turn] = cur;
        addLog(cur.name + " handled business setback \"" + card.title + "\": " + plainCardMoneyLine(card));
        app.prompt = null;
        checkForWinAndRender();
      });
      return;
    }
    if (choice === "pass") { addLog(p.name + " passed on \"" + card.title + "\"."); app.prompt = null; checkForWinAndRender(); return; }
    if (card.keep && choice === "keep") { keepDrawnCard(card, "business"); return; }
    const disc = hasSeat(p, "deal_desk") ? 0.15 : 0;
    const cost = Math.round((card.down || Math.abs(card.cash || 2000)) * (1 - disc));
    const monthly = Math.max(150, card.monthly || 400);
    if (p.cash < cost) return;
    runWithOptionalAudit(-cost, card.title, () => {
      const cur = applyCashDelta(app.players[app.turn], -cost);
      cur.businesses = [...cur.businesses, { id: card.id + "_" + Date.now(), title: card.title, monthly, ring: cur.ring }];
      app.players[app.turn] = cur;
      addLog(cur.name + " bought \"" + card.title + "\" (" + plainBuySummary(cost, monthly) + ").");
      app.prompt = null;
      checkForWinAndRender();
    });
    return;
  }

  if (pr.kind === "robot_chaos") {
    const card = pr.card;
    if (card.keep && choice === "keep") { keepDrawnCard(card, "robot"); return; }
    if (card.effect === "backToGrind") {
      const cur = app.players[app.turn];
      app.players[app.turn] = { ...cur, backToGrindReturn: { ring: cur.ring, pos: cur.pos }, ring: "grind", pos: 0 };
      addLog(cur.name + " hit \"" + card.title + "\"! Dropped to Level 1 for one full salary-only loop.");
      app.prompt = null;
      app.zoomedIn = false;
      checkForWinAndRender();
      return;
    }
    const halve = hasSeat(p, "ops");
    const rawCash = card.cash || 0;
    const liabMult = rawCash < 0 ? liabilityLossMult(p) : 1;
    const adjCash = rawCash < 0 ? Math.round((rawCash * liabMult) / (halve ? 2 : 1)) : rawCash;
    runWithOptionalAudit(adjCash, card.title, () => {
      const cur = applyCashDelta(app.players[app.turn], adjCash);
      if (card.monthly > 0) cur.cardPassiveBonus += card.monthly;
      if (card.monthly < 0) cur.cardExpenseDelta += Math.abs(card.monthly);
      app.players[app.turn] = cur;
      addLog(cur.name + " survived Robot Chaos \"" + card.title + "\": " + plainCardMoneyLine(card, 0, halve));
      app.prompt = null;
      checkForWinAndRender();
    });
  }
}

/* ---------- Kept Cards, Trade Companies, Robot Crew Upgrades ---------- */
function keepDrawnCard(card, deck) {
  const p = app.players[app.turn];
  if (p.keptCards.length >= MAX_KEPT_CARDS) {
    addLog(p.name + "'s hand is full (3 cards max). Play one first or pass.");
    render();
    return;
  }
  app.players[app.turn] = { ...p, keptCards: [...p.keptCards, { id: card.id + "_" + Date.now(), title: card.title, text: card.text, deck }] };
  addLog(p.name + " kept \"" + card.title + "\" in hand (" + (p.keptCards.length + 1) + "/3).");
  app.prompt = null;
  checkForWinAndRender();
}

function playKeptCard(cardId) {
  const p = app.players[app.turn];
  const card = p.keptCards.find((c) => c.id === cardId);
  if (!card) return;
  const remaining = p.keptCards.filter((c) => c.id !== cardId);
  if (app.phase === "resolve" && app.prompt && app.prompt.flipped && ["bill", "tax", "audit", "robot_chaos", "life"].includes(app.prompt.kind)) {
    app.players[app.turn] = { ...p, keptCards: remaining };
    addLog(p.name + " played kept card \"" + card.title + "\" to cancel the hit!");
    app.prompt = null;
    checkForWinAndRender();
    return;
  }
  app.players[app.turn] = applyCashDelta({ ...p, keptCards: remaining }, 400);
  addLog(p.name + " played kept card \"" + card.title + "\" for an instant $400 cash boost!");
  checkForWinAndRender();
}

function startTradeCompany(companyId) {
  const p = app.players[app.turn];
  const co = STARTER_COMPANIES.find((c) => c.id === companyId);
  if (!co) return;
  const cost = Math.round(co.cost * (hasSeat(p, "deal_desk") ? 0.85 : 1));
  if (p.cash < cost) return;
  const updated = applyCashDelta(p, -cost);
  updated.businesses = [...updated.businesses, { id: co.id + "_" + Date.now(), title: co.title, monthly: co.monthly, ring: updated.ring, trade: co.trade }];
  app.players[app.turn] = updated;
  addLog(updated.name + " launched " + co.title + " (" + plainBuySummary(cost, co.monthly) + ")!");
  app.modal = null;
  checkForWinAndRender();
}

function buyRobotUpgrade(botId, leased = false) {
  const p = app.players[app.turn];
  const rate = (app.market && app.market.interestRate) || 6.5;
  const res = buyRobotUpgradeOnPlayer(p, botId, leased, rate);
  if (!res.ok) {
    addLog("🤖 " + res.reason + ".");
    render();
    return;
  }
  app.players[app.turn] = res.player;
  const effPct = Math.round((robotCrewEfficiencyMult(res.player) - 1) * 100);
  addLog(
    "🤖 " + res.player.name + (leased ? " leased " : " bought ") + res.bot.title +
    " (" + plainBuySummary(res.cost, res.monthlyBonus) +
    (leased ? " · 40% down, lease fee -" + money(res.terms.leaseFeeMonthly) + "/mo @ " + rate + "% APR" : ", 0% interest!") + ")" +
    (effPct > 0 ? " · Fleet Efficiency: +" + effPct + "%!" : "")
  );
  checkForWinAndRender();
}

function upgradeOwnedRobot(instanceId) {
  const p = app.players[app.turn];
  if (!p || p.rival) return;
  const res = upgradeOwnedRobotOnPlayer(p, instanceId);
  if (!res.ok) {
    addLog("🤖 Upgrade unavailable: " + res.reason + ".");
    render();
    return;
  }
  app.players[app.turn] = res.player;
  addLog("🔧 " + res.player.name + " upgraded " + res.instance.title + " for " + money(res.terms.cost) + " (+" + money(res.terms.bonusAdd) + "/mo, +1 Crew Power, $0 extra compute fee)!");
  checkForWinAndRender();
}

function buyoutRobotLease(instanceId) {
  const p = app.players[app.turn];
  if (!p || p.rival) return;
  const res = buyoutRobotLeaseOnPlayer(p, instanceId);
  if (!res.ok) {
    addLog("🤖 Buyout unavailable: " + res.reason + ".");
    render();
    return;
  }
  app.players[app.turn] = res.player;
  addLog("✅ " + res.player.name + " bought out lease on " + res.instance.title + " for " + money(res.buyoutCost) + " — unlocked full " + money(res.instance.monthlyBonus) + "/mo income + equity!");
  checkForWinAndRender();
}

/* ---------- Connected Stock Market, Pick-3 Charts & 6-Month / Future News ---------- */
function renderStockSparklineSvg(history, isUp) {
  const pts = history && history.length > 1 ? history : [100, 100];
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = Math.max(1, max - min);
  const w = 220, h = 54, pad = 6;
  const coords = pts.map((v, i) => {
    const x = pad + (i / (pts.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    return x.toFixed(1) + "," + y.toFixed(1);
  }).join(" ");
  const stroke = isUp ? "#22c55e" : "#ef4444";
  return `<svg width="100%" height="54" viewBox="0 0 ${w} ${h}" style="display:block;background:rgba(4,12,24,0.65);border-radius:8px;border:1px solid rgba(255,255,255,0.06);">
    <polyline points="${coords}" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function buyStockTicker(ticker, qty) {
  const p = app.players[app.turn];
  if (!app.market || !p || p.rival) return;
  const res = buyStockOnPlayer(p, app.market, ticker, qty);
  if (!res.ok) return;
  app.players[app.turn] = res.player;
  addLog("📈 [Paper Trade] " + res.player.name + " bought " + res.qty + " virtual share(s) of " + res.stock.ticker + " (" + res.stock.name + ") at " + money(res.stock.price) + " for " + money(res.cost) + " · earns " + money(Math.round(res.stock.dividend * res.qty * effectiveStockMult(res.player))) + "/mo (est.).");
  checkForWinAndRender();
}

function sellStockTicker(ticker, qty = null) {
  const p = app.players[app.turn];
  if (!app.market || !p || p.rival) return;
  const res = sellStockOnPlayer(p, app.market, ticker, qty);
  if (!res.ok) return;
  app.players[app.turn] = res.player;
  const pnlStr = (res.realized >= 0 ? "+" : "") + money(res.realized);
  addLog("💵 [Paper Trade] " + res.player.name + " sold " + res.qty + " virtual share(s) of " + res.stock.ticker + " for " + money(res.proceeds) + " (Paper P/L: " + pnlStr + ")!");
  checkForWinAndRender();
}

function toggleStockPrediction(ticker, dir) {
  if (!app.market) return;
  const preds = { ...(app.market.predictions || {}) };
  if (preds[ticker] === dir) {
    delete preds[ticker];
  } else {
    if (!preds[ticker] && Object.keys(preds).length >= 3) {
      addLog("Pick up to 3 stock charts per report cycle — unselect one first or reveal the next candle!");
      render();
      return;
    }
    preds[ticker] = dir;
  }
  app.market = { ...app.market, predictions: preds };
  persistState();
  render();
}

function advanceMarketReport() {
  if (!app.market) app.market = createInitialMarket();
  const used = app.market.manualAdvancesThisTurn || 0;
  if (used >= MAX_MANUAL_MARKET_ADVANCES_PER_TURN) {
    addLog("📰 Market limit reached (1 manual report reveal per turn). End your turn or wrap the round for the next cycle!");
    render();
    return;
  }
  const p = app.players[app.turn];
  const res = tickStockMarket(app.market, p ? p.ring : "grind");
  app.market = { ...res.market, manualAdvancesThisTurn: used + 1 };
  if (p && res.predDelta !== 0) {
    const mult = res.predDelta > 0 ? effectiveStockMult(p) : 1;
    const adj = Math.round(res.predDelta * mult);
    app.players[app.turn] = applyCashDelta(p, adj);
    const multNote = mult !== 1 ? " (includes " + mult + "x Stock Multiplier!)" : "";
    addLog("📰 " + app.market.headline + " · " + res.predSummary + multNote);
  } else {
    addLog("📰 Market Report Advanced: " + app.market.headline);
  }
  checkForWinAndRender();
}

/* ---------- HVAC Story Campaign Actions (100% Pretend Ads & Paper Trades Only) ---------- */
function runHvacStoryAction(action, payload = null) {
  const p = app.players[app.turn];
  if (!p || p.rival) return;
  if (!app.hvacStory) app.hvacStory = createInitialHvacStory();
  if (!app.market) app.market = createInitialMarket();
  const st = { ...app.hvacStory, active: true, simulationOnly: true };

  if (action === "select_channel" && payload) {
    st.selectedChannelId = payload;
    app.hvacStory = st;
    persistState();
    render();
    return;
  }

  if (action === "ch1_run_ad") {
    const ch = HVAC_AD_CHANNELS.find((c) => c.id === st.selectedChannelId) || HVAC_AD_CHANNELS[0];
    if (p.cash < ch.budget) { addLog("❄️ Need " + money(ch.budget) + " virtual cash for this pretend ad test."); render(); return; }
    const sim = simulatePretendHvacAd(ch.id, (app.roundCount || 1) + (st.adRuns || []).length);
    const updated = applyCashDelta(p, sim.netProfit);
    app.players[app.turn] = updated;
    st.adRuns = [...(st.adRuns || []), { chapter: 1, ...sim }];
    st.chapterIdx = Math.max(st.chapterIdx, 1);
    st.storyNotes = [...(st.storyNotes || []), "Ch.1 Pretend Ad (" + sim.label + "): spent " + money(sim.spend) + " → " + sim.leads + " pretend leads, " + sim.bookings + " booked tune-ups, " + money(sim.revenue) + " virtual revenue (ROAS " + sim.roas + "x)."];
    app.hvacStory = st;
    addLog("❄️ [HVAC Story · Pretend Ad] Spent " + money(sim.spend) + " virtual cash → " + sim.bookings + " pretend AC tune-ups = +" + money(sim.netProfit) + " virtual net profit (ROAS " + sim.roas + "x)!");
    checkForWinAndRender();
    return;
  }

  if (action === "ch2_paper_trade") {
    const ticker = payload || st.paperTradeTicker || "SOLAC";
    const stock = app.market.stocks.find((x) => x.ticker === ticker) || app.market.stocks.find((x) => x.ticker === "SOLAC");
    if (!stock) return;
    const held = (p.portfolio && p.portfolio[stock.ticker]?.shares) || 0;
    const qty = held >= 2 ? 0 : (p.cash >= stock.price * 2 ? 2 : (p.cash >= stock.price ? 1 : 0));
    if (held === 0 && qty === 0) {
      addLog("❄️ Need at least " + money(stock.price) + " virtual cash for 1 pretend paper-trade share of " + stock.ticker + ".");
      render();
      return;
    }
    let updated = p;
    if (qty > 0) {
      const res = buyStockOnPlayer(p, app.market, stock.ticker, qty);
      if (!res.ok) return;
      updated = res.player;
    }
    // Also set an educational UP paper call on the chosen ticker if slots remain
    const preds = { ...(app.market.predictions || {}) };
    if (!preds[stock.ticker] && Object.keys(preds).length < 3) {
      preds[stock.ticker] = "up";
      app.market = { ...app.market, predictions: preds };
    }
    app.players[app.turn] = updated;
    st.paperTradeTicker = stock.ticker;
    st.paperTradeEntryPrice = stock.price;
    st.paperTradeShares = (updated.portfolio[stock.ticker]?.shares) || 0;
    st.chapterIdx = Math.max(st.chapterIdx, 2);
    st.storyNotes = [...(st.storyNotes || []), "Ch.2 Paper Trade: holding " + st.paperTradeShares + " virtual share(s) of " + stock.ticker + " @ " + money(stock.price) + " (100% paper trade, zero real money)."];
    app.hvacStory = st;
    addLog("📈 [HVAC Story · Paper Trade] Logged " + st.paperTradeShares + " virtual share(s) of " + stock.ticker + " @ " + money(stock.price) + " (Pretend Paper Trade Only)!");
    checkForWinAndRender();
    return;
  }

  if (action === "ch3_run_ab") {
    if (p.cash < 350) { addLog("❄️ Need $350 virtual cash to run the pretend A/B ad split test."); render(); return; }
    const ab = simulatePretendHvacABTest((app.roundCount || 1) + (st.adRuns || []).length);
    const totalRev = ab.variants.reduce((s, v) => s + v.revenue, 0);
    const totalNet = totalRev - ab.totalSpend;
    const updated = applyCashDelta(p, totalNet);
    app.players[app.turn] = updated;
    st.abTestResult = ab;
    st.adRuns = [...(st.adRuns || []), {
      chapter: 3,
      simulationOnly: true,
      label: "Pretend A/B Test ($8k Rebate vs Efficiency Check)",
      spend: ab.totalSpend,
      impressions: ab.variants.reduce((s, v) => s + v.impressions, 0),
      clicks: ab.variants.reduce((s, v) => s + v.clicks, 0),
      leads: ab.variants.reduce((s, v) => s + v.leads, 0),
      bookings: ab.variants.reduce((s, v) => s + v.bookings, 0),
      revenue: totalRev,
      netProfit: totalNet,
      cpl: Math.round(ab.totalSpend / Math.max(1, ab.variants.reduce((s, v) => s + v.leads, 0))),
      roas: Number((totalRev / ab.totalSpend).toFixed(2)),
    }];
    app.hvacStory = st;
    addLog("🧪 [HVAC Story · Pretend A/B Test] Spent $350 virtual cash across 2 pretend hooks → " + money(totalRev) + " virtual revenue (net +" + money(totalNet) + ")! Pick your winning hook.");
    checkForWinAndRender();
    return;
  }

  if (action === "ch3_pick_winner" && payload) {
    const winVar = HVAC_AB_VARIANTS.find((v) => v.id === payload) || HVAC_AB_VARIANTS[0];
    st.chosenAbWinner = winVar.id;
    st.chapterIdx = Math.max(st.chapterIdx, 3);
    const updated = {
      ...p,
      partnerDeals: [...(p.partnerDeals || []), { id: "hvac_story_funnel_" + Date.now(), title: "Pretend HVAC Funnel: " + winVar.title, grossMonthly: 640 }],
    };
    app.players[app.turn] = updated;
    st.storyNotes = [...(st.storyNotes || []), "Ch.3 Winning Pretend Hook: " + winVar.title + " → unlocked recurring virtual HVAC partner funnel!"];
    app.hvacStory = st;
    addLog("🏆 [HVAC Story] Locked in winning pretend hook \"" + winVar.title + "\" — unlocked recurring virtual HVAC Rebate Partner Funnel!");
    checkForWinAndRender();
    return;
  }

  if (action === "ch4_deploy_bot") {
    const hasDiag = countOwnedRobotModel(p, "bot_hvac_diag") > 0;
    const cost = hasDiag ? 400 : 800;
    if (p.cash < cost) { addLog("❄️ Need " + money(cost) + " virtual cash for the HVAC Story Bot + Guardrail pilot."); render(); return; }
    let updated = applyCashDelta(p, -cost);
    if (!hasDiag) {
      const bot = ROBOT_CREW_UPGRADES.find((b) => b.id === "bot_hvac_diag");
      updated.robotUpgrades = [...(updated.robotUpgrades || []), {
        id: "bot_hvac_diag_story_" + Date.now(),
        modelId: "bot_hvac_diag",
        tier: 1,
        level: 1,
        title: bot.title,
        baseTitle: bot.title,
        baseCost: bot.cost,
        baseMonthly: bot.monthlyBonus,
        monthlyBonus: bot.monthlyBonus,
        buyoutCost: 0,
        remainingSquads: 0,
        trade: "HVAC",
        leased: false,
      }];
      updated.warSquadsReserve = (updated.warSquadsReserve || 0) + 1;
    } else {
      updated.cardPassiveBonus = (updated.cardPassiveBonus || 0) + 160;
    }
    if (!(updated.n8nNodes || []).includes("n8n_guardrail")) {
      updated.n8nNodes = [...(updated.n8nNodes || []), "n8n_guardrail"];
    }
    app.players[app.turn] = updated;
    st.chapterIdx = Math.max(st.chapterIdx, 4);
    st.storyNotes = [...(st.storyNotes || []), "Ch.4 Deployed HVAC Diagnostic Helper Bot + Prompt Guardrail (cuts runaway bot hits in half!)."];
    app.hvacStory = st;
    addLog("🤖 [HVAC Story] Deployed HVAC Diagnostic Helper Bot + Prompt Guardrail for " + money(cost) + " virtual cash!");
    checkForWinAndRender();
    return;
  }

  if (action === "ch5_finish") {
    const sim = simulatePretendHvacAd("search_emergency", (app.roundCount || 1) + 7, 400);
    let updated = applyCashDelta(p, Math.max(0, sim.netProfit) + 1000);
    updated.businesses = [...(updated.businesses || []), {
      id: "hvac_microgrid_hero_" + Date.now(),
      title: "SunCool Solar-AC & Load Controller Microgrid (Story)",
      monthly: 450,
      ring: updated.ring,
      trade: "Solar HVAC",
    }];
    app.players[app.turn] = updated;
    st.adRuns = [...(st.adRuns || []), { chapter: 5, ...sim, label: "Pretend Community Microgrid Showcase Ad" }];
    st.chapterIdx = HVAC_STORY_CHAPTERS.length;
    st.completed = true;
    st.storyNotes = [...(st.storyNotes || []), "Ch.5 Completed Heatwave Rescue! Earned HVAC Grid Hero badge (+$450/mo virtual Solar-HVAC cash flow + $1,000 virtual grant)."];
    app.hvacStory = st;
    addLog("☀️ [HVAC Story Complete!] " + updated.name + " earned the HVAC Grid Hero badge (+$450/mo virtual Solar-HVAC cash flow + $1,000 grant) using 100% pretend ads & paper trades!");
    checkForWinAndRender();
    return;
  }
}

function activateOfficeDesk(seatId) {
  const p = app.players[app.turn];
  if (!p || p.rival) return;
  if (seatId === "analyst") { app.modal = { kind: "stocks", tab: "charts" }; render(); return; }
  if (seatId === "deal_desk" || seatId === "marketer") { app.modal = { kind: "company" }; render(); return; }
  if (seatId === "ops" || seatId === "scout") { app.modal = { kind: "robots" }; render(); return; }
  if (seatId === "ceo") { app.boardView = "cyberwar"; render(); return; }
  if (seatId === "bookkeeper") { app.auditorMode = !app.auditorMode; addLog("AI Bookkeeper toggled Auditor Math " + (app.auditorMode ? "ON" : "OFF") + "."); persistState(); render(); return; }
  app.modal = { kind: "coach" };
  render();
}

/* ---------- Level 4 Cyber War Actions (Risk-Style Deploy, Shield, Attack!) ---------- */
function deploySquadToTerritory(terrId) {
  const p = app.players[app.turn];
  const t = app.territories.find((x) => x.id === terrId);
  if (!t || t.owner !== p.id || p.warSquadsReserve <= 0) return;
  t.squads += 1;
  app.players[app.turn] = { ...p, warSquadsReserve: p.warSquadsReserve - 1 };
  addLog(p.name + " deployed 1 Robot Squad to " + t.name + " (now " + t.squads + " squads).");
  persistState();
  render();
}

function buyWarSquads() {
  const p = app.players[app.turn];
  const cost = 800;
  if (p.cash < cost) return;
  const updated = applyCashDelta(p, -cost);
  updated.warSquadsReserve += 2;
  app.players[app.turn] = updated;
  addLog(p.name + " built 2 Chrome Cyber Squads for $800.");
  persistState();
  render();
}

function fortifyTerritoryShield(terrId) {
  const p = app.players[app.turn];
  const t = app.territories.find((x) => x.id === terrId);
  if (!t || t.owner !== p.id || t.shield || p.cash < 1000) return;
  t.shield = true;
  app.players[app.turn] = applyCashDelta(p, -1000);
  addLog(p.name + " activated a Cyan Cyber Shield on " + t.name + " (+1 top defense die) for $1,000!");
  persistState();
  render();
}

function attackTerritory(fromId, toId) {
  const p = app.players[app.turn];
  const from = app.territories.find((x) => x.id === fromId);
  const to = app.territories.find((x) => x.id === toId);
  if (!from || !to || from.owner !== p.id || to.owner === p.id || from.squads < 2) return;
  if (!from.neighbors.includes(to.id)) return;

  const res = resolveCyberBattle(from.squads, to.squads, to.shield, hasSeat(p, "ops"));
  from.squads = Math.max(1, from.squads - res.atkLost);
  to.squads = Math.max(0, to.squads - res.defLost);

  let captured = false;
  if (to.squads <= 0) {
    captured = true;
    const moveIn = Math.max(1, Math.min(from.squads - 1, 3));
    from.squads -= moveIn;
    to.owner = p.id;
    to.squads = moveIn;
    to.shield = false;
    app.selectedTerritoryId = to.id;
  }

  app.lastBattle = {
    fromName: from.name,
    toName: to.name,
    atkDice: res.atkDice,
    defDice: res.defDice,
    atkLost: res.atkLost,
    defLost: res.defLost,
    captured,
  };

  addLog(
    "⚔ Cyber War Clash (" + from.name + " → " + to.name + "): Attack [" + res.atkDice.join(",") + "] vs Defense [" + res.defDice.join(",") + "] · " +
    (captured ? p.name + " CAPTURED " + to.name + " (earns " + money(to.income) + " a month)!" : "Attacker lost " + res.atkLost + ", Defender lost " + res.defLost + ".")
  );
  checkForWinAndRender();
}

function enterCyberWarNow() {
  const p = app.players[app.turn];
  if (p.ring === "cyberwar") { app.boardView = "cyberwar"; render(); return; }
  const leg = computeLegacyTransition(p);
  let updated = applyCashDelta(p, -leg.probateFee);
  updated = { ...updated, ring: "cyberwar", warSquadsReserve: updated.warSquadsReserve + 4 + leg.heirSquads, legacyPassed: true };
  app.players[app.turn] = updated;
  app.boardView = "cyberwar";
  addLog("👨‍👩‍👧‍👦 " + p.name + " launched LEVEL 4 FAMILY DYNASTY & CYBER WAR! You + " + leg.heirLabel + " now build side-by-side (+" + (4 + leg.heirSquads) + " Robot Squads)!");
  if (!updated.rival) app.modal = { kind: "legacy", playerName: updated.name, leg };
  persistState();
  render();
}

function buyoutLap() {
  if (app.phase !== "roll") return;
  const p = app.players[app.turn];
  if (p.ring === "cyberwar" || p.buyoutUsed[p.ring] || passiveIncome(p, app.territories, app.market, app.players) < 1000 || p.cash < 1000) return;
  let updated = applyCashDelta(p, -1000);
  updated.ringLaps += 1;
  updated.totalLaps += 1;
  updated.buyoutUsed = { ...updated.buyoutUsed, [updated.ring]: true };
  const { seats, unlocked } = unlockSeatForLap(updated, updated.ring, updated.ringLaps);
  updated.seats = seats;
  let note = updated.name + " paid $1,000 to buy out 1 lap! Pay rises 10% to " + money(jobPay(updated)) + " a month.";
  if (unlocked) note += " Unlocked " + unlocked.title + "!";
  addLog(note);
  const l1Net = cashFlow(updated, app.territories, app.market, app.players);
  if (app.mode === "full" && updated.ring === "grind" && (l1Net >= 5000 || updated.ringLaps >= 10) && !updated.married) {
    app.players[app.turn] = updated;
    app.phase = "resolve";
    app.prompt = { kind: "marry", space: RING_SPACES.grind[0], flipped: true };
    persistState();
    render();
    maybeRunBotTurn();
    return;
  }
  if (app.mode === "full" && updated.ring === "suburban" && updated.ringLaps >= 2) {
    updated = { ...updated, ring: "corporate", pos: 0, ringLaps: 0, warSquadsReserve: (updated.warSquadsReserve || 0) + 2 };
    addLog(updated.name + " ascended to Level 3 · Dealmaker & Robot Empire!");
  } else if (app.mode === "full" && updated.ring === "corporate" && updated.ringLaps >= 2) {
    const leg = computeLegacyTransition(updated);
    updated = applyCashDelta(updated, -leg.probateFee);
    updated = { ...updated, ring: "cyberwar", pos: 0, ringLaps: 0, warSquadsReserve: (updated.warSquadsReserve || 0) + 5 + leg.heirSquads, legacyPassed: true };
    app.boardView = "cyberwar";
    addLog("👨‍👩‍👧‍👦 " + updated.name + " ascended to Level 4 · Family Legacy & Community Expansion!");
    if (!updated.rival) app.modal = { kind: "legacy", playerName: updated.name, leg };
  }
  app.players[app.turn] = updated;
  checkForWinAndRender();
}

function payCreditCard(amount, playerIdx = app.turn) {
  const p = app.players[playerIdx];
  if (!p) return;
  const pay = Math.min(amount, p.cash, p.creditCard);
  if (pay <= 0) return;
  app.players[playerIdx] = { ...p, cash: p.cash - pay, creditCard: p.creditCard - pay };
  addLog("💳 " + p.name + " paid " + money(pay) + " toward their 24% APR credit card (remaining: " + money(p.creditCard - pay) + ")!");
  checkForWinAndRender();
}

function payStudentLoan(amount, playerIdx = app.turn) {
  const p = app.players[playerIdx];
  if (!p) return;
  const pay = Math.min(amount, p.cash, p.studentLoan);
  if (pay <= 0) return;
  const rem = p.studentLoan - pay;
  app.players[playerIdx] = { ...p, cash: p.cash - pay, studentLoan: rem };
  const unlockMsg = rem === 0 && p.debtFreeStockBonus > 0 ? " 🎓 DEBT FREE! Unlocked permanent 1.2x Discipline Stock Multiplier (+20%)!" : "";
  addLog("🎓 " + p.name + " paid " + money(pay) + " toward student loans (remaining: " + money(rem) + ")." + unlockMsg);
  checkForWinAndRender();
}

function endTurn() {
  if (app.phase !== "resolve" || app.prompt !== null) return;
  const cur = app.players[app.turn];
  if (cur && cur.autoInvest && cur.ring !== "grind") {
    const unitCost = jobPay(cur);
    if (cur.cash >= unitCost + 2500) {
      const updated = applyCashDelta(cur, -unitCost);
      if (hasSeat(updated, "marketer") || updated.rentals <= updated.stocks) {
        updated.rentals += 1;
        addLog("🤖 AI Auto-Invest bought a Rental Property for " + updated.name + " (" + plainBuySummary(unitCost, rentalUnitYield(updated)) + ")!");
      } else {
        updated.stocks += 1;
        addLog("🤖 AI Auto-Invest bought a Stock share for " + updated.name + " (" + plainBuySummary(unitCost, stockUnitYield(updated)) + ")!");
      }
      app.players[app.turn] = updated;
    } else if (cur.ring === "cyberwar" && cur.cash >= 3300) {
      const updated = applyCashDelta(cur, -800);
      updated.warSquadsReserve += 2;
      addLog("🤖 AI Auto-Invest recruited 2 Cyber War Robot Squads for " + updated.name + " ($800)!");
      app.players[app.turn] = updated;
    }
  }
  const w = checkWinner(app.players, app.mode, app.territories, app.market);
  if (w !== null) {
    app.winner = w;
    app.phase = "won";
    app.modal = { kind: "victory", winnerIdx: w };
    persistState();
    render();
    return;
  }
  app.zoomedIn = false;
  app.turn = (app.turn + 1) % app.players.length;
  if (app.market) {
    app.market = { ...app.market, manualAdvancesThisTurn: 0 };
  }
  if (app.turn === 0) {
    app.roundCount = (app.roundCount || 1) + 1;
    if (app.market) {
      const nextP = app.players[0];
      const ticked = tickStockMarket(app.market, nextP ? nextP.ring : "grind");
      app.market = { ...ticked.market, manualAdvancesThisTurn: 0 };
      if (nextP && ticked.predDelta !== 0) {
        const mult = ticked.predDelta > 0 ? effectiveStockMult(nextP) : 1;
        const adj = Math.round(ticked.predDelta * mult);
        app.players[0] = applyCashDelta(nextP, adj);
        addLog("📰 Round " + app.roundCount + " Market Cycle: " + app.market.headline + " · " + ticked.predSummary);
      } else {
        addLog("📰 Round " + app.roundCount + " Market Cycle: " + app.market.headline);
      }
    }
  }
  app.phase = "roll";
  app.die = null;
  app.inspectIdx = app.turn;
  persistState();
  render();
  maybeRunBotTurn();
}

function checkForWinAndRender() {
  const w = checkWinner(app.players, app.mode, app.territories, app.market);
  if (w !== null) {
    app.winner = w;
    app.phase = "won";
    app.modal = { kind: "victory", winnerIdx: w };
  }
  persistState();
  render();
  if (app.winner === null) maybeRunBotTurn();
}

/* ---------- AI Rival & All-AI Auto-Play Automation (Freeze-Proof) ---------- */
function maybeRunBotTurn() {
  if (app.screen !== "play" || app.winner !== null) return;
  const p = app.players[app.turn];
  if (!p || (!p.rival && !app.allAiAutoPlay)) return;
  if (app.botTimer) clearTimeout(app.botTimer);

  const delay = app.allAiAutoPlay
    ? (app.phase === "resolve" && app.prompt ? 560 : 120)
    : 420;
  app.botTimer = setTimeout(() => {
    app.botTimer = null;
    const bot = app.players[app.turn];
    if (!bot || (!bot.rival && !app.allAiAutoPlay) || app.winner !== null) return;
    if (app.phase === "moving") return;

    // Auto-close informational modals (like Legacy announcement) during All-AI Auto-Play
    if (app.allAiAutoPlay && app.modal && app.modal.kind === "legacy") {
      const un = getUnassignedHeirs(bot);
      if (un > 0) {
        const next = { ...getHeirAssignments(bot) };
        const order = ["stocks", "trades", "war", "studio"];
        let bonusWar = 0;
        for (let i = 0; i < un; i++) {
          const r = order[i % order.length];
          next[r] = (next[r] || 0) + 1;
          if (r === "war") bonusWar += 3;
        }
        app.players[app.turn] = { ...bot, heirAssignments: next, warSquadsReserve: (bot.warSquadsReserve || 0) + bonusWar };
      }
      app.modal = null;
      render();
    }

    if (bot.ring === "cyberwar") {
      if (app.phase === "roll") { throwDie(); return; }
      // Bot buys extra Robot Squads & Level 5 Neon Tower / Movie Studio if flush with cash
      if (bot.cash >= 6000 && bot.businesses.filter((b) => b.trade === "Level5").length < 2) {
        const tw = LEVEL5_NEON_TOWERS[bot.businesses.filter((b) => b.trade === "Level5").length % LEVEL5_NEON_TOWERS.length];
        if (tw && bot.cash >= tw.cost + 1500) {
          let upd = applyCashDelta(bot, -tw.cost);
          upd.businesses = [...upd.businesses, { id: tw.id + "_" + Date.now(), title: "L5: " + tw.title, monthly: tw.monthly, ring: "cyberwar", trade: "Level5" }];
          upd.warSquadsReserve = (upd.warSquadsReserve || 0) + tw.squads;
          app.players[app.turn] = upd;
          addLog("🌆 " + upd.name + " expanded into LEVEL 5: built " + tw.title + " (+" + tw.squads + " War Squads)!");
        }
      }
      let curBot = app.players[app.turn];
      while (curBot.cash >= 2400 && (curBot.warSquadsReserve || 0) < 10) {
        curBot = applyCashDelta(curBot, -800);
        curBot.warSquadsReserve = (curBot.warSquadsReserve || 0) + 2;
        app.players[app.turn] = curBot;
      }
      const mine = app.territories.filter((t) => t.owner === curBot.id);
      const border = mine.find((t) => t.neighbors.some((nid) => app.territories.find((x) => x.id === nid)?.owner !== curBot.id)) || mine[0];
      if (border && curBot.warSquadsReserve > 0) {
        border.squads += curBot.warSquadsReserve;
        curBot.warSquadsReserve = 0;
      }
      // Execute up to 3 tactical Risk attacks per turn toward Central AI HQ / rivals
      for (let atk = 0; atk < 3 && app.winner === null; atk++) {
        const myNow = app.territories.filter((t) => t.owner === curBot.id);
        const strong = myNow.find((t) => t.squads >= 4 && t.neighbors.some((nid) => app.territories.find((x) => x.id === nid)?.owner !== curBot.id));
        if (!strong) break;
        const bossTarget = strong.neighbors.find((nid) => nid === "t_machine_mid" && app.territories.find((x) => x.id === nid)?.owner !== curBot.id);
        const targetId = bossTarget || strong.neighbors.find((nid) => app.territories.find((x) => x.id === nid)?.owner !== curBot.id);
        if (!targetId) break;
        attackTerritory(strong.id, targetId);
      }
      if (app.winner === null) endTurn();
      return;
    }

    if (app.phase === "roll") {
      if (bot.creditCard > 1000 && bot.cash > 2500) { payCreditCard(Math.min(bot.creditCard, bot.cash - 1500)); return; }
      // AI bots buy Tier-appropriate robots or upgrade owned bots when flush with cash!
      const upgradableBot = (bot.robotUpgrades || []).find((r) => {
        const t = getRobotUpgradeTerms(r, bot);
        return t && bot.cash >= t.cost + 1800;
      });
      if (upgradableBot) {
        const upRes = upgradeOwnedRobotOnPlayer(bot, upgradableBot.id);
        if (upRes.ok) {
          app.players[app.turn] = upRes.player;
          addLog("🔧 " + upRes.player.name + " upgraded " + upRes.instance.title + " (" + money(upRes.terms.cost) + ")!");
          checkForWinAndRender();
          return;
        }
      }
      if ((bot.robotUpgrades || []).length < 4) {
        const availBot = ROBOT_CREW_UPGRADES.find((b) => canAccessRobot(bot, b) && countOwnedRobotModel(bot, b.id) === 0 && bot.cash >= getRobotLeaseTerms(b, bot, app.market?.interestRate || 6.5).fullCost + 1400);
        if (availBot) {
          const bRes = buyRobotUpgradeOnPlayer(bot, availBot.id, false, app.market?.interestRate || 6.5);
          if (bRes.ok) {
            app.players[app.turn] = bRes.player;
            addLog("🤖 " + bRes.player.name + " bought " + bRes.bot.title + " (" + plainBuySummary(bRes.cost, bRes.monthlyBonus) + ")!");
            checkForWinAndRender();
            return;
          }
        }
      }
      // Bots also train with n8n Workflow Nodes & 50%->75% Virtual Product Partners when flush with cash!
      const ownedNodes = bot.n8nNodes || [];
      if (bot.ring !== "grind" && ownedNodes.length < N8N_WORKFLOW_NODES.length) {
        const nextNode = N8N_WORKFLOW_NODES.find((nd) => !ownedNodes.includes(nd.id));
        if (nextNode && bot.cash >= nextNode.cost + 2400) {
          const upd = applyCashDelta(bot, -nextNode.cost);
          upd.n8nNodes = [...ownedNodes, nextNode.id];
          app.players[app.turn] = upd;
          addLog("⚡ " + upd.name + " wired n8n Node \"" + nextNode.title + "\"!");
          checkForWinAndRender();
          return;
        }
      }
      if (bot.ring !== "grind" && (bot.partnerDeals || []).length < 2 && bot.cash >= 3200) {
        const deal = PRODUCT_PARTNER_DEALS[(bot.partnerDeals || []).length % PRODUCT_PARTNER_DEALS.length];
        if (deal && bot.cash >= deal.stake + 2200) {
          const upd = applyCashDelta(bot, -deal.stake);
          upd.partnerDeals = [...(upd.partnerDeals || []), { id: deal.id, title: deal.title, grossMonthly: deal.grossMonthly }];
          app.players[app.turn] = upd;
          addLog("🤝 " + upd.name + " funded Virtual Partner \"" + deal.title + "\" (" + partnerShareInfo(upd).pct + "% share)!");
          checkForWinAndRender();
          return;
        }
      }
      if (!bot.buyoutUsed[bot.ring] && passiveIncome(bot, app.territories, app.market, app.players) >= 1000 && bot.cash >= 2200) { buyoutLap(); return; }
      throwDie();
      return;
    }

    if (app.phase === "resolve") {
      if (!app.prompt) { endTurn(); return; }
      if (app.prompt.auditPending) {
        const a = app.prompt.auditPending;
        app.prompt.auditPending = null;
        a.onConfirmed();
        return;
      }
      if (!app.prompt.flipped) { flipLandingCard(); maybeRunBotTurn(); return; }
      const pr = app.prompt;
      if (pr.kind === "marry") { applySpaceAction(bot.cash >= 8000 ? "big" : "courthouse"); return; }
      if (pr.kind === "ai_disruption") { applySpaceAction(PIVOT_JOBS[0].id); return; }
      if (pr.kind === "runaway_bot") {
        const hadRoll = !!pr.subRoll;
        applySpaceAction(hadRoll ? "use" : "roll");
        if (!hadRoll) maybeRunBotTurn();
        return;
      }
      if ((pr.kind === "life" || pr.kind === "audit") && !pr.subRoll) {
        applySpaceAction("roll");
        maybeRunBotTurn();
        return;
      }
      if (pr.kind === "stock" || pr.kind === "rental") {
        const cost = jobPay(bot);
        applySpaceAction(bot.cash >= cost + 500 ? "buy" : "pass");
        if (app.prompt) applySpaceAction("pass");
        return;
      }
      if (pr.kind === "business" || pr.kind === "deal_desk") {
        if (!pr.card) { app.prompt = null; checkForWinAndRender(); return; }
        if (pr.card.keep) {
          applySpaceAction(bot.keptCards.length < MAX_KEPT_CARDS ? "keep" : "pass");
          if (app.prompt) applySpaceAction("pass");
          return;
        }
        const cost = Math.round((pr.card.down || Math.abs(pr.card.cash || 2000)) * (hasSeat(bot, "deal_desk") ? 0.85 : 1));
        applySpaceAction(bot.cash >= cost + 500 ? "buy" : "pass");
        if (app.prompt) applySpaceAction("pass");
        return;
      }
      if (pr.card?.keep) {
        applySpaceAction(bot.keptCards.length < MAX_KEPT_CARDS ? "keep" : "use");
        if (app.prompt) { app.prompt = null; checkForWinAndRender(); }
        return;
      }
      applySpaceAction("use");
      if (app.prompt && app.prompt === pr) {
        app.prompt = null;
        checkForWinAndRender();
      }
    }
  }, delay);
}

function executeTrade(fromIdx, toIdx, offer) {
  const from = { ...app.players[fromIdx] };
  const to = { ...app.players[toIdx] };
  const gc = Math.max(0, Math.min(from.cash, offer.give.cash || 0));
  const rc = Math.max(0, Math.min(to.cash, offer.get.cash || 0));
  const gs = Math.max(0, Math.min(from.stocks, offer.give.stocks || 0));
  const rs = Math.max(0, Math.min(to.stocks, offer.get.stocks || 0));
  const gr = Math.max(0, Math.min(from.rentals, offer.give.rentals || 0));
  const rr = Math.max(0, Math.min(to.rentals, offer.get.rentals || 0));
  from.cash = from.cash - gc + rc; to.cash = to.cash - rc + gc;
  from.stocks = from.stocks - gs + rs; to.stocks = to.stocks - rs + gs;
  from.rentals = from.rentals - gr + rr; to.rentals = to.rentals - rr + gr;
  app.players[fromIdx] = from; app.players[toIdx] = to;
  addLog("Trade completed between " + from.name + " and " + to.name + "!");
  app.modal = null;
  checkForWinAndRender();
}

/* ---------- Board View 1: Original Illustrated 4-Level Map + Dynamic Zoom-In ---------- */
function renderIllustratedBoard() {
  const active = app.players[app.turn];
  const overlayPlayer = app.players[app.inspectIdx] || active;
  const focusPt = getIllustratedPoint(active.ring === "cyberwar" ? "corporate" : active.ring, active.pos);

  // Camera transform: smoothly zooms 2.15x straight onto the landed sector!
  let camTransform = "translate(0%, 0%) scale(1)";
  if (app.zoomedIn) {
    const scale = 2.15;
    // Clamp pan so we never show empty edges outside the board
    const rawTx = (50 - (focusPt.x / 10)) * scale;
    const rawTy = (50 - (focusPt.y / 10)) * scale;
    const maxShift = (scale - 1) * 50;
    const tx = Math.max(-maxShift, Math.min(maxShift, rawTx));
    const ty = Math.max(-maxShift, Math.min(maxShift, rawTy));
    camTransform = `translate(${tx.toFixed(1)}%, ${ty.toFixed(1)}%) scale(${scale})`;
  }

  const spaceShortIcons = {
    start_payday: "💰Start", payday: "💵Pay", side_job: "⚡Job", lower_bill: "📉Save",
    life: "🃏Life", tax: "🏛Tax", audit: "🔍Aud", bill: "🧾Bill",
    stock: "📈Stk", rental: "🏠Rent", business: "🏢Biz", deal_desk: "💎Deal", robot_chaos: "🤖AI", family: "👶Kid",
  };
  let nodesSvg = [];
  for (const rId of ["grind", "suburban", "corporate"]) {
    const spaces = RING_SPACES[rId];
    const isActiveRing = active.ring === rId;
    spaces.forEach((sp, idx) => {
      const pt = getIllustratedPoint(rId, idx);
      const isCurrent = isActiveRing && active.pos === idx;
      const ov = spaceOverlayInfo(overlayPlayer, sp, app.territories, app.market, app.players);
      if (app.cashFlowOverlay || isCurrent || (isActiveRing && !app.zoomedIn) || (app.zoomedIn && isActiveRing)) {
        const bg = app.cashFlowOverlay ? OVERLAY_FILL[ov.color] : (isCurrent ? "rgba(180,83,9,0.95)" : "rgba(7,18,34,0.84)");
        const border = isCurrent ? "#fef08a" : "rgba(229,190,75,0.72)";
        const label = app.cashFlowOverlay ? ov.badge : (spaceShortIcons[sp.kind] || sp.short);
        nodesSvg.push(`
          <g class="${isCurrent ? "space-active-glow" : ""}" transform="translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})">
            <title>${esc(sp.name)} — ${esc(ov.detail)}</title>
            <rect x="-27" y="-11" width="54" height="22" rx="6" fill="${bg}" stroke="${border}" stroke-width="${isCurrent ? 3 : 1.3}" opacity="${isCurrent ? 1 : 0.9}"/>
            <text x="0" y="3.5" text-anchor="middle" fill="#fff" font-size="8.6" font-weight="800">${esc(label)}</text>
          </g>
        `);
      }
    });
  }

  // Player tokens (Chrome Robot + Avatar ring markers)
  app.players.forEach((pl, idx) => {
    if (pl.ring === "cyberwar") return;
    const pt = getIllustratedPoint(pl.ring, pl.pos);
    const sameSpot = app.players.filter((q) => q.ring === pl.ring && q.pos === pl.pos);
    const slot = sameSpot.indexOf(pl);
    const ox = (slot % 2 === 0 ? -1 : 1) * (sameSpot.length > 1 ? 18 : 0);
    const oy = (slot >= 2 ? 1 : -1) * (sameSpot.length > 2 ? 16 : 0);
    const av = AVATARS.find((a) => a.id === pl.avatarId) || AVATARS[0];
    const isTurn = idx === app.turn;
    const tierIcon = pl.ring === "corporate" ? "🤖" : pl.ring === "suburban" ? "⚙" : "";

    nodesSvg.push(`
      <g transform="translate(${(pt.x + ox).toFixed(1)}, ${(pt.y + oy).toFixed(1)})" style="transition:transform 0.2s ease;">
        <title>${esc(pl.name)} (${esc(ROBOT_TIER_NAMES[pl.ring])})</title>
        <circle cx="0" cy="0" r="${isTurn ? 22 : 16}" fill="${av.shirt}" stroke="${isTurn ? "#fef08a" : "#ffffff"}" stroke-width="${isTurn ? 4 : 2.2}"/>
        <circle cx="0" cy="0" r="${isTurn ? 17 : 12}" fill="#0a1c36" opacity="0.72"/>
        <text x="0" y="4.5" text-anchor="middle" fill="#fef08a" font-size="${isTurn ? 13 : 10.5}" font-weight="900">${esc(pl.name.startsWith("Maya") ? "MY" : pl.name.startsWith("Marcus") ? "MR" : pl.name.slice(0, 2).toUpperCase())}</text>
        ${tierIcon ? `<text x="14" y="-12" text-anchor="middle" font-size="13">${tierIcon}</text>` : ""}
      </g>
    `);
  });

  const canRoll = app.phase === "roll" && !active.rival && app.winner === null;
  const dieFace = app.die ? DIE_FACES[app.die] : "🎲";

  return `
    <div class="illustrated-viewport">
      <div class="illustrated-camera" style="transform:${camTransform};">
        <img src="art/board-4level-original.jpg" alt="Razor-Sharp Illustrated 4-Level Corp Kingdom Map" class="illustrated-board-img"/>
        <svg class="illustrated-svg-layer" viewBox="0 0 1000 1000">
          ${nodesSvg.join("")}
        </svg>
      </div>
      <div class="board-asset-strip">
        <strong style="color:var(--gold-soft);">${esc(active.name)} (${esc(active.jobTitle)})</strong>
        <span style="color:#e2e8f0;">
          💵 Cash: <strong style="color:#86efac;">${money(active.cash)}</strong>
          · 📈 Inc: <strong>${money(totalIncome(active, app.territories, app.market, app.players))}/mo</strong>
          · 🧾 Exp: <strong style="color:#fca5a5;">-${money(totalExpenses(active, app.territories))}/mo</strong>
          · 🟢 NET: <strong style="color:#86efac;">${money(cashFlow(active, app.territories, app.market, app.players))}/mo</strong>
          ${active.creditCard > 0 ? `· 💳 CC: <strong style="color:#fca5a5;">${money(active.creditCard)} (24% APR)</strong>` : ""}
          ${active.studentLoan > 0 ? `· 🎓 Debt: <strong style="color:#fde68a;">${money(active.studentLoan)} (6.5% APR)</strong>` : ""}
          · 🤖 Bots (${active.robotUpgrades.length}): <strong style="color:#7dd3fc;">+${money(robotCashFlowSummary(active, app.territories).net)}/mo</strong> · 🏠 ${active.rentals} · 🏢 ${active.businesses.length} · 📈 ${active.stocks}
        </span>
      </div>
      ${!app.zoomedIn ? `
        <div class="center-hub">
          <div class="hub-caption">${esc(active.name)}</div>
          <button id="center-die-btn" type="button" class="die-cube ${app.dieRolling ? "rolling" : ""} ${canRoll ? "" : "disabled"}" ${canRoll ? "" : "disabled"} title="Click or press Space to roll">${dieFace}</button>
          <div class="hub-sub">${canRoll ? "Tap Die / Space" : esc(ROBOT_TIER_NAMES[active.ring])}</div>
        </div>
      ` : ""}
      ${renderBoardActionPopup()}
      <div class="zoom-hud-bar">
        <span class="zoom-badge">${app.zoomedIn ? "🔍 Zoomed into " + esc(RING_SPACES[active.ring]?.[active.pos]?.name || "Sector") : "🗺 Sharp 4-Level Map · Active Ring Labeled"}</span>
        <div style="display:flex;gap:6px;">
          <button id="btn-toggle-zoom-cam" class="btn btn-sm btn-primary">${app.zoomedIn ? "🔍 Zoom Out Full Map" : "🔍 Zoom to My Piece"}</button>
          <button id="btn-open-cyberwar" class="btn btn-sm btn-cyan">🌟 Level 4 Family Legacy</button>
        </div>
      </div>
    </div>
  `;
}

/* ---------- Board View 2: Clean 3-Ring Cash-Flow Hybrid SVG ---------- */
function polar(cx, cy, r, idx, total) {
  const angle = -Math.PI / 2 + (idx / total) * Math.PI * 2;
  return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
}

function renderCleanRingsBoard() {
  const cx = 430, cy = 430;
  const active = app.players[app.turn];
  const overlayPlayer = app.players[app.inspectIdx] || active;
  const radii = { grind: 138, suburban: 222, corporate: 306, cyberwar: 386 };
  let parts = [`
    <circle cx="${cx}" cy="${cy}" r="425" fill="#081529" stroke="rgba(229,190,75,0.5)" stroke-width="2.5"/>
    <circle cx="${cx}" cy="${cy}" r="${radii.cyberwar}" fill="none" stroke="rgba(239,68,68,0.28)" stroke-width="46" stroke-dasharray="10 6"/>
    <circle cx="${cx}" cy="${cy}" r="${radii.corporate}" fill="none" stroke="rgba(168,85,247,0.3)" stroke-width="42"/>
    <circle cx="${cx}" cy="${cy}" r="${radii.suburban}" fill="none" stroke="rgba(20,184,166,0.28)" stroke-width="40"/>
    <circle cx="${cx}" cy="${cy}" r="${radii.grind}" fill="none" stroke="rgba(56,189,248,0.25)" stroke-width="38"/>
    <text x="${cx}" y="22" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="800" letter-spacing="1.4">RING 4 · FAMILY LEGACY &amp; COMMUNITY EXPANSION (10 HUBS)</text>
  `];
  // Ring 4: 10 clickable Cyber War territories around the outer ring!
  app.territories.forEach((t, idx) => {
    const pt = polar(cx, cy, radii.cyberwar, idx, app.territories.length);
    const fill = t.owner === "machine" ? "#991b1b" : (t.owner === "p0" ? "#0369a1" : "#15803d");
    parts.push(`
      <g class="territory-node" data-terr-jump="${t.id}" transform="translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})">
        <title>Ring 4 Territory: ${esc(t.name)} (${t.squads} squads, earns ${money(t.income)} a month)</title>
        <rect x="-42" y="-17" width="84" height="34" rx="9" fill="${fill}" stroke="#fde68a" stroke-width="1.6"/>
        <text x="0" y="-2" text-anchor="middle" fill="#fff" font-size="8.2" font-weight="800">🤖 ${t.squads} · ${money(t.income)}</text>
        <text x="0" y="10" text-anchor="middle" fill="#fef08a" font-size="7" font-weight="700">${esc(t.name.slice(0, 14))}</text>
      </g>
    `);
  });
  for (const rId of ["corporate", "suburban", "grind"]) {
    const spaces = RING_SPACES[rId];
    spaces.forEach((sp, idx) => {
      const pt = polar(cx, cy, radii[rId], idx, spaces.length);
      const isCurrent = active.ring === rId && active.pos === idx;
      const ov = spaceOverlayInfo(overlayPlayer, sp, app.territories, app.market, app.players);
      const fill = app.cashFlowOverlay ? OVERLAY_FILL[ov.color] : RING_BASE_FILL[rId];
      parts.push(`
        <g class="space-tile ${isCurrent ? "space-active-glow" : ""}" transform="translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})">
          <rect x="-23" y="-15" width="46" height="30" rx="7" fill="${fill}" stroke="${isCurrent ? "#f6dc88" : "rgba(229,190,75,0.45)"}" stroke-width="${isCurrent ? 2.6 : 1.1}"/>
          <text x="0" y="3" text-anchor="middle" fill="#fff" font-size="7.5" font-weight="700">${esc(app.cashFlowOverlay ? ov.badge : sp.short)}</text>
        </g>
      `);
    });
  }
  app.players.forEach((pl, idx) => {
    if (pl.ring === "cyberwar") return;
    const pt = polar(cx, cy, radii[pl.ring], pl.pos, RING_SPACES[pl.ring].length);
    const sameSpot = app.players.filter((q) => q.ring === pl.ring && q.pos === pl.pos);
    const slot = sameSpot.indexOf(pl);
    const ox = (slot % 2 === 0 ? -1 : 1) * (sameSpot.length > 1 ? 14 : 0);
    const av = AVATARS.find((a) => a.id === pl.avatarId) || AVATARS[0];
    parts.push(`<g transform="translate(${(pt.x + ox).toFixed(1)}, ${pt.y.toFixed(1)})"><circle cx="0" cy="0" r="${idx === app.turn ? 14 : 11}" fill="${av.shirt}" stroke="#fff" stroke-width="2"/><text x="0" y="3.5" text-anchor="middle" fill="#06101f" font-size="9.5" font-weight="900">${esc(pl.name.startsWith("Maya") ? "MY" : pl.name.startsWith("Marcus") ? "MR" : pl.name.slice(0, 2).toUpperCase())}</text></g>`);
  });

  const canRoll = app.phase === "roll" && !active.rival && app.winner === null;
  return `
    <div class="board-stage">
      <svg class="board-svg" viewBox="0 0 860 860">${parts.join("")}</svg>
      <div class="center-hub">
        <div class="hub-caption">${esc(active.name)}</div>
        <button id="center-die-btn" type="button" class="die-cube ${app.dieRolling ? "rolling" : ""} ${canRoll ? "" : "disabled"}" ${canRoll ? "" : "disabled"}>${app.die ? DIE_FACES[app.die] : "🎲"}</button>
        <div class="hub-sub">4-Ring Map</div>
      </div>
      ${renderBoardActionPopup()}
    </div>
  `;
}

/* ---------- Board View 3: 5-Space Zoom Strip ---------- */
function renderZoomStrip() {
  const p = app.players[app.turn];
  const rKey = RING_SPACES[p.ring] ? p.ring : "corporate";
  const spaces = RING_SPACES[rKey];
  const n = spaces.length;
  const cells = [-2, -1, 0, 1, 2].map((d) => {
    const idx = ((p.pos + d) % n + n) % n;
    const sp = spaces[idx];
    const ov = spaceOverlayInfo(p, sp, app.territories, app.market, app.players);
    return `
      <div class="zoom-cell ${d === 0 ? "current" : ""}" style="${app.cashFlowOverlay ? "background:" + OVERLAY_FILL[ov.color] : ""}">
        ${renderSpaceIconSvg(sp.kind, 38)}
        <strong style="font-size:0.84rem;">${esc(sp.name)}</strong>
        <span style="font-size:0.78rem;color:var(--gold-soft);">${esc(ov.badge)}</span>
        <span style="font-size:0.72rem;color:var(--text-muted);">${d === 0 ? "YOU ARE HERE" : (d > 0 ? "+" + d + " ahead" : Math.abs(d) + " behind")}</span>
      </div>
    `;
  }).join("");
  return `<div style="padding:8px 2px;"><div class="zoom-strip">${cells}</div></div>`;
}

/* ---------- Board View 4: LEVEL 4 CYBER WAR (Risk-Style Territory Map!) ---------- */
function renderCyberWarBoard() {
  const p = app.players[app.turn];
  const sel = app.territories.find((t) => t.id === app.selectedTerritoryId) || app.territories[0];

  const ownerColor = (ownerId) => {
    if (ownerId === "machine") return "#dc2626";
    if (ownerId === "p0") return "#0284c7";
    if (ownerId === "p1") return "#16a34a";
    if (ownerId === "p2") return "#9333ea";
    return "#d97706";
  };
  const ownerLabel = (ownerId) => {
    if (ownerId === "machine") return "The Machine";
    return app.players.find((x) => x.id === ownerId)?.name || ownerId;
  };

  // Connection lines between adjacent Risk territories
  const drawnEdges = new Set();
  const linesSvg = [];
  app.territories.forEach((t) => {
    t.neighbors.forEach((nid) => {
      const key = [t.id, nid].sort().join("|");
      if (drawnEdges.has(key)) return;
      drawnEdges.add(key);
      const nb = app.territories.find((x) => x.id === nid);
      if (!nb) return;
      const highlight = sel && (sel.id === t.id || sel.id === nb.id);
      linesSvg.push(`<line x1="${t.x * 10}" y1="${t.y * 6.25}" x2="${nb.x * 10}" y2="${nb.y * 6.25}" stroke="${highlight ? "#38bdf8" : "rgba(229,190,75,0.45)"}" stroke-width="${highlight ? 3.5 : 2}" stroke-dasharray="6 4"/>`);
    });
  });

  const nodesSvg = app.territories.map((t) => {
    const cx = t.x * 10;
    const cy = t.y * 6.25;
    const isSel = sel && sel.id === t.id;
    const fill = ownerColor(t.owner);
    return `
      <g class="territory-node" data-terr="${t.id}" transform="translate(${cx}, ${cy})">
        <circle cx="0" cy="0" r="${t.isBossHq ? 38 : (isSel ? 34 : 28)}" fill="rgba(6,16,31,0.9)" stroke="${t.isBossHq ? "#facc15" : (isSel ? "#fef08a" : fill)}" stroke-width="${t.isBossHq ? 4.5 : (isSel ? 4.5 : 3)}"/>
        <circle cx="0" cy="0" r="${t.isBossHq ? 28 : 22}" fill="${fill}" opacity="0.9"/>
        <text x="0" y="-2" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="900">${t.isBossHq ? "🧠 " : "🤖 "}${t.squads}</text>
        <text x="0" y="12" text-anchor="middle" fill="#fef08a" font-size="8.5" font-weight="700">${money(t.income)}</text>
        ${t.shield ? `<text x="26" y="-19" text-anchor="middle" font-size="16">🛡</text>` : ""}
        ${t.isBossHq ? `<text x="-26" y="-19" text-anchor="middle" font-size="16">👑</text>` : ""}
        <rect x="-64" y="31" width="128" height="17" rx="5" fill="rgba(6,16,31,0.92)" stroke="${t.isBossHq ? "#facc15" : fill}" stroke-width="1.2"/>
        <text x="0" y="43" text-anchor="middle" fill="${t.isBossHq ? "#fef08a" : "#f8fafc"}" font-size="8.8" font-weight="800">${esc(t.name)}</text>
      </g>
    `;
  });

  const myCount = app.territories.filter((t) => t.owner === p.id).length;
  const machineCount = app.territories.filter((t) => t.owner === "machine").length;
  const canCommand = !p.rival && app.winner === null;
  const attackTargets = sel && sel.owner === p.id && sel.squads >= 2
    ? sel.neighbors.map((nid) => app.territories.find((x) => x.id === nid)).filter((x) => x && x.owner !== p.id)
    : [];

  return `
    <div>
      <div class="cyberwar-stage">
        <img src="art/3d-printed-housing-resort.jpg" alt="Level 4 Family Legacy Community Expansion Map" class="cyberwar-bg"/>
        <svg class="cyberwar-svg" viewBox="0 0 1000 625">
          ${linesSvg.join("")}
          ${nodesSvg.join("")}
        </svg>
      </div>

      <div class="cyberwar-hud">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <strong style="color:#7dd3fc;">🌟 Level 4: Family Legacy &amp; Community Hub Expansion</strong>
            <div style="font-size:0.78rem;color:var(--text-muted);">
              ${esc(p.name)} controls <strong>${myCount}/10</strong> territories · The Machine holds <strong>${machineCount}</strong> · Robot Squad Reserve: <strong>${p.warSquadsReserve}</strong>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${p.ring !== "cyberwar" ? `<button id="btn-enter-cyberwar" class="btn btn-sm btn-cyan">🚀 Enter Level 4 Now</button>` : ""}
            <button id="btn-buy-squads" class="btn btn-sm btn-emerald" ${!canCommand || p.cash < 800 ? "disabled" : ""}>+2 Robot Squads ($800)</button>
          </div>
        </div>

        ${sel ? `
          <div style="background:rgba(16,37,68,0.65);border:1px solid var(--border-subtle);border-radius:10px;padding:10px;display:grid;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <strong>Selected: ${esc(sel.name)} (${esc(ownerLabel(sel.owner))})</strong>
              <span class="pill">🤖 ${sel.squads} Squads · Earns ${money(sel.income)} a month ${sel.shield ? "· 🛡 Cyber Shield" : ""}</span>
            </div>
            <div class="action-row">
              ${sel.owner === p.id ? `
                <button data-deploy="${sel.id}" class="btn btn-sm btn-primary" ${!canCommand || p.warSquadsReserve <= 0 ? "disabled" : ""}>+ Deploy 1 Squad (${p.warSquadsReserve} left)</button>
                <button data-shield="${sel.id}" class="btn btn-sm btn-cyan" ${!canCommand || sel.shield || p.cash < 1000 ? "disabled" : ""}>🛡 Cyber Shield ($1,000)</button>
                ${attackTargets.map((tg) => `
                  <button data-attack="${sel.id}:${tg.id}" class="btn btn-sm btn-danger" ${!canCommand ? "disabled" : ""}>⚔ Attack ${esc(tg.name)} (🤖 ${tg.squads})</button>
                `).join("")}
                ${attackTargets.length === 0 ? `<span style="font-size:0.78rem;color:var(--text-muted);align-self:center;">Need 2+ squads here & an adjacent rival/Machine territory to attack.</span>` : ""}
              ` : `<span style="font-size:0.8rem;color:var(--text-muted);">Click one of your own blue territories adjacent to ${esc(sel.name)} to launch a Risk-style battle-die attack!</span>`}
            </div>
          </div>
        ` : ""}

        ${app.lastBattle ? `
          <div style="padding:8px 10px;border-radius:8px;background:${app.lastBattle.captured ? "rgba(20,83,45,0.65)" : "rgba(127,29,29,0.5)"};border:1px solid var(--border-gold);font-size:0.82rem;">
            <strong>Last Battle (${esc(app.lastBattle.fromName)} → ${esc(app.lastBattle.toName)}):</strong>
            Attack Dice [${app.lastBattle.atkDice.map((d) => DIE_FACES[d]).join(" ")}] vs Defense Dice [${app.lastBattle.defDice.map((d) => DIE_FACES[d]).join(" ")}] —
            ${app.lastBattle.captured ? "🎉 Territory CAPTURED!" : "Attacker lost " + app.lastBattle.atkLost + ", Defender lost " + app.lastBattle.defLost + "."}
          </div>
        ` : ""}

        <div style="background:rgba(6,16,31,0.78);border:1px solid var(--border-gold);border-radius:10px;padding:10px;display:grid;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
            <strong style="color:var(--gold-soft);font-size:0.85rem;">🏆 24-Player Online Championship · 4 Boards → 5th Final AI Agency Board</strong>
            <span class="pill">4 Boards × 6 Players = 24 Online</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;font-size:0.74rem;">
            <div style="padding:6px 8px;border-radius:8px;background:rgba(2,132,199,0.22);border:1px solid #38bdf8;"><strong>Board 1 · North Grid (6p)</strong><div style="color:var(--text-muted);">Champion: ${esc(p.name)}'s AI Agency</div></div>
            <div style="padding:6px 8px;border-radius:8px;background:rgba(22,163,74,0.2);border:1px solid #22c55e;"><strong>Board 2 · SunBelt (6p)</strong><div style="color:var(--text-muted);">Champion: Maya Solar Agency</div></div>
            <div style="padding:6px 8px;border-radius:8px;background:rgba(147,51,234,0.2);border:1px solid #a855f7;"><strong>Board 3 · Metro Ops (6p)</strong><div style="color:var(--text-muted);">Champion: Marcus Bot Agency</div></div>
            <div style="padding:6px 8px;border-radius:8px;background:rgba(217,119,6,0.2);border:1px solid #f59e0b;"><strong>Board 4 · Pacific AI (6p)</strong><div style="color:var(--text-muted);">Champion: Chloe Cloud Agency</div></div>
          </div>
          <div style="font-size:0.74rem;color:var(--text-muted);">Board 5 Final Clash: The 4 regional winners invade the 4 AI Data Center hubs to seize the Central Corporate AI HQ!</div>
        </div>
      </div>
    </div>
  `;
}

/* ---------- Top-Right Landing & Command Panel ---------- */
function renderLandingPanel() {
  const p = app.players[app.turn];
  const canBuyout = app.phase === "roll" && !p.rival && p.ring !== "cyberwar" && !p.buyoutUsed[p.ring] && passiveIncome(p, app.territories, app.market, app.players) >= 1000 && p.cash >= 1000;

  if (app.phase === "roll" || app.phase === "moving") {
    const canAct = app.phase === "roll" && !p.rival && app.winner === null;
    return `
      <section class="panel landing-panel" aria-label="Turn Control Panel">
        <div class="landing-header">
          <div style="display:flex;align-items:center;gap:10px;">
            ${renderAvatarSvg(p.avatarId, 40)}
            <div>
              <strong style="font-size:1.05rem;color:var(--gold-soft);">${p.name === "You" ? "Your Turn" : esc(p.name) + "'s Turn"}</strong>
              <div style="font-size:0.78rem;color:var(--text-muted);">${esc(p.jobTitle)} · ${esc(ROBOT_TIER_NAMES[p.ring])}</div>
            </div>
          </div>
          <span class="pill">${p.ring === "cyberwar" ? "Level 4 · Legacy" : "Lap " + (p.ringLaps + 1) + " of " + (p.ring === "grind" ? 10 : 2)}</span>
        </div>

        <div style="font-size:0.88rem;color:var(--text-main);">
          ${p.rival
            ? "AI rival is making its move..."
            : (p.ring === "cyberwar"
                ? "Collect your Level 4 Family Legacy income & AI Builder Teams, then deploy and expand community hubs on the map!"
                : (app.phase === "moving" ? "Hopping space by space around the ring..." : "Throw the die to move (board zooms into your landing spot!), launch a Trade Company, or upgrade Robot Crews."))}
        </div>

        ${p.ring !== "cyberwar" ? `
          <div id="dice-hand-tray" class="dice-hand-tray ${canAct ? "active" : "disabled"}" aria-label="Interactive Hand Dice Tray">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div class="dice-tray-hint">${canAct ? "✋ <strong>Hand Roll:</strong> Grab &amp; flick the die across the felt tray — OR click the Roll button!" : (app.phase === "moving" ? "🎲 Rolling &amp; moving (" + (app.die || "...") + ")..." : "🤖 AI player is rolling...")}</div>
              <button id="btn-roll" class="btn btn-primary btn-sm" ${canAct ? "" : "disabled"}>🎲 Press to Roll Die</button>
            </div>
            <div id="dice-hand-stage" class="dice-hand-stage">
              <div id="hand-die" class="hand-die" style="left:28px;top:20px;">${DIE_FACES[app.die || 6]}</div>
              <div id="hand-cursor" class="hand-cursor" style="left:58px;top:16px;">${renderDiceHandSvg("ready")}</div>
            </div>
          </div>
        ` : `<div class="action-row"><button id="btn-roll" class="btn btn-primary" ${canAct ? "" : "disabled"}>⚡ Collect Income &amp; Squads</button></div>`}

        <div class="action-row">
          <button id="btn-stocks" class="btn btn-emerald" ${canAct ? "" : "disabled"}>📈 Paper Stocks &amp; Reports</button>
          <button id="btn-hvac-story" class="btn btn-primary" ${canAct ? "" : "disabled"}>❄️ HVAC Story${app.hvacStory?.completed ? " ✓" : ""}</button>
          <button id="btn-arena" class="btn btn-danger" ${canAct ? "" : "disabled"}>🏟 Level 5 Arena &amp; Studio</button>
          <button id="btn-robots" class="btn btn-cyan" ${canAct ? "" : "disabled"}>🤖 Robot Hangar</button>
          <button id="btn-company" class="btn" ${canAct ? "" : "disabled"}>🏢 Trade &amp; Solar AC</button>
          <button id="btn-partner-n8n" class="btn btn-emerald" ${canAct ? "" : "disabled"}>🤝 50/50 &amp; n8n Lab</button>
          <button id="btn-trade" class="btn" ${canAct && app.players.length > 1 ? "" : "disabled"}>🤝 Trade</button>
          ${!p.rival && p.ring !== "grind" ? `<label class="toggle-pill" title="When ON, your AI automatically buys affordable rentals/stocks at end of turn using surplus cash above $2,500"><input id="toggle-autoinvest" type="checkbox" ${p.autoInvest ? "checked" : ""}/> 🤖 AI Auto-Invest</label>` : ""}
          ${canBuyout ? `<button id="btn-buyout" class="btn btn-emerald">⚡ Buy Out Lap ($1,000)</button>` : ""}
          ${canAct && p.creditCard > 0 && p.cash > 0 ? `<button id="btn-pay-cc" class="btn btn-danger">💳 Pay Card (${money(Math.min(p.cash, p.creditCard))})</button>` : ""}
        </div>

        ${renderKeptHandSection(p, canAct)}
      </section>
    `;
  }

  const pr = app.prompt;
  if (!pr) {
    return `
      <section class="panel landing-panel" aria-label="Turn Complete Panel">
        <div class="landing-header">
          <strong style="color:var(--gold-soft);">${p.ring === "cyberwar" ? "🌟 Lead Your Family Legacy Expansion" : "Action Complete"}</strong>
          <span class="pill">${esc(p.name)}</span>
        </div>
        <p style="margin:0;font-size:0.88rem;color:var(--text-muted);">${p.ring === "cyberwar" ? "Deploy squads, activate Cyber Shields, and attack adjacent territories on the map, then click End Turn." : "Everything for this turn is settled. Ready to pass the die?"}</p>
        <div class="action-row">
          <button id="btn-end-turn" class="btn btn-primary" ${p.rival ? "disabled" : ""}>End Turn →</button>
          <button id="btn-stocks" class="btn btn-emerald" ${p.rival ? "disabled" : ""}>📈 Stocks &amp; Charts</button>
          <button id="btn-robots" class="btn btn-cyan" ${p.rival ? "disabled" : ""}>🤖 Robot Hangar</button>
          <button id="btn-trade" class="btn" ${p.rival || app.players.length < 2 ? "disabled" : ""}>🤝 Trade</button>
        </div>
        ${renderKeptHandSection(p, !p.rival)}
      </section>
    `;
  }

  if (pr.kind === "ai_disruption") {
    return `
      <section class="panel landing-panel" aria-label="AI Job Disruption Career Pivot">
        <div class="landing-header">
          <strong style="color:#fca5a5;font-size:1.05rem;">⚡ AI Disruption Wave — Switch Careers!</strong>
          <span class="pill">Desk Job Automated</span>
        </div>
        <div class="card-front">
          <img src="art/ai-disruption-ledger.jpg" alt="AI Disruption Career Pivot" class="card-art-banner"/>
          <p style="margin:0;font-size:0.87rem;">AI just automated routine <strong>${esc(p.jobTitle)}</strong> work! Pivot into an AI-resilient trade or AI-operator role to keep your income growing in Level 2:</p>
          <div class="action-row">
            ${PIVOT_JOBS.map((pj) => `<button data-act="${pj.id}" class="btn btn-primary" ${p.rival ? "disabled" : ""}>${esc(pj.title)} (${money(pj.takeHome)} a month)</button>`).join("")}
          </div>
        </div>
      </section>
    `;
  }

  if (pr.kind === "marry") {
    return `
      <section class="panel landing-panel" aria-label="Marriage Milestone">
        <div class="landing-header">
          <strong style="color:var(--gold-soft);font-size:1.05rem;">💍 Level 1 Complete — Get Married!</strong>
          <span class="pill">Level 2 Unlock</span>
        </div>
        <div class="card-front">
          <img src="art/robots-painter-mower.jpg" alt="Suburban Home with Trade Robots" class="card-art-banner"/>
          <p style="margin:0;font-size:0.88rem;">You cleared Level 1 ($5,000/mo net cash flow or max laps)! Choose your wedding to enter <strong>Level 2 · Business Owner</strong> (adds $400 a month house payment).</p>
          <div class="action-row">
            <button data-act="courthouse" class="btn btn-primary" ${p.rival ? "disabled" : ""}>Courthouse · Costs $500 · Partner adds $2,500 a month</button>
            <button data-act="big" class="btn" ${p.rival ? "disabled" : ""}>Big Wedding · Costs $6,000 · Partner adds $2,800 a month</button>
          </div>
        </div>
      </section>
    `;
  }

  if (!pr.flipped) {
    return `
      <section class="panel landing-panel" aria-label="Landing Space Panel">
        <div class="landing-header">
          <div style="display:flex;align-items:center;gap:10px;">
            ${renderSpaceIconSvg(pr.space.kind, 38)}
            <div>
              <strong style="color:var(--gold-soft);">${esc(pr.space.name)}</strong>
              <div style="font-size:0.76rem;color:var(--text-muted);">${esc(SPACE_META[pr.space.kind].hint)}</div>
            </div>
          </div>
        </div>
        <button id="btn-flip-card" type="button" class="card-back" style="width:100%;" ${p.rival ? "disabled" : ""}>
          <div>
            <div style="font-size:1.5rem;margin-bottom:5px;">🃏</div>
            <strong style="color:var(--gold-soft);font-size:0.98rem;">Card Waiting Face Down</strong>
            <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">Click or press Enter to flip & inspect (no money changes until you flip)</div>
          </div>
        </button>
      </section>
    `;
  }

  const artSrc = getCardArtForEvent(pr.kind, pr.card);
  let bodyHtml = "";
  let buttonsHtml = "";

  if (pr.auditPending) {
    const a = pr.auditPending;
    bodyHtml = `
      <div class="auditor-box">
        <strong style="color:#fde68a;">🧮 Auditor Math Check · ${esc(a.label)}</strong>
        <p style="margin:0;font-size:0.86rem;">You have <strong>${money(a.starting)}</strong> cash. ${a.delta >= 0 ? "Get <strong>" + money(a.delta) + "</strong>." : "Pay <strong>" + money(Math.abs(a.delta)) + "</strong>."} How much cash will you have now?</p>
        <form id="audit-form" style="display:flex;gap:8px;flex-wrap:wrap;">
          <input id="audit-input" class="text-input" type="text" inputmode="numeric" placeholder="New cash total" style="flex:1;min-width:130px;" autofocus/>
          <button type="submit" class="btn btn-primary">Check Math</button>
        </form>
        ${pr.auditMsg ? `<div style="color:#fca5a5;font-size:0.8rem;font-weight:600;">${esc(pr.auditMsg)}</div>` : ""}
      </div>
    `;
  } else if (pr.kind === "start_payday" || pr.kind === "payday") {
    const cf = cashFlow(p, app.territories, app.market, app.players);
    bodyHtml = `<img src="${artSrc}" alt="Payday illustration" class="card-art-banner"/><h3 class="card-title">Payday</h3><div class="card-money ${cf < 0 ? "negative" : ""}">${cf >= 0 ? "Adds " + money(cf) + " to your cash" : "Shortfall adds " + money(Math.abs(cf)) + " to credit card"}</div>`;
    buttonsHtml = `<button data-act="use" class="btn btn-primary" ${p.rival ? "disabled" : ""}>Collect Payday</button>`;
  } else if (pr.kind === "side_job") {
    const amt = sideJobPayout(p);
    bodyHtml = `<img src="art/robots-solar-hvac.jpg" alt="Helper robots completing a side job" class="card-art-banner"/><h3 class="card-title">Helper Bot Side Job</h3><p style="margin:0;font-size:0.85rem;color:var(--text-muted);">Your chrome trade helper bots knocked out a paid neighborhood job!</p><div class="card-money">Adds ${money(amt)} to your cash (est.)</div>`;
    buttonsHtml = `<button data-act="use" class="btn btn-primary" ${p.rival ? "disabled" : ""}>Collect ${money(amt)}</button>`;
  } else if (pr.kind === "tax") {
    const rawTax = Math.round(jobPay(p) * 0.1);
    const wo = taxWriteOffSummary(p);
    const saved = Math.round(rawTax * wo.reductionPct);
    const tax = Math.max(100, rawTax - saved);
    bodyHtml = `
      <img src="art/ai-disruption-ledger.jpg" alt="Tax Day Economics Lesson" class="card-art-banner"/>
      <h3 class="card-title">🏛 Tax Day — Write-Offs &amp; Depreciation</h3>
      <div style="background:rgba(6,16,31,0.78);border:1px solid var(--border-gold);border-radius:10px;padding:9px 11px;font-size:0.78rem;display:grid;gap:5px;">
        <div><strong>IN:</strong> ${money(totalIncome(p, app.territories, app.market, app.players))}/mo · <strong>OUT:</strong> -${money(totalExpenses(p, app.territories))}/mo · <strong>Base Tax (10%):</strong> ${money(rawTax)}</div>
        ${wo.items.length ? `
          <div style="color:#86efac;font-weight:700;">✅ Your Itemized Business Write-Offs (${money(wo.totalWriteOff)} est. — saves ${money(saved)} today!):</div>
          ${wo.items.map((it) => `<div style="display:flex;justify-content:space-between;color:#e2e8f0;"><span>${it.icon} ${esc(it.label)}</span><strong>${money(it.amount)}</strong></div>`).join("")}
        ` : `<div style="color:#fca5a5;"><strong>W-2 Only (Zero Write-Offs Yet):</strong> Buy a Business, Work Computer, Heavy Work Truck (&gt;6,000 lbs Sec. 179), Solar-AC ($8k rebate), or Rental to unlock real tax depreciation!</div>`}
        <div style="font-size:0.71rem;color:var(--text-muted);">Educational tax model only — always consult a licensed CPA in real life.</div>
      </div>
      <div class="card-money negative">Final Tax Due: ${money(tax)} ${saved > 0 ? `(saved ${money(saved)}!)` : ""}</div>`;
    buttonsHtml = `<button data-act="use" class="btn btn-danger" ${p.rival ? "disabled" : ""}>Pay Taxes (${money(tax)})</button>`;
  } else if (pr.kind === "family") {
    bodyHtml = `
      <img src="art/youth-future-builders.jpg" alt="Family Milestone" class="card-art-banner"/>
      <h3 class="card-title">👶 Family Milestone — Growing Your Legacy</h3>
      <p style="margin:0;font-size:0.84rem;color:#e2e8f0;">${p.kids < 4 ? "Welcome a new child to your family! Food goes up +$100/mo &amp; childcare +$150/mo now — and in Level 4 every child grows into an assignable Heir Multiplier with $0 monthly cost!" : "Your family of 4 kids earned a $400 Family Tax Credit!"}</p>`;
    buttonsHtml = `<button data-act="use" class="btn btn-emerald" ${p.rival ? "disabled" : ""}>${p.kids < 4 ? "👶 Welcome Child #" + (p.kids + 1) : "Collect $400 Family Credit"}</button>`;
  } else if (pr.kind === "bill") {
    const cost = Math.round(totalExpenses(p, app.territories) * 0.25);
    const b = itemizedBudget(p);
    bodyHtml = `
      <img src="art/ai-disruption-ledger.jpg" alt="Monthly Expenses Breakdown" class="card-art-banner"/>
      <h3 class="card-title">🧾 Surprise Bill &amp; Expense Check</h3>
      <div style="background:rgba(6,16,31,0.72);border:1px solid rgba(239,68,68,0.45);border-radius:10px;padding:8px 10px;font-size:0.78rem;">
        <strong>Your Monthly Bills:</strong> Housing ${money(b.housing)} · Car+Ins ${money(b.car)} · Living ${money(p.living)} · Phone ${money(p.phone)} · Kids ${money(b.childcare)} · Loan/CC Payments ${money(b.studentLoan + b.creditCard)} = <strong>${money(totalExpenses(p, app.territories))}/mo</strong>.
      </div>
      <div class="card-money negative">Surprise 25% bill takes ${money(cost)} from your cash</div>`;
    buttonsHtml = `<button data-act="use" class="btn btn-danger" ${p.rival ? "disabled" : ""}>Pay Bill (${money(cost)})</button>`;
  } else if (pr.kind === "lower_bill") {
    bodyHtml = `<img src="art/robots-solar-hvac.jpg" alt="Lower monthly bills" class="card-art-banner"/><h3 class="card-title">📉 Lower Bills AI Savings</h3><p style="margin:0;font-size:0.82rem;color:#cbd5e1;">Uses Fiber, Solar-AC &amp; Lower Bills AI optimization to permanently cut your monthly household expenses (currently ${money(totalExpenses(p, app.territories))}/mo).</p><div class="card-money">Cuts $125 a month off your monthly bills for good</div>`;
    buttonsHtml = `<button data-act="use" class="btn btn-emerald" ${p.rival ? "disabled" : ""}>Apply Savings (-$125/mo)</button>`;
  } else if (pr.kind === "stock" || pr.kind === "rental") {
    const cost = jobPay(p);
    const earn = pr.kind === "stock" ? stockUnitYield(p) : rentalUnitYield(p);
    const afford = p.cash >= cost;
    const annualRoi = cost > 0 ? Math.round(((earn * 12) / cost) * 100) : 0;
    const econBox = pr.kind === "rental"
      ? `<div style="background:rgba(6,16,31,0.72);border:1px solid var(--border-gold);border-radius:10px;padding:8px 10px;font-size:0.78rem;">
          <strong>🏠 Deal Sheet (Cashflow Economics):</strong> Down Payment <strong>${money(cost)}</strong> · Est. Mortgage @ <strong>7.0% APR</strong> · Gross Rent <strong>${money(earn + 1450)}/mo</strong> − Mortgage/Tax/Maint <strong>-$1,450/mo</strong> = <strong style="color:#86efac;">NET +${money(earn)}/mo Cash Flow (~${annualRoi}% CoC ROI)</strong>.
        </div>`
      : `<div style="background:rgba(6,16,31,0.72);border:1px solid var(--border-gold);border-radius:10px;padding:8px 10px;font-size:0.78rem;">
          <strong>📈 Equity Economics:</strong> Buy Share Block <strong>${money(cost)}</strong> → Passive Dividend/Yield <strong style="color:#86efac;">+${money(earn)}/mo (~${annualRoi}% est. annual yield)</strong> · Your Cash: ${money(p.cash)}.
        </div>`;
    bodyHtml = `<img src="${artSrc}" alt="Investment illustration" class="card-art-banner"/><h3 class="card-title">${pr.kind === "stock" ? "📈 Stock Market Share" : "🏠 Rental House / Property"}</h3>${econBox}<div class="card-money">${plainBuySummary(cost, earn)}</div>${!afford ? `<div style="font-size:0.78rem;color:#fca5a5;">Need ${money(cost - p.cash)} more cash to buy.</div>` : ""}`;
    buttonsHtml = `<button data-act="buy" class="btn btn-emerald" ${p.rival || !afford ? "disabled" : ""}>Buy (${money(cost)})</button>${pr.kind === "stock" ? `<button id="btn-stocks" class="btn btn-primary" ${p.rival ? "disabled" : ""}>📈 Open Tech Charts &amp; Pick-3</button>` : ""}<button data-act="pass" class="btn" ${p.rival ? "disabled" : ""}>Pass</button><button id="btn-robots" class="btn btn-cyan btn-sm" ${p.rival ? "disabled" : ""}>🤖 Robot Crew</button>`;
  } else if (pr.kind === "audit") {
    if (!pr.subRoll) {
      bodyHtml = `<h3 class="card-title">Tax Audit</h3><p style="margin:0;font-size:0.86rem;">Roll 1 to 3 pays 20% of monthly pay (${money(Math.round(jobPay(p) * 0.2))}); 4 to 6 passes clean.</p>`;
      buttonsHtml = `<button data-act="roll" class="btn btn-primary" ${p.rival ? "disabled" : ""}>🎲 Roll Audit Die</button>`;
    } else {
      const hit = pr.subRoll <= 3;
      const shielded = hit && hasSeat(p, "bookkeeper") && !p.auditShieldUsed[p.ring];
      const pen = Math.round(jobPay(p) * 0.2);
      bodyHtml = `<h3 class="card-title">Audit Die: ${DIE_FACES[pr.subRoll]} (${pr.subRoll})</h3><div class="card-money ${hit && !shielded ? "negative" : ""}">${!hit ? "Clean audit! Zero penalty." : (shielded ? "AI Bookkeeper shielded this audit!" : "Takes " + money(pen) + " from your cash")}</div>`;
      buttonsHtml = `<button data-act="use" class="btn ${hit && !shielded ? "btn-danger" : "btn-emerald"}" ${p.rival ? "disabled" : ""}>Continue</button>`;
    }
  } else if (pr.kind === "life") {
    if (!pr.subRoll) {
      bodyHtml = `<img src="art/robots-painter-mower.jpg" alt="Life Roll illustration" class="card-art-banner"/><h3 class="card-title">Life Roll</h3><p style="margin:0;font-size:0.85rem;"><strong>1–3:</strong> Tough Life card + move back.<br><strong>4–5:</strong> Good Life card.<br><strong>6:</strong> Free Stock share!</p>`;
      buttonsHtml = `<button data-act="roll" class="btn btn-primary" ${p.rival ? "disabled" : ""}>🎲 Roll Life Die</button>`;
    } else {
      const c = pr.card;
      const neg = (c.cash < 0 || c.monthly < 0) && !c.keep;
      const story = buildLifeCardStory(p, c, pr.subRoll);
      bodyHtml = `<img src="${getCardArtForEvent("life", c)}" alt="Life card illustration" class="card-art-banner"/><div class="pill" style="width:fit-content;">Life Roll: ${DIE_FACES[pr.subRoll]} (${pr.subRoll}) · ${esc(story.characterTag)}</div><h3 class="card-title">${esc(c.title)}</h3><p style="margin:0;font-size:0.85rem;">${esc(c.text)}</p><div style="background:rgba(14,116,144,0.18);border-left:3px solid #38bdf8;border-radius:8px;padding:8px 10px;font-size:0.79rem;display:grid;gap:4px;"><div style="color:#e0f2fe;">📖 <strong>Real-Life Moment:</strong> ${esc(story.vignette)}</div><div style="color:#fde68a;">💡 ${esc(story.lifeTakeaway)}</div><div style="color:var(--text-muted);font-size:0.73rem;">“${esc(story.motto)}”</div></div><div class="card-money ${neg ? "negative" : ""}">${esc(c.freeStock ? "Adds 1 free Stock share" : plainCardMoneyLine(c))}</div>`;
      buttonsHtml = c.keep
        ? `<button data-act="keep" class="btn btn-primary" ${p.rival || p.keptCards.length >= MAX_KEPT_CARDS ? "disabled" : ""}>Keep (${p.keptCards.length}/3)</button><button data-act="use" class="btn" ${p.rival ? "disabled" : ""}>Use Now</button>`
        : `<button data-act="use" class="btn btn-primary" ${p.rival ? "disabled" : ""}>Apply Card</button>`;
    }
  } else if (pr.kind === "business" || pr.kind === "deal_desk") {
    const c = pr.card;
    const disc = hasSeat(p, "deal_desk") ? 0.15 : 0;
    const cost = Math.round((c.down || Math.abs(c.cash || 2000)) * (1 - disc));
    const afford = p.cash >= cost;
    bodyHtml = `<img src="${artSrc}" alt="Business deal illustration" class="card-art-banner"/><div class="pill" style="width:fit-content;">${pr.kind === "deal_desk" ? "Outer Deal Desk" : "Business Deck"} · ${esc(c.id)}</div><h3 class="card-title">${esc(c.title)}</h3><p style="margin:0;font-size:0.85rem;">${esc(c.text)}</p><div class="card-money">${esc(c.keep ? plainCardMoneyLine(c) : plainBuySummary(cost, Math.max(150, c.monthly || 400)))}</div>`;
    buttonsHtml = c.keep
      ? `<button data-act="keep" class="btn btn-primary" ${p.rival || p.keptCards.length >= MAX_KEPT_CARDS ? "disabled" : ""}>Keep (${p.keptCards.length}/3)</button><button data-act="pass" class="btn" ${p.rival ? "disabled" : ""}>Pass</button>`
      : `<button data-act="buy" class="btn btn-emerald" ${p.rival || !afford ? "disabled" : ""}>Buy Deal (${money(cost)})</button><button data-act="pass" class="btn" ${p.rival ? "disabled" : ""}>Pass</button><button id="btn-robots" class="btn btn-cyan btn-sm" ${p.rival ? "disabled" : ""}>🤖 Hire Robot Crew</button>`;
  } else if (pr.kind === "runaway_bot") {
    if (!pr.subRoll) {
      bodyHtml = `
        <img src="art/ai-disruption-ledger.jpg" alt="Runaway AI Bot Alert" class="card-art-banner"/>
        <div class="pill" style="width:fit-content;border-color:#f59e0b;color:#fde68a;">Real AI Ops Skill Check</div>
        <h3 class="card-title">${esc(pr.card.title)}</h3>
        <p style="margin:0;font-size:0.85rem;">${esc(pr.card.text)}</p>
        <div style="font-size:0.78rem;color:var(--text-muted);"><strong>6:</strong> 100% Fixed ($250 bonus) · <strong>4–5:</strong> 75% Fixed ($200 cost) · <strong>2–3:</strong> 40% Fixed ($450 cost) · <strong>1:</strong> Meltdown ($750 cost)</div>
      `;
      buttonsHtml = `<button data-act="roll" class="btn btn-primary" ${p.rival ? "disabled" : ""}>🎲 Roll Recovery Die</button>`;
    } else {
      const r = pr.subRoll;
      const pctTxt = r === 6 ? "100% Fixed!" : r >= 4 ? "75% Fixed" : r >= 2 ? "40% Fixed" : "0% Fixed — Bot Meltdown!";
      const halve = hasSeat(p, "ops");
      const cost = r === 6 ? 250 : r >= 4 ? (halve ? -100 : -200) : r >= 2 ? (halve ? -225 : -450) : (halve ? -375 : -750);
      bodyHtml = `
        <h3 class="card-title">Recovery Die: ${DIE_FACES[r]} (${r}) — ${pctTxt}</h3>
        <div class="card-money ${cost < 0 ? "negative" : ""}">${cost >= 0 ? "Adds " + money(cost) + " referral trust bonus to cash!" : "Takes " + money(Math.abs(cost)) + " to win back lost leads" + (halve ? " (AI Ops cut loss in half!)" : "")}</div>
      `;
      buttonsHtml = `<button data-act="use" class="btn ${cost >= 0 ? "btn-emerald" : "btn-danger"}" ${p.rival ? "disabled" : ""}>Apply Result</button>`;
    }
  } else if (pr.kind === "robot_chaos") {
    const c = pr.card;
    const halve = hasSeat(p, "ops");
    bodyHtml = `<img src="art/level4-cyber-war.jpg" alt="Robot Chaos illustration" class="card-art-banner"/><div class="pill" style="width:fit-content;border-color:#f87171;color:#fecaca;">Robot Chaos · ${esc(c.id)}</div><h3 class="card-title">${esc(c.title)}</h3><p style="margin:0;font-size:0.85rem;">${esc(c.text)}</p><div class="card-money ${c.cash < 0 || c.monthly < 0 || c.effect === "backToGrind" ? "negative" : ""}">${esc(plainCardMoneyLine(c, 0, halve))}</div>${halve && c.cash < 0 ? `<div style="font-size:0.76rem;color:#86efac;">AI Ops cut this Robot Chaos cost in half!</div>` : ""}`;
    buttonsHtml = c.keep
      ? `<button data-act="keep" class="btn btn-primary" ${p.rival || p.keptCards.length >= MAX_KEPT_CARDS ? "disabled" : ""}>Keep Cyber Shield (${p.keptCards.length}/3)</button><button data-act="use" class="btn" ${p.rival ? "disabled" : ""}>Discard</button>`
      : `<button data-act="use" class="btn btn-danger" ${p.rival ? "disabled" : ""}>Resolve Chaos</button>`;
  }

  const extraBtn = (p.extraCardDraw && !p.rival && !pr.extraDrawn && ["business", "deal_desk", "robot_chaos", "life"].includes(pr.kind) && (pr.kind !== "life" || pr.subRoll))
    ? `<button id="btn-extra-card" class="btn btn-cyan btn-sm">⚡ Pull Extra Card (Ad Agency Option)</button>`
    : "";

  return `
    <section class="panel landing-panel" aria-label="Landing Card Panel">
      <div class="landing-header">
        <div style="display:flex;align-items:center;gap:10px;">
          ${renderSpaceIconSvg(pr.space.kind, 36)}
          <div>
            <strong style="color:var(--gold-soft);">${esc(pr.space.name)}</strong>
            <div style="font-size:0.76rem;color:var(--text-muted);">${esc(p.name)} landed here</div>
          </div>
        </div>
        <span class="pill">Detail View</span>
      </div>
      <div class="card-front">
        ${bodyHtml}
        ${!pr.auditPending ? `<div class="action-row">${buttonsHtml}${extraBtn}</div>` : ""}
      </div>
      ${renderKeptHandSection(p, !p.rival)}
    </section>
  `;
}

function renderKeptHandSection(p, canPlay) {
  return `
    <div style="border-top:1px solid rgba(255,255,255,0.08);padding-top:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;font-size:0.78rem;">
        <strong style="color:var(--gold-soft);">Kept Cards Hand (${p.keptCards.length}/${MAX_KEPT_CARDS})</strong>
        <span style="color:var(--text-muted);">Play to block hits or boost cash</span>
      </div>
      ${p.keptCards.length === 0
        ? `<div style="font-size:0.76rem;color:var(--text-muted);">No kept cards yet — draw keepable cards from any deck.</div>`
        : `<div class="hand-grid">${p.keptCards.map((c) => `
            <div class="kept-card-chip">
              <strong style="color:var(--gold-soft);">${esc(c.title)}</strong>
              <span style="color:var(--text-muted);font-size:0.72rem;">${esc(c.text)}</span>
              ${canPlay ? `<button data-play-kept="${esc(c.id)}" class="btn btn-sm" style="margin-top:3px;">Play Card</button>` : ""}
            </div>
          `).join("")}</div>`}
    </div>
  `;
}

/* ---------- Expense Sheet & 3D Virtual Office ---------- */
function renderExpenseSheet() {
  const p = app.players[app.inspectIdx] || app.players[app.turn];
  const pass = passiveIncome(p, app.territories, app.market, app.players);
  const exp = totalExpenses(p, app.territories);
  const aiCredits = aiCreditRentalCost(p, app.territories);
  const cf = cashFlow(p, app.territories, app.market, app.players);
  const ccWarn = p.creditCard > 1000;
  const terrInc = territoryIncomeForPlayer(p, app.territories);
  const portDiv = portfolioDividendIncome(p, app.market);
  const portVal = portfolioMarketValue(p, app.market);
  const affInc = affiliateIncome(p, app.players);
  const tri = getTriTradeStatus(p);
  const isTurnHuman = app.inspectIdx === app.turn && !p.rival;

  const budget = itemizedBudget(p);
  const eq = propertyEquity(p, app.market);
  const wo = taxWriteOffSummary(p);
  const canPayHumanBetweenTurns = !p.rival && app.winner === null;

  return `
    <section class="panel" aria-label="Player Balance Sheet and Monthly Budget">
      <div class="player-tabs">
        ${app.players.map((pl, idx) => `
          <button type="button" data-inspect="${idx}" class="player-tab ${idx === app.turn ? "active-turn" : ""} ${idx === app.inspectIdx ? "inspected" : ""}">
            ${renderAvatarSvg(pl.avatarId, 26)}
            <div style="min-width:0;overflow:hidden;">
              <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pl.name)}</div>
              <div style="font-size:0.71rem;color:var(--gold-soft);">${money(pl.cash)} cash</div>
            </div>
          </button>
        `).join("")}
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
        <div>
          <strong style="color:var(--gold-soft);">📊 Balance Sheet: ${esc(p.name)} — ${esc(p.jobTitle)}</strong>
          <div style="font-size:0.75rem;color:var(--text-muted);">${esc(RING_LABELS[p.ring])} · 💎 Net Equity: <strong style="color:#86efac;">${money(eq.netWorth)}</strong></div>
          ${p.perkLabel ? `<div style="font-size:0.73rem;color:#7dd3fc;">${p.debtFreeStockBonus > 0 ? (p.studentLoan <= 0 ? "🎓 1.2x Debt-Free Stock Multiplier ACTIVE!" : "🔒 Pay student debt to unlock 1.2x Stock Multiplier") : esc(p.perkLabel)}</div>` : ""}
        </div>
        <span class="pill">Cash: ${money(p.cash)}</span>
      </div>

      <div class="ledger-grid">
        <div class="ledger-col">
          <h4>Money In (Monthly est.)</h4>
          <div class="ledger-line"><span>Job pay (${p.totalLaps} raises)</span><span>${money(jobPay(p))}</span></div>
          ${p.partnerPay > 0 ? `<div class="ledger-line"><span>Partner pay</span><span>${money(p.partnerPay)}</span></div>` : ""}
          <div class="ledger-line"><span>Board Stocks (${p.stocks})</span><span>${money(stockIncome(p))}</span></div>
          ${portDiv > 0 || portVal > 0 ? `<div class="ledger-line" style="color:#86efac;"><span>Tech Portfolio (${money(portVal)})</span><span>${money(portDiv)}</span></div>` : ""}
          <div class="ledger-line"><span>Rentals (${p.rentals})</span><span>${money(rentalIncome(p))}</span></div>
          <div class="ledger-line"><span>Businesses (${p.businesses.length})</span><span>${money(businessIncome(p))}</span></div>
          <div class="ledger-line" style="color:#7dd3fc;"><span>AI &amp; Trade Fleets (${p.robotUpgrades.length})</span><span>${money(robotCrewIncome(p))}</span></div>
          ${affInc > 0 || tri.count > 0 ? `<div class="ledger-line" style="color:#fde68a;"><span>Affiliate Synergy (${tri.count}/3 Triad${p.isInfluencer ? " + Ad" : ""})</span><span>${money(affInc)}</span></div>` : ""}
          ${terrInc > 0 ? `<div class="ledger-line" style="color:#c084fc;"><span>Community Expansion Hubs</span><span>${money(terrInc)}</span></div>` : ""}
          <div class="ledger-line total" style="color:#86efac;"><span>Passive Income</span><span>${money(pass)}</span></div>
          <div class="ledger-line total"><span>Total Coming In</span><span>${money(totalIncome(p, app.territories, app.market, app.players))}</span></div>
        </div>

        <div class="ledger-col">
          <h4>Expenses Going Out (Monthly)</h4>
          <div class="ledger-line"><span>🏠 ${p.married ? "House payment" : "Apartment rent"}</span><span>${money(budget.housing)}</span></div>
          <div class="ledger-line"><span>🚗 Car + Insurance</span><span>${money(budget.car)}</span></div>
          <div class="ledger-line"><span>🌐 Internet</span><span>${money(budget.internet)}</span></div>
          <div class="ledger-line"><span>📱 Phone bill</span><span>${money(budget.phone)}</span></div>
          <div class="ledger-line"><span>🛒 Food (${p.kids > 0 ? "$400 + $" + budget.kidFood + " kids" : "base"})</span><span>${money(budget.food)}</span></div>
          ${budget.otherLiving > 0 ? `<div class="ledger-line"><span>Utilities &amp; Living</span><span>${money(budget.otherLiving)}</span></div>` : ""}
          ${p.kids > 0 ? `<div class="ledger-line"><span>👶 Kids Childcare (${p.kids})</span><span>${money(budget.childcare)}</span></div>` : ""}
          <div class="ledger-line"><span>🎓 Student Loans (${money(p.studentLoan)} @ 6.5%)</span><span>${money(budget.studentLoan)}</span></div>
          ${canPayHumanBetweenTurns && p.studentLoan > 0 && p.cash >= 500 ? `<button id="btn-pay-loan" class="btn btn-sm btn-cyan" style="min-height:24px;font-size:0.72rem;">🎓 Pay Loan Anytime (${money(Math.min(p.cash, p.studentLoan))})</button>` : ""}
          <div class="ledger-line ${ccWarn ? "warn" : ""}"><span>💳 Credit Card (${money(p.creditCard)} @ 24% APR)</span><span>${money(budget.creditCard)}</span></div>
          ${canPayHumanBetweenTurns && p.creditCard > 0 && p.cash > 0 ? `<button id="btn-sheet-pay-cc" class="btn btn-sm btn-danger" style="min-height:24px;font-size:0.72rem;">💳 Pay Credit Card Anytime (${money(Math.min(p.cash, p.creditCard))})</button>` : ""}
          ${aiCredits > 0 ? `<div class="ledger-line" style="color:#fde68a;"><span>AI Compute Credits</span><span>${money(aiCredits)}</span></div>` : ""}
          ${p.billsLowered > 0 ? `<div class="ledger-line" style="color:#86efac;"><span>📉 Lower Bills AI Savings</span><span>-${money(p.billsLowered)}</span></div>` : ""}
          <div class="ledger-line total"><span>Total Going Out</span><span>${money(exp)}</span></div>
          <div class="ledger-line total" style="color:${cf >= 0 ? "#86efac" : "#fca5a5"};"><span>🟢 NET Monthly Cash Flow</span><span>${money(cf)}</span></div>
        </div>
      </div>

      <div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(6,16,31,0.72);border:1px solid var(--border-subtle);font-size:0.74rem;display:grid;gap:4px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
          <strong style="color:var(--gold-soft);">💎 Assets &amp; Equity: ${money(eq.assets)}</strong>
          <span style="color:#fca5a5;">Liabilities: -${money(eq.liabilities)}</span>
          <strong style="color:#86efac;">Net Worth: ${money(eq.netWorth)}</strong>
        </div>
        <div style="color:#cbd5e1;">
          <strong>🏛 Live Tax Write-Offs &amp; Depreciation (${money(wo.totalWriteOff)} est. · CPA review):</strong>
          ${wo.items.length ? wo.items.map((it) => `${it.icon} ${esc(it.label)} (${money(it.amount)})`).join(" · ") : "None yet — buy a Business, Computer, >6,000 lb Work Truck, Solar-AC, or Rental to unlock Sec. 179 &amp; depreciation!"}
        </div>
      </div>
    </section>
  `;
}

function renderVirtualOffice() {
  const p = app.players[app.inspectIdx] || app.players[app.turn];
  const mirrorSeats = (window.OFFICE_MIRROR && window.OFFICE_MIRROR.seats) || [];
  const deskHubLabel = {
    analyst: "Open 📈 Stock & 6-Mo Charts",
    bookkeeper: "Toggle 🧮 Auditor Math",
    scout: "Open 🤖 Robot & Drone Hangar",
    marketer: "Open 🏢 Solar AC & Clinics",
    hr: "Open 🤖 AI Coach Brief",
    legal: "Open 🤖 AI Coach Brief",
    ops: "Open 🤖 Fleet & Compute Hub",
    deal_desk: "Open 🏢 Acquisitions & Rebates",
    ceo: "Open 🌟 Level 4 Family Legacy",
  };
  const groups = [
    { id: "grind", title: "Level 1 · Inner Office" },
    { id: "suburban", title: "Level 2 · Business Office" },
    { id: "corporate", title: "Level 3–4 · Outer Command" },
  ];
  return `
    <section class="panel" style="margin-top:14px;" aria-label="3D Virtual Office and Chrome Robot Evolution">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <img src="art/robot-tokens.jpg" alt="4 Evolving Chrome Robot Tiers" style="width:46px;height:46px;border-radius:10px;object-fit:cover;border:1px solid var(--border-gold);"/>
          <div>
            <strong style="color:var(--gold-soft);">🏢 ${esc(p.name)}'s 3D Virtual Office Command (${p.seats.length}/9 AI Desks) · ${esc(ROBOT_TIER_NAMES[p.ring])}</strong>
            <div style="font-size:0.76rem;color:var(--text-muted);">Mirrors your real 9-seat office — click any AI desk to launch live Stock Charts, Solar AC Deals, AI Fleets, or Family Legacy!</div>
          </div>
        </div>
        <div style="display:flex;gap:6px;">
          <button id="btn-toggle-office-3d" class="btn btn-sm btn-cyan">${app.office3D ? "📋 List View" : "🏢 3D Command Floor"}</button>
          <button id="btn-toggle-office" class="btn btn-sm">${app.showOffice ? "Hide" : "Show"}</button>
        </div>
      </div>
      ${app.showOffice ? (app.office3D ? `
        <div class="office-3d-viewport">
          <div class="office-3d-floor">
            ${OFFICE_SEATS.map((s) => {
              const open = p.seats.includes(s.id);
              const real = mirrorSeats.find((m) => m.name === s.realSeatName);
              return `
                <button type="button" data-desk-hub="${s.id}" class="desk-3d ${open ? "unlocked" : "locked"}" title="Click to launch terminal">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="color:var(--gold-soft);font-size:0.82rem;">${open ? "🟢" : "🔒"} ${esc(s.title)}</strong>
                    <span style="font-size:0.68rem;color:var(--text-muted);">${esc(s.realSeatName)}</span>
                  </div>
                  <div style="font-size:0.71rem;color:var(--text-muted);">${esc(s.perk)}</div>
                  <div class="desk-3d-hub">→ ${esc(deskHubLabel[s.id] || "Open Terminal")}${real ? " · " + esc(real.tier) : ""}</div>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      ` : `
        <div class="office-grid">
          ${groups.map((g) => `
            <div class="office-ring-col">
              <h4>${g.title}</h4>
              ${OFFICE_SEATS.filter((s) => s.ring === g.id).map((s) => {
                const open = p.seats.includes(s.id);
                const real = mirrorSeats.find((m) => m.name === s.realSeatName);
                return `<div class="seat-card ${open ? "unlocked" : ""}"><strong>${open ? "✅" : "🔒"} ${esc(s.title)}</strong><div>${esc(s.perk)}</div><div class="seat-mirror">Mirrors: ${esc(s.realSeatName)}${real ? " (" + esc(real.tier) + ")" : ""}</div></div>`;
              }).join("")}
            </div>
          `).join("")}
        </div>
      `) : ""}
    </section>
  `;
}

/* ---------- Modals (Robot Crew Hangar, Trade Companies, Card Lab, Trade, AI Coach, Victory) ---------- */
function renderModal() {
  if (!app.modal) return "";
  const p = app.players[app.turn];

  if (app.modal.kind === "arena") {
    const match = app.modal.match || createArenaMatchup();
    app.modal.match = match;
    const pickIdx = app.modal.pickIdx ?? 0;
    const stake = app.modal.stake ?? 250;
    const hasAnalyst = hasSeat(p, "analyst");
    return `
      <div class="modal-backdrop">
        <div class="modal-card wide" role="dialog" aria-modal="true" aria-label="AI-Predicted Battle Bot Arena">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 style="margin:0;color:var(--gold-soft);">🏟 Level 5: Cyber Colosseum &amp; Neon High-Rise Exchange</h2>
              <div style="font-size:0.78rem;color:var(--text-muted);">Futuristic gladiator bot arena (virtual game cash + AI probability odds) &amp; neon megatower real estate! Cash: <strong>${money(p.cash)}</strong></div>
            </div>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>
          <img src="art/level5-colosseum-studio.jpg" alt="Level 5 Cyber Colosseum, Neon Towers & AI Movie Studio" class="card-art-banner" style="max-height:190px;object-fit:cover;"/>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;">
            ${match.bots.map((b, idx) => `
              <div class="stock-card ${pickIdx === idx ? "picked-up" : ""}" style="border-width:2px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="color:var(--gold-soft);font-size:1rem;">🤖 ${esc(b.name)}</strong>
                  <span class="pill">${b.mult}x Payout</span>
                </div>
                <div style="font-size:0.76rem;color:var(--text-muted);">${esc(b.role)}</div>
                <div style="font-size:0.8rem;display:grid;gap:3px;">
                  <div>Power: <strong>${b.power}</strong> · Armor: <strong>${b.armor}</strong> · Speed: <strong>${b.speed}</strong></div>
                  <div style="color:#7dd3fc;">🧠 AI Win Forecast: <strong>${b.aiProb}%</strong>${hasAnalyst ? " (AI Analyst Verified Edge)" : ""}</div>
                </div>
                <button data-arena-pick="${idx}" class="btn btn-sm ${pickIdx === idx ? "btn-emerald" : ""}">${pickIdx === idx ? "✅ Selected Fighter" : "Select Fighter"}</button>
              </div>
            `).join("")}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;background:rgba(6,16,31,0.75);padding:10px 12px;border-radius:10px;border:1px solid var(--border-subtle);">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span style="font-size:0.8rem;color:var(--text-muted);">Virtual Stake:</span>
              ${[200, 500, 1000].map((amt) => `<button data-arena-stake="${amt}" class="btn btn-sm ${stake === amt ? "btn-primary" : ""}" ${p.cash < amt ? "disabled" : ""}>${money(amt)}</button>`).join("")}
            </div>
            <div style="display:flex;gap:6px;">
              <button id="btn-arena-fight" class="btn btn-danger" ${p.cash < stake ? "disabled" : ""}>⚡ Launch Bot Fight (${money(stake)})</button>
              <button id="btn-arena-next" class="btn btn-sm">🔄 New Matchup</button>
            </div>
          </div>
          ${match.result ? `<div class="card-money ${match.result.won ? "" : "negative"}">${esc(match.result.summary)}</div>` : ""}

          <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:10px;display:grid;gap:8px;">
            <strong style="color:#fde68a;font-size:0.95rem;">🎬 Level 5 AI Movie Studio &amp; Script Pitch (Costs $2,500 Production Budget)</strong>
            <div style="font-size:0.76rem;color:var(--text-muted);">Cast your Protagonist, Antagonist, Director/Producer, and 3-Act Script Arc — our AI Talent Agency rates your script and pays Box Office + Monthly Streaming Royalties!</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;">
              <label style="font-size:0.76rem;">Protagonist:<select id="mv-pro" class="text-input" style="width:100%;margin-top:3px;">${MOVIE_PITCH_OPTIONS.protagonists.map((o) => `<option value="${o.id}" ${(app.modal.mvPro || "solar_rebel") === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>
              <label style="font-size:0.76rem;">Antagonist:<select id="mv-ant" class="text-input" style="width:100%;margin-top:3px;">${MOVIE_PITCH_OPTIONS.antagonists.map((o) => `<option value="${o.id}" ${(app.modal.mvAnt || "ai_monopoly") === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>
              <label style="font-size:0.76rem;">Director &amp; Producer:<select id="mv-dir" class="text-input" style="width:100%;margin-top:3px;">${MOVIE_PITCH_OPTIONS.directors.map((o) => `<option value="${o.id}" ${(app.modal.mvDir || "neon_auteur") === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>
              <label style="font-size:0.76rem;">3-Act Script Arc:<select id="mv-act" class="text-input" style="width:100%;margin-top:3px;">${MOVIE_PITCH_OPTIONS.acts.map((o) => `<option value="${o.id}" ${(app.modal.mvAct || "act_uprising") === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>
            </div>
            <div class="action-row">
              <button id="btn-greenlight-movie" class="btn btn-primary btn-sm" ${p.cash < 2500 ? "disabled" : ""}>🎬 Greenlight &amp; Score AI Movie ($2,500)</button>
            </div>
            ${app.modal.movieResult ? `<div class="card-money">${esc(app.modal.movieResult.summary)}</div>` : ""}
          </div>

          <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:10px;display:grid;gap:8px;">
            <strong style="color:#7dd3fc;font-size:0.95rem;">🌆 Level 5 Futuristic Neon High-Rise Real Estate</strong>
            <div class="stock-grid">
              ${LEVEL5_NEON_TOWERS.map((tw) => {
                const afford = p.cash >= tw.cost;
                return `
                  <div class="stock-card" style="border-color:rgba(168,85,247,0.55);">
                    <strong style="color:var(--gold-soft);">${esc(tw.title)}</strong>
                    <div style="font-size:0.75rem;color:var(--text-muted);">${esc(tw.desc)}</div>
                    <div class="card-money" style="font-size:0.78rem;">${plainBuySummary(tw.cost, tw.monthly)} · adds ${tw.squads} War Squads</div>
                    <button data-buy-tower="${tw.id}" class="btn btn-sm btn-cyan" ${afford ? "" : "disabled"}>Invest (${money(tw.cost)})</button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "hvac_story") {
    if (!app.hvacStory) app.hvacStory = createInitialHvacStory();
    if (!app.market) app.market = createInitialMarket();
    const st = app.hvacStory;
    const summary = getHvacStorySummary(st, p, app.market);
    const chIdx = Math.min(st.chapterIdx || 0, HVAC_STORY_CHAPTERS.length - 1);
    const ch = HVAC_STORY_CHAPTERS[chIdx];
    const solac = app.market.stocks.find((x) => x.ticker === "SOLAC") || app.market.stocks[0];
    const cmput = app.market.stocks.find((x) => x.ticker === "CMPUT") || app.market.stocks[1];
    const paper = portfolioPaperMetrics(p, app.market);
    const av = getAvatarProfile(p.avatarId);
    const hasDiag = countOwnedRobotModel(p, "bot_hvac_diag") > 0;
    const ch4Cost = hasDiag ? 400 : 800;

    let chapterControls = "";
    if (st.completed) {
      chapterControls = `
        <div class="card-money">🏆 HVAC Story Complete: <strong>Heatwave Rescue — HVAC Grid Hero!</strong> All 5 chapters cleared using 100% pretend ads &amp; paper trades. Keep building your empire on the main board!</div>
      `;
    } else if (st.chapterIdx === 0) {
      chapterControls = `
        <div style="display:grid;gap:8px;">
          <strong style="color:#7dd3fc;font-size:0.88rem;">Choose Your Pretend Local HVAC Ad Campaign (Virtual Cash Only):</strong>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;">
            ${HVAC_AD_CHANNELS.map((c) => `
              <button type="button" data-hvac-channel="${c.id}" class="stock-card" style="text-align:left;cursor:pointer;border-color:${st.selectedChannelId === c.id ? "var(--gold)" : "var(--border-subtle)"};">
                <strong style="color:var(--gold-soft);font-size:0.84rem;">${st.selectedChannelId === c.id ? "✅ " : ""}${esc(c.label)}</strong>
                <div style="font-size:0.74rem;color:var(--text-muted);">${esc(c.note)}</div>
                <div style="font-size:0.76rem;color:#86efac;font-weight:700;">Pretend Spend: ${money(c.budget)} virtual cash</div>
              </button>
            `).join("")}
          </div>
          <div class="action-row">
            <button id="btn-hvac-ch1" class="btn btn-primary" ${p.cash < (HVAC_AD_CHANNELS.find((c) => c.id === st.selectedChannelId)?.budget || 200) ? "disabled" : ""}>📣 Launch Pretend Ad Test</button>
          </div>
        </div>
      `;
    } else if (st.chapterIdx === 1) {
      chapterControls = `
        <div style="display:grid;gap:8px;">
          <strong style="color:#7dd3fc;font-size:0.88rem;">Place a Pretend Paper Trade Linked to Summer Cooling Demand (No Real Money):</strong>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">
            <div class="stock-card">
              <strong style="color:var(--gold-soft);">${esc(solac.ticker)} · ${esc(solac.name)}</strong>
              <div style="font-size:0.76rem;color:var(--text-muted);">Current Paper Price: <strong>${money(solac.price)}</strong> · Dividend: ${money(solac.dividend)}/mo · Held: ${(p.portfolio?.SOLAC?.shares) || 0}</div>
              <button data-hvac-paper="SOLAC" class="btn btn-sm btn-emerald" ${p.cash < solac.price && !p.portfolio?.SOLAC?.shares ? "disabled" : ""}>📈 Paper-Trade SOLAC (${p.cash >= solac.price * 2 ? "2 shares · " + money(solac.price * 2) : "1 share · " + money(solac.price)})</button>
            </div>
            <div class="stock-card">
              <strong style="color:var(--gold-soft);">${esc(cmput.ticker)} · ${esc(cmput.name)}</strong>
              <div style="font-size:0.76rem;color:var(--text-muted);">Current Paper Price: <strong>${money(cmput.price)}</strong> · Dividend: ${money(cmput.dividend)}/mo · Held: ${(p.portfolio?.CMPUT?.shares) || 0}</div>
              <button data-hvac-paper="CMPUT" class="btn btn-sm btn-cyan" ${p.cash < cmput.price && !p.portfolio?.CMPUT?.shares ? "disabled" : ""}>📈 Paper-Trade CMPUT (${p.cash >= cmput.price * 2 ? "2 shares · " + money(cmput.price * 2) : "1 share · " + money(cmput.price)})</button>
            </div>
          </div>
        </div>
      `;
    } else if (st.chapterIdx === 2) {
      if (!st.abTestResult) {
        chapterControls = `
          <div style="display:grid;gap:8px;">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">
              ${HVAC_AB_VARIANTS.map((v) => `
                <div class="stock-card">
                  <strong style="color:var(--gold-soft);font-size:0.84rem;">${esc(v.title)}</strong>
                  <div style="font-size:0.75rem;color:var(--text-muted);">${esc(v.desc)}</div>
                </div>
              `).join("")}
            </div>
            <div class="action-row">
              <button id="btn-hvac-ch3-ab" class="btn btn-primary" ${p.cash < 350 ? "disabled" : ""}>🧪 Run $350 Pretend A/B Split Test</button>
            </div>
          </div>
        `;
      } else {
        chapterControls = `
          <div style="display:grid;gap:8px;">
            <strong style="color:#86efac;font-size:0.86rem;">Simulated A/B Test Results (100% Pretend Ads) — Pick Your Winning Funnel:</strong>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;">
              ${st.abTestResult.variants.map((v) => `
                <div class="stock-card" style="border-color:${v.id === st.abTestResult.recommendedId ? "#22c55e" : "var(--border-subtle)"};">
                  <strong style="color:var(--gold-soft);font-size:0.84rem;">${esc(v.title)} ${v.id === st.abTestResult.recommendedId ? "⭐ Top ROAS" : ""}</strong>
                  <div style="font-size:0.75rem;color:#e2e8f0;">Impr: ${v.impressions.toLocaleString()} · Clicks: ${v.clicks} · Leads: ${v.leads} (CPL ${money(v.cpl)})</div>
                  <div style="font-size:0.76rem;color:#86efac;font-weight:700;">Booked: ${v.bookings} · Virtual Rev: ${money(v.revenue)} · ROAS: ${v.roas}x</div>
                  <button data-hvac-ab-win="${v.id}" class="btn btn-sm btn-emerald">🏆 Scale This Pretend Hook (+Partner Funnel)</button>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }
    } else if (st.chapterIdx === 3) {
      chapterControls = `
        <div style="display:grid;gap:8px;">
          <div style="background:rgba(6,16,31,0.72);border:1px solid var(--border-subtle);border-radius:10px;padding:10px;font-size:0.79rem;">
            <strong>Paper-Trade Check-In:</strong> Portfolio Value <strong>${money(paper.marketValue)}</strong> · Unrealized P/L <strong style="color:${paper.unrealizedPnl >= 0 ? "#86efac" : "#fca5a5"};">${paper.unrealizedPnl >= 0 ? "+" : ""}${money(paper.unrealizedPnl)}</strong> · Realized P/L <strong>${paper.realizedPnl >= 0 ? "+" : ""}${money(paper.realizedPnl)}</strong>.
          </div>
          <div class="action-row">
            <button id="btn-hvac-ch4" class="btn btn-cyan" ${p.cash < ch4Cost ? "disabled" : ""}>🤖 ${hasDiag ? "Tune HVAC Bot + Guardrail" : "Deploy HVAC Diagnostic Bot + Guardrail"} (${money(ch4Cost)} virtual cash)</button>
          </div>
        </div>
      `;
    } else {
      chapterControls = `
        <div class="action-row">
          <button id="btn-hvac-ch5" class="btn btn-primary">☀️ Launch Final Pretend Community Showcase &amp; Claim HVAC Grid Hero (+$450/mo + $1,000)</button>
        </div>
      `;
    }

    return `
      <div class="modal-backdrop">
        <div class="modal-card wide" role="dialog" aria-modal="true" aria-label="HVAC Story: Heatwave Rescue">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 style="margin:0;color:var(--gold-soft);">❄️ HVAC Story: Heatwave Rescue (5-Chapter Campaign)</h2>
              <div style="font-size:0.78rem;color:var(--text-muted);">Lead: <strong>${esc(p.name)} (${esc(av.archetype)})</strong> · “${esc(av.motto)}” · Cash: <strong>${money(p.cash)}</strong> · Progress: <strong>${Math.min(st.chapterIdx, 5)}/5 Chapters</strong></div>
            </div>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>

          <div style="background:rgba(14,116,144,0.28);border:1.5px solid #38bdf8;border-radius:10px;padding:8px 12px;font-size:0.79rem;color:#e0f2fe;">
            <strong>🛡 SIMULATION ONLY — PRETEND ADS &amp; PAPER TRADES ONLY:</strong> Every ad campaign, lead count, and stock trade in this story uses <strong>100% virtual game cash</strong>. Nothing real is published, spent, or traded.
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${HVAC_STORY_CHAPTERS.map((c, i) => `
              <span class="pill" style="font-size:0.71rem;${i < st.chapterIdx ? "background:rgba(20,83,45,0.65);border-color:#22c55e;color:#bbf7d0;" : (i === st.chapterIdx && !st.completed ? "border-color:#f6dc88;color:#fef08a;" : "opacity:0.55;")}">
                ${i < st.chapterIdx ? "✅" : (i + 1) + "."} Ch.${i + 1}
              </span>
            `).join("")}
          </div>

          <img src="${ch.art}" alt="${esc(ch.title)}" class="card-art-banner" style="max-height:170px;object-fit:cover;"/>

          <div style="display:grid;gap:6px;">
            <strong style="color:var(--gold-soft);font-size:1rem;">${st.completed ? "☀️ Finale Complete — HVAC Grid Hero" : esc(ch.title)}</strong>
            <p style="margin:0;font-size:0.86rem;color:var(--text-main);">${esc(ch.story)}</p>
            <div style="font-size:0.78rem;color:#fde68a;">🎓 <strong>Lesson:</strong> ${esc(ch.lesson)}</div>
          </div>

          ${chapterControls}

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;background:rgba(6,16,31,0.78);border:1px solid var(--border-subtle);border-radius:10px;padding:10px;font-size:0.76rem;">
            <div>📣 <strong>Pretend Ad Spend:</strong> ${money(summary.totalAdSpend)}</div>
            <div>💵 <strong>Simulated Ad Rev:</strong> <strong style="color:#86efac;">${money(summary.totalAdRevenue)}</strong></div>
            <div>📊 <strong>Blended Pretend ROAS:</strong> <strong>${summary.blendedRoas}x</strong></div>
            <div>📈 <strong>Paper-Trade P/L:</strong> <strong style="color:${summary.paperTotalPnl >= 0 ? "#86efac" : "#fca5a5"};">${summary.paperTotalPnl >= 0 ? "+" : ""}${money(summary.paperTotalPnl)}</strong></div>
          </div>

          ${(st.adRuns || []).length > 0 ? `
            <div style="display:grid;gap:5px;max-height:130px;overflow-y:auto;">
              <strong style="font-size:0.8rem;color:var(--gold-soft);">Pretend Ad &amp; Paper-Trade Log</strong>
              ${(st.storyNotes || []).slice().reverse().map((n) => `<div class="log-item" style="font-size:0.75rem;">${esc(n)}</div>`).join("")}
            </div>
          ` : ""}
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "stocks") {
    if (!app.market) app.market = createInitialMarket();
    const m = app.market;
    const subTab = app.modal.tab || "charts";
    const rep = m.currentReport || HISTORICAL_6MO_REPORTS[0];
    const nextRep = m.nextReport || HISTORICAL_6MO_REPORTS[1];
    const predCount = Object.keys(m.predictions || {}).length;
    const mult = effectiveStockMult(p);
    const paper = portfolioPaperMetrics(p, m);
    const revealsLeft = Math.max(0, MAX_MANUAL_MARKET_ADVANCES_PER_TURN - (m.manualAdvancesThisTurn || 0));

    return `
      <div class="modal-backdrop">
        <div class="modal-card wide" role="dialog" aria-modal="true" aria-label="Connected Tech Stock Exchange and 6-Month Market Report">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 style="margin:0;color:var(--gold-soft);">📈 Pretend Paper-Trading Exchange &amp; AI Energy Reports</h2>
              <div style="font-size:0.78rem;color:var(--text-muted);">100% Pretend Paper Trades (Virtual Game Cash · Nothing Real · Not Investment Advice) · Cash: <strong>${money(p.cash)}</strong></div>
            </div>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;background:rgba(6,16,31,0.78);border:1px solid var(--border-gold);border-radius:10px;padding:9px 12px;font-size:0.77rem;">
            <div>💼 <strong>Paper Value:</strong> ${money(paper.marketValue)}</div>
            <div>🧾 <strong>Cost Basis:</strong> ${money(paper.costBasis)}</div>
            <div>📊 <strong>Unrealized P/L:</strong> <strong style="color:${paper.unrealizedPnl >= 0 ? "#86efac" : "#fca5a5"};">${paper.unrealizedPnl >= 0 ? "+" : ""}${money(paper.unrealizedPnl)} (${paper.unrealizedPct >= 0 ? "+" : ""}${paper.unrealizedPct}%)</strong></div>
            <div>✅ <strong>Realized P/L:</strong> <strong style="color:${paper.realizedPnl >= 0 ? "#86efac" : "#fca5a5"};">${paper.realizedPnl >= 0 ? "+" : ""}${money(paper.realizedPnl)}</strong></div>
            <div>💵 <strong>Dividends:</strong> <strong style="color:#86efac;">${money(paper.dividendMonthly)}/mo</strong></div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div class="tab-group">
              <button data-stock-tab="charts" class="tab-btn ${subTab === "charts" ? "active" : ""}">📊 Live 3-Signal Charts &amp; Pick-3</button>
              <button data-stock-tab="stats" class="tab-btn ${subTab === "stats" ? "active" : ""}">⚡ AI Energy, $8k Heat Pump &amp; Solar Lease Data</button>
            </div>
            <span class="pill">${m.eraMode === "future" ? "🚀 Level 3–4 Futuristic AI Forecast" : "📅 Level 1–2 Past 6-Month Historical Report"}${mult !== 1 ? " · " + mult + "x Stock Mult" : ""}</span>
          </div>

          ${subTab === "stats" ? `
            <div class="stock-news-banner">
              <strong style="color:#7dd3fc;">🌍 Why Solar-Powered AC, $8,000 Heat Pump Rebates &amp; Load Controllers Take Over</strong>
              <div style="font-size:0.83rem;color:var(--text-main);">AI data centers are pulling unprecedented electricity and cooling water off local grids. Shaving daytime peak AC load with Solar-Powered HVAC + smart load controllers — financed via unfrozen $8k HEEHR rebates and commercial Section 48E solar lease-loans — turns energy infrastructure into recurring cash flow and edge compute residual income.</div>
            </div>
            <div class="stats-grid">
              ${AI_ENERGY_REAL_STATS.map((st) => `
                <div class="stat-card">
                  <strong style="color:var(--gold-soft);font-size:0.84rem;">${esc(st.label)}</strong>
                  <div class="stat-val">${esc(st.value)}</div>
                  <div style="font-size:0.77rem;color:var(--text-muted);">${esc(st.detail)}</div>
                </div>
              `).join("")}
            </div>
            <div class="stock-news-banner" style="border-color:var(--gold);">
              <strong style="color:var(--gold-soft);">🤝 Tri-Trade Affiliate Network (HVAC + Solar Compute + Roofing Robots)</strong>
              <div style="font-size:0.81rem;color:var(--text-muted);">Own 2 of the 3 trades to unlock <strong>$300 a month</strong> in cross-referral affiliate commissions; own all 3 to unlock <strong>$800 a month</strong>! Meanwhile, the <strong>Fitness Coach</strong> uses AI TikTok marketing to earn a <strong>10% affiliate share</strong> across every other player's businesses!</div>
            </div>
          ` : `
            <div class="stock-news-banner">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                <strong style="color:#7dd3fc;font-size:0.95rem;">📰 ${esc(rep.era)}: ${esc(rep.title)}</strong>
                <button id="btn-advance-market" class="btn btn-primary btn-sm" ${revealsLeft <= 0 ? "disabled" : ""}>${revealsLeft > 0 ? "⏩ Reveal Next Report (" + predCount + "/3 Picks · 1/turn)" : "⏳ 1 Reveal Used (Next Cycle at Round End)"}</button>
              </div>
              <div style="font-size:0.81rem;color:var(--text-main);">${esc(rep.summary)}</div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
                <span style="font-size:0.74rem;color:var(--text-muted);">Connected Sector Ripples:</span>
                ${Object.entries(rep.impacts || {}).map(([sec, val]) => `<span class="ripple-chip ${val < 0 ? "neg" : ""}">${esc(sec)} ${val >= 0 ? "▲" : "▼"} ${Math.abs(Math.round(val * 100))}%</span>`).join("")}
              </div>
              <div style="font-size:0.75rem;color:#fde68a;"><strong>Up Next:</strong> ${esc(nextRep.era)} — ${esc(nextRep.title)} · Pick up to 3 stocks (UP or DOWN) and reveal 1 report per turn (or lock picks for automatic round-end grading: +$225 each right, -$175 each miss).</div>
              ${m.lastPredictionSummary ? `<div style="font-size:0.79rem;color:#86efac;font-weight:700;">${esc(m.lastPredictionSummary)}</div>` : ""}
            </div>

            <div class="stock-grid">
              ${m.stocks.map((st) => {
                const diff = st.price - st.prevPrice;
                const pct = st.prevPrice ? Math.round((diff / st.prevPrice) * 100) : 0;
                const pos = (p.portfolio && p.portfolio[st.ticker]) || { shares: 0, avgCost: st.price };
                const posPnl = pos.shares > 0 ? Math.round((st.price - pos.avgCost) * pos.shares) : 0;
                const pick = (m.predictions || {})[st.ticker];
                const sig = st.signal || CHART_SIGNALS[0];
                return `
                  <div class="stock-card ${pick === "up" ? "picked-up" : (pick === "down" ? "picked-down" : "")}">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <div>
                        <strong style="color:var(--gold-soft);font-size:0.95rem;">${esc(st.ticker)}</strong>
                        <span style="font-size:0.73rem;color:var(--text-muted);"> · ${esc(st.sector)}</span>
                        <div style="font-size:0.78rem;color:var(--text-main);">${esc(st.name)}</div>
                      </div>
                      <div style="text-align:right;">
                        <strong style="font-size:0.98rem;">${money(st.price)}</strong>
                        <div style="font-size:0.74rem;font-weight:700;color:${diff >= 0 ? "#86efac" : "#fca5a5"};">${diff >= 0 ? "▲" : "▼"} ${Math.abs(pct)}%</div>
                      </div>
                    </div>
                    ${renderStockSparklineSvg(st.history, diff >= 0)}
                    <div style="font-size:0.72rem;color:#fde68a;" title="${esc(sig.hint)}"><strong>${esc(sig.badge)}</strong> · ${esc(st.link)}</div>
                    <div style="font-size:0.73rem;color:var(--text-muted);">Dividend: <strong>${money(Math.round(st.dividend * mult))}/mo</strong> · Held: <strong>${pos.shares}</strong>${pos.shares > 0 ? ` (Avg ${money(pos.avgCost)} · <span style="color:${posPnl >= 0 ? "#86efac" : "#fca5a5"};">${posPnl >= 0 ? "+" : ""}${money(posPnl)}</span>)` : ""}</div>
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                      <button data-pred="${st.ticker}:up" class="btn btn-sm ${pick === "up" ? "btn-emerald" : ""}" style="flex:1;min-height:28px;font-size:0.73rem;">▲ Predict UP</button>
                      <button data-pred="${st.ticker}:down" class="btn btn-sm ${pick === "down" ? "btn-danger" : ""}" style="flex:1;min-height:28px;font-size:0.73rem;">▼ Predict DOWN</button>
                    </div>
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                      <button data-buy-stock="${st.ticker}:1" class="btn btn-sm btn-primary" style="flex:1;min-height:28px;font-size:0.73rem;" ${p.cash < st.price ? "disabled" : ""}>Buy 1</button>
                      <button data-buy-stock="${st.ticker}:5" class="btn btn-sm btn-cyan" style="flex:1;min-height:28px;font-size:0.73rem;" ${p.cash < st.price * 5 ? "disabled" : ""}>Buy 5</button>
                      ${pos.shares > 0 ? `<button data-sell-stock-one="${st.ticker}" class="btn btn-sm" style="min-height:28px;font-size:0.73rem;">Sell 1</button>` : ""}
                      ${pos.shares > 0 ? `<button data-sell-stock="${st.ticker}" class="btn btn-sm btn-danger" style="min-height:28px;font-size:0.73rem;">Sell All</button>` : ""}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          `}
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "robots") {
    const rate = (app.market && app.market.interestRate) || 6.5;
    const summary = robotCashFlowSummary(p, app.territories);
    const ownedFleet = p.robotUpgrades || [];
    return `
      <div class="modal-backdrop">
        <div class="modal-card wide" role="dialog" aria-modal="true" aria-label="Robot Crew Upgrade Hangar">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="margin:0;color:var(--gold-soft);">🤖 Trade Robot Crew &amp; Upgrade Hangar</h2>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>
          <p style="margin:0;font-size:0.84rem;color:var(--text-muted);"><strong>Balanced Tiered Robot Fleet:</strong> 1st bot runs at <strong>$0/mo compute</strong>! Fleet Efficiency: <strong style="color:#86efac;">+${summary.totalMultPct}%</strong> (capped at +100% from Dispatch + Solar/HVAC + n8n + Heirs) · Net Robot Cash Flow: <strong style="color:#86efac;">+${money(summary.net)}/mo</strong> (Gross ${money(summary.gross)} − Compute ${money(summary.computeCost)}) · Cash: <strong>${money(p.cash)}</strong></p>

          ${ownedFleet.length > 0 ? `
            <div style="background:rgba(6,16,31,0.78);border:1px solid rgba(56,189,248,0.45);border-radius:12px;padding:10px 12px;display:grid;gap:8px;">
              <strong style="color:#7dd3fc;font-size:0.88rem;">🔧 Your Active Fleet (${ownedFleet.length} units) — Upgrade to Mk II/III ($0 extra compute!) or Buy Out Leases</strong>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">
                ${ownedFleet.map((inst) => {
                  const upTerms = getRobotUpgradeTerms(inst, p);
                  const buyout = inst.buyoutCost || Math.round((inst.baseCost || 1500) * 0.60);
                  return `
                    <div class="stock-card">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                        <strong style="color:var(--gold-soft);font-size:0.82rem;">${esc(inst.title)}</strong>
                        <span class="pill" style="font-size:0.68rem;">${inst.leased ? "Leased" : "Mk " + (inst.level || 1)}</span>
                      </div>
                      <div style="font-size:0.75rem;color:#86efac;">Base Yield: +${money(inst.monthlyBonus)}/mo · Trade: ${esc(inst.trade || "General")}</div>
                      ${inst.leased
                        ? `<button data-buyout-robot="${esc(inst.id)}" class="btn btn-sm btn-emerald" ${p.cash >= buyout ? "" : "disabled"}>✅ Buy Out Lease (${money(buyout)})</button>`
                        : (upTerms
                            ? `<button data-upgrade-robot="${esc(inst.id)}" class="btn btn-sm btn-primary" ${p.cash >= upTerms.cost ? "" : "disabled"}>⬆ Upgrade Mk ${upTerms.nextLevel} (${money(upTerms.cost)} → +${money(upTerms.bonusAdd)}/mo)</button>`
                            : `<span style="font-size:0.74rem;color:#fde68a;font-weight:700;">⭐ Max Level (Mk III)</span>`)}
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          ` : ""}

          <div class="robot-upgrade-grid">
            ${ROBOT_CREW_UPGRADES.map((b) => {
              const unlocked = canAccessRobot(p, b);
              const ownedCnt = countOwnedRobotModel(p, b.id);
              const atCap = ownedCnt >= MAX_ROBOTS_PER_MODEL;
              const terms = getRobotLeaseTerms(b, p, rate);
              return `
                <div class="robot-upgrade-card" style="${unlocked ? "" : "opacity:0.62;"}">
                  <img src="${b.art}" alt="${esc(b.title)}"/>
                  <div class="robot-upgrade-body">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <strong style="color:var(--gold-soft);font-size:0.9rem;">${esc(b.title)}</strong>
                      <span class="pill" style="font-size:0.68rem;">${unlocked ? "Owned " + ownedCnt + "/" + MAX_ROBOTS_PER_MODEL : "🔒 L" + b.tier + " Ring"}</span>
                    </div>
                    <div style="font-size:0.75rem;color:var(--text-muted);">${esc(b.desc)}</div>
                    <div class="card-money" style="font-size:0.77rem;">Buy: ${plainBuySummary(terms.fullCost, b.monthlyBonus)} · ${(terms.fullCost / Math.max(1, b.monthlyBonus)).toFixed(1)} mo payback · ${b.squads} Crew</div>
                    <div style="font-size:0.72rem;color:#cbd5e1;">Lease (40% down): ${money(terms.leaseDown)} → +${money(terms.leaseMonthlyNet)}/mo net (after -${money(terms.leaseFeeMonthly)} lease fee; buyout ${money(terms.buyoutCost)})</div>
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                      <button data-buy-robot="${b.id}" class="btn btn-cyan btn-sm" style="flex:1;" ${unlocked && !atCap && p.cash >= terms.fullCost ? "" : "disabled"}>Buy (${money(terms.fullCost)})</button>
                      <button data-lease-robot="${b.id}" class="btn btn-sm" style="flex:1;" ${unlocked && !atCap && p.cash >= terms.leaseDown ? "" : "disabled"}>Lease (${money(terms.leaseDown)})</button>
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "company") {
    const disc = hasSeat(p, "deal_desk") ? 0.15 : 0;
    return `
      <div class="modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Start a Trade Company">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="margin:0;color:var(--gold-soft);">🏢 Launch a Trade Company</h2>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>
          <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">Build real home-service businesses that you can upgrade with Robot Crews in Levels 2–3. Cash: <strong>${money(p.cash)}</strong></p>
          <div class="robot-upgrade-grid">
            ${STARTER_COMPANIES.map((co) => {
              const cost = Math.round(co.cost * (1 - disc));
              const afford = p.cash >= cost;
              return `
                <div class="robot-upgrade-card">
                  <img src="${co.art}" alt="${esc(co.title)}"/>
                  <div class="robot-upgrade-body">
                    <strong style="color:var(--gold-soft);">${esc(co.title)}</strong>
                    <div style="font-size:0.78rem;color:var(--text-muted);">${esc(co.desc)}</div>
                    <div class="card-money" style="font-size:0.82rem;">${plainBuySummary(cost, co.monthly)}</div>
                    <button data-start-co="${co.id}" class="btn btn-emerald btn-sm" ${afford ? "" : "disabled"}>Launch (${money(cost)})</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "cardlab") {
    const tab = app.modal.deckTab || "life";
    const q = (app.modal.query || "").toLowerCase();
    const lifeLen = (window.CORPKINGDOM_DECKS.life || []).length;
    const bizLen = (window.CORPKINGDOM_DECKS.business || []).length;
    const robLen = (window.CORPKINGDOM_DECKS.robot || []).length;
    const totalCards = lifeLen + bizLen + robLen;
    const list = (window.CORPKINGDOM_DECKS[tab] || []).filter((c) => !q || (c.title + " " + c.text + " " + c.id).toLowerCase().includes(q));
    return `
      <div class="modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Corp Kingdom Card Lab">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <h2 style="margin:0;color:var(--gold-soft);">🃏 Card Lab · Inspect All ${totalCards} Cards</h2>
            <div style="display:flex;gap:6px;">
              <button id="btn-open-ideas-from-lab" class="btn btn-sm btn-primary">💡 Pitch New Card</button>
              <button id="btn-close-modal" class="btn btn-sm">Close</button>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
            <div class="tab-group">
              <button data-lab-tab="life" class="tab-btn ${tab === "life" ? "active" : ""}">Life (${lifeLen})</button>
              <button data-lab-tab="business" class="tab-btn ${tab === "business" ? "active" : ""}">Business (${bizLen})</button>
              <button data-lab-tab="robot" class="tab-btn ${tab === "robot" ? "active" : ""}">Robot Chaos (${robLen})</button>
            </div>
            <input id="lab-search" class="text-input" value="${esc(app.modal.query || "")}" placeholder="Search cards (e.g. doomscroll, solar, guardrail)..." style="min-width:220px;"/>
          </div>
          <div style="font-size:0.78rem;color:var(--text-muted);">Showing ${list.length} cards in <strong>${esc(tab)}</strong> deck · includes Youth Anti-Doomscrolling, Trade Robots &amp; AI Ops cards.</div>
          <div class="card-lab-grid">
            ${list.map((c) => `
              <div class="lab-card">
                <div style="display:flex;justify-content:space-between;"><strong style="color:var(--gold-soft);">${esc(c.title)}</strong><span style="color:var(--text-muted);font-size:0.72rem;">${esc(c.id)}</span></div>
                <div style="color:var(--text-muted);">${esc(c.text)}</div>
                <div style="color:#86efac;font-weight:600;font-size:0.74rem;">${esc(plainCardMoneyLine(c))}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "ideas") {
    const ideas = loadCommunityIdeas();
    const statusMsg = app.modal.statusMsg || "";
    return `
      <div class="modal-backdrop">
        <div class="modal-card wide" role="dialog" aria-modal="true" aria-label="Community Co-Design and Idea Lab">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <h2 style="margin:0;color:var(--gold-soft);">💡 Community Co-Design &amp; Classroom Idea Lab</h2>
              <div style="font-size:0.78rem;color:var(--text-muted);">Help us shape Corp Kingdom for students, school programs &amp; strategy nerds — pitch a card, balance fix, or anti-doomscrolling challenge!</div>
            </div>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>
          <img src="art/youth-future-builders.jpg" alt="Youth Future Builders Classroom Lab" class="card-art-banner" style="max-height:170px;object-fit:cover;"/>
          <form id="idea-form" style="display:grid;gap:8px;background:rgba(6,16,31,0.72);padding:12px;border-radius:12px;border:1px solid var(--border-subtle);">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">
              <label style="font-size:0.78rem;">Category:
                <select id="idea-cat" class="text-input" style="width:100%;margin-top:3px;">
                  <option value="New Card">🃏 New Card Idea</option>
                  <option value="Anti-Doomscrolling / School">🎓 School / Anti-Doomscrolling Feature</option>
                  <option value="Economy Balance">⚖ Economy / Turn-Length Balance</option>
                  <option value="Artwork / UI">🎨 Artwork / Board UI</option>
                </select>
              </label>
              <label style="font-size:0.78rem;">Level / Stage:
                <select id="idea-level" class="text-input" style="width:100%;margin-top:3px;">
                  <option value="Level 1 (The Grind)">Level 1 · The Grind</option>
                  <option value="Level 2 (Business Owner)">Level 2 · Business Owner</option>
                  <option value="Level 3 (Robot Empire)">Level 3 · Robot Empire</option>
                  <option value="Level 4 (Family Legacy)">Level 4 · Family Legacy</option>
                  <option value="Level 5 (Colosseum & Studio)">Level 5 · Colosseum &amp; Studio</option>
                  <option value="Whole Game / Classroom">Whole Game / Classroom</option>
                </select>
              </label>
              <label style="font-size:0.78rem;">Money / Game Effect (optional):
                <input id="idea-effect" class="text-input" style="width:100%;margin-top:3px;" placeholder="e.g. +$400 cash or +$250/mo"/>
              </label>
            </div>
            <label style="font-size:0.78rem;">Idea or Card Title:
              <input id="idea-title" class="text-input" style="width:100%;margin-top:3px;" placeholder="e.g. Trade School Scholarship or Prompt Guardrail Challenge" required/>
            </label>
            <label style="font-size:0.78rem;">Details / Why kids &amp; players would love it:
              <textarea id="idea-desc" class="text-input" rows="3" style="width:100%;margin-top:3px;resize:vertical;" placeholder="Describe the card text, mechanic tweak, or classroom idea..." required></textarea>
            </label>
            <div class="action-row">
              <button type="submit" class="btn btn-primary btn-sm">➕ Save Idea Locally</button>
              <button type="button" id="btn-copy-ideas" class="btn btn-emerald btn-sm">📋 Copy Formatted Forum Post</button>
              <button type="button" id="btn-download-ideas" class="btn btn-sm">⬇ Download Ideas JSON</button>
            </div>
            ${statusMsg ? `<div style="font-size:0.8rem;color:#86efac;font-weight:600;">${esc(statusMsg)}</div>` : ""}
          </form>
          <div style="display:grid;gap:6px;max-height:200px;overflow-y:auto;">
            <strong style="font-size:0.84rem;color:var(--gold-soft);">Saved Community Ideas (${ideas.length})</strong>
            ${ideas.length === 0 ? `<div style="font-size:0.78rem;color:var(--text-muted);">No ideas saved yet — add your first card or balance suggestion above and click "Copy Formatted Forum Post" to share it on Reddit, BoardGameGeek, or Discord!</div>` :
              ideas.map((it) => `<div style="padding:8px 10px;border-radius:8px;background:rgba(16,37,68,0.65);border:1px solid var(--border-subtle);font-size:0.78rem;">
                <strong style="color:var(--gold-soft);">${esc(it.title)}</strong> <span class="pill" style="font-size:0.68rem;">${esc(it.cat)} · ${esc(it.level)}</span>
                <div style="color:var(--text-muted);margin-top:3px;">${esc(it.desc)}${it.effect ? " · Effect: " + esc(it.effect) : ""}</div>
              </div>`).join("")}
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "coach") {
    const tips = generateAiCoachTip(p, app.territories, app.market);
    return `
      <div class="modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Ask My AI Coach">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="margin:0;color:var(--gold-soft);">🤖 Ask My AI · Strategy Brief</h2>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>
          <div style="display:grid;gap:8px;">
            ${tips.map((t) => `<div style="padding:10px 12px;border-radius:10px;background:rgba(6,16,31,0.72);border-left:3px solid var(--gold);font-size:0.86rem;">${esc(t)}</div>`).join("")}
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "trade") {
    const others = app.players.map((pl, idx) => ({ pl, idx })).filter((x) => x.idx !== app.turn);
    const toIdx = app.modal.toIdx ?? others[0]?.idx ?? 0;
    const target = app.players[toIdx];
    const m = app.modal;
    return `
      <div class="modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Trade Assets">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="margin:0;color:var(--gold-soft);">🤝 Trade Table</h2>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.86rem;">
            <span>Trade with:</span>
            <select id="trade-target" class="text-input">
              ${others.map((o) => `<option value="${o.idx}" ${o.idx === toIdx ? "selected" : ""}>${esc(o.pl.name)} (${money(o.pl.cash)} cash · ${o.pl.stocks} stocks · ${o.pl.rentals} rentals)</option>`).join("")}
            </select>
          </label>
          <div class="trade-cols">
            <div class="trade-col">
              <strong style="color:var(--gold-soft);">You Give (${esc(p.name)})</strong>
              <label style="font-size:0.8rem;">Cash (max ${money(p.cash)}):<input id="t-give-cash" class="text-input" type="number" min="0" max="${p.cash}" step="50" value="${m.giveCash || 0}" style="width:100%;margin-top:4px;"/></label>
              <label style="font-size:0.8rem;">Stocks (max ${p.stocks}):<input id="t-give-stocks" class="text-input" type="number" min="0" max="${p.stocks}" value="${m.giveStocks || 0}" style="width:100%;margin-top:4px;"/></label>
              <label style="font-size:0.8rem;">Rentals (max ${p.rentals}):<input id="t-give-rentals" class="text-input" type="number" min="0" max="${p.rentals}" value="${m.giveRentals || 0}" style="width:100%;margin-top:4px;"/></label>
            </div>
            <div class="trade-col">
              <strong style="color:var(--gold-soft);">You Receive (${esc(target.name)})</strong>
              <label style="font-size:0.8rem;">Cash (max ${money(target.cash)}):<input id="t-get-cash" class="text-input" type="number" min="0" max="${target.cash}" step="50" value="${m.getCash || 0}" style="width:100%;margin-top:4px;"/></label>
              <label style="font-size:0.8rem;">Stocks (max ${target.stocks}):<input id="t-get-stocks" class="text-input" type="number" min="0" max="${target.stocks}" value="${m.getStocks || 0}" style="width:100%;margin-top:4px;"/></label>
              <label style="font-size:0.8rem;">Rentals (max ${target.rentals}):<input id="t-get-rentals" class="text-input" type="number" min="0" max="${target.rentals}" value="${m.getRentals || 0}" style="width:100%;margin-top:4px;"/></label>
            </div>
          </div>
          ${m.feedback ? `<div style="padding:10px;border-radius:10px;background:rgba(229,190,75,0.14);border:1px solid var(--border-gold);font-size:0.84rem;">${esc(m.feedback)}</div>` : ""}
          <div class="action-row">
            <button id="btn-send-trade" class="btn btn-primary">Send Trade Offer</button>
            ${m.counterCash !== undefined ? `<button id="btn-accept-counter" class="btn btn-emerald">Accept Counter (Give ${money(m.counterCash)} cash)</button>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "partner_n8n") {
    const ownedNodes = p.n8nNodes || [];
    const ownedDeals = p.partnerDeals || [];
    const wfPct = Math.round((n8nWorkflowMult(p) - 1) * 100);
    const shareInfo = partnerShareInfo(p);
    return `
      <div class="modal-backdrop">
        <div class="modal-card wide" role="dialog" aria-modal="true" aria-label="50/50 to 75% Virtual Product Partner Desk and n8n Workflow Lab">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <h2 style="margin:0;color:var(--gold-soft);">🤝 Family Marketing &amp; Sales Lab (35% → 75%!) &amp; ⚡ n8n Studio</h2>
              <div style="font-size:0.78rem;color:var(--text-muted);">100% Virtual Game Cash (Educational Simulator) · Tier: <strong style="color:#fde68a;">${esc(shareInfo.tier)}</strong> · Partner Income: <strong style="color:#86efac;">${money(partnerDealsIncome(p))}/mo</strong> · n8n Synergy: <strong style="color:#7dd3fc;">+${wfPct}%</strong></div>
            </div>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
            <img src="art/n8n-workflow-studio.jpg" alt="n8n Visual Business Automation Studio" class="card-art-banner" style="max-height:150px;object-fit:cover;"/>
            <img src="art/family-partner-ad-studio.jpg" alt="Family Night Marketing and Ad-Campaign Command Table" class="card-art-banner" style="max-height:150px;object-fit:cover;"/>
          </div>

          <div style="background:rgba(229,190,75,0.1);border:1px solid var(--border-gold);border-radius:10px;padding:8px 12px;font-size:0.78rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;">
            <span>🎓 <strong>Training Ladder (Virtual Cash):</strong> Start at <strong>35% Marketing Spend</strong> → Hit <strong>5 Virtual AI Node Sales</strong> or sell (Door-to-Door / Digital) to unlock <strong>50/50 Co-Op Ad Partner (+ contingent compute residual)</strong> and climb to <strong>75%</strong>!</span>
            <span style="color:#86efac;font-weight:700;">Current Split: ${shareInfo.pct}% You / ${100 - shareInfo.pct}% Operator</span>
          </div>

          <div style="background:rgba(6,16,31,0.78);border:1px solid rgba(56,189,248,0.45);border-radius:12px;padding:12px;display:grid;gap:10px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
              <strong style="color:#7dd3fc;font-size:0.94rem;">⚡ n8n-Style Visual Business Connector (${ownedNodes.length}/4 Nodes Wired · +${wfPct}% Synergy)</strong>
              <span class="pill">${ownedNodes.includes("n8n_guardrail") ? "🛡 Guardrail Active (Halves Runaway Bot Losses!)" : "⚠ Wire Guardrail Node to Block Runaway Bots"}</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;">
              ${N8N_WORKFLOW_NODES.map((nd) => {
                const wired = ownedNodes.includes(nd.id);
                const afford = p.cash >= nd.cost;
                return `
                  <div class="stock-card" style="border-color:${wired ? "#22c55e" : "var(--border-subtle)"};background:${wired ? "rgba(20,83,45,0.28)" : "rgba(16,37,68,0.55)"};">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <strong style="color:var(--gold-soft);font-size:0.84rem;">${nd.step}. ${nd.icon} ${esc(nd.title)}</strong>
                      <span class="pill" style="font-size:0.68rem;">${wired ? "✅ Wired" : money(nd.cost)}</span>
                    </div>
                    <div style="font-size:0.74rem;color:var(--text-muted);">${esc(nd.desc)}</div>
                    ${wired
                      ? `<div style="font-size:0.74rem;color:#86efac;font-weight:700;">Connected to workflow ──►</div>`
                      : `<button data-wire-n8n="${nd.id}" class="btn btn-sm btn-cyan" ${afford ? "" : "disabled"}>Wire Node (${money(nd.cost)})</button>`}
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <div style="display:grid;gap:8px;">
            <strong style="color:var(--gold-soft);font-size:0.94rem;">🤝 Virtual Product &amp; Ad-Sponsor Partnerships (Fund Ads, Zero Trucks to Run!)</strong>
            <div class="stock-grid">
              ${PRODUCT_PARTNER_DEALS.map((d) => {
                const count = ownedDeals.filter((x) => x.id === d.id).length;
                const afford = p.cash >= d.stake;
                const yourEarn = Math.round(d.grossMonthly * (shareInfo.pct / 100) * n8nWorkflowMult(p));
                return `
                  <div class="stock-card">
                    <img src="${d.art}" alt="${esc(d.title)}" style="width:100%;height:96px;object-fit:cover;border-radius:8px;"/>
                    <strong style="color:var(--gold-soft);">${esc(d.title)}</strong>
                    <div style="font-size:0.74rem;color:var(--text-muted);">${esc(d.desc)}</div>
                    <div style="font-size:0.75rem;color:#cbd5e1;">Gross: ${money(d.grossMonthly)}/mo · <strong style="color:#86efac;">Your ${shareInfo.pct}% Share: ${money(yourEarn)}/mo</strong></div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <span class="pill" style="font-size:0.7rem;">Owned: ${count}</span>
                      <button data-fund-partner="${d.id}" class="btn btn-sm btn-emerald" ${afford ? "" : "disabled"}>Fund Virtual Ad (${money(d.stake)})</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "mission") {
    return `
      <div class="modal-backdrop">
        <div class="modal-card wide" role="dialog" aria-modal="true" aria-label="Mission Statement and Contact Info">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <h2 style="margin:0;color:var(--gold-soft);">🌟 Mission Statement &amp; Contact Info</h2>
              <div style="font-size:0.78rem;color:var(--text-muted);">100% Free Educational Simulator · Zero Logins · Classroom &amp; Family Night Ready</div>
            </div>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>
          <img src="art/youth-future-builders.jpg" alt="Youth Overcoming Doomscrolling and Building with AI" class="card-art-banner" style="max-height:180px;object-fit:cover;"/>
          <div style="background:rgba(16,185,129,0.12);border:1px solid rgba(229,190,75,0.5);border-radius:12px;padding:14px 16px;display:grid;gap:8px;font-size:0.86rem;line-height:1.5;color:#e2e8f0;">
            <div><strong>Our Mission:</strong> Help <strong>inner-city and underprivileged kids</strong> overcome adversity, beat doomscrolling, and line up real careers and a bright future by learning practical AI, real personal finance &amp; balance-sheet economics, and modern technologies.</div>
            <div><strong>Real-World Technologies Featured:</strong> High-speed <strong>Fiber</strong>, <strong>Solar-Powered Air Conditioning</strong>, <strong>AI Nodes with solar batteries</strong>, <strong>$8,000 heat-pump rebates</strong>, and <strong>business tax write-offs &amp; depreciation</strong> (computers, &gt;6,000 lb heavy work trucks Sec. 179, and rentals — educational estimates only; always consult a licensed CPA), paired with <strong>Lower Bills AI</strong> programs helping families facing rising living costs.</div>
          </div>
          <div style="background:rgba(6,16,31,0.78);border:1px solid var(--border-gold);border-radius:12px;padding:12px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;font-size:0.84rem;">
            <div>
              <strong style="color:var(--gold-soft);">📬 Contact &amp; Community Programs:</strong><br/>
              Email: <a href="mailto:john@lowerbillsai.com" style="color:#7dd3fc;font-weight:700;">john@lowerbillsai.com</a> · Website: <a href="https://lowerbillsai.com" target="_blank" rel="noopener" style="color:#86efac;font-weight:700;">lowerbillsai.com</a>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="gallery.html" class="btn btn-sm btn-primary" style="text-decoration:none;">🎨 View All 28 Artworks</a>
              <button id="btn-open-ideas-from-lab" class="btn btn-sm">💡 Pitch an Idea</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "legacy") {
    const leg = computeLegacyTransition(p);
    const assign = getHeirAssignments(p);
    const unassigned = getUnassignedHeirs(p);
    const discMult = disciplineCatchupMult(p);
    const livePassive = passiveIncome(p, app.territories, app.market, app.players);
    return `
      <div class="modal-backdrop">
        <div class="modal-card wide" role="dialog" aria-modal="true" aria-label="Level 4-5 Generational Legacy and Heir Distribution">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <h2 style="margin:0;color:var(--gold-soft);">👨‍👩‍👧‍👦 You + Your Legacy · Deploy Your Grown Kids (L4–L5)</h2>
              <div style="font-size:0.78rem;color:var(--text-muted);">You stay in command as Founder—and every kid you raised through early sacrifice grows up to join your empire with your inherited Discipline Multiplier!</div>
            </div>
            <button id="btn-close-modal" class="btn btn-sm">Close</button>
          </div>
          <img src="art/youth-future-builders.jpg" alt="Next-Gen Heirs Inheriting Corp Kingdom" class="card-art-banner" style="max-height:160px;object-fit:cover;"/>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;background:rgba(6,16,31,0.75);padding:10px 12px;border-radius:10px;border:1px solid var(--border-gold);font-size:0.8rem;">
            <div>👨‍👩‍👧‍👦 <strong>Heirs Raised:</strong> ${esc(leg.heirLabel)} (${unassigned} unassigned)</div>
            <div>🔥 <strong>Discipline Multiplier:</strong> <strong>${discMult}x</strong> (laps + debt-free catch-up!)</div>
            <div>📈 <strong>Live Passive Income:</strong> <strong style="color:#86efac;">${money(livePassive)}/mo</strong></div>
            <div>🛡 <strong>Family Trust Shield:</strong> ${leg.hasTrust ? "100% Trust-Protected ($0 setup fee)" : money(leg.probateFee) + " setup fee (unlock AI Legal/Bookkeeper for $0)"}</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
            ${HEIR_ROLES.map((r) => {
              const cnt = assign[r.id] || 0;
              return `
                <div class="stock-card" style="border-color:${cnt > 0 ? "var(--gold)" : "var(--border-subtle)"};">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="color:var(--gold-soft);">${r.icon} ${esc(r.label)}</strong>
                    <span class="pill">${cnt} Assigned</span>
                  </div>
                  <div style="font-size:0.75rem;color:var(--text-muted);">${esc(r.desc)}</div>
                  <div style="display:flex;gap:6px;margin-top:4px;">
                    <button data-heir-add="${r.id}" class="btn btn-sm btn-emerald" ${unassigned <= 0 ? "disabled" : ""}>+ Assign Heir</button>
                    <button data-heir-rem="${r.id}" class="btn btn-sm" ${cnt <= 0 ? "disabled" : ""}>− Remove</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
          ${p.kids === 0 ? `<div style="font-size:0.78rem;color:#fde68a;">You had 0 kids in Levels 1–3, so a Community Foundation Trust (+2 squads) runs your Kingdom. Tip: Raising kids early costs monthly bills at first, then unlocks huge assignable Heir multipliers here!</div>` : ""}
          <div class="action-row">
            <button id="btn-close-legacy" class="btn btn-primary">⚔ Build Together (You + Your Legacy) →</button>
          </div>
        </div>
      </div>
    `;
  }

  if (app.modal.kind === "victory") {
    const w = app.players[app.modal.winnerIdx];
    return `
      <div class="modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="Victory">
          <div style="text-align:center;display:grid;gap:10px;justify-items:center;">
            <img src="gallery/10_central_corporate_ai_hq.jpg" alt="Central Corporate AI HQ Captured" class="card-art-banner"/>
            <h2 style="margin:0;color:var(--gold-soft);font-size:1.55rem;">👑 ${esc(w.name)} Captured the Central AI HQ!</h2>
            <div class="card-money" style="width:100%;">Passive Income: ${money(passiveIncome(w, app.territories, app.market, app.players))} a month · Expenses: ${money(totalExpenses(w, app.territories))} · Cash: ${money(w.cash)}</div>
            <div class="action-row">
              <button id="btn-new-game" class="btn btn-primary">Play Again</button>
              <button id="btn-close-modal" class="btn">Inspect Board</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  return "";
}

/* ---------- Screen Renderers ---------- */
function renderSetupScreen() {
  const saved = loadGame();
  return `
    <div class="setup-shell">
      <section class="hero-card">
        <div class="hero-banner">
          <div style="display:grid;gap:10px;">
            <img src="art/logo.jpg" alt="Corp Kingdom Logo" style="height:56px;width:fit-content;border-radius:10px;border:1px solid var(--border-gold);"/>
            <div class="pill" style="width:fit-content;">🎓 Youth &amp; School Program Edition · Beat Doomscrolling · 375 Cards · 5 Stages</div>
            <h1 class="hero-title">Corp Kingdom: Rise Above the Machine</h1>
            <p class="hero-desc">Built to help <strong>inner-city kids, students &amp; families overcome adversity and break free from doomscrolling</strong>—turning fear of AI into real-world skills! Learn personal finance, balance sheets, tax write-offs, skilled trades, <strong>AI Fleets &amp; 3D Housing</strong>, and build your <strong>Level 4 Family Legacy &amp; Level 5 Future Studio</strong>.</p>
            <div class="action-row" style="margin-top:4px;">
              <button id="btn-quickstart" class="btn btn-primary" style="min-height:48px;padding:0 20px;font-size:0.98rem;">▶ Quick Start (6 Players)</button>
              <button id="btn-hvac-story-start" class="btn btn-cyan" style="min-height:48px;padding:0 16px;font-size:0.95rem;">❄️ Play HVAC Story (Pretend Ads &amp; Paper Trades)</button>
              <button id="btn-setup-mission" class="btn btn-emerald" style="min-height:48px;">🌟 Mission &amp; Contact</button>
              <a href="gallery.html" class="btn" style="min-height:48px;text-decoration:none;">🎨 28-Art Gallery</a>
              ${saved ? `<button id="btn-resume" class="btn" style="min-height:48px;">↺ Resume Saved (Round ${saved.roundCount || 1})</button>` : ""}
              <button id="btn-setup-ideas" class="btn" style="min-height:48px;">💡 Suggest Card / Idea</button>
            </div>
          </div>
          <div class="hero-art-grid">
            <img src="art/board-4level-original.jpg" alt="Razor-Sharp 4-level board" class="hero-thumb tall"/>
            <img src="art/youth-future-builders.jpg" alt="Youth Overcoming Doomscrolling & Building with AI" class="hero-thumb"/>
            <img src="art/board-alt-fasttrack-spiral.jpg" alt="3D Spiral Tabletop Board Game" class="hero-thumb"/>
          </div>
        </div>

        <div style="display:grid;gap:6px;padding:10px 12px;border-radius:12px;background:rgba(6,16,31,0.68);border:1px solid var(--border-subtle);">
          <div style="font-size:0.78rem;color:var(--gold-soft);font-weight:700;">👤 Pick Your Character (6 Guys · 6 Girls — Each With a Real Personality &amp; Motto):</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${AVATARS.map((av) => `
              <button type="button" data-pick-hero="${av.id}" class="btn btn-sm ${app.chosenAvatarId === av.id ? "btn-primary" : ""}" style="gap:5px;padding:2px 9px;" title="${esc(av.archetype + ": " + av.trait)}">
                ${renderAvatarSvg(av.id, 20)} <span>${esc(av.label)}</span>
              </button>
            `).join("")}
          </div>
          ${(() => { const picked = getAvatarProfile(app.chosenAvatarId); return `<div style="font-size:0.76rem;color:#cbd5e1;"><strong>${esc(picked.label)} — ${esc(picked.archetype)}:</strong> ${esc(picked.trait)} <em style="color:#fde68a;">“${esc(picked.motto)}”</em></div>`; })()}
        </div>

        <div class="ring-preview-grid">
          <div class="ring-preview-box">
            <h3>Level 1 · The Grind</h3>
            <p>Inner octagon (16 spaces). First job, bills, side jobs with Helper Bots, +10% lap raises, and Get Married at $5,000/mo net cash flow (max 10 laps).</p>
          </div>
          <div class="ring-preview-box">
            <h3>Level 2 · Business Owner</h3>
            <p>Middle octagon (24 spaces). Launch Lawn, Roofing, Painting, HVAC, or Solar companies and unlock Suburban AI seats.</p>
          </div>
          <div class="ring-preview-box">
            <h3>Level 3 · Robot Empire</h3>
            <p>Outer octagon (32 spaces). Upgrade into Robot Painters, Grass Mowers, HVAC &amp; Solar Lifters while surviving 120 Robot Chaos cards.</p>
          </div>
          <div class="ring-preview-box" style="border-color:rgba(56,189,248,0.5);">
            <h3 style="color:#7dd3fc;">Level 4 · Family Legacy &amp; AI Expansion</h3>
            <p>You stay in command—and all the kids you raised in Levels 1–3 grow up to join your family legacy! Distribute each Heir's Discipline Multiplier across Stocks, Trades, Community Hubs &amp; Level 5.</p>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;border-top:1px solid rgba(255,255,255,0.08);padding-top:12px;">
          <div style="display:flex;flex-wrap:wrap;gap:7px;">
            <button data-sandbox="sandbox-grind" class="btn btn-sm">Sandbox 1: Grind</button>
            <button data-sandbox="sandbox-suburban" class="btn btn-sm">Sandbox 2: Business</button>
            <button data-sandbox="sandbox-corporate" class="btn btn-sm">Sandbox 3: Robot Empire</button>
            <button data-sandbox="sandbox-cyberwar" class="btn btn-sm btn-cyan">Sandbox 4: Family Legacy</button>
          </div>
          <button id="btn-toggle-custom" class="btn btn-sm">${app.showCustom ? "Hide Custom Setup" : "⚙ Custom Players & Avatars"}</button>
        </div>
      </section>

      ${app.showCustom ? `
        <section class="custom-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <h2 style="margin:0;color:var(--gold-soft);font-size:1.1rem;">Custom Players, Avatars & Starting Level</h2>
            <select id="setup-mode" class="text-input">
              <option value="full" ${app.mode === "full" ? "selected" : ""}>Full 4-Level Game</option>
              <option value="sandbox-grind" ${app.mode === "sandbox-grind" ? "selected" : ""}>Level 1: The Grind</option>
              <option value="sandbox-suburban" ${app.mode === "sandbox-suburban" ? "selected" : ""}>Level 2: Business Owner</option>
              <option value="sandbox-corporate" ${app.mode === "sandbox-corporate" ? "selected" : ""}>Level 3: Robot Empire</option>
              <option value="sandbox-cyberwar" ${app.mode === "sandbox-cyberwar" ? "selected" : ""}>Level 4: Family Legacy &amp; Expansion</option>
            </select>
          </div>
          <div style="display:grid;gap:8px;">
            ${app.setupPlayers.map((sp, i) => `
              <div class="seat-row">
                <input data-pname="${i}" class="text-input" value="${esc(sp.name)}" maxlength="20"/>
                <label class="toggle-pill"><input data-prival="${i}" type="checkbox" ${sp.rival ? "checked" : ""}/> AI Bot</label>
                <div class="avatar-strip">
                  ${AVATARS.map((av) => `<button type="button" data-pavatar="${i}:${av.id}" class="avatar-btn ${sp.avatarId === av.id ? "active" : ""}" title="${esc(av.label)}">${renderAvatarSvg(av.id, 26)}</button>`).join("")}
                </div>
              </div>
            `).join("")}
          </div>
          <div class="action-row">
            <button id="btn-add-seat" class="btn btn-sm" ${app.setupPlayers.length >= 6 ? "disabled" : ""}>+ Add Player</button>
            <button id="btn-rem-seat" class="btn btn-sm" ${app.setupPlayers.length <= 1 ? "disabled" : ""}>- Remove Player</button>
            <button id="btn-start-rolloff" class="btn btn-primary" style="margin-left:auto;">🎲 Roll for Jobs & Start</button>
          </div>
        </section>
      ` : ""}
    </div>
  `;
}

function renderRollOffScreen() {
  return `
    <div class="setup-shell">
      <section class="hero-card">
        <h2 style="margin:0;color:var(--gold-soft);">🎲 Job Roll-Off Results</h2>
        <p style="margin:0;color:var(--text-muted);">Highest roll gets the biggest paycheck — and the biggest bills (est.).</p>
        <div style="display:grid;gap:6px;padding:10px 12px;border-radius:12px;background:rgba(6,16,31,0.68);border:1px solid var(--border-subtle);">
          <div style="font-size:0.78rem;color:var(--gold-soft);font-weight:700;">👤 Pick Your Character (6 Guys · 6 Girls — Each With a Real Personality &amp; Motto):</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${AVATARS.map((av) => `
              <button type="button" data-pick-hero="${av.id}" class="btn btn-sm ${app.chosenAvatarId === av.id ? "btn-primary" : ""}" style="gap:5px;padding:2px 9px;" title="${esc(av.archetype + ": " + av.trait)}">
                ${renderAvatarSvg(av.id, 20)} <span>${esc(av.label)}</span>
              </button>
            `).join("")}
          </div>
          ${(() => { const picked = getAvatarProfile(app.chosenAvatarId); return `<div style="font-size:0.76rem;color:#cbd5e1;"><strong>${esc(picked.label)} — ${esc(picked.archetype)}:</strong> ${esc(picked.trait)} <em style="color:#fde68a;">“${esc(picked.motto)}”</em></div>`; })()}
        </div>

        <div class="ring-preview-grid">
          ${app.rolloffData.map((r) => `
            <div class="ring-preview-box">
              <div style="display:flex;align-items:center;gap:8px;">
                ${renderAvatarSvg(r.p.avatarId, 32)}
                <div><strong>${esc(r.p.name)}</strong><div style="font-size:0.76rem;color:var(--gold-soft);">Rolled ${DIE_FACES[r.roll]} (${r.roll})</div></div>
              </div>
              <strong style="color:var(--gold-soft);">${esc(r.job.title)}</strong>
              <div style="font-size:0.78rem;color:var(--text-muted);">Pay: ${money(r.job.takeHome)} a month · Debt: ${money(r.job.debt)}</div>
            </div>
          `).join("")}
        </div>
        <div class="action-row">
          <button id="btn-reroll-jobs" class="btn">🎲 Re-Roll</button>
          <button id="btn-confirm-rolloff" class="btn btn-primary">Start Game →</button>
        </div>
      </section>
    </div>
  `;
}

function renderPlayScreen() {
  const p = app.players[app.turn];
  const pass = passiveIncome(p, app.territories, app.market, app.players);
  const exp = totalExpenses(p, app.territories);
  const netCf = cashFlow(p, app.territories, app.market, app.players);
  const pct = p.ring === "grind"
    ? Math.min(100, Math.max(0, Math.round((netCf / 5000) * 100)))
    : Math.min(100, Math.round((pass / Math.max(1, exp)) * 100));
  const goalText = p.ring === "grind"
    ? `Level 1 Goal (${esc(p.name)}): ${money(netCf)} / $5,000/mo NET Cash Flow (${pct}%)`
    : `Goal (${esc(p.name)}): Passive ${money(pass)} of ${money(exp)} expenses (${pct}%)`;
  const ccAlert = p.creditCard > 1000;

  return `
    <header class="topbar">
      <div class="brand">
        <img src="art/logo.jpg" alt="Corp Kingdom" class="brand-logo"/>
        <div>
          <h1 class="brand-title">Corp Kingdom</h1>
          <div class="brand-sub">${esc(RING_LABELS[p.ring])}</div>
        </div>
      </div>

      <div class="goal-wrap">
        <div class="goal-row">
          <span><strong>${goalText}</strong></span>
          <span style="color:var(--gold-soft);font-weight:700;">Round ${app.roundCount || 1} · ${p.ring === "cyberwar" ? "🌟 Level 4" : "Lap " + (p.ringLaps + 1) + "/" + (p.ring === "grind" ? 10 : 2)}</span>
        </div>
        <div class="goal-bar-track"><div class="goal-bar-fill" style="width:${pct}%;"></div></div>
        ${ccAlert ? `<div class="cc-alert">⚠ Credit Card ${money(p.creditCard)} (${money(creditCardPayment(p))} a month) ${!p.rival && p.cash > 0 ? `<button id="top-pay-cc" class="btn btn-sm" style="min-height:22px;padding:0 8px;font-size:0.72rem;">Pay Down</button>` : ""}</div>` : ""}
      </div>

      <div class="top-controls">
        <label class="toggle-pill" title="Let all AI players run continuously without stopping"><input id="toggle-all-ai" type="checkbox" ${app.allAiAutoPlay ? "checked" : ""}/> 🤖 All-AI Auto-Play</label>
        <label class="toggle-pill"><input id="toggle-auditor" type="checkbox" ${app.auditorMode ? "checked" : ""}/> Auditor Math</label>
        <button id="btn-top-stocks" class="btn btn-sm btn-emerald">📈 Paper Stocks</button>
        <button id="btn-top-hvac-story" class="btn btn-sm btn-primary">❄️ HVAC Story</button>
        <button id="btn-top-partner" class="btn btn-sm btn-cyan">🤝 50/50 &amp; n8n</button>
        <button id="btn-top-arena" class="btn btn-sm btn-danger">🏟 Bot Arena</button>
        ${p.ring === "cyberwar" ? `<button id="btn-top-legacy" class="btn btn-sm btn-cyan">🕯 Heirs (${p.kids})</button>` : ""}
        <button id="btn-card-lab" class="btn btn-sm">🃏 Card Lab (375)</button>
        <button id="btn-top-mission" class="btn btn-sm btn-emerald">🌟 Mission &amp; Contact</button>
        <button id="btn-ideas" class="btn btn-sm btn-primary">💡 Pitch Idea</button>
        <button id="btn-ai-coach" class="btn btn-sm">🤖 Ask My AI</button>
        <button id="btn-reset-menu" class="btn btn-sm">Menu</button>
      </div>
    </header>

    <main class="game-layout">
      <div>
        <section class="panel" aria-label="4-Level Interactive Board">
          <div class="board-toolbar">
            <div class="tab-group" role="tablist">
              <button id="tab-illustrated" role="tab" aria-selected="${app.boardView === "illustrated"}" class="tab-btn ${app.boardView === "illustrated" ? "active" : ""}">🗺 Illustrated Map</button>
              <button id="tab-rings" role="tab" aria-selected="${app.boardView === "rings"}" class="tab-btn ${app.boardView === "rings" ? "active" : ""}">🎯 Cash-Flow Rings</button>
              <button id="tab-zoom" role="tab" aria-selected="${app.boardView === "zoom"}" class="tab-btn ${app.boardView === "zoom" ? "active" : ""}">🔍 5-Space Strip</button>
              <button id="tab-cyberwar" role="tab" aria-selected="${app.boardView === "cyberwar"}" class="tab-btn ${app.boardView === "cyberwar" ? "active" : ""}">🌟 L4 Family Legacy</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <label class="toggle-pill"><input id="toggle-autozoom" type="checkbox" ${app.autoZoomOnLand ? "checked" : ""}/> Auto-Zoom</label>
              <label class="toggle-pill"><input id="toggle-overlay" type="checkbox" ${app.cashFlowOverlay ? "checked" : ""}/> Overlay</label>
            </div>
          </div>

          ${app.boardView === "illustrated" ? renderIllustratedBoard() :
            app.boardView === "rings" ? renderCleanRingsBoard() :
            app.boardView === "zoom" ? renderZoomStrip() :
            renderCyberWarBoard()}
        </section>
        ${renderVirtualOffice()}
      </div>

      <div class="right-stack">
        ${renderLandingPanel()}
        ${renderExpenseSheet()}
        <section class="panel" aria-label="Game Activity Log">
          <strong style="color:var(--gold-soft);font-size:0.86rem;display:block;margin-bottom:7px;">Activity Log</strong>
          <div class="log-list">${app.log.map((line) => `<div class="log-item">${esc(line)}</div>`).join("")}</div>
        </section>
      </div>
    </main>
    ${renderModal()}
  `;
}

/* ---------- Root Render & Event Wiring ---------- */
function render() {
  const root = document.getElementById("app");
  if (!root) return;
  if (app.screen === "setup") root.innerHTML = renderSetupScreen() + renderModal();
  else if (app.screen === "rolloff") root.innerHTML = renderRollOffScreen() + renderModal();
  else root.innerHTML = renderPlayScreen();
  bindEvents();
}

function bindEvents() {
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener("click", fn); };

  on("btn-quickstart", () => quickStart("full"));
  on("btn-hvac-story-start", startHvacStoryMode);
  on("btn-resume", () => resumeSavedGame());
  on("btn-toggle-custom", () => { app.showCustom = !app.showCustom; render(); });
  on("btn-add-seat", () => {
    if (app.setupPlayers.length >= 6) return;
    const used = new Set(app.setupPlayers.map((p) => p.avatarId));
    const nextAv = AVATARS.find((a) => !used.has(a.id)) || AVATARS[0];
    app.setupPlayers.push({ name: "Player " + (app.setupPlayers.length + 1), rival: false, avatarId: nextAv.id });
    render();
  });
  on("btn-rem-seat", () => { if (app.setupPlayers.length > 1) { app.setupPlayers.pop(); render(); } });
  on("btn-start-rolloff", startCustomRollOff);
  on("btn-reroll-jobs", startCustomRollOff);
  on("btn-confirm-rolloff", confirmRollOffAndPlay);

  const modeSel = document.getElementById("setup-mode");
  if (modeSel) modeSel.addEventListener("change", (e) => { app.mode = e.target.value; });

  document.querySelectorAll("[data-pick-hero]").forEach((btn) => btn.addEventListener("click", () => {
    const id = btn.getAttribute("data-pick-hero");
    const av = AVATARS.find((a) => a.id === id);
    if (av) {
      app.chosenAvatarId = av.id;
      app.setupPlayers[0] = { ...app.setupPlayers[0], name: av.label, avatarId: av.id };
      render();
    }
  }));
  document.querySelectorAll("[data-sandbox]").forEach((btn) => btn.addEventListener("click", () => quickStart(btn.getAttribute("data-sandbox"))));
  document.querySelectorAll("[data-pname]").forEach((inp) => inp.addEventListener("input", (e) => { app.setupPlayers[Number(inp.getAttribute("data-pname"))].name = e.target.value; }));
  document.querySelectorAll("[data-prival]").forEach((chk) => chk.addEventListener("change", (e) => { app.setupPlayers[Number(chk.getAttribute("data-prival"))].rival = e.target.checked; }));
  document.querySelectorAll("[data-pavatar]").forEach((btn) => btn.addEventListener("click", () => {
    const [i, id] = btn.getAttribute("data-pavatar").split(":");
    app.setupPlayers[Number(i)].avatarId = id;
    render();
  }));

  // Play events
  on("center-die-btn", throwDie);
  on("btn-roll", throwDie);
  on("btn-flip-card", flipLandingCard);
  on("btn-extra-card", drawExtraOptionCard);
  on("btn-end-turn", endTurn);
  on("btn-buyout", buyoutLap);
  on("btn-pay-cc", () => { const p = app.players[app.turn]; payCreditCard(Math.min(p.cash, p.creditCard), app.turn); });
  on("top-pay-cc", () => { const p = app.players[app.turn]; payCreditCard(Math.min(p.cash, p.creditCard), app.turn); });
  on("btn-sheet-pay-cc", () => { const idx = app.inspectIdx; const p = app.players[idx]; if (p && !p.rival) payCreditCard(Math.min(p.cash, p.creditCard), idx); });
  on("btn-pay-loan", () => { const idx = app.inspectIdx; const p = app.players[idx]; if (p && !p.rival) payStudentLoan(Math.min(p.cash, p.studentLoan), idx); });

  on("tab-illustrated", () => { app.boardView = "illustrated"; render(); });
  on("tab-rings", () => { app.boardView = "rings"; render(); });
  on("tab-zoom", () => { app.boardView = "zoom"; render(); });
  on("tab-cyberwar", () => { app.boardView = "cyberwar"; render(); });
  on("btn-open-cyberwar", () => { app.boardView = "cyberwar"; render(); });
  on("btn-toggle-zoom-cam", () => { app.zoomedIn = !app.zoomedIn; render(); });
  on("btn-toggle-office", () => { app.showOffice = !app.showOffice; render(); });
  on("btn-toggle-office-3d", () => { app.office3D = !app.office3D; render(); });

  on("btn-stocks", () => { app.modal = { kind: "stocks", tab: "charts" }; render(); });
  on("btn-top-stocks", () => { app.modal = { kind: "stocks", tab: "charts" }; render(); });
  on("btn-hvac-story", () => { app.modal = { kind: "hvac_story" }; render(); });
  on("btn-top-hvac-story", () => { app.modal = { kind: "hvac_story" }; render(); });
  document.querySelectorAll("[data-hvac-channel]").forEach((btn) => btn.addEventListener("click", () => runHvacStoryAction("select_channel", btn.getAttribute("data-hvac-channel"))));
  on("btn-hvac-ch1", () => runHvacStoryAction("ch1_run_ad"));
  document.querySelectorAll("[data-hvac-paper]").forEach((btn) => btn.addEventListener("click", () => runHvacStoryAction("ch2_paper_trade", btn.getAttribute("data-hvac-paper"))));
  on("btn-hvac-ch3-ab", () => runHvacStoryAction("ch3_run_ab"));
  document.querySelectorAll("[data-hvac-ab-win]").forEach((btn) => btn.addEventListener("click", () => runHvacStoryAction("ch3_pick_winner", btn.getAttribute("data-hvac-ab-win"))));
  on("btn-hvac-ch4", () => runHvacStoryAction("ch4_deploy_bot"));
  on("btn-hvac-ch5", () => runHvacStoryAction("ch5_finish"));
  on("btn-arena", () => { app.modal = { kind: "arena", match: createArenaMatchup(), pickIdx: 0, stake: 200 }; render(); });
  on("btn-top-arena", () => { app.modal = { kind: "arena", match: createArenaMatchup(), pickIdx: 0, stake: 200 }; render(); });
  on("btn-arena-next", () => { if (app.modal && app.modal.kind === "arena") { app.modal.match = createArenaMatchup(); render(); } });
  on("btn-arena-fight", () => {
    if (!app.modal || app.modal.kind !== "arena") return;
    const p = app.players[app.turn];
    const stake = app.modal.stake || 200;
    if (!p || p.rival || p.cash < stake) return;
    const res = runArenaBout(app.modal.match, app.modal.pickIdx || 0, stake);
    app.modal.match.result = res;
    app.players[app.turn] = applyCashDelta(p, res.netDelta);
    addLog("🏟 Battle Bot Arena: " + res.summary);
    checkForWinAndRender();
  });
  document.querySelectorAll("[data-arena-pick]").forEach((btn) => btn.addEventListener("click", () => { if (app.modal) { app.modal.pickIdx = Number(btn.getAttribute("data-arena-pick")); render(); } }));
  document.querySelectorAll("[data-arena-stake]").forEach((btn) => btn.addEventListener("click", () => { if (app.modal) { app.modal.stake = Number(btn.getAttribute("data-arena-stake")); render(); } }));
  document.querySelectorAll("[data-buy-tower]").forEach((btn) => btn.addEventListener("click", () => {
    const p = app.players[app.turn];
    const tw = LEVEL5_NEON_TOWERS.find((x) => x.id === btn.getAttribute("data-buy-tower"));
    if (!p || !tw || p.rival || p.cash < tw.cost) return;
    const updated = applyCashDelta(p, -tw.cost);
    updated.businesses = [...updated.businesses, { id: tw.id + "_" + Date.now(), title: tw.title, monthly: tw.monthly, ring: "cyberwar", trade: "NeonTower" }];
    updated.warSquadsReserve += tw.squads;
    app.players[app.turn] = updated;
    addLog("🌆 " + updated.name + " acquired Level 5 " + tw.title + " (" + plainBuySummary(tw.cost, tw.monthly) + ") + " + tw.squads + " War Squads!");
    checkForWinAndRender();
  }));
  on("btn-greenlight-movie", () => {
    const p = app.players[app.turn];
    if (!p || p.rival || p.cash < 2500 || !app.modal) return;
    const pick = {
      protagonist: document.getElementById("mv-pro")?.value || "solar_rebel",
      antagonist: document.getElementById("mv-ant")?.value || "ai_monopoly",
      director: document.getElementById("mv-dir")?.value || "neon_auteur",
      act: document.getElementById("mv-act")?.value || "act_uprising",
    };
    app.modal.mvPro = pick.protagonist; app.modal.mvAnt = pick.antagonist; app.modal.mvDir = pick.director; app.modal.mvAct = pick.act;
    const res = evaluateMoviePitch(pick);
    app.modal.movieResult = res;
    const updated = applyCashDelta(p, res.openingBonus - 2500);
    updated.businesses = [...updated.businesses, { id: "mv_" + Date.now(), title: "AI Film: " + res.title, monthly: res.monthlyRoyalty, ring: "cyberwar", trade: "AIStudio" }];
    app.players[app.turn] = updated;
    addLog("🎬 " + updated.name + " produced AI Film \"" + res.title + "\" — " + res.summary);
    checkForWinAndRender();
  });
  on("btn-advance-market", advanceMarketReport);
  on("btn-robots", () => { app.modal = { kind: "robots" }; render(); });
  on("btn-company", () => { app.modal = { kind: "company" }; render(); });
  on("btn-partner-n8n", () => { app.modal = { kind: "partner_n8n" }; render(); });
  on("btn-top-partner", () => { app.modal = { kind: "partner_n8n" }; render(); });
  document.querySelectorAll("[data-wire-n8n]").forEach((btn) => btn.addEventListener("click", () => {
    const p = app.players[app.turn];
    const nd = N8N_WORKFLOW_NODES.find((x) => x.id === btn.getAttribute("data-wire-n8n"));
    if (!p || p.rival || !nd || p.cash < nd.cost || (p.n8nNodes || []).includes(nd.id)) return;
    const upd = applyCashDelta(p, -nd.cost);
    upd.n8nNodes = [...(upd.n8nNodes || []), nd.id];
    app.players[app.turn] = upd;
    addLog("⚡ " + upd.name + " wired n8n Workflow Node \"" + nd.title + "\" (" + money(nd.cost) + ") → Business & 50/50 Synergy is now +" + Math.round((n8nWorkflowMult(upd) - 1) * 100) + "%!");
    checkForWinAndRender();
  }));
  document.querySelectorAll("[data-fund-partner]").forEach((btn) => btn.addEventListener("click", () => {
    const p = app.players[app.turn];
    const d = PRODUCT_PARTNER_DEALS.find((x) => x.id === btn.getAttribute("data-fund-partner"));
    if (!p || p.rival || !d || p.cash < d.stake) return;
    const upd = applyCashDelta(p, -d.stake);
    upd.partnerDeals = [...(upd.partnerDeals || []), { id: d.id, title: d.title, grossMonthly: d.grossMonthly }];
    app.players[app.turn] = upd;
    const sh = partnerShareInfo(upd);
    const estEarn = Math.round(d.grossMonthly * (sh.pct / 100) * n8nWorkflowMult(upd));
    addLog("🤝 " + upd.name + " funded Virtual Product Partner \"" + d.title + "\" (" + money(d.stake) + ") — earns " + money(estEarn) + "/mo at your " + sh.pct + "% trained share!");
    checkForWinAndRender();
  }));
  on("btn-card-lab", () => { app.modal = { kind: "cardlab", deckTab: "life", query: "" }; render(); });
  on("btn-setup-mission", () => { app.modal = { kind: "mission" }; render(); });
  on("btn-top-mission", () => { app.modal = { kind: "mission" }; render(); });
  on("btn-ideas", () => { app.modal = { kind: "ideas", statusMsg: "" }; render(); });
  on("btn-setup-ideas", () => { app.modal = { kind: "ideas", statusMsg: "" }; render(); });
  on("btn-open-ideas-from-lab", () => { app.modal = { kind: "ideas", statusMsg: "" }; render(); });
  const ideaForm = document.getElementById("idea-form");
  if (ideaForm) {
    ideaForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = (document.getElementById("idea-title")?.value || "").trim();
      const desc = (document.getElementById("idea-desc")?.value || "").trim();
      if (!title || !desc) return;
      const item = {
        id: "IDEA-" + Date.now(),
        cat: document.getElementById("idea-cat")?.value || "New Card",
        level: document.getElementById("idea-level")?.value || "Whole Game",
        effect: (document.getElementById("idea-effect")?.value || "").trim(),
        title,
        desc,
        createdAt: new Date().toISOString(),
      };
      const list = [item, ...loadCommunityIdeas()];
      saveCommunityIdeas(list);
      app.modal = { kind: "ideas", statusMsg: "Saved \"" + title + "\"! Click Copy Formatted Forum Post to share it with the community." };
      render();
    });
  }
  on("btn-copy-ideas", () => {
    const list = loadCommunityIdeas();
    const body = list.length === 0
      ? "I just playtested Corp Kingdom (Youth Financial & AI Builder Game) — here's my idea:\n- Category:\n- Level:\n- Suggestion:"
      : "## Corp Kingdom Community Playtest Ideas\n" + list.map((it, i) => `${i + 1}. **[${it.cat} · ${it.level}] ${it.title}** — ${it.desc}${it.effect ? " (Effect: " + it.effect + ")" : ""}`).join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(body).then(() => { app.modal.statusMsg = "Copied formatted post to clipboard — paste straight into Reddit, BGG, or Discord!"; render(); }).catch(() => { app.modal.statusMsg = "Copy blocked by browser — use Download Ideas JSON instead."; render(); });
    } else {
      app.modal.statusMsg = "Use Download Ideas JSON to export your suggestions.";
      render();
    }
  });
  on("btn-download-ideas", () => {
    const blob = new Blob([JSON.stringify(loadCommunityIdeas(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "corpkingdom-community-ideas.json";
    a.click();
    app.modal.statusMsg = "Downloaded corpkingdom-community-ideas.json!";
    render();
  });
  on("btn-ai-coach", () => { app.modal = { kind: "coach" }; render(); });
  on("btn-trade", () => {
    const firstOther = app.players.findIndex((_, i) => i !== app.turn);
    app.modal = { kind: "trade", toIdx: firstOther >= 0 ? firstOther : 0, giveCash: 0, giveStocks: 0, giveRentals: 0, getCash: 0, getStocks: 0, getRentals: 0 };
    render();
  });
  on("btn-reset-menu", () => { clearTimers(); app.screen = "setup"; render(); });
  on("btn-new-game", () => { clearTimers(); clearGame(); app.modal = null; app.screen = "setup"; render(); });
  on("btn-close-modal", () => { app.modal = null; render(); });
  on("btn-close-legacy", () => { app.modal = null; render(); });
  on("btn-top-legacy", () => { app.modal = { kind: "legacy" }; render(); });
  document.querySelectorAll("[data-heir-add]").forEach((btn) => btn.addEventListener("click", () => {
    const p = app.players[app.turn];
    const roleId = btn.getAttribute("data-heir-add");
    if (!p || p.rival || getUnassignedHeirs(p) <= 0) return;
    const next = { ...getHeirAssignments(p) };
    next[roleId] = (next[roleId] || 0) + 1;
    const extraSquads = roleId === "war" ? 3 : 0;
    app.players[app.turn] = { ...p, heirAssignments: next, warSquadsReserve: (p.warSquadsReserve || 0) + extraSquads };
    addLog("🕯 " + p.name + " assigned a Next-Gen Heir to " + (HEIR_ROLES.find((x) => x.id === roleId)?.label || roleId) + "!");
    checkForWinAndRender();
  }));
  document.querySelectorAll("[data-heir-rem]").forEach((btn) => btn.addEventListener("click", () => {
    const p = app.players[app.turn];
    const roleId = btn.getAttribute("data-heir-rem");
    const next = { ...getHeirAssignments(p) };
    if (!p || p.rival || (next[roleId] || 0) <= 0) return;
    next[roleId] -= 1;
    const decSquads = roleId === "war" ? Math.min(3, p.warSquadsReserve || 0) : 0;
    app.players[app.turn] = { ...p, heirAssignments: next, warSquadsReserve: (p.warSquadsReserve || 0) - decSquads };
    persistState();
    render();
  }));

  // Cyber War buttons
  on("btn-enter-cyberwar", enterCyberWarNow);
  on("btn-buy-squads", buyWarSquads);
  document.querySelectorAll("[data-terr]").forEach((el) => el.addEventListener("click", () => { app.selectedTerritoryId = el.getAttribute("data-terr"); render(); }));
  document.querySelectorAll("[data-terr-jump]").forEach((el) => el.addEventListener("click", () => { app.selectedTerritoryId = el.getAttribute("data-terr-jump"); app.boardView = "cyberwar"; render(); }));
  document.querySelectorAll("[data-deploy]").forEach((el) => el.addEventListener("click", () => deploySquadToTerritory(el.getAttribute("data-deploy"))));
  document.querySelectorAll("[data-shield]").forEach((el) => el.addEventListener("click", () => fortifyTerritoryShield(el.getAttribute("data-shield"))));
  document.querySelectorAll("[data-attack]").forEach((el) => el.addEventListener("click", () => {
    const [fromId, toId] = el.getAttribute("data-attack").split(":");
    attackTerritory(fromId, toId);
  }));

  const ovChk = document.getElementById("toggle-overlay");
  if (ovChk) ovChk.addEventListener("change", (e) => { app.cashFlowOverlay = e.target.checked; render(); });
  const azChk = document.getElementById("toggle-autozoom");
  if (azChk) azChk.addEventListener("change", (e) => { app.autoZoomOnLand = e.target.checked; if (!e.target.checked) app.zoomedIn = false; render(); });
  const audChk = document.getElementById("toggle-auditor");
  if (audChk) audChk.addEventListener("change", (e) => { app.auditorMode = e.target.checked; persistState(); render(); });
  const allAiChk = document.getElementById("toggle-all-ai");
  if (allAiChk) allAiChk.addEventListener("change", (e) => {
    app.allAiAutoPlay = e.target.checked;
    addLog(app.allAiAutoPlay ? "🤖 All-AI Auto-Play ON — watching all AIs play continuously!" : "⏸ All-AI Auto-Play paused — back in manual control.");
    render();
    if (app.allAiAutoPlay) maybeRunBotTurn();
  });

  // Option 2: Interactive Hand Drag-and-Throw Dice Physics Tray
  const stage = document.getElementById("dice-hand-stage");
  const dieEl = document.getElementById("hand-die");
  const handEl = document.getElementById("hand-cursor");
  if (stage && dieEl && handEl && app.phase === "roll" && !app.players[app.turn]?.rival && app.winner === null) {
    let dragging = false;
    let x = 28, y = 16, vx = 0, vy = 0, lastX = 0, lastY = 0, lastT = 0, shaking = 0;
    const setPos = (nx, ny, rot = 0) => {
      const maxX = Math.max(40, stage.clientWidth - 56);
      const maxY = Math.max(20, stage.clientHeight - 54);
      x = Math.max(6, Math.min(maxX, nx));
      y = Math.max(4, Math.min(maxY, ny));
      dieEl.style.left = x + "px";
      dieEl.style.top = y + "px";
      dieEl.style.transform = "rotate(" + rot + "deg)";
      handEl.style.left = (x + 26) + "px";
      handEl.style.top = (y + 10) + "px";
    };
    const onDown = (e) => {
      if (app.phase !== "roll") return;
      dragging = true;
      shaking = 0;
      stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
      const r = stage.getBoundingClientRect();
      lastX = e.clientX - r.left;
      lastY = e.clientY - r.top;
      lastT = performance.now();
      handEl.innerHTML = renderDiceHandSvg("grabbed");
      dieEl.classList.add("grabbed");
      setPos(lastX - 24, lastY - 24, -10);
    };
    const onMove = (e) => {
      if (!dragging) return;
      const r = stage.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      const now = performance.now();
      const dt = Math.max(8, now - lastT);
      vx = ((cx - lastX) / dt) * 16;
      vy = ((cy - lastY) / dt) * 16;
      shaking += Math.hypot(cx - lastX, cy - lastY);
      lastX = cx; lastY = cy; lastT = now;
      if (shaking > 24) {
        dieEl.textContent = DIE_FACES[1 + Math.floor(Math.random() * 6)];
        shaking = 0;
      }
      setPos(cx - 24, cy - 24, Math.max(-28, Math.min(28, vx * 1.4)));
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      handEl.innerHTML = renderDiceHandSvg("ready");
      dieEl.classList.remove("grabbed");
      if (Math.hypot(vx, vy) < 6) { vx = 12 + Math.random() * 6; vy = (Math.random() - 0.5) * 10; }
      const finalRoll = 1 + Math.floor(Math.random() * 6);
      let angle = 0;
      let frames = 0;
      const maxX = Math.max(40, stage.clientWidth - 56);
      const maxY = Math.max(20, stage.clientHeight - 54);
      const stepPhys = () => {
        frames += 1;
        x += vx; y += vy;
        vx *= 0.90; vy *= 0.90;
        angle += (vx + vy) * 2.4;
        if (x < 6) { x = 6; vx = Math.abs(vx) * 0.78; }
        if (x > maxX) { x = maxX; vx = -Math.abs(vx) * 0.78; }
        if (y < 4) { y = 4; vy = Math.abs(vy) * 0.78; }
        if (y > maxY) { y = maxY; vy = -Math.abs(vy) * 0.78; }
        dieEl.style.left = x + "px";
        dieEl.style.top = y + "px";
        dieEl.style.transform = "rotate(" + Math.round(angle) + "deg)";
        if (frames % 3 === 0) dieEl.textContent = DIE_FACES[1 + Math.floor(Math.random() * 6)];
        if (frames < 24 && Math.hypot(vx, vy) > 0.7) {
          requestAnimationFrame(stepPhys);
        } else {
          dieEl.textContent = DIE_FACES[finalRoll];
          dieEl.style.transform = "rotate(0deg) scale(1.12)";
          setTimeout(() => throwDie(finalRoll), 140);
        }
      };
      requestAnimationFrame(stepPhys);
    };
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
  }
  const aiInvChk = document.getElementById("toggle-autoinvest");
  if (aiInvChk) aiInvChk.addEventListener("change", (e) => {
    const p = app.players[app.turn];
    if (p) { p.autoInvest = e.target.checked; addLog(p.name + (p.autoInvest ? " enabled AI Auto-Invest!" : " paused AI Auto-Invest.")); persistState(); render(); }
  });

  const audForm = document.getElementById("audit-form");
  if (audForm) audForm.addEventListener("submit", (e) => { e.preventDefault(); submitAuditAnswer(document.getElementById("audit-input")?.value || ""); });

  document.querySelectorAll("[data-act]").forEach((btn) => btn.addEventListener("click", () => applySpaceAction(btn.getAttribute("data-act"))));
  document.querySelectorAll("[data-inspect]").forEach((btn) => btn.addEventListener("click", () => { app.inspectIdx = Number(btn.getAttribute("data-inspect")); render(); }));
  document.querySelectorAll("[data-play-kept]").forEach((btn) => btn.addEventListener("click", () => playKeptCard(btn.getAttribute("data-play-kept"))));
  document.querySelectorAll("[data-start-co]").forEach((btn) => btn.addEventListener("click", () => startTradeCompany(btn.getAttribute("data-start-co"))));
  document.querySelectorAll("[data-buy-robot]").forEach((btn) => btn.addEventListener("click", () => buyRobotUpgrade(btn.getAttribute("data-buy-robot"), false)));
  document.querySelectorAll("[data-lease-robot]").forEach((btn) => btn.addEventListener("click", () => buyRobotUpgrade(btn.getAttribute("data-lease-robot"), true)));
  document.querySelectorAll("[data-upgrade-robot]").forEach((btn) => btn.addEventListener("click", () => upgradeOwnedRobot(btn.getAttribute("data-upgrade-robot"))));
  document.querySelectorAll("[data-buyout-robot]").forEach((btn) => btn.addEventListener("click", () => buyoutRobotLease(btn.getAttribute("data-buyout-robot"))));
  document.querySelectorAll("[data-desk-hub]").forEach((btn) => btn.addEventListener("click", () => activateOfficeDesk(btn.getAttribute("data-desk-hub"))));
  document.querySelectorAll("[data-stock-tab]").forEach((btn) => btn.addEventListener("click", () => { app.modal.tab = btn.getAttribute("data-stock-tab"); render(); }));
  document.querySelectorAll("[data-pred]").forEach((btn) => btn.addEventListener("click", () => {
    const [ticker, dir] = btn.getAttribute("data-pred").split(":");
    toggleStockPrediction(ticker, dir);
  }));
  document.querySelectorAll("[data-buy-stock]").forEach((btn) => btn.addEventListener("click", () => {
    const [ticker, qty] = btn.getAttribute("data-buy-stock").split(":");
    buyStockTicker(ticker, Number(qty));
  }));
  document.querySelectorAll("[data-sell-stock-one]").forEach((btn) => btn.addEventListener("click", () => sellStockTicker(btn.getAttribute("data-sell-stock-one"), 1)));
  document.querySelectorAll("[data-sell-stock]").forEach((btn) => btn.addEventListener("click", () => sellStockTicker(btn.getAttribute("data-sell-stock"), null)));

  // Card Lab controls
  document.querySelectorAll("[data-lab-tab]").forEach((btn) => btn.addEventListener("click", () => { app.modal.deckTab = btn.getAttribute("data-lab-tab"); render(); }));
  const labSearch = document.getElementById("lab-search");
  if (labSearch) {
    labSearch.addEventListener("input", (e) => {
      app.modal.query = e.target.value;
      render();
      const ref = document.getElementById("lab-search");
      if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
    });
  }

  // Trade modal
  const targetSel = document.getElementById("trade-target");
  if (targetSel) targetSel.addEventListener("change", (e) => { app.modal.toIdx = Number(e.target.value); app.modal.feedback = ""; delete app.modal.counterCash; render(); });
  on("btn-send-trade", () => {
    const m = app.modal;
    const giveCash = Math.max(0, Number(document.getElementById("t-give-cash")?.value || 0));
    const giveStocks = Math.max(0, Number(document.getElementById("t-give-stocks")?.value || 0));
    const giveRentals = Math.max(0, Number(document.getElementById("t-give-rentals")?.value || 0));
    const getCash = Math.max(0, Number(document.getElementById("t-get-cash")?.value || 0));
    const getStocks = Math.max(0, Number(document.getElementById("t-get-stocks")?.value || 0));
    const getRentals = Math.max(0, Number(document.getElementById("t-get-rentals")?.value || 0));
    Object.assign(m, { giveCash, giveStocks, giveRentals, getCash, getStocks, getRentals });
    const offer = { give: { cash: giveCash, stocks: giveStocks, rentals: giveRentals, keptCardIds: [] }, get: { cash: getCash, stocks: getStocks, rentals: getRentals, keptCardIds: [] } };
    const fromP = app.players[app.turn], toP = app.players[m.toIdx];
    if (toP.rival) {
      const res = evaluateTradeForBot(fromP, toP, offer);
      if (res.decision === "accept") executeTrade(app.turn, m.toIdx, offer);
      else if (res.decision === "counter") { m.feedback = res.message; m.counterCash = res.counterCash; render(); }
      else { m.feedback = res.message; delete m.counterCash; render(); }
    } else executeTrade(app.turn, m.toIdx, offer);
  });
  on("btn-accept-counter", () => {
    const m = app.modal;
    executeTrade(app.turn, m.toIdx, { give: { cash: m.counterCash, stocks: m.giveStocks || 0, rentals: m.giveRentals || 0, keptCardIds: [] }, get: { cash: m.getCash || 0, stocks: m.getStocks || 0, rentals: m.getRentals || 0, keptCardIds: [] } });
  });
}

window.addEventListener("keydown", (e) => {
  if (app.screen !== "play" || app.modal) return;
  const tag = (e.target && e.target.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (e.code === "Space" && app.phase === "roll" && !app.players[app.turn]?.rival) { e.preventDefault(); throwDie(); }
  else if (e.key === "Enter" && app.phase === "resolve" && app.prompt && !app.prompt.flipped && !app.players[app.turn]?.rival) { e.preventDefault(); flipLandingCard(); }
});

render();
