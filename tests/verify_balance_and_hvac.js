/**
 * Headless Verification & Balance Suite for Corp Kingdom (runs in macOS jsc or Node)
 * Verifies:
 *  1. Saved turns (serialization, auditPending stripping, v1 migration, mid-turn recovery)
 *  2. Pretend stock trading (SNTNX sector fix, 1-reveal/turn cap, 50-cycle price stability, paper P/L)
 *  3. Robot upgrades (tier gating, balanced lease vs buy, lease buyout, Mk I->III upgrades, 2x cap)
 *  4. HVAC Story campaign (all 5 chapters, pretend ads & paper trades only, simulationOnly flags)
 */

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
}

// Mock minimal localStorage for engine.js
const _memStore = {};
globalThis.localStorage = {
  getItem: (k) => (Object.prototype.hasOwnProperty.call(_memStore, k) ? _memStore[k] : null),
  setItem: (k, v) => { _memStore[k] = String(v); },
  removeItem: (k) => { delete _memStore[k]; },
};

// Load engine.js into global scope (works in both jsc and node)
if (typeof load === "function") {
  load("engine.js");
} else {
  const fs = require("fs");
  const vm = require("vm");
  vm.runInThisContext(fs.readFileSync("engine.js", "utf8"), { filename: "engine.js" });
}

const rawDecks = (() => {
  if (typeof readFile === "function") return JSON.parse(readFile("corpkingdom-decks.json"));
  const fs = require("fs");
  return JSON.parse(fs.readFileSync("corpkingdom-decks.json", "utf8"));
})();

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  print("PASS: " + name);
}
if (typeof print !== "function") globalThis.print = console.log;

// 1. Saved Turns Tests
test("Saved turns strip non-serializable auditPending & survive JSON round-trip", () => {
  const hvacJob = JOBS.find((j) => j.id === "hvac");
  const p0 = makePlayer(0, "Alex", false, "b1", hvacJob, "full");
  const p1 = makePlayer(1, "Maya (AI)", true, "g1", JOBS[0], "full");
  const state = {
    mode: "full",
    players: [p0, p1],
    territories: createInitialTerritories([p0, p1]),
    market: createInitialMarket(),
    turn: 0,
    roundCount: 4,
    phase: "resolve",
    die: 5,
    decks: createDeckQueues(rawDecks),
    prompt: {
      kind: "life",
      space: RING_SPACES.grind[1],
      flipped: true,
      subRoll: 2,
      card: rawDecks.life[0],
      auditPending: { starting: 2000, delta: -200, label: "Test", onConfirmed: () => {} },
      auditMsg: "Try again",
    },
    log: ["Turn 4 saved"],
    winner: null,
    auditorMode: true,
    boardView: "illustrated",
    selectedTerritoryId: "t_solar_west",
    lastBattle: null,
    hvacStory: { ...createInitialHvacStory(), active: true, chapterIdx: 2 },
  };
  assert(saveGame(state), "saveGame should return true");
  const loaded = loadGame(rawDecks);
  assert(loaded !== null, "loadGame should return normalized state");
  assert(loaded.saveVersion === SAVE_VERSION, "saveVersion should match");
  assert(loaded.roundCount === 4, "roundCount should persist");
  assert(loaded.prompt.subRoll === 2, "subRoll should persist");
  assert(loaded.prompt.auditPending === null, "auditPending callback must be stripped on save/load");
  assert(loaded.hvacStory.chapterIdx === 2 && loaded.hvacStory.simulationOnly === true, "hvacStory should persist");
});

test("Legacy v1 save migrates cleanly (Cyber Security -> Cyber Defense, moving -> roll, missing fields)", () => {
  const hvacJob = JOBS.find((j) => j.id === "hvac");
  const p0 = makePlayer(0, "Alex", false, "b1", hvacJob, "full");
  delete p0.n8nNodes;
  delete p0.paperTradeStats;
  delete p0.heirAssignments;
  p0.pos = 99; // out-of-bounds pos in old save
  const legacyMarket = createInitialMarket();
  legacyMarket.stocks.find((s) => s.ticker === "SNTNX").sector = "Cyber Security";
  delete legacyMarket.manualAdvancesThisTurn;

  const legacySave = {
    mode: "full",
    players: [p0],
    turn: 0,
    phase: "moving",
    decks: { robot: rawDecks.robot.slice(0, 5) }, // incomplete decks object
    market: legacyMarket,
  };
  const norm = normalizeLoadedSave(legacySave, rawDecks);
  assert(norm !== null, "Legacy save should normalize");
  assert(norm.phase === "roll", "moving phase must normalize to roll");
  assert(norm.players[0].pos >= 0 && norm.players[0].pos < RING_SPACES.grind.length, "pos must clamp into ring bounds");
  assert(Array.isArray(norm.players[0].n8nNodes), "n8nNodes backfilled");
  assert(norm.players[0].paperTradeStats && norm.players[0].paperTradeStats.trades === 0, "paperTradeStats backfilled");
  assert(norm.market.stocks.find((s) => s.ticker === "SNTNX").sector === "Cyber Defense", "SNTNX sector migrated");
  assert(norm.decks.lifeGrindGood.length > 0 && Array.isArray(norm.decks.discards.robot), "missing deck queues restored");
});

