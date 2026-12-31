/**
 * Headless UI Controller Integration Test for Corp Kingdom (runs in macOS jsc)
 * Exercises ui.js end-to-end with a lightweight DOM stub (zero browser/memory overhead).
 */

function assert(cond, msg) {
  if (!cond) throw new Error("UI TEST FAILED: " + msg);
}
if (typeof print !== "function") globalThis.print = console.log;

const _store = {};
globalThis.localStorage = {
  getItem: (k) => (Object.prototype.hasOwnProperty.call(_store, k) ? _store[k] : null),
  setItem: (k, v) => { _store[k] = String(v); },
  removeItem: (k) => { delete _store[k]; },
};

const _rootEl = { innerHTML: "" };
globalThis.document = {
  getElementById: (id) => (id === "app" ? _rootEl : null),
  querySelectorAll: () => [],
};
globalThis.window = globalThis;
globalThis.window.addEventListener = () => {};
globalThis.window.matchMedia = () => ({ matches: true });
globalThis.setTimeout = () => 1;
globalThis.clearTimeout = () => {};
globalThis.CORPKINGDOM_DECKS = JSON.parse(readFile("corpkingdom-decks.json"));
globalThis.OFFICE_MIRROR = JSON.parse(readFile("office-mirror.json"));

load("engine.js");
load("ui.js");

// 1. Launch HVAC Story Mode & walk all 5 chapters
startHvacStoryMode();
assert(app.screen === "play", "Should enter play screen");
assert(app.players[0].jobId === "hvac", "Player 0 should be HVAC Installer");
assert(app.modal && app.modal.kind === "hvac_story", "HVAC Story modal should open automatically");
assert(_rootEl.innerHTML.includes("SIMULATION ONLY"), "HVAC modal must render SIMULATION ONLY banner");

// Ch. 1: Pretend Local Ad
runHvacStoryAction("select_channel", "search_emergency");
runHvacStoryAction("ch1_run_ad");
assert(app.hvacStory.chapterIdx === 1, "Chapter 1 should advance to chapterIdx 1");
assert(app.hvacStory.adRuns.length === 1 && app.hvacStory.adRuns[0].simulationOnly === true, "Ch1 pretend ad recorded");

// Ch. 2: Paper Trade SOLAC
runHvacStoryAction("ch2_paper_trade", "SOLAC");
assert(app.hvacStory.chapterIdx === 2, "Chapter 2 should advance to chapterIdx 2");
assert(app.players[0].portfolio.SOLAC && app.players[0].portfolio.SOLAC.shares >= 1, "Paper-trade shares bought");

// Ch. 3: Pretend A/B Split Test + Winner
runHvacStoryAction("ch3_run_ab");
assert(app.hvacStory.abTestResult && app.hvacStory.abTestResult.variants.length === 2, "A/B test simulated");
runHvacStoryAction("ch3_pick_winner", app.hvacStory.abTestResult.recommendedId);
assert(app.hvacStory.chapterIdx === 3, "Chapter 3 completed");
assert(app.players[0].partnerDeals.length === 1, "Virtual HVAC partner funnel unlocked");

// Ch. 4: Diagnostic Bot + Guardrail
runHvacStoryAction("ch4_deploy_bot");
assert(app.hvacStory.chapterIdx === 4, "Chapter 4 completed");
assert(countOwnedRobotModel(app.players[0], "bot_hvac_diag") === 1, "HVAC Diagnostic bot deployed");
assert(app.players[0].n8nNodes.includes("n8n_guardrail"), "Prompt guardrail wired");

// Ch. 5: Finale
runHvacStoryAction("ch5_finish");
assert(app.hvacStory.completed === true && app.hvacStory.chapterIdx === 5, "HVAC Story completed");
assert(app.players[0].businesses.some((b) => b.trade === "Solar HVAC"), "HVAC Grid Hero recurring business awarded");
print("PASS: UI HVAC Story full 5-chapter walkthrough (pretend ads & paper trades only)");

// 2. Verify 1-reveal-per-turn cap on Market Reports + Pick-3 round-wrap grading
app.modal = { kind: "stocks", tab: "charts" };
render();
assert(_rootEl.innerHTML.includes("Pretend Paper-Trading Exchange"), "Stocks modal renders pretend paper trading header");
const cycleBefore = app.market.cycleIdx;
advanceMarketReport();
assert(app.market.cycleIdx === cycleBefore + 1, "First manual reveal advances cycle");
advanceMarketReport();
assert(app.market.cycleIdx === cycleBefore + 1, "Second manual reveal on same turn MUST be blocked");
print("PASS: UI Market Report 1-reveal-per-turn cap enforced");

// 3. Verify Robot Hangar UI rendering, Lease Buyout & Mk II Upgrade
app.players[0].cash = 5000;
buyRobotUpgrade("bot_starter_helper", true);
const leasedBot = app.players[0].robotUpgrades.find((r) => r.modelId === "bot_starter_helper");
assert(leasedBot && leasedBot.leased === true, "Starter bot leased");
buyoutRobotLease(leasedBot.id);
const ownedBot = app.players[0].robotUpgrades.find((r) => r.id === leasedBot.id);
assert(ownedBot && ownedBot.leased === false, "Lease bought out");
upgradeOwnedRobot(ownedBot.id);
const mk2Bot = app.players[0].robotUpgrades.find((r) => r.id === ownedBot.id);
assert(mk2Bot && mk2Bot.level === 2, "Upgraded to Mk II");
app.modal = { kind: "robots" };
render();
assert(_rootEl.innerHTML.includes("Your Active Fleet"), "Robot Hangar renders Active Fleet panel");
print("PASS: UI Robot Hangar lease -> buyout -> Mk II upgrade flow");

// 4. Verify Saved Turn Persistence & Resume
app.phase = "resolve";
app.prompt = { kind: "bill", space: RING_SPACES.grind[7], flipped: true, auditPending: { starting: 1000, delta: -100, label: "Bill", onConfirmed: () => {} } };
persistState();
app.players = [];
app.hvacStory = createInitialHvacStory();
resumeSavedGame();
assert(app.players.length === 6, "All 6 players restored");
assert(app.hvacStory.completed === true, "Completed HVAC story restored");
assert(app.prompt && app.prompt.kind === "bill" && app.prompt.auditPending === null, "Mid-turn prompt restored cleanly without broken callback");
print("PASS: UI persistState + resumeSavedGame end-to-end round-trip");

print("\nALL 4 UI INTEGRATION FLOWS PASSED!");