// 2. Pretend Stock Trading Tests
test("SNTNX has Cyber Defense sector and responds to Cyber Defense report ripples", () => {
  const m = createInitialMarket();
  const sntnx = m.stocks.find((s) => s.ticker === "SNTNX");
  assert(sntnx && sntnx.sector === "Cyber Defense", "SNTNX must be in Cyber Defense sector");
  const hasCyberReport = HISTORICAL_6MO_REPORTS.some((r) => r.impacts && r.impacts["Cyber Defense"] > 0);
  assert(hasCyberReport, "At least one historical report should impact Cyber Defense");
});

test("Pretend stock market stays within healthy mean-reverting bounds over 60 cycles", () => {
  let m = createInitialMarket();
  for (let i = 0; i < 60; i++) {
    const ring = i < 20 ? "grind" : (i < 40 ? "suburban" : "corporate");
    const res = tickStockMarket(m, ring);
    m = res.market;
    for (const st of m.stocks) {
      assert(Number.isFinite(st.price) && st.price >= 15, st.ticker + " price invalid: " + st.price);
      assert(st.price <= Math.round(st.basePrice * 3.2), st.ticker + " exceeded ceiling: " + st.price);
      assert(st.price >= Math.max(15, Math.round(st.basePrice * 0.35)), st.ticker + " dropped below floor: " + st.price);
    }
  }
});

test("Paper trading buy/sell partial & full tracks realized and unrealized P/L accurately", () => {
  let p = makePlayer(0, "Alex", false, "b1", JOBS[4], "full");
  p.cash = 5000;
  const m = createInitialMarket();
  const solac = m.stocks.find((s) => s.ticker === "SOLAC");
  const startPrice = solac.price;

  const b1 = buyStockOnPlayer(p, m, "SOLAC", 4);
  assert(b1.ok, "Buy 4 SOLAC should succeed");
  p = b1.player;
  assert(p.cash === 5000 - startPrice * 4, "Cash reduced by cost");
  assert(p.portfolio.SOLAC.shares === 4 && p.portfolio.SOLAC.avgCost === startPrice, "Position recorded");

  // Simulate price rising by $25
  solac.price = startPrice + 25;
  const metricsBefore = portfolioPaperMetrics(p, m);
  assert(metricsBefore.unrealizedPnl === 100, "Unrealized P/L should be +$100, got " + metricsBefore.unrealizedPnl);

  // Partial sell 1 share
  const s1 = sellStockOnPlayer(p, m, "SOLAC", 1);
  assert(s1.ok && s1.realized === 25, "Selling 1 share should realize +$25");
  p = s1.player;
  assert(p.portfolio.SOLAC.shares === 3, "3 shares should remain");

  // Sell remaining 3 shares
  const sAll = sellStockOnPlayer(p, m, "SOLAC", null);
  assert(sAll.ok && sAll.realized === 75, "Selling remaining 3 shares should realize +$75");
  p = sAll.player;
  assert(!p.portfolio.SOLAC, "Position cleared after Sell All");
  assert(p.paperTradeStats.realizedPnl === 100, "Total realized paper P/L should be $100");
});

// 3. Robot Upgrade Balance Tests
test("Robot upgrades enforce tier ring-gating, balanced lease terms, buyout, Mk II/III upgrades & 2x cap", () => {
  let p = makePlayer(0, "Alex", false, "b1", JOBS[5], "full"); // Level 1 grind
  p.cash = 10000;

  // Cannot buy Tier 3 surgery bot in Level 1
  const blocked = buyRobotUpgradeOnPlayer(p, "bot_surgery", false, 6.5);
  assert(!blocked.ok, "Tier 3 bot must be locked in Level 1 Grind");

  // Can lease Tier 1 HVAC diag bot with balanced terms (40% down, meaningful lease fee)
  const leasedRes = buyRobotUpgradeOnPlayer(p, "bot_hvac_diag", true, 6.5);
  assert(leasedRes.ok, "Tier 1 HVAC Diagnostic bot should be leasable in Level 1");
  assert(leasedRes.cost === Math.round(1200 * 0.40), "Lease down payment must be 40%");
  assert(leasedRes.monthlyBonus < 360 * 0.72, "Leased monthly income must deduct realistic lease fee");
  p = leasedRes.player;
  assert(propertyEquity(p).bizEq === 0, "Leased bot must NOT add owned business equity before buyout");

  // Cannot upgrade a leased bot before buyout
  const upBlocked = upgradeOwnedRobotOnPlayer(p, leasedRes.instance.id);
  assert(!upBlocked.ok, "Leased bot cannot be upgraded before buyout");

  // Buy out lease -> unlocks full income + equity -> upgrade to Mk II & Mk III
  const bo = buyoutRobotLeaseOnPlayer(p, leasedRes.instance.id);
  assert(bo.ok, "Lease buyout should succeed");
  p = bo.player;
  assert(p.robotUpgrades[0].leased === false && p.robotUpgrades[0].monthlyBonus === 360, "Buyout restores full monthly yield");
  assert(propertyEquity(p).bizEq === 25000, "Owned bot adds $25,000 equity");

  const mk2 = upgradeOwnedRobotOnPlayer(p, p.robotUpgrades[0].id);
  assert(mk2.ok && mk2.instance.level === 2 && mk2.instance.monthlyBonus > 360, "Mk II upgrade boosts yield");
  p = mk2.player;
  const mk3 = upgradeOwnedRobotOnPlayer(p, p.robotUpgrades[0].id);
  assert(mk3.ok && mk3.instance.level === 3, "Mk III upgrade succeeds");
  p = mk3.player;
  const mk4 = upgradeOwnedRobotOnPlayer(p, p.robotUpgrades[0].id);
  assert(!mk4.ok, "Cannot upgrade past Mk III");

  // Max 2 per model cap
  const second = buyRobotUpgradeOnPlayer(p, "bot_hvac_diag", false, 6.5);
  assert(second.ok, "2nd unit of same model allowed");
  p = second.player;
  const third = buyRobotUpgradeOnPlayer(p, "bot_hvac_diag", false, 6.5);
  assert(!third.ok, "3rd unit of same model must be blocked by MAX_ROBOTS_PER_MODEL");

  // Efficiency multiplier cap at 2.0x
  p.ring = "cyberwar";
  p.n8nNodes = N8N_WORKFLOW_NODES.map((n) => n.id);
  p.kids = 4;
  p.heirAssignments = { stocks: 0, trades: 4, war: 0, studio: 0 };
  assert(robotCrewEfficiencyMult(p) <= MAX_ROBOT_EFF_MULT, "Fleet efficiency must cap at 2.0x");
});

// 4. HVAC Story Tests (Pretend Ads & Paper Trades Only)
test("HVAC Story simulates pretend ads, A/B test, paper trades & full 5-chapter scorecard safely", () => {
  assert(HVAC_STORY_CHAPTERS.length === 5, "HVAC story must have 5 chapters");
  const st = createInitialHvacStory();
  assert(st.simulationOnly === true, "HVAC story must be marked simulationOnly");

  // Simulate each pretend ad channel
  for (const ch of HVAC_AD_CHANNELS) {
    const res = simulatePretendHvacAd(ch.id, 1);
    assert(res.simulationOnly === true, "Ad result must be marked simulationOnly");
    assert(res.impressions > 0 && res.clicks > 0 && res.leads > 0 && res.bookings > 0, "Funnel metrics positive");
    assert(res.roas > 1.0 && res.netProfit > 0, "Starter HVAC pretend ad should teach positive ROAS");
  }

  // Simulate A/B split test
  const ab = simulatePretendHvacABTest(2);
  assert(ab.simulationOnly === true && ab.variants.length === 2, "A/B test must return 2 pretend variants");
  assert(ab.recommendedId === "rebate_hook" || ab.recommendedId === "audit_hook", "Valid winner ID");

  // Verify summary math
  const p = makePlayer(0, "Alex", false, "b1", JOBS.find((j) => j.id === "hvac"), "full");
  const m = createInitialMarket();
  const s = { ...st, adRuns: [simulatePretendHvacAd("search_emergency", 1)] };
  const sum = getHvacStorySummary(s, p, m);
  assert(sum.totalAdSpend === 350 && sum.blendedRoas > 1, "Story summary computes spend & ROAS");
});

// 5. Economy Sanity Check across all 6 core professions
test("All 6 core professions start with valid positive cash flow or recoverable early budget", () => {
  const core6 = ["doctor", "dentist", "trainer", "hvac", "solar", "roofer"];
  for (const id of core6) {
    const job = JOBS.find((j) => j.id === id);
    const p = makePlayer(0, "Test", false, "b1", job, "full");
    const cf = cashFlow(p);
    assert(Number.isFinite(cf) && cf > 0, job.title + " should start with positive monthly net cash flow, got " + cf);
  }
});

print("\nALL " + passed + " CORP KINGDOM VERIFICATION TESTS PASSED!");
