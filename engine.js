/**
 * Corp Kingdom — 4-Level Illustrated Hybrid Engine (Pure Logic, Zero DOM)
 *
 * Level 1: The Grind (Inner Octagon, 16 spaces) — Helper Bot Tier 1
 * Level 2: Business Owner (Middle Octagon, 24 spaces) — Trade Companies & Worker Bots Tier 2
 * Level 3: Dealmaker / Robot-Run Empire (Outer Octagon, 32 spaces) — Robot Painters, Mowers, HVAC & Solar Crews Tier 3
 * Level 4: Empire vs The Machine (Risk-Style Cyber War Territory Map) — 10 Territories, Battle-Die Combat, Cyber Shields Tier 4
 */

const SAVE_KEY = "corp_kingdom_4level_save";
const SAVE_VERSION = 2;
const MAX_KEPT_CARDS = 3;
const MAX_ROBOTS_PER_MODEL = 2;
const MAX_ROBOT_EFF_MULT = 2.0;
const MAX_MANUAL_MARKET_ADVANCES_PER_TURN = 1;
const RING_ORDER = { grind: 0, suburban: 1, corporate: 2, cyberwar: 3 };

const AVATARS = [
  { id: "b1", label: "Alex", kind: "boy", skin: "#f1c27d", hair: "#5a3825", style: "short", shirt: "#4fc3f7", archetype: "Steady Builder", trait: "Calm under pressure; turns small daily habits into real momentum.", motto: "Show up every day—especially when nobody's clapping." },
  { id: "b2", label: "Marcus", kind: "boy", skin: "#8d5524", hair: "#1b1b1b", style: "buzz", shirt: "#d4af37", archetype: "Street-Smart Strategist", trait: "Reads people and numbers fast; protects family peace before chasing flash.", motto: "Own the asset, don't rent the image." },
  { id: "b3", label: "Devon", kind: "boy", skin: "#c68642", hair: "#2b1d14", style: "curly", shirt: "#66bb6a", glasses: true, archetype: "Curious Tinkerer", trait: "Takes machines apart to see how the world works and solves hard problems for neighbors.", motto: "Every broken thing is a lesson waiting to be fixed." },
  { id: "b4", label: "Tyler", kind: "boy", skin: "#ffdbac", hair: "#e6c35c", style: "spiky", shirt: "#ef5350", archetype: "High-Energy Hustler", trait: "Moves fast, rallies a crew, and learns to check the math before jumping.", motto: "Speed wins the start; patience wins the finish." },
  { id: "b5", label: "Liam", kind: "boy", skin: "#f5d0b0", hair: "#b5502b", style: "sidePart", shirt: "#ba68c8", archetype: "Quiet Craftsperson", trait: "Takes deep pride in honest hands-on work you can point to on any street.", motto: "Build it right once and your name carries you." },
  { id: "b6", label: "Jordan", kind: "boy", skin: "#5c3a21", hair: "#141414", style: "afro", shirt: "#ffb74d", archetype: "Community Connector", trait: "Knows everyone on the block and turns neighbors into lifelong partners.", motto: "Real wealth is who you lift up beside you." },
  { id: "g1", label: "Maya", kind: "girl", skin: "#e0ac69", hair: "#141414", style: "long", shirt: "#ef5350", archetype: "Fearless Founder", trait: "Figured things out from scratch and turns every setback into a concrete plan.", motto: "Adversity taught me how to build, not how to quit." },
  { id: "g2", label: "Chloe", kind: "girl", skin: "#ffdbac", hair: "#6b4226", style: "ponytail", shirt: "#4fc3f7", archetype: "Calm Planner", trait: "Tracks every dollar, guards her safety net, and keeps everyone steady in storms.", motto: "Peace of mind beats flexing every single time." },
  { id: "g3", label: "Zoe", kind: "girl", skin: "#8d5524", hair: "#2b1d14", style: "bun", shirt: "#d4af37", glasses: true, archetype: "Systems Thinker", trait: "Spots patterns in energy, tech, and budgets that everyone else scrolls right past.", motto: "Don't just use the machine—learn to steer it." },
  { id: "g4", label: "Hannah", kind: "girl", skin: "#f5d0b0", hair: "#e6c35c", style: "bob", shirt: "#66bb6a", archetype: "Heart-First Leader", trait: "Cares deeply about family, health, and helping households cut rising living costs.", motto: "Take care of people first and the business follows." },
  { id: "g5", label: "Nia", kind: "girl", skin: "#5c3a21", hair: "#1b1b1b", style: "braids", shirt: "#ba68c8", archetype: "Creative Storyteller", trait: "Turns real trades and life lessons into stories that make people look up from screens.", motto: "Your story is bigger than any feed." },
  { id: "g6", label: "Ruby", kind: "girl", skin: "#f1c27d", hair: "#b5502b", style: "curlyLong", shirt: "#ffb74d", archetype: "Resilient Optimist", trait: "Breathes through tough breaks, learns the lesson, and shows up stronger next round.", motto: "A rough Tuesday doesn't cancel a great life." },
];

function getAvatarProfile(avatarId) {
  return AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
}

function buildLifeCardStory(player, card, subRoll = null) {
  const av = getAvatarProfile(player && player.avatarId);
  const name = (player && player.name) || av.label;
  const job = (player && player.jobTitle) || "Builder";
  const txt = (((card && card.title) || "") + " " + ((card && card.text) || "")).toLowerCase();
  const isTough = card && !card.freeStock && !card.keep && ((card.cash || 0) < 0 || (card.monthly || 0) < 0);

  let vignette = "";
  let lifeTakeaway = "";
  if (card && card.freeStock) {
    vignette = `${name} (${av.archetype}) caught a rare lucky break after weeks of quiet work as a ${job}. Instead of blowing the windfall on impulse buys, ${name} put it straight into ownership.`;
    lifeTakeaway = "What life is really about: luck visits people who stay in the game—and discipline decides whether it lasts.";
  } else if (/baby|child|kid|family|parent|roommate|wedding|neighbor/.test(txt)) {
    vignette = `Real life isn't just spreadsheets for ${name} (${av.archetype}). Moments like "${card.title}" remind a ${job} that home, neighbors, and family responsibilities reshape your budget—and give your work its real why.`;
    lifeTakeaway = "What life is really about: money is a tool to show up for the people you love, not the scorecard itself.";
  } else if (/screen|phone|doomscroll|scroll|social|app|laptop|internet/.test(txt)) {
    vignette = `When "${card.title}" hit mid-week, ${name} (${av.archetype}) stepped back, looked up from the glass screen, and noticed the real world waiting right outside.`;
    lifeTakeaway = "What life is really about: every hour you reclaim from endless scrolling is an hour you can put into real skills, real people, and real freedom.";
  } else if (isTough) {
    vignette = `Life threw a real curveball at ${name} (${av.archetype}): "${card.title}." Even when you're working hard as a ${job}, surprise hits happen on random Tuesdays. ${name} took a breath, checked the numbers, and kept moving.`;
    lifeTakeaway = "What life is really about: everyone takes hits—an emergency fund and steady character turn a crisis into a speed bump.";
  } else {
    vignette = `Showing up consistently as a ${job} paid off for ${name} (${av.archetype}) with "${card.title}." Nobody sees the quiet mornings, but those small honest choices stack up over time.`;
    lifeTakeaway = "What life is really about: trust, reliability, and helping others open doors that shortcuts never will.";
  }
  return {
    characterTag: `${av.label} · ${av.archetype}`,
    motto: av.motto,
    vignette,
    lifeTakeaway,
  };
}

const JOBS = [
  { id: "dentist", title: "Dentist (new grad)", takeHome: 9000, debt: 340000, rent: 1700, car: 500, phone: 80, living: 950, creditCard: 3000, lossMult: 4, aiRisk: false, debtFreeStockBonus: 0.20, perkLabel: "Pay off student debt to unlock 1.2x Discipline Stock Multiplier (+20%)" },
  { id: "doctor", title: "Doctor (attending)", takeHome: 9500, debt: 380000, rent: 1850, car: 520, phone: 80, living: 1000, creditCard: 3200, lossMult: 4, aiRisk: false, debtFreeStockBonus: 0.20, perkLabel: "Pay off student debt to unlock 1.2x Discipline Stock Multiplier (+20%)" },
  { id: "cs_major", title: "Computer Science Major", takeHome: 7500, debt: 80000, rent: 1600, car: 420, phone: 80, living: 850, creditCard: 2200, lossMult: 3, aiRisk: true, debtFreeStockBonus: 0, perkLabel: "AI Disruption Risk on Level 2 (must pivot career)" },
  { id: "accountant", title: "Accountant", takeHome: 6200, debt: 65000, rent: 1450, car: 380, phone: 75, living: 800, creditCard: 1800, lossMult: 3, aiRisk: true, debtFreeStockBonus: 0, perkLabel: "AI Disruption Risk on Level 2 (must pivot career)" },
  { id: "solar", title: "Solar Salesman", takeHome: 4500, debt: 0, rent: 1300, car: 450, phone: 90, living: 700, creditCard: 2500, lossMult: 2, aiRisk: false, debtFreeStockBonus: 0, perkLabel: "Zero Student Debt · Fast-track to Solar + AI Compute Nodes" },
  { id: "hvac", title: "HVAC Installer", takeHome: 3900, debt: 14000, rent: 1250, car: 450, phone: 70, living: 700, creditCard: 1500, lossMult: 2, aiRisk: false, debtFreeStockBonus: 0, perkLabel: "Fast-track to Solar-Powered AC + $8k Heat Pump Rebates" },
  { id: "roofer", title: "Roofer", takeHome: 3500, debt: 2000, rent: 1200, car: 400, phone: 70, living: 650, creditCard: 1200, lossMult: 2, aiRisk: false, debtFreeStockBonus: 0, perkLabel: "Fast-track to Integrated Solar-Roofing + Roofing Robots" },
  { id: "trainer", title: "Fitness Coach · AI Ad Agency", takeHome: 2900, debt: 3000, rent: 1050, car: 250, phone: 60, living: 550, creditCard: 800, lossMult: 1, aiRisk: false, debtFreeStockBonus: 0, baseStockMult: 0.75, extraCardDraw: true, isInfluencer: true, perkLabel: "0.75x Stocks (less patience) · EXTRA CARD DRAW option + 10% AI Lead-Gen Affiliate on rivals!" },
];

const PIVOT_JOBS = [
  { id: "ai_ops_mgr", title: "AI Systems Operator", takeHome: 5600, lossMult: 2 },
  { id: "solar_pivot", title: "Solar Energy Consultant", takeHome: 5100, lossMult: 2 },
  { id: "hvac_pivot", title: "HVAC Controls Tech", takeHome: 4800, lossMult: 2 },
];

const TECH_STOCKS_BASE = [
  { ticker: "SP500", name: "S&P 500 Index ETF", sector: "Index ETF", price: 590, dividend: 22, vol: 0.06, link: "Tracks broad U.S. market stability" },
  { ticker: "NVIDX", name: "Nvidion AI Chips", sector: "Semiconductors", price: 145, dividend: 6, vol: 0.20, link: "Powers AI data centers & robot brains" },
  { ticker: "SOLAC", name: "SunCool Solar HVAC", sector: "Solar HVAC", price: 118, dividend: 6, vol: 0.16, link: "Solar-powered AC, $8k heat pump rebates & load controllers" },
  { ticker: "CMPUT", name: "PowrGrid Compute", sector: "Compute & Power", price: 165, dividend: 9, vol: 0.18, link: "Solar microgrids + residual AI compute income" },
  { ticker: "TSLR", name: "Teslara Cybercabs", sector: "Robotics", price: 295, dividend: 9, vol: 0.24, link: "Autonomous cybercabs & home service bots" },
  { ticker: "CLDAI", name: "MicroCloud AI", sector: "Computer AI", price: 410, dividend: 18, vol: 0.12, link: "Enterprise AI agents & cloud models" },
  { ticker: "AMZRX", name: "AmazGrid Logistics", sector: "Auto-Shipping", price: 225, dividend: 10, vol: 0.15, link: "Automated factories & robot fulfillment" },
  { ticker: "ORCHD", name: "Orchard Devices", sector: "Consumer Tech", price: 230, dividend: 10, vol: 0.10, link: "Edge AI phones & smart home hubs" },
  { ticker: "SNTNX", name: "Sentinex Cyber AI", sector: "Cyber Defense", price: 82, dividend: 4, vol: 0.22, link: "AI grid firewalls & digital safety protection" },
];

const CHART_SIGNALS = [
  { id: "uptrend", badge: "📈 Higher Lows", hint: "Price keeps bouncing higher — strong upward momentum.", bias: 0.07 },
  { id: "dip", badge: "🔥 Dip at Support", hint: "Pulled back sharply to a floor — classic bounce setup.", bias: 0.08 },
  { id: "overheated", badge: "⚠ Overheated Peak", hint: "Spiked fast above average — often cools off next.", bias: -0.09 },
];

const HISTORICAL_6MO_REPORTS = [
  {
    era: "Past 6-Month Report · Month 1",
    title: "AI Data Center Electricity Jumps 50% Year-over-Year (IEA)",
    summary: "Global data center power hits ~485 TWh as hyperscale AI training surges. Utilities warn of summer peak-demand strain, lifting Semiconductors, Compute & Power, and Solar HVAC while pressuring legacy hardware margins.",
    impacts: { "Semiconductors": 0.10, "Compute & Power": 0.09, "Solar HVAC": 0.08, "Computer AI": 0.05, "Consumer Tech": -0.05, "Index ETF": 0.02 },
  },
  {
    era: "Past 6-Month Report · Month 2",
    title: "DOE Unfreezes $8,000 HEEHR Heat Pump Rebates Across States",
    summary: "State portals open for up to $8,000 electric heat pump rebates (paired with weatherization). Homeowners rush to pair heat pumps with solar-powered AC while chip stocks pause for profit-taking.",
    impacts: { "Solar HVAC": 0.12, "Compute & Power": 0.06, "Semiconductors": -0.06, "Robotics": -0.05, "Index ETF": 0.01 },
  },
  {
    era: "Past 6-Month Report · Month 3",
    title: "Rate Hike Scare & Solar Lease-Loan Rotation",
    summary: "Higher financing rates trigger a brief pullback in capital-heavy robotics and consumer tech, while commercial Section 48E solar leases with bonus depreciation keep Solar HVAC resilient.",
    impacts: { "Solar HVAC": 0.09, "Compute & Power": 0.06, "Robotics": -0.09, "Auto-Shipping": -0.06, "Consumer Tech": -0.06, "Index ETF": -0.03 },
  },
  {
    era: "Past 6-Month Report · Month 4",
    title: "Data Center Water Use Tops 560 Billion Liters · Utility Rates Climb",
    summary: "Cooling towers and power generation strain local electricity and water grids. Investors rotate into peak-shaving Solar HVAC, closed-loop Compute nodes, and Cyber Defense while cloud AI faces energy-cost scrutiny.",
    impacts: { "Solar HVAC": 0.09, "Compute & Power": 0.08, "Cyber Defense": 0.07, "Auto-Shipping": 0.04, "Computer AI": -0.07 },
  },
  {
    era: "Past 6-Month Report · Month 5",
    title: "Semiconductor Supply Bottleneck & Robotics Factory Rollout",
    summary: "Chip lead times tighten as warehouse bots and autonomous pilot fleets scale, while high-flying HVAC and Compute stocks digest earlier gains.",
    impacts: { "Semiconductors": 0.10, "Robotics": 0.11, "Auto-Shipping": 0.07, "Solar HVAC": -0.05, "Compute & Power": -0.04, "Consumer Tech": -0.05 },
  },
  {
    era: "Past 6-Month Report · Month 6",
    title: "Distributed Power + Edge Compute Pays Monthly Residual Yields",
    summary: "Home and commercial microgrids sell off-peak storage and edge AI compute back to the network, boosting Compute, Solar HVAC, and Cyber Defense while legacy retail tech cools.",
    impacts: { "Compute & Power": 0.10, "Solar HVAC": 0.07, "Cyber Defense": 0.09, "Consumer Tech": -0.04, "Robotics": -0.04, "Index ETF": 0.02 },
  },
];

const FUTURISTIC_AI_REPORTS = [
  {
    era: "Future Forecast · Year +1 (Level 3–4)",
    title: "U.S. AI Data Centers Approach 12% of National Electricity (LBNL/DOE)",
    summary: "ERCOT and regional grids hit peak-demand alerts. Governments fund mass Solar-Powered AC + Load Controller retrofits while consumer gadgets and shipping absorb higher power costs.",
    impacts: { "Solar HVAC": 0.12, "Compute & Power": 0.10, "Semiconductors": 0.06, "Consumer Tech": -0.07, "Auto-Shipping": -0.05 },
  },
  {
    era: "Future Forecast · Year +2 (Level 3–4)",
    title: "Autonomous Cybercab & Robot Trade Fleets Reach 1 Million Units",
    summary: "Teslara Cybercabs, solar-spray drones, and yard bots turn neighborhood trades into autonomous networks while crowded energy trades pull back.",
    impacts: { "Robotics": 0.13, "Auto-Shipping": 0.09, "Computer AI": 0.06, "Solar HVAC": -0.05, "Compute & Power": -0.05, "Index ETF": 0.03 },
  },
  {
    era: "Future Forecast · Year +3 (Level 3–4)",
    title: "Peak-Demand Grid Emergency · Mandatory Load Controllers Enacted",
    summary: "Utilities pay bounty rebates for smart load controllers and solar AC units, boosting grid-protection sectors while discretionary tech slips.",
    impacts: { "Solar HVAC": 0.11, "Compute & Power": 0.09, "Cyber Defense": 0.10, "Consumer Tech": -0.08, "Robotics": -0.04 },
  },
  {
    era: "Future Forecast · Year +4 (Family Legacy)",
    title: "Central AI Network Surge · Compute & Cyber Defense Breakout",
    summary: "Grid security upgrades and decentralized edge-compute microgrids lead the market while frothy semiconductor and consumer valuations correct.",
    impacts: { "Cyber Defense": 0.13, "Compute & Power": 0.10, "Robotics": 0.07, "Semiconductors": -0.06, "Consumer Tech": -0.08 },
  },
];

const AI_ENERGY_REAL_STATS = [
  {
    label: "Global Data Center Power (IEA)",
    value: "~485 TWh (2025) → ~1,000 TWh (2030)",
    detail: "AI-focused data center electricity jumped 50% in 2025 alone and is projected to more than double globally by 2030.",
  },
  {
    label: "U.S. Grid Share (DOE / LBNL)",
    value: "4.4% Now → 6.7% to 15.3% by 2030",
    detail: "Texas ERCOT alone logged up to 160 GW in data center interconnection requests, driving severe peak-demand electricity inflation.",
  },
  {
    label: "Global Cooling Water Draw",
    value: "560+ Billion Liters per Year",
    detail: "Direct server cooling plus power-plant water draw strains municipal supplies and accelerates utility rate hikes.",
  },
  {
    label: "DOE HEEHR Heat Pump Rebates",
    value: "Up to $8,000 Unfrozen by State",
    detail: "State portals cover electric-to-electric heat pump upgrades (with weatherization), pairing cleanly with solar-powered AC and load controllers to shave peak demand.",
  },
  {
    label: "Solar Lease-Loan + Bonus Depreciation",
    value: "Commercial Sec. 48E + 100% MACRS (est.)",
    detail: "After residential 25D expired Dec 31, 2025, commercial lease-loan structures let qualifying fleets capture tax credits and bonus depreciation (not tax advice — consult a CPA).",
  },
  {
    label: "Power + Edge Compute Residual",
    value: "Solar + Load Controller + Compute Node",
    detail: "On-site solar AC cuts peak utility draw while surplus power runs edge AI compute workloads for recurring monthly residual cash flow (game est.).",
  },
];

function buildInitialHistory(basePrice, vol) {
  const pts = [Math.round(basePrice * 0.88)];
  for (let i = 1; i < 8; i++) {
    const prev = pts[i - 1];
    const step = (Math.random() * 2 - 0.85) * vol * 0.65;
    pts.push(Math.max(15, Math.round(prev * (1 + step))));
  }
  pts.push(basePrice);
  return pts;
}

function detectChartSignal(history) {
  const n = history.length;
  if (n < 4) return CHART_SIGNALS[0];
  const last = history[n - 1], prev = history[n - 2], prev2 = history[n - 3];
  const avg = history.reduce((a, b) => a + b, 0) / n;
  if (last > avg * 1.11 && last > prev && prev > prev2) return CHART_SIGNALS[2];
  if (last < avg * 0.94 && last < prev) return CHART_SIGNALS[1];
  return CHART_SIGNALS[0];
}

function createInitialMarket() {
  const firstReport = HISTORICAL_6MO_REPORTS[0];
  return {
    cycleIdx: 0,
    eraMode: "historical", // historical (Levels 1-2) | future (Levels 3-4)
    interestRate: 6.5, // fluctuating commercial loan rate (5.0% to 10.5%)
    manualAdvancesThisTurn: 0,
    currentReport: firstReport,
    nextReport: HISTORICAL_6MO_REPORTS[1],
    headline: firstReport.era + ": " + firstReport.title,
    predictions: {}, // { ticker: "up" | "down" } (max 3 picks)
    lastPredictionSummary: "",
    stocks: TECH_STOCKS_BASE.map((s) => {
      const history = buildInitialHistory(s.price, s.vol);
      return { ...s, basePrice: s.price, prevPrice: history[history.length - 2], history, signal: detectChartSignal(history) };
    }),
  };
}

function getReportForCycle(cycleIdx, playerRing) {
  const useFuture = playerRing === "corporate" || playerRing === "cyberwar" || cycleIdx >= HISTORICAL_6MO_REPORTS.length;
  if (!useFuture) return HISTORICAL_6MO_REPORTS[cycleIdx % HISTORICAL_6MO_REPORTS.length];
  const fIdx = Math.max(0, cycleIdx - (playerRing === "corporate" || playerRing === "cyberwar" ? 0 : HISTORICAL_6MO_REPORTS.length));
  return FUTURISTIC_AI_REPORTS[fIdx % FUTURISTIC_AI_REPORTS.length];
}

function tickStockMarket(market, playerRing) {
  const activeReport = market.nextReport || getReportForCycle((market.cycleIdx || 0) + 1, playerRing);
  const nextCycle = (market.cycleIdx || 0) + 1;
  const upcoming = getReportForCycle(nextCycle + 1, playerRing);
  const hasCyberWar = playerRing === "cyberwar";

  const stocks = market.stocks.map((s) => {
    const baseDef = TECH_STOCKS_BASE.find((b) => b.ticker === s.ticker);
    const basePrice = s.basePrice || (baseDef ? baseDef.price : s.price);
    const normSector = s.sector === "Cyber Security" ? "Cyber Defense" : s.sector;
    const prevPrice = s.price;
    const sig = s.signal || detectChartSignal(s.history || [prevPrice]);
    const sectorRipple = (activeReport.impacts && (activeReport.impacts[normSector] ?? activeReport.impacts[s.sector])) || 0;
    const warBoost = hasCyberWar && (normSector === "Cyber Defense" || normSector === "Compute & Power" || normSector === "Solar HVAC") ? 0.03 : 0;
    // Mean-reversion tether prevents runaway inflation or permanent crashes over long games
    let reversion = 0;
    if (prevPrice > basePrice * 2.0) reversion = -0.07;
    else if (prevPrice > basePrice * 1.55) reversion = -0.03;
    else if (prevPrice < basePrice * 0.55) reversion = 0.07;
    else if (prevPrice < basePrice * 0.75) reversion = 0.03;
    const noise = (Math.random() * 2 - 1) * s.vol * 0.45;
    const pct = Math.max(-0.22, Math.min(0.26, sig.bias * 0.5 + sectorRipple + warBoost + reversion + noise));
    const floorPrice = Math.max(15, Math.round(basePrice * 0.35));
    const ceilPrice = Math.round(basePrice * 3.2);
    const nextPrice = Math.max(floorPrice, Math.min(ceilPrice, Math.round(prevPrice * (1 + pct))));
    const history = [...(s.history || [prevPrice]), nextPrice].slice(-10);
    return { ...s, sector: normSector, basePrice, prevPrice, price: nextPrice, history, signal: detectChartSignal(history) };
  });

  // Grade player's Pick-3 chart predictions (pretend paper-trade challenge)
  let predDelta = 0;
  let hits = 0;
  let picks = 0;
  const details = [];
  for (const [ticker, dir] of Object.entries(market.predictions || {})) {
    const st = stocks.find((x) => x.ticker === ticker);
    if (!st) continue;
    picks += 1;
    const wentUp = st.price >= st.prevPrice;
    const right = (dir === "up" && wentUp) || (dir === "down" && !wentUp);
    if (right) {
      hits += 1;
      predDelta += 225;
      details.push(ticker + " ✓ (" + (wentUp ? "UP" : "DOWN") + ")");
    } else {
      predDelta -= 175;
      details.push(ticker + " ✕ (" + (wentUp ? "UP" : "DOWN") + ")");
    }
  }

  const predSummary = picks > 0
    ? "Pick-3 Paper Score: " + hits + " of " + picks + " right (" + details.join(", ") + ") — " + (predDelta >= 0 ? "adds " + money(predDelta) + " virtual cash!" : "takes " + money(Math.abs(predDelta)) + " virtual cash.")
    : "";

  const rateShift = (Math.random() * 1.2 - 0.6);
  const nextRate = Number(Math.max(5.0, Math.min(10.5, (market.interestRate || 6.5) + rateShift)).toFixed(1));

  return {
    predDelta,
    predSummary,
    market: {
      cycleIdx: nextCycle,
      eraMode: (playerRing === "corporate" || playerRing === "cyberwar" || nextCycle >= HISTORICAL_6MO_REPORTS.length) ? "future" : "historical",
      interestRate: nextRate,
      manualAdvancesThisTurn: market.manualAdvancesThisTurn || 0,
      currentReport: activeReport,
      nextReport: upcoming,
      headline: activeReport.era + ": " + activeReport.title,
      predictions: {},
      lastPredictionSummary: predSummary,
      stocks,
    },
  };
}

function portfolioPaperMetrics(p, market) {
  let marketValue = 0;
  let costBasis = 0;
  let totalShares = 0;
  if (p && p.portfolio && market && Array.isArray(market.stocks)) {
    for (const [ticker, pos] of Object.entries(p.portfolio)) {
      if (!pos || pos.shares <= 0) continue;
      const st = market.stocks.find((x) => x.ticker === ticker);
      if (!st) continue;
      marketValue += pos.shares * st.price;
      costBasis += pos.shares * (pos.avgCost || st.price);
      totalShares += pos.shares;
    }
  }
  const unrealizedPnl = Math.round(marketValue - costBasis);
  const unrealizedPct = costBasis > 0 ? Math.round((unrealizedPnl / costBasis) * 100) : 0;
  const stats = (p && p.paperTradeStats) || { trades: 0, realizedPnl: 0, totalBought: 0, totalSold: 0 };
  return {
    marketValue: Math.round(marketValue),
    costBasis: Math.round(costBasis),
    unrealizedPnl,
    unrealizedPct,
    realizedPnl: Math.round(stats.realizedPnl || 0),
    trades: stats.trades || 0,
    dividendMonthly: portfolioDividendIncome(p, market),
    totalShares,
  };
}

function buyStockOnPlayer(p, market, ticker, qty) {
  const n = Math.floor(Number(qty) || 0);
  if (!p || !market || n <= 0) return { ok: false, reason: "Invalid quantity" };
  const st = (market.stocks || []).find((x) => x.ticker === ticker);
  if (!st) return { ok: false, reason: "Unknown ticker" };
  const cost = st.price * n;
  if (p.cash < cost) return { ok: false, reason: "Insufficient virtual cash" };
  const curPos = (p.portfolio && p.portfolio[ticker]) || { shares: 0, avgCost: st.price };
  const newShares = curPos.shares + n;
  const avgCost = Math.round(((curPos.shares * curPos.avgCost) + cost) / newShares);
  const updated = applyCashDelta(p, -cost);
  updated.portfolio = { ...(p.portfolio || {}), [ticker]: { shares: newShares, avgCost } };
  const prevStats = p.paperTradeStats || { trades: 0, realizedPnl: 0, totalBought: 0, totalSold: 0 };
  updated.paperTradeStats = {
    ...prevStats,
    trades: prevStats.trades + 1,
    totalBought: prevStats.totalBought + cost,
  };
  return { ok: true, player: updated, stock: st, qty: n, cost };
}

function sellStockOnPlayer(p, market, ticker, qty = null) {
  if (!p || !market) return { ok: false, reason: "Missing state" };
  const pos = p.portfolio && p.portfolio[ticker];
  const st = (market.stocks || []).find((x) => x.ticker === ticker);
  if (!pos || pos.shares <= 0 || !st) return { ok: false, reason: "No shares held" };
  const sellQty = qty === null ? pos.shares : Math.min(pos.shares, Math.floor(Number(qty) || 0));
  if (sellQty <= 0) return { ok: false, reason: "Invalid quantity" };
  const proceeds = sellQty * st.price;
  const costBasisSold = sellQty * (pos.avgCost || st.price);
  const realized = Math.round(proceeds - costBasisSold);
  const updated = applyCashDelta(p, proceeds);
  const nextPort = { ...(p.portfolio || {}) };
  const remShares = pos.shares - sellQty;
  if (remShares > 0) nextPort[ticker] = { shares: remShares, avgCost: pos.avgCost };
  else delete nextPort[ticker];
  updated.portfolio = nextPort;
  const prevStats = p.paperTradeStats || { trades: 0, realizedPnl: 0, totalBought: 0, totalSold: 0 };
  updated.paperTradeStats = {
    ...prevStats,
    trades: prevStats.trades + 1,
    realizedPnl: Math.round((prevStats.realizedPnl || 0) + realized),
    totalSold: (prevStats.totalSold || 0) + proceeds,
  };
  return { ok: true, player: updated, stock: st, qty: sellQty, proceeds, realized };
}

const HEIR_ROLES = [
  { id: "stocks", icon: "📈", label: "Stock & Discipline Heir", desc: "Inherits your Discipline Stock Multiplier (+15% stock & dividend yield per Heir, amplified by debt-free Doctors/Dentists)." },
  { id: "trades", icon: "🤖", label: "Trade & Robot Fleet Heir", desc: "Leads your Trade Companies & Robot Crews (+15% business & robot crew income per Heir)." },
  { id: "war", icon: "🌍", label: "Community Expansion Director Heir", desc: "Leads Level 4 community hubs (+3 AI Builder Teams on assign + $300/mo expansion bonus)." },
  { id: "studio", icon: "🎬", label: "Future Builder & Studio Heir", desc: "Drives Level 5 Neon Towers, Homesteads & AI Movie Studio (+12% total generational passive boost)." },
];

function getHeirAssignments(p) {
  const raw = (p && p.heirAssignments) || {};
  return { stocks: raw.stocks || 0, trades: raw.trades || 0, war: raw.war || 0, studio: raw.studio || 0 };
}

function getUnassignedHeirs(p) {
  const a = getHeirAssignments(p);
  const used = a.stocks + a.trades + a.war + a.studio;
  return Math.max(0, (p.kids || 0) - used);
}

function disciplineCatchupMult(p) {
  if (!p) return 1;
  const lapDiscipline = 1 + Math.min(0.60, (p.totalLaps || 0) * 0.05);
  const debtFreeBoost = (p.debtFreeStockBonus > 0 && (p.studentLoan || 0) <= 0) ? p.debtFreeStockBonus : 0;
  return Number((lapDiscipline + debtFreeBoost).toFixed(2));
}

function effectiveStockMult(p) {
  if (!p) return 1;
  const base = p.baseStockMult || 1;
  const debtBonus = (p.debtFreeStockBonus > 0 && (p.studentLoan || 0) <= 0) ? p.debtFreeStockBonus : 0;
  const heirStockBoost = p.ring === "cyberwar" ? (getHeirAssignments(p).stocks * 0.15 * disciplineCatchupMult(p)) : 0;
  return Number((base + debtBonus + heirStockBoost).toFixed(2));
}

function portfolioDividendIncome(p, market) {
  if (!p.portfolio || !market) return 0;
  const seatMult = hasSeat(p, "analyst") ? 1.2 : 1;
  const jobMult = effectiveStockMult(p);
  let total = 0;
  for (const [ticker, pos] of Object.entries(p.portfolio)) {
    if (!pos || pos.shares <= 0) continue;
    const st = market.stocks.find((x) => x.ticker === ticker);
    if (st) total += pos.shares * st.dividend;
  }
  return Math.round(total * seatMult * jobMult);
}

function portfolioMarketValue(p, market) {
  if (!p.portfolio || !market) return 0;
  let total = 0;
  for (const [ticker, pos] of Object.entries(p.portfolio)) {
    if (!pos || pos.shares <= 0) continue;
    const st = market.stocks.find((x) => x.ticker === ticker);
    if (st) total += pos.shares * st.price;
  }
  return Math.round(total);
}

/* ---------- Virtual 50/50 → 75% Training-Scaled Product Partner Desk + n8n Business Workflow Nodes ---------- */
const PRODUCT_PARTNER_DEALS = [
  { id: "pp_load_ctrl", title: "Smart Peak-Load Controllers & LowerBills Kit", stake: 600, grossMonthly: 480, art: "art/robots-solar-hvac.jpg", desc: "Fund virtual local ads for smart home load controllers without running trucks — start at a 50/50 split and train up to 75%!" },
  { id: "pp_solar_ac", title: "Solar-Powered AC + $8k Heat Pump Rebates", stake: 900, grossMonthly: 700, art: "art/robots-solar-hvac.jpg", desc: "Back virtual ad campaigns pairing $8k state heat-pump rebates with solar-powered AC — your profit share climbs as you level up." },
  { id: "pp_trade_bots", title: "Neighborhood Robot Mower & Solar Drone Ad Blitz", stake: 1100, grossMonthly: 900, art: "art/robots-painter-mower.jpg", desc: "Sponsor virtual neighborhood marketing for autonomous yard & solar-cleaning crews — earn 50% to 75% of net cash flow." },
  { id: "pp_edge_compute", title: "PowrGrid Solar + Edge AI Compute Node", stake: 1500, grossMonthly: 1240, art: "art/level4-cyber-war.jpg", desc: "Co-fund virtual launch campaigns for solar-powered edge AI compute racks earning monthly residual profit." },
  { id: "pp_3d_home", title: "3D-Printed Solar Cabin & Air-to-Water Pod", stake: 2000, grossMonthly: 1680, art: "art/3d-printed-housing-resort.jpg", desc: "Back virtual marketing for off-grid 3D-printed concrete cabins with air-to-water systems — scales from 50% up to 75% share." },
];

const N8N_WORKFLOW_NODES = [
  { id: "n8n_trigger", step: 1, icon: "⚡", title: "Lead Trigger Node", cost: 400, desc: "Auto-captures Solar, HVAC & Roofing leads from web forms into your Virtual Office." },
  { id: "n8n_guardrail", step: 2, icon: "🛡", title: "Prompt Guardrail Node", cost: 500, desc: "Rate-limits outreach & verifies messages — cuts Runaway Bot penalties in HALF!" },
  { id: "n8n_ai_quote", step: 3, icon: "🤖", title: "AI Quote & Rebate Node", cost: 700, desc: "Calculates $8k heat-pump rebates & sends instant estimates 24/7." },
  { id: "n8n_split", step: 4, icon: "🤝", title: "Auto-Dispatch & Split Node", cost: 900, desc: "Dispatches Robot Crews & auto-settles your trained partner profit share cleanly." },
];

function n8nWorkflowMult(p) {
  const nodes = (p && p.n8nNodes) || [];
  if (nodes.length >= 4) return 1.35;
  return Number((1 + nodes.length * 0.08).toFixed(2));
}

function partnerShareInfo(p) {
  if (!p) return { pct: 35, tier: "Marketing Sponsor (35%)" };
  const pts = (p.totalLaps || 0) + ((p.n8nNodes || []).length * 2) + ((p.seats || []).length);
  if (pts >= 12) return { pct: 75, tier: "Active Sales Pro — Door-to-Door / Digital (75%!)" };
  if (pts >= 8) return { pct: 62, tier: "Certified Digital Marketer (62%)" };
  if (pts >= 4) return { pct: 50, tier: "Trained Program Builder (50%)" };
  return { pct: 35, tier: "Virtual Marketing Sponsor (35%)" };
}

function partnerDealsIncome(p) {
  const share = partnerShareInfo(p).pct / 100;
  const base = ((p && p.partnerDeals) || []).reduce((s, d) => s + Math.round((d.grossMonthly || (d.yourSplit ? d.yourSplit * 2 : 0)) * share), 0);
  return Math.round(base * n8nWorkflowMult(p));
}

const STARTER_COMPANIES = [
  { id: "co_land_lease", trade: "Real Estate", title: "Land Lease-Option · Glamping & Zipline Resort", cost: 1600, monthly: 720, art: "art/3d-printed-housing-resort.jpg", desc: "Control acreage with a lease-option to buy! Start with short-term stay glamping tents, zip lines, pools & water slides to build cash & traffic, then exercise the buyout!" },
  { id: "co_shipping_import", trade: "Shipping", title: "Shipping Container Import & Repurpose Co.", cost: 2300, monthly: 920, art: "art/3d-printed-housing-resort.jpg", desc: "Import goods & lease shipping containers with fluctuating loan rates — if freight slows down, convert idle containers directly into modular housing & apartments!" },
  { id: "co_3d_apartments", trade: "3D Housing", title: "Polymer-Reinforced 3D-Printed Apartment Complex", cost: 4100, monthly: 1550, art: "art/3d-printed-housing-resort.jpg", desc: "Advanced petroleum-polymer reinforced concrete poured by gantry robots prints high-strength multi-story apartment complexes fast." },
  { id: "co_solar_ac", trade: "Solar HVAC", title: "Solar-Powered AC + $8k Heat Pump Rebate Co.", cost: 3200, monthly: 920, art: "art/robots-solar-hvac.jpg", desc: "Pairs DOE $8,000 unfrozen heat pump rebates with solar-powered AC and smart load controllers to shave peak utility demand." },
  { id: "co_solar_lease", trade: "Solar Lease", title: "Solar Lease-Loan & Bonus Depreciation Fund", cost: 3400, monthly: 1350, art: "art/level3-robot-empire.jpg", desc: "Commercial Section 48E solar lease-loan portfolio using accelerated bonus depreciation (rough game estimate, consult a CPA)." },
  { id: "co_compute", trade: "Compute", title: "PowrGrid Solar + Edge Compute Residual Co.", cost: 3200, monthly: 1280, art: "art/level4-cyber-war.jpg", desc: "Deploys solar-backed edge AI compute nodes with load controllers to generate recurring monthly compute residual income." },
  { id: "co_lawn", trade: "Lawn", title: "Smart Lawn & Turf Co.", cost: 1800, monthly: 650, art: "art/robots-painter-mower.jpg", desc: "Neighborhood yard care ready for autonomous lawn mowing and weed-picking robot crews." },
  { id: "co_painting", trade: "Painting", title: "Pro Painting & Window Wash Co.", cost: 2200, monthly: 750, art: "art/robots-painter-mower.jpg", desc: "Exterior painting and high-rise glass care ready for robot painter and window-cleaning fleets." },
  { id: "co_hvac", trade: "HVAC", title: "HVAC & Peak Load Controller Co.", cost: 3000, monthly: 950, art: "art/robots-solar-hvac.jpg", desc: "High-efficiency cooling retrofits with smart load controllers backed by diagnostic helper bots." },
  { id: "co_roofing_solar", trade: "Roofing", title: "Solar-Integrated Roofing Co.", cost: 2400, monthly: 880, art: "art/robots-solar-hvac.jpg", desc: "Bundles roof replacements with Solar + HVAC referrals to trigger Tri-Trade Affiliate payouts." },
  { id: "co_dental_clinic", trade: "Healthcare", title: "Acquire Dental Practice Clinic", cost: 4600, monthly: 1650, art: "art/medical-ai-robot-surgery.jpg", desc: "Any entrepreneur (even a Fitness Coach!) can acquire a cash-flowing dental clinic without medical school debt." },
  { id: "co_medical_clinic", trade: "Healthcare", title: "Acquire Medical Clinic Group", cost: 5400, monthly: 1950, art: "art/medical-ai-robot-surgery.jpg", desc: "Buy an outpatient clinic with AI scheduling bots and collect steady recurring practice cash flow." },
];

const ROBOT_CREW_UPGRADES = [
  { id: "bot_starter_helper", tier: 1, minRing: "grind", trade: "Starter", title: "Starter Home & Lawn Helper Bot (Tier 1)", cost: 700, monthlyBonus: 220, squads: 1, art: "art/robots-painter-mower.jpg", desc: "Affordable first cash-flowing robot ($0 compute fee on your 1st bot!) — cuts yards, washes driveways & builds early passive flow from Level 1." },
  { id: "bot_ai_setter", tier: 1, minRing: "grind", trade: "AI Sales", title: "AI Lead & Appointment Setter Bot (Tier 1)", cost: 1050, monthlyBonus: 320, squads: 1, art: "art/n8n-workflow-studio.jpg", desc: "24/7 AI phone/SMS setter booking local trade jobs automatically — steady ~3.3-month payback & scales with n8n guardrails." },
  { id: "bot_hvac_diag", tier: 1, minRing: "grind", trade: "HVAC", title: "HVAC Diagnostic & Tune-Up Helper Bot (Tier 1)", cost: 1200, monthlyBonus: 360, squads: 1, art: "art/robots-solar-hvac.jpg", desc: "Thermal-camera & airflow helper bot that speeds up AC tune-ups, checks peak-load efficiency & qualifies homes for $8k heat-pump rebates." },
  { id: "bot_window", tier: 2, minRing: "suburban", trade: "Windows", title: "Window-Cleaning Robot Crew (Tier 2)", cost: 1500, monthlyBonus: 440, squads: 2, art: "art/robots-painter-mower.jpg", desc: "Autonomous glass-climbing bots wash commercial and home windows nonstop (+ service van depreciation)." },
  { id: "bot_mower", tier: 2, minRing: "suburban", trade: "Lawn", title: "Lawn Mower & Weed-Picker Bots (Tier 2)", cost: 1700, monthlyBonus: 500, squads: 2, art: "art/robots-painter-mower.jpg", desc: "Vision-guided yard bots stripe lawns and pull weeds with zero chemicals (+ service truck write-off)." },
  { id: "bot_painter", tier: 2, minRing: "suburban", trade: "Painting", title: "Robot Painter Crew (Tier 2)", cost: 1900, monthlyBonus: 550, squads: 2, art: "art/robots-painter-mower.jpg", desc: "Precision chrome robot painters roll exteriors twice as fast (+ heavy work van Sec. 179 write-off)." },
  { id: "bot_solar_drone", tier: 2, minRing: "suburban", trade: "Solar", title: "Solar-Panel-Cleaning Spray Drones (Tier 2)", cost: 2050, monthlyBonus: 600, squads: 2, art: "art/robots-solar-hvac.jpg", desc: "Autonomous wash drones spray dust off solar arrays to boost output 18% (+ clean-tech equipment write-off)." },
  { id: "bot_roofing", tier: 2, minRing: "suburban", trade: "Roofing", title: "Roofing & Solar-Mount Robot Crew (Tier 2)", cost: 2200, monthlyBonus: 650, squads: 2, art: "art/robots-solar-hvac.jpg", desc: "Roofing robots haul shingles and pre-wire solar rails safely (+ >6,000 lb heavy work truck Sec. 179 write-off)." },
  { id: "bot_maid", tier: 2, minRing: "suburban", trade: "Home", title: "Robot Maid & Home Cleaning Service (Tier 2)", cost: 2300, monthlyBonus: 680, squads: 2, art: "art/robots-painter-mower.jpg", desc: "Subscription fleet of indoor helper bots servicing busy households and short-term rentals (+ fleet van depreciation)." },
  { id: "bot_hvac", tier: 2, minRing: "suburban", trade: "Solar HVAC", title: "Solar AC + Load Controller Bot Crew (Tier 2)", cost: 2600, monthlyBonus: 780, squads: 3, art: "art/robots-solar-hvac.jpg", desc: "Installs solar-powered AC, $8k-rebate heat pumps, and load controllers (+ >6,000 lb heavy HVAC truck write-off)." },
  { id: "bot_3d_printer", tier: 3, minRing: "corporate", trade: "3D Housing", title: "Concrete-Pouring 3D House Printer Robots (Tier 3)", cost: 3200, monthlyBonus: 980, squads: 3, art: "art/3d-printed-housing-resort.jpg", desc: "Robot-print concrete 3D homes with solar-AC & air-to-water systems (+ heavy equipment bonus depreciation)." },
  { id: "bot_compute", tier: 3, minRing: "corporate", trade: "Compute", title: "Edge Compute Residual Rack + Solar (Tier 3)", cost: 3500, monthlyBonus: 1080, squads: 3, art: "art/level3-robot-empire.jpg", desc: "Solar-powered microgrid running AI compute jobs 24 hours a day for recurring residual income (+ equipment depreciation)." },
  { id: "bot_cybercab", tier: 3, minRing: "corporate", trade: "Cybercab", title: "Teslara Autonomous EV Fleet (Tier 3)", cost: 3900, monthlyBonus: 1220, squads: 4, art: "art/level3-robot-empire.jpg", desc: "Self-driving Teslara ride-hailing fleet earning fares around the clock (+ commercial EV fleet depreciation)." },
  { id: "bot_factory", tier: 3, minRing: "corporate", trade: "Logistics", title: "Automated Factory & Shipping Hub (Tier 3)", cost: 4500, monthlyBonus: 1420, squads: 4, art: "art/level3-robot-empire.jpg", desc: "Lights-out manufacturing arms and autonomous cargo vans running nonstop supply chains (+ heavy fleet Sec. 179 write-off)." },
  { id: "bot_surgery", tier: 3, minRing: "corporate", trade: "Medical AI", title: "Robotic Surgery & AI Diagnostics Suite (Tier 3)", cost: 4800, monthlyBonus: 1550, squads: 4, art: "art/medical-ai-robot-surgery.jpg", desc: "High-margin robotic surgery arm & AI medical diagnostics (+ medical equipment Sec. 179 write-off)." },
  { id: "bot_hq", tier: 3, minRing: "corporate", trade: "Empire", title: "Automated Solar & AI Fleet HQ (Tier 3)", cost: 5200, monthlyBonus: 1700, squads: 5, art: "art/level3-robot-empire.jpg", desc: "Solar-roofed dispatch center commanding all trade fleets, AI compute racks, and community hubs." },
];

const OFFICE_SEATS = [
  { id: "analyst", ring: "grind", lap: 1, title: "AI Analyst", perk: "Stocks earn 6% of monthly pay instead of 5% (est.)", realSeatName: "DeepSeek" },
  { id: "bookkeeper", ring: "grind", lap: 2, title: "AI Bookkeeper", perk: "Cancels 1 Tax Audit penalty per ring", realSeatName: "Codex" },
  { id: "scout", ring: "grind", lap: 3, title: "AI Scout", perk: "Adds $150 to every Side Job payout (est.)", realSeatName: "Gemini" },
  { id: "marketer", ring: "suburban", lap: 1, title: "AI Marketer", perk: "Rentals earn 7% of monthly pay instead of 5% (est.)", realSeatName: "Lane check" },
  { id: "hr", ring: "suburban", lap: 2, title: "AI HR", perk: "Lowers kid expenses to $100 a month instead of $150 (est.)", realSeatName: "Loop keeper" },
  { id: "legal", ring: "suburban", lap: 3, title: "AI Legal", perk: "Prevents moving back on bad Life rolls", realSeatName: "Office maintenance" },
  { id: "ops", ring: "corporate", lap: 1, title: "AI Ops", perk: "Cuts Robot Chaos costs in half + +1 Cyber Defense die", realSeatName: "Kimi" },
  { id: "deal_desk", ring: "corporate", lap: 2, title: "AI Deal Desk", perk: "Cuts Business, Robot Upgrade & Deal Desk costs by 15%", realSeatName: "Claude" },
  { id: "ceo", ring: "corporate", lap: 3, title: "AI CEO", perk: "Boosts total monthly passive income by 10% + unlocks Family Legacy Expansion", realSeatName: "John" },
];

/* ---------- Level 4 Cyber War (Risk-Style Territory Map) ---------- */
const CYBER_TERRITORIES_TEMPLATE = [
  { id: "t_solar_west", name: "Solar Ridge Village", x: 18, y: 30, income: 650, neighbors: ["t_skyline", "t_dome_north", "t_airbnb"], owner: "p0", squads: 4, shield: true },
  { id: "t_airbnb", name: "3D-Printed Airbnb Coast", x: 18, y: 66, income: 600, neighbors: ["t_solar_west", "t_skyline", "t_trade_hub"], owner: "p0", squads: 3, shield: false },
  { id: "t_dome_north", name: "Off-Grid Energy Dome", x: 34, y: 24, income: 800, neighbors: ["t_solar_west", "t_skyline", "t_cyber_core", "t_north_gate"], owner: "p1", squads: 3, shield: false },
  { id: "t_skyline", name: "Automated Trade HQ", x: 40, y: 50, income: 950, neighbors: ["t_solar_west", "t_airbnb", "t_dome_north", "t_trade_hub", "t_cyber_core"], owner: "p0", squads: 5, shield: true },
  { id: "t_trade_hub", name: "Robot Crew Foundry", x: 42, y: 78, income: 850, neighbors: ["t_airbnb", "t_skyline", "t_cyber_core", "t_machine_south"], owner: "p2", squads: 3, shield: false },
  { id: "t_cyber_core", name: "Central Cyber Grid", x: 56, y: 48, income: 1200, neighbors: ["t_dome_north", "t_skyline", "t_trade_hub", "t_north_gate", "t_machine_mid"], owner: "machine", squads: 4, shield: false },
  { id: "t_north_gate", name: "Solar Array Firewall", x: 60, y: 24, income: 750, neighbors: ["t_dome_north", "t_cyber_core", "t_machine_north"], owner: "p3", squads: 3, shield: false },
  { id: "t_machine_north", name: "Machine Drone Port", x: 80, y: 24, income: 900, neighbors: ["t_north_gate", "t_machine_mid"], owner: "machine", squads: 4, shield: false },
  { id: "t_machine_mid", name: "Central Corporate AI HQ", x: 82, y: 52, income: 1800, neighbors: ["t_cyber_core", "t_machine_north", "t_machine_south"], owner: "machine", squads: 6, shield: true, isBossHq: true },
  { id: "t_machine_south", name: "Rogue Server Spire", x: 76, y: 78, income: 850, neighbors: ["t_trade_hub", "t_machine_mid"], owner: "machine", squads: 4, shield: false },
];

const SPACE_META = {
  start_payday: { name: "Start / Payday", short: "START", hint: "Collect one month of cash flow. Passing Start gives a 10% raise and unlocks an AI Office seat.", color: "green", art: "art/youth-future-builders.jpg" },
  payday: { name: "Payday", short: "PAYDAY", hint: "Collect one month of net cash flow (job pay plus passive income minus monthly expenses).", color: "green", art: "art/youth-future-builders.jpg" },
  life: { name: "Life Roll", short: "LIFE", hint: "Roll a die: 1 to 3 draws a tough Life card and moves back; 4 to 5 draws a good Life card; 6 gives a free stock.", color: "blue", art: "art/ai-disruption-ledger.jpg" },
  side_job: { name: "Side Job + Helper Bot", short: "SIDE JOB", hint: "Earn hustle pay with your helper robot (25% of monthly pay, plus 25% more under $4,000, plus $150 with AI Scout).", color: "green", art: "art/robots-solar-hvac.jpg" },
  tax: { name: "Tax Day", short: "TAX", hint: "Pay 10% of one month's job pay in taxes (rough estimate, ask a CPA in real life).", color: "yellow", art: "art/ai-disruption-ledger.jpg" },
  bill: { name: "Surprise Bill", short: "BILL", hint: "An unexpected bill hits for a quarter of your monthly expenses.", color: "red", art: "art/ai-disruption-ledger.jpg" },
  stock: { name: "Stock Market", short: "STOCK", hint: "Buy a stock share for 1 month of job pay. Earns 5% a month (6% with AI Analyst), growing with every raise.", color: "purple", art: "art/level3-robot-empire.jpg" },
  rental: { name: "Rental Property", short: "RENTAL", hint: "Buy a rental for 1 month of job pay. Earns 5% a month (7% with AI Marketer), growing with every raise.", color: "purple", art: "art/3d-printed-housing-resort.jpg" },
  audit: { name: "Tax Audit", short: "AUDIT", hint: "Roll a die: 1 to 3 pays 20% of monthly pay; 4 to 6 passes clean. AI Bookkeeper cancels 1 audit per ring.", color: "yellow", art: "art/ai-disruption-ledger.jpg" },
  lower_bill: { name: "Lower a Bill", short: "SAVE", hint: "Shop your bills and cut $125 a month off your monthly expenses for good.", color: "green", art: "art/robots-solar-hvac.jpg" },
  business: { name: "Business & Fleet Equipment", short: "BIZ", hint: "Draw from the Business deck, launch a Trade Company, or buy trucks/equipment that boost income & tax write-offs.", color: "purple", art: "art/level3-robot-empire.jpg" },
  deal_desk: { name: "Outer Deal Desk", short: "DEAL", hint: "High-yield Corporate business acquisition or AI Fleet upgrade (15% off with AI Deal Desk).", color: "purple", art: "art/level3-robot-empire.jpg" },
  robot_chaos: { name: "AI Automation Challenge", short: "AI OPS", hint: "Draw from the AI Ops & Automation deck. AI Ops & Guardrails cut unexpected setbacks in half!", color: "red", art: "art/ai-disruption-ledger.jpg" },
  family: { name: "Family Milestone · Have a Kid", short: "FAMILY", hint: "Welcome a child to your family (+$100/mo food & childcare today → grows into a powerful Level 4 Heir Multiplier!).", color: "blue", art: "art/youth-future-builders.jpg" },
};

function buildRingSpaces(ring, kinds) {
  return kinds.map((kind, id) => ({ id, ring, kind, name: SPACE_META[kind].name, short: SPACE_META[kind].short }));
}

const RING_SPACES = {
  grind: buildRingSpaces("grind", [
    "start_payday", "life", "side_job", "life", "tax", "stock", "life", "bill",
    "payday", "life", "rental", "side_job", "family", "audit", "lower_bill", "life",
  ]),
  suburban: buildRingSpaces("suburban", [
    "start_payday", "life", "business", "rental", "tax", "life", "stock", "bill",
    "business", "family", "lower_bill", "business", "payday", "life", "rental", "tax",
    "business", "stock", "life", "bill", "business", "audit", "life", "business",
  ]),
  corporate: buildRingSpaces("corporate", [
    "start_payday", "business", "robot_chaos", "deal_desk", "life", "stock", "tax", "robot_chaos",
    "payday", "business", "deal_desk", "rental", "robot_chaos", "business", "audit", "deal_desk",
    "payday", "business", "robot_chaos", "stock", "deal_desk", "business", "tax", "robot_chaos",
    "payday", "business", "rental", "deal_desk", "robot_chaos", "business", "life", "deal_desk",
  ]),
};

const RING_LABELS = {
  grind: "Level 1 · The Grind (Helper Bot)",
  suburban: "Level 2 · Business Owner (Trade & AI)",
  corporate: "Level 3 · Dealmaker & AI Fleet",
  cyberwar: "Level 4 · Family Legacy & Community Expansion",
};

const ROBOT_TIER_NAMES = {
  grind: "Tier 1 · Helper Bot",
  suburban: "Tier 2 · Trade Bot",
  corporate: "Tier 3 · Corporate AI Bot",
  cyberwar: "Tier 4 · Family Legacy Architect",
};

/* ---------- Plain Money Formatting (G22: Plain Money Words Everywhere) ---------- */
function money(n) {
  const rounded = Math.round(n || 0);
  const abs = Math.abs(rounded).toLocaleString("en-US");
  return rounded < 0 ? "-$" + abs : "$" + abs;
}

function plainBuySummary(cost, monthlyEarn) {
  return "Costs " + money(cost) + " · earns " + money(monthlyEarn) + " a month (est.)";
}

function plainCardMoneyLine(card, discountPct = 0, halveLoss = false) {
  const parts = [];
  if (card.down && card.down > 0) {
    const cost = Math.round(card.down * (1 - discountPct));
    parts.push("Costs " + money(cost) + " down");
    if (card.monthly > 0) parts.push("earns " + money(card.monthly) + " a month (est.)");
    return parts.join(" · ");
  }
  if (card.cash) {
    const amt = card.cash < 0 && halveLoss ? Math.round(card.cash / 2) : card.cash;
    if (amt > 0) parts.push("adds " + money(amt) + " to your cash");
    else parts.push("takes " + money(Math.abs(amt)) + " from your cash");
  }
  if (card.monthly) {
    if (card.monthly > 0) parts.push("adds " + money(card.monthly) + " to your monthly cash flow");
    else parts.push("adds " + money(Math.abs(card.monthly)) + " to your monthly bills");
  }
  if (card.effect === "backToGrind") {
    return "Drops you to Level 1 for one full salary-only loop, then returns you to your ring.";
  }
  if (card.keep) {
    return "Kept card — hold in your hand (max 3) and play to shield hits or boost cash.";
  }
  return parts.length ? parts.join(" · ") + " (est.)" : "No direct cash change.";
}

/* ---------- Financial Math Selectors ---------- */
function hasSeat(p, seatId) { return p.seats.includes(seatId); }
function jobPay(p) { return Math.round(p.baseSalary * Math.pow(1.10, p.totalLaps)); }
function carInsurance(p) {
  const pay = jobPay(p);
  const base = pay >= 6000 ? 150 : pay >= 3800 ? 125 : 100;
  return Math.round(base * Math.pow(1.25, p.accidents));
}
function studentLoanPayment(p) { return Math.round(p.studentLoan * 0.005); }
function creditCardPayment(p) { return Math.round(p.creditCard * 0.03); }
function kidsCost(p) {
  if (p.ring === "cyberwar") return 0; // In Level 4 Legacy, your kids are grown Heirs running the Kingdom!
  return p.kids * (hasSeat(p, "hr") ? 100 : 150);
}
function heirLegacyMult(p) {
  if (!p || p.ring !== "cyberwar") return 1;
  const a = getHeirAssignments(p);
  const studioBoost = a.studio * 0.12;
  const baseHeirBoost = Math.min(0.30, Math.max(0, p.kids || 0) * 0.05);
  return Number((1 + baseHeirBoost + studioBoost).toFixed(2));
}
function heirTradeMult(p) {
  if (!p || p.ring !== "cyberwar") return 1;
  return 1 + getHeirAssignments(p).trades * 0.15;
}
function heirWarBonusIncome(p) {
  if (!p || p.ring !== "cyberwar") return 0;
  return getHeirAssignments(p).war * 300;
}
function computeLegacyTransition(p) {
  const heirs = Math.max(0, p.kids || 0);
  const hasTrust = hasSeat(p, "legal") || hasSeat(p, "bookkeeper");
  const probateFee = hasTrust ? 0 : Math.round(Math.max(0, p.cash) * 0.15);
  const heirSquads = heirs > 0 ? heirs * 3 : 2; // Each Heir brings +3 Robot Squads; 0 kids = Community Trust (+2)
  const discMult = disciplineCatchupMult(p);
  const legacyPct = Math.round(((1 + Math.min(0.30, heirs * 0.05)) - 1) * 100);
  return {
    heirs,
    hasTrust,
    probateFee,
    heirSquads,
    discMult,
    legacyPct,
    heirLabel: heirs > 0 ? heirs + (heirs === 1 ? " Next-Gen Heir" : " Next-Gen Heirs") : "Community Foundation Trust",
  };
}
function stockUnitYield(p) { return Math.round(Math.min(jobPay(p), 12000) * (hasSeat(p, "analyst") ? 0.06 : 0.05) * effectiveStockMult(p)); }
function rentalUnitYield(p) { return Math.round(Math.min(jobPay(p), 12000) * (hasSeat(p, "marketer") ? 0.07 : 0.05)); }
function stockIncome(p) { return p.stocks * stockUnitYield(p); }
function rentalIncome(p) { return p.rentals * rentalUnitYield(p); }
function businessIncome(p) { return Math.round(p.businesses.reduce((s, b) => s + b.monthly, 0) * heirTradeMult(p) * n8nWorkflowMult(p)); }
function getRobotModelId(inst) {
  if (!inst) return "";
  if (inst.modelId) return inst.modelId;
  const match = ROBOT_CREW_UPGRADES.find((b) => inst.id === b.id || String(inst.id || "").startsWith(b.id + "_"));
  return match ? match.id : String(inst.id || "");
}

function countOwnedRobotModel(p, modelId) {
  return ((p && p.robotUpgrades) || []).filter((r) => getRobotModelId(r) === modelId).length;
}

function canAccessRobot(p, bot) {
  if (!p || !bot) return false;
  const pRank = RING_ORDER[p.ring] ?? 0;
  const reqRank = RING_ORDER[bot.minRing || "grind"] ?? 0;
  return pRank >= reqRank;
}

function getRobotLeaseTerms(bot, p, interestRate = 6.5) {
  const disc = hasSeat(p, "deal_desk") ? 0.15 : 0;
  const fullCost = Math.round(bot.cost * (1 - disc));
  const leaseDown = Math.round(fullCost * 0.40);
  const buyoutCost = Math.max(100, fullCost - leaseDown);
  const leaseShare = Math.min(0.46, 0.30 + ((interestRate || 6.5) / 100) * 1.2);
  const leaseFeeMonthly = Math.round(bot.monthlyBonus * leaseShare);
  const leaseMonthlyNet = Math.max(80, bot.monthlyBonus - leaseFeeMonthly);
  const leaseSquads = Math.max(1, Math.floor((bot.squads || 1) / 2));
  return { fullCost, leaseDown, buyoutCost, leaseFeeMonthly, leaseMonthlyNet, leaseSquads };
}

function getRobotUpgradeTerms(inst, p) {
  if (!inst || inst.leased) return null;
  const level = inst.level || 1;
  if (level >= 3) return null;
  const modelId = getRobotModelId(inst);
  const baseDef = ROBOT_CREW_UPGRADES.find((b) => b.id === modelId);
  const baseCost = inst.baseCost || (baseDef ? baseDef.cost : 1500);
  const baseMonthly = inst.baseMonthly || (baseDef ? baseDef.monthlyBonus : inst.monthlyBonus);
  const disc = hasSeat(p, "deal_desk") ? 0.15 : 0;
  const cost = Math.round(baseCost * 0.65 * level * (1 - disc));
  const bonusAdd = Math.round(baseMonthly * 0.40);
  return { nextLevel: level + 1, cost, bonusAdd, squadsAdd: 1 };
}

function buyRobotUpgradeOnPlayer(p, botId, leased = false, interestRate = 6.5) {
  const bot = ROBOT_CREW_UPGRADES.find((b) => b.id === botId);
  if (!p || !bot) return { ok: false, reason: "Robot not found" };
  if (!canAccessRobot(p, bot)) return { ok: false, reason: "Unlocks in " + (RING_LABELS[bot.minRing] || bot.minRing) };
  if (countOwnedRobotModel(p, bot.id) >= MAX_ROBOTS_PER_MODEL) return { ok: false, reason: "Max " + MAX_ROBOTS_PER_MODEL + " units per robot model" };
  const terms = getRobotLeaseTerms(bot, p, interestRate);
  const cost = leased ? terms.leaseDown : terms.fullCost;
  if (p.cash < cost) return { ok: false, reason: "Insufficient virtual cash" };
  const monthlyBonus = leased ? terms.leaseMonthlyNet : bot.monthlyBonus;
  const squadsAdded = leased ? terms.leaseSquads : bot.squads;
  const updated = applyCashDelta(p, -cost);
  const instance = {
    id: bot.id + "_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    modelId: bot.id,
    tier: bot.tier || 1,
    level: 1,
    title: bot.title + (leased ? " (Leased)" : ""),
    baseTitle: bot.title,
    baseCost: bot.cost,
    baseMonthly: bot.monthlyBonus,
    monthlyBonus,
    buyoutCost: leased ? terms.buyoutCost : 0,
    remainingSquads: leased ? Math.max(0, bot.squads - squadsAdded) : 0,
    trade: bot.trade,
    leased: !!leased,
  };
  updated.robotUpgrades = [...(updated.robotUpgrades || []), instance];
  updated.warSquadsReserve = (updated.warSquadsReserve || 0) + squadsAdded;
  return { ok: true, player: updated, bot, instance, cost, monthlyBonus, squadsAdded, terms };
}

function upgradeOwnedRobotOnPlayer(p, instanceId) {
  if (!p || !Array.isArray(p.robotUpgrades)) return { ok: false, reason: "No robots" };
  const idx = p.robotUpgrades.findIndex((r) => r.id === instanceId);
  if (idx < 0) return { ok: false, reason: "Robot not found" };
  const inst = p.robotUpgrades[idx];
  const terms = getRobotUpgradeTerms(inst, p);
  if (!terms) return { ok: false, reason: inst.leased ? "Buy out lease before upgrading" : "Already max Mk III" };
  if (p.cash < terms.cost) return { ok: false, reason: "Insufficient virtual cash" };
  const updated = applyCashDelta(p, -terms.cost);
  const nextList = [...updated.robotUpgrades];
  const cleanTitle = (inst.baseTitle || inst.title || "Robot").replace(/\s*\(Mk [I]+\)$/i, "");
  const mkLabel = terms.nextLevel === 2 ? "Mk II" : "Mk III";
  nextList[idx] = {
    ...inst,
    level: terms.nextLevel,
    title: cleanTitle + " (" + mkLabel + ")",
    monthlyBonus: inst.monthlyBonus + terms.bonusAdd,
  };
  updated.robotUpgrades = nextList;
  updated.warSquadsReserve = (updated.warSquadsReserve || 0) + terms.squadsAdd;
  return { ok: true, player: updated, instance: nextList[idx], terms };
}

function buyoutRobotLeaseOnPlayer(p, instanceId) {
  if (!p || !Array.isArray(p.robotUpgrades)) return { ok: false, reason: "No robots" };
  const idx = p.robotUpgrades.findIndex((r) => r.id === instanceId);
  if (idx < 0) return { ok: false, reason: "Robot not found" };
  const inst = p.robotUpgrades[idx];
  if (!inst.leased) return { ok: false, reason: "Already owned outright" };
  const modelId = getRobotModelId(inst);
  const baseDef = ROBOT_CREW_UPGRADES.find((b) => b.id === modelId);
  const buyoutCost = inst.buyoutCost || Math.round((inst.baseCost || (baseDef ? baseDef.cost : 1500)) * 0.60);
  if (p.cash < buyoutCost) return { ok: false, reason: "Insufficient virtual cash" };
  const updated = applyCashDelta(p, -buyoutCost);
  const nextList = [...updated.robotUpgrades];
  const fullMonthly = inst.baseMonthly || (baseDef ? baseDef.monthlyBonus : Math.round(inst.monthlyBonus * 1.4));
  const remSquads = inst.remainingSquads ?? (baseDef ? Math.max(0, baseDef.squads - Math.max(1, Math.floor(baseDef.squads / 2))) : 1);
  nextList[idx] = {
    ...inst,
    leased: false,
    buyoutCost: 0,
    remainingSquads: 0,
    title: (inst.baseTitle || inst.title || "Robot").replace(/\s*\(Leased\)$/i, ""),
    monthlyBonus: fullMonthly,
  };
  updated.robotUpgrades = nextList;
  updated.warSquadsReserve = (updated.warSquadsReserve || 0) + remSquads;
  return { ok: true, player: updated, instance: nextList[idx], buyoutCost, remSquads };
}

function hasSolarComputeSynergy(p) {
  const all = [...(p.businesses || []), ...(p.robotUpgrades || [])];
  return all.some((x) => /solar|compute|hvac|empire/i.test((x.trade || "") + " " + (x.title || "")));
}

function robotCrewEfficiencyMult(p) {
  const solarBoost = hasSolarComputeSynergy(p) ? 1.15 : 1.0;
  const raw = neighborhoodDispatchMult(p) * n8nWorkflowMult(p) * heirTradeMult(p) * solarBoost;
  return Number(Math.min(MAX_ROBOT_EFF_MULT, raw).toFixed(2));
}

function robotCrewIncome(p) {
  const base = (p.robotUpgrades || []).reduce((s, r) => s + r.monthlyBonus, 0);
  return Math.round(base * robotCrewEfficiencyMult(p));
}

function robotCashFlowSummary(p, territories = null) {
  const gross = robotCrewIncome(p);
  const computeCost = aiCreditRentalCost(p, territories);
  const net = gross - computeCost;
  const count = (p.robotUpgrades || []).length;
  const solarSynergy = hasSolarComputeSynergy(p);
  const dispatchPct = Math.round((neighborhoodDispatchMult(p) - 1) * 100);
  const totalMultPct = Math.round((robotCrewEfficiencyMult(p) - 1) * 100);
  return { gross, computeCost, net, count, solarSynergy, dispatchPct, totalMultPct };
}

function neighborhoodDispatchMult(p) {
  const distinct = new Set((p.robotUpgrades || []).map((r) => r.trade || r.id)).size;
  if (distinct >= 6) return 1.35;
  if (distinct >= 4) return 1.20;
  if (distinct >= 2) return 1.10;
  return 1.0;
}

function getTriTradeStatus(p) {
  const all = [...(p.businesses || []), ...(p.robotUpgrades || [])];
  const hasHvac = all.some((x) => /hvac|solar hvac|ac/i.test((x.trade || "") + " " + (x.title || "")));
  const hasSolar = all.some((x) => /solar|compute/i.test((x.trade || "") + " " + (x.title || "")));
  const hasRoof = all.some((x) => /roof/i.test((x.trade || "") + " " + (x.title || "")));
  const count = (hasHvac ? 1 : 0) + (hasSolar ? 1 : 0) + (hasRoof ? 1 : 0);
  const bonus = count >= 3 ? 800 : count === 2 ? 300 : 0;
  return { hasHvac, hasSolar, hasRoof, count, bonus };
}

function affiliateIncome(p, allPlayers = null) {
  let total = getTriTradeStatus(p).bonus;
  if (p.isInfluencer && Array.isArray(allPlayers)) {
    let rivalBiz = 0;
    for (const other of allPlayers) {
      if (!other || other.id === p.id) continue;
      rivalBiz += businessIncome(other) + robotCrewIncome(other);
    }
    total += Math.min(1200, Math.round(rivalBiz * 0.10));
  }
  return total;
}

function territoryIncomeForPlayer(p, territories) {
  if (!territories || p.ring !== "cyberwar") return 0;
  return territories.filter((t) => t.owner === p.id).reduce((s, t) => s + t.income, 0);
}

function passiveIncome(p, territories = null, market = null, allPlayers = null) {
  const raw = stockIncome(p) + portfolioDividendIncome(p, market) + rentalIncome(p) + businessIncome(p) + partnerDealsIncome(p) + robotCrewIncome(p) + affiliateIncome(p, allPlayers) + p.cardPassiveBonus + territoryIncomeForPlayer(p, territories) + heirWarBonusIncome(p);
  const ceoMult = hasSeat(p, "ceo") ? 1.1 : 1;
  return Math.round(raw * ceoMult * heirLegacyMult(p));
}

function totalIncome(p, territories = null, market = null, allPlayers = null) {
  if (p.backToGrindReturn) return jobPay(p);
  return jobPay(p) + p.partnerPay + passiveIncome(p, territories, market, allPlayers);
}

function aiCreditRentalCost(p, territories = null) {
  const fleets = (p.robotUpgrades || []).length;
  if (fleets <= 1) return 0; // 1st starter robot runs on free/local compute ($0/mo)
  const raw = (fleets - 1) * 140; // Optimized $140/mo compute credits per additional robot crew
  const ownedDCs = territories
    ? territories.filter((t) => t.owner === p.id && ["t_cyber_core", "t_machine_north", "t_machine_mid", "t_machine_south"].includes(t.id)).length
    : 0;
  const solarCut = hasSolarComputeSynergy(p) ? 0.50 : 0; // Solar/Edge Compute cuts bot compute fees 50%!
  const discount = Math.min(1, ownedDCs * 0.25 + solarCut);
  return Math.round(raw * (1 - discount));
}

function liabilityLossMult(p) {
  return p && p.lossMult >= 4 ? 1.4 : 1.0; // Doctors & Dentists face 1.4x liability on negative card hits
}

function totalExpenses(p, territories = null) {
  const raw =
    p.housing + p.carPayment + carInsurance(p) + p.phone + p.living +
    studentLoanPayment(p) + creditCardPayment(p) + kidsCost(p) +
    aiCreditRentalCost(p, territories) +
    p.cardExpenseDelta - p.billsLowered;
  return Math.max(400, Math.round(raw));
}

function cashFlow(p, territories = null, market = null, allPlayers = null) { return totalIncome(p, territories, market, allPlayers) - totalExpenses(p, territories); }

/* ---------- Itemized Household Budget, Property Equity & Real Tax Write-Offs (Educational Est. — Consult a CPA) ---------- */
function itemizedBudget(p) {
  const internet = 80;
  const phone = Math.max(80, p.phone || 150);
  const kidFood = p.ring === "cyberwar" ? 0 : (p.kids * 100);
  const baseFood = 400;
  const food = baseFood + kidFood;
  const otherLiving = Math.max(0, (p.living || 600) - internet - baseFood);
  return {
    housing: p.housing || 0,
    car: (p.carPayment || 0) + carInsurance(p),
    internet,
    phone,
    food,
    kidFood,
    otherLiving,
    childcare: kidsCost(p),
    studentLoan: studentLoanPayment(p),
    creditCard: creditCardPayment(p),
    billsLowered: p.billsLowered || 0,
  };
}

function propertyEquity(p, market = null) {
  const rentalEq = (p.rentals || 0) * 65000;
  const robotEq = (p.robotUpgrades || []).reduce((s, r) => s + (r.leased ? 0 : 25000 + Math.max(0, (r.level || 1) - 1) * 10000), 0);
  const bizEq = (p.businesses || []).length * 40000 + robotEq;
  const stockEq = (p.stocks || 0) * 1000 + portfolioMarketValue(p, market);
  const assets = Math.round((p.cash || 0) + rentalEq + bizEq + stockEq);
  const liabilities = Math.round((p.studentLoan || 0) + (p.creditCard || 0));
  return { assets, liabilities, netWorth: assets - liabilities, rentalEq, bizEq, stockEq };
}

function taxWriteOffSummary(p) {
  const items = [];
  const bizCount = (p.businesses || []).length;
  const fleetCount = (p.robotUpgrades || []).length;
  const hasDesk = (p.seats || []).length > 0;
  if (bizCount > 0 || hasDesk) {
    items.push({ icon: "💻", label: "Business Computer & AI Workstation (Sec. 179)", amount: 2500 });
  }
  const heavyTrucks = bizCount + fleetCount;
  if (heavyTrucks > 0) {
    items.push({ icon: "🚚", label: `Heavy Work Truck / Fleet >6,000 lbs GVWR (${heavyTrucks}× Sec. 179 & Bonus Dep.)`, amount: heavyTrucks * 18500 });
  }
  const solarOrNode = (p.businesses || []).filter((b) => /solar|hvac|heat|node|compute/i.test((b.trade || "") + " " + (b.title || ""))).length + (p.partnerDeals || []).length;
  if (solarOrNode > 0) {
    items.push({ icon: "☀️", label: `Solar-AC / $8k Heat-Pump & AI Node Depreciation (${solarOrNode}×)`, amount: solarOrNode * 8000 });
  }
  if ((p.rentals || 0) > 0) {
    items.push({ icon: "🏠", label: `Rental Property 27.5-Yr Depreciation (${p.rentals}×)`, amount: p.rentals * 6500 });
  }
  const totalWriteOff = items.reduce((s, it) => s + it.amount, 0);
  const reductionPct = Math.min(0.70, Math.round((totalWriteOff / 60000) * 100) / 100);
  return { items, totalWriteOff, reductionPct };
}

function sideJobPayout(p) {
  const pay = jobPay(p);
  let amt = Math.round(pay * 0.25);
  if (pay < 4000) amt = Math.round(amt * 1.25);
  if (hasSeat(p, "scout")) amt += 150;
  return amt;
}

function applyCashDelta(p, delta) {
  let cash = p.cash + Math.round(delta);
  let creditCard = p.creditCard;
  if (cash < 0) {
    creditCard += Math.abs(cash);
    cash = 0;
  }
  return { ...p, cash, creditCard };
}

/* ---------- Risk-Style Battle-Die Combat Resolver (Level 4 Cyber War) ---------- */
function rollBattleDice(count) {
  return Array.from({ length: count }, () => 1 + Math.floor(Math.random() * 6)).sort((a, b) => b - a);
}

function resolveCyberBattle(attackerSquads, defenderSquads, defenderShield, attackerHasOps) {
  const atkCount = Math.min(3, Math.max(1, attackerSquads - 1));
  const defCount = Math.min(2, Math.max(1, defenderSquads));
  const atkDice = rollBattleDice(atkCount);
  const defDice = rollBattleDice(defCount);
  if (defenderShield && defDice.length > 0) {
    defDice[0] = Math.min(6, defDice[0] + 1); // Energy shield boosts top defense die
  }
  if (attackerHasOps && atkDice.length > 0) {
    atkDice[0] = Math.min(6, atkDice[0] + 1); // AI Ops boosts top attack die
  }
  let atkLost = 0;
  let defLost = 0;
  const pairs = Math.min(atkDice.length, defDice.length);
  for (let i = 0; i < pairs; i++) {
    if (atkDice[i] > defDice[i]) defLost += 1;
    else atkLost += 1;
  }
  return { atkDice, defDice, atkLost, defLost };
}

/* ---------- AI-Predicted Battle Bot Arena (Virtual Game Cash, Probability & EV) ---------- */
const ARENA_BOTS = [
  { id: "ab_solar", name: "Solar-Lifter Titan", role: "Heavy Roof Gladiator", power: 86, armor: 88, speed: 62 },
  { id: "ab_cybercab", name: "Teslara Cyber-Brawler", role: "Hover-Lane Striker", power: 82, armor: 76, speed: 91 },
  { id: "ab_hvac", name: "Cryo-HVAC Crusher", role: "Peak-Load Behemoth", power: 79, armor: 85, speed: 70 },
  { id: "ab_roof", name: "Shingle-Hammer Mk4", role: "Thunder-Hammer Bot", power: 84, armor: 80, speed: 68 },
  { id: "ab_drone", name: "Solar-Spray Viper", role: "Neon Arena Assassin", power: 75, armor: 64, speed: 96 },
  { id: "ab_compute", name: "PowrGrid Overlord", role: "Edge AI Colosseum King", power: 90, armor: 82, speed: 74 },
];

const LEVEL5_NEON_TOWERS = [
  { id: "l5_homestead", title: "3D-Printed Solar-AC Air-to-Water Homestead", cost: 4500, monthly: 1850, squads: 4, desc: "3D-printed off-grid home with solar panels, batteries, heat-pump hot water tank, atmospheric air-to-water generator, and monthly crop credits!" },
  { id: "l5_district", title: "Hydro-Crop District & Water Co-Op", cost: 5600, monthly: 2150, squads: 4, desc: "District farming microgrid earning survival crop & clean-water tribute credits when AI data centers strain regional water supplies." },
  { id: "l5_skyway", title: "Neon Skyway High-Rise", cost: 6500, monthly: 2400, squads: 4, desc: "Multi-tiered futuristic megatower with flying-cab sky docks and solar glass facades." },
  { id: "l5_marsdome", title: "Red-Frontier Bio-Dome", cost: 7800, monthly: 2950, squads: 5, desc: "Pressurized off-world style solar-HVAC colony dome powered by closed-loop AI compute." },
  { id: "l5_colosseum", title: "Cyber Colosseum VIP Suite", cost: 9200, monthly: 3600, squads: 6, desc: "Owns arena broadcast rights & holographic ad rings across the Level 5 Gladiator Pit." },
  { id: "l5_arcology", title: "Orbital Compute Arcology", cost: 11500, monthly: 4500, squads: 8, desc: "Vertical neon megacity tower combining autonomous factories, robot maids, and quantum compute." },
];

/* ---------- Level 5 AI Movie Studio & 3-Act Script Pitch ---------- */
const MOVIE_PITCH_OPTIONS = {
  protagonists: [
    { id: "solar_rebel", label: "Rogue Solar-HVAC Founder", score: 30 },
    { id: "bot_gladiator", label: "Self-Aware Chrome Gladiator Bot", score: 28 },
    { id: "debt_doc", label: "Debt-Free Cyber Surgeon", score: 25 },
  ],
  antagonists: [
    { id: "ai_monopoly", label: "Central Corporate AI Megacorp", score: 32 },
    { id: "grid_cartel", label: "Peak-Demand Utility Cartel", score: 28 },
    { id: "rogue_swarm", label: "Rogue Drone Overlord", score: 26 },
  ],
  directors: [
    { id: "neon_auteur", label: "Neon Cyberpunk Visionary (Director + Producer)", score: 26 },
    { id: "action_titan", label: "Colosseum Action Showrunner (Director + Talent Agent)", score: 24 },
    { id: "ai_indie", label: "Lean AI Indie Studio Crew (Lower Budget, High Margin)", score: 22 },
  ],
  acts: [
    { id: "act_heist", label: "Act 1–3: Data Center Heist → Colosseum Trial → Grid Liberation", score: 20 },
    { id: "act_uprising", label: "Act 1–3: Job Automation → Trade Bot Army → Orbital Showdown", score: 22 },
    { id: "act_thriller", label: "Act 1–3: Memory Glitch → Flying-Cab Chase → AI Core Takeover", score: 19 },
  ],
};

function evaluateMoviePitch(pick) {
  const pro = MOVIE_PITCH_OPTIONS.protagonists.find((x) => x.id === pick.protagonist) || MOVIE_PITCH_OPTIONS.protagonists[0];
  const ant = MOVIE_PITCH_OPTIONS.antagonists.find((x) => x.id === pick.antagonist) || MOVIE_PITCH_OPTIONS.antagonists[0];
  const dir = MOVIE_PITCH_OPTIONS.directors.find((x) => x.id === pick.director) || MOVIE_PITCH_OPTIONS.directors[0];
  const act = MOVIE_PITCH_OPTIONS.acts.find((x) => x.id === pick.act) || MOVIE_PITCH_OPTIONS.acts[0];
  const raw = Math.min(99, Math.max(55, pro.score + ant.score + dir.score + act.score - 8 + Math.floor(Math.random() * 14)));
  const openingBonus = raw >= 88 ? 4200 : raw >= 76 ? 2600 : 1200;
  const monthlyRoyalty = raw >= 88 ? 1450 : raw >= 76 ? 950 : 500;
  const verdict = raw >= 88 ? "BLOCKBUSTER HIT!" : raw >= 76 ? "CERTIFIED FRESH STREAMING HIT!" : "CULT SCI-FI SLEEPER!";
  return {
    rating: raw,
    openingBonus,
    monthlyRoyalty,
    verdict,
    title: pro.label.split(" ").slice(-2).join(" ") + " vs " + ant.label.split(" ").slice(-2).join(" "),
    summary: "AI Studio Rating: " + raw + "/100 — " + verdict + " Opening weekend adds " + money(openingBonus) + " to cash + " + money(monthlyRoyalty) + " a month in streaming royalties!",
  };
}

function createArenaMatchup() {
  const pair = shuffle(ARENA_BOTS).slice(0, 2);
  const score = (b) => b.power * 0.45 + b.armor * 0.3 + b.speed * 0.25 + (Math.random() * 8 - 4);
  const s0 = score(pair[0]);
  const s1 = score(pair[1]);
  const prob0 = Math.max(0.28, Math.min(0.72, 0.5 + (s0 - s1) / 45));
  const prob1 = 1 - prob0;
  return {
    bots: [
      { ...pair[0], aiProb: Math.round(prob0 * 100), mult: Number((0.96 / prob0).toFixed(2)) },
      { ...pair[1], aiProb: Math.round(prob1 * 100), mult: Number((0.96 / prob1).toFixed(2)) },
    ],
    result: null,
  };
}

function runArenaBout(matchup, pickIdx, stake) {
  const b0 = matchup.bots[0], b1 = matchup.bots[1];
  const roll0 = b0.power * 0.4 + b0.armor * 0.3 + b0.speed * 0.3 + Math.random() * 36;
  const roll1 = b1.power * 0.4 + b1.armor * 0.3 + b1.speed * 0.3 + Math.random() * 36;
  const winIdx = roll0 >= roll1 ? 0 : 1;
  const winner = matchup.bots[winIdx];
  const loser = matchup.bots[1 - winIdx];
  const won = pickIdx === winIdx;
  const payout = won ? Math.round(stake * winner.mult) : 0;
  const netDelta = payout - stake;
  return {
    winIdx,
    won,
    payout,
    netDelta,
    summary: winner.name + " overpowered " + loser.name + " in Round 3! " + (won ? "Your pick won " + money(payout) + " (net gain " + money(netDelta) + ")!" : "Tough break — lost " + money(stake) + " virtual stake."),
  };
}

/* ---------- Auditor Math Check (#280) ---------- */
function checkAuditMath(starting, delta, answer) {
  const expected = Math.round(starting + delta);
  const parsed = Number(String(answer).replace(/[$,\s]/g, ""));
  if (!Number.isFinite(parsed) || String(answer).trim() === "") {
    return { correct: false, expected, summary: "Enter a whole dollar number. Expected " + money(expected) + "." };
  }
  const rounded = Math.round(parsed);
  if (rounded === expected) {
    return { correct: true, expected, summary: "Auditor approved: " + money(expected) + " is exact." };
  }
  return {
    correct: false,
    expected,
    summary: "Not quite — you entered " + money(rounded) + ". Try again! (Hint: " + money(starting) + (delta >= 0 ? " plus " : " minus ") + money(Math.abs(delta)) + ")",
  };
}

/* ---------- Cash-Flow Overlay Calculator ---------- */
function spaceOverlayInfo(p, space, territories = null, market = null, allPlayers = null) {
  const pay = jobPay(p);
  const exp = totalExpenses(p, territories);
  const cf = cashFlow(p, territories, market, allPlayers);
  switch (space.kind) {
    case "start_payday":
    case "payday":
      return { color: "green", badge: money(cf), detail: "Payday adds " + money(cf) + " to cash" };
    case "side_job":
      return { color: "green", badge: money(sideJobPayout(p)), detail: "Side job adds " + money(sideJobPayout(p)) + " to cash" };
    case "lower_bill":
      return { color: "green", badge: "Save $125", detail: "Cuts $125 a month off bills" };
    case "bill":
      return { color: "red", badge: "-" + money(Math.round(exp * 0.25)), detail: "Surprise bill takes " + money(Math.round(exp * 0.25)) };
    case "robot_chaos":
      return { color: "red", badge: hasSeat(p, "ops") ? "Half Chaos" : "Chaos", detail: "Robot Chaos deck (AI Ops halves cost)" };
    case "tax":
      return { color: "yellow", badge: "-" + money(Math.round(pay * 0.1)), detail: "Tax Day takes " + money(Math.round(pay * 0.1)) };
    case "audit": {
      const pen = Math.round(pay * 0.2);
      const shield = hasSeat(p, "bookkeeper") && !p.auditShieldUsed[p.ring];
      return { color: "yellow", badge: shield ? "Shielded" : "Risk " + money(pen), detail: shield ? "AI Bookkeeper shields 1 audit" : "Roll 1 to 3 pays " + money(pen) };
    }
    case "stock":
      return { color: "purple", badge: money(stockUnitYield(p)) + " ea", detail: "Costs " + money(pay) + " · earns " + money(stockUnitYield(p)) + " a month" };
    case "rental":
      return { color: "purple", badge: money(rentalUnitYield(p)) + " ea", detail: "Costs " + money(pay) + " · earns " + money(rentalUnitYield(p)) + " a month" };
    case "business":
      return { color: "purple", badge: "Biz / Bot", detail: "Business Deal or Robot Crew upgrade" };
    case "deal_desk":
      return { color: "purple", badge: hasSeat(p, "deal_desk") ? "15% Off" : "Big Deal", detail: "Outer Deal Desk acquisition" };
    case "life":
    default:
      return { color: "blue", badge: "Roll 1-6", detail: "1-3 tough · 4-5 good · 6 free stock" };
  }
}

/* ---------- 360-Card Deck Manager ---------- */
function shuffle(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function createDeckQueues(rawDecks) {
  const lifeGrindGood = [], lifeGrindBad = [], lifeSubGood = [], lifeSubBad = [];
  for (const c of rawDecks.life) {
    const isBad = (c.cash < 0 || c.monthly < 0) && !c.keep;
    if (c.ring === "grind") (isBad ? lifeGrindBad : lifeGrindGood).push(c);
    else (isBad ? lifeSubBad : lifeSubGood).push(c);
  }
  return {
    lifeGrindGood: shuffle(lifeGrindGood),
    lifeGrindBad: shuffle(lifeGrindBad),
    lifeSubGood: shuffle(lifeSubGood),
    lifeSubBad: shuffle(lifeSubBad),
    bizSub: shuffle(rawDecks.business.filter((c) => c.ring === "suburbia")),
    bizCorp: shuffle(rawDecks.business.filter((c) => c.ring === "robot")),
    robot: shuffle([...rawDecks.robot]),
    discards: { lifeGrindGood: [], lifeGrindBad: [], lifeSubGood: [], lifeSubBad: [], bizSub: [], bizCorp: [], robot: [] },
  };
}

function drawFromDeck(decks, key) {
  let pile = [...decks[key]];
  let discard = [...decks.discards[key]];
  if (pile.length === 0 && discard.length > 0) {
    pile = shuffle(discard);
    discard = [];
  }
  const card = pile.shift();
  if (card) discard.push(card);
  return { card, decks: { ...decks, [key]: pile, discards: { ...decks.discards, [key]: discard } } };
}

/* ---------- Trade Valuation & Bot Negotiation ---------- */
function bundleValue(owner, bundle) {
  let val = bundle.cash || 0;
  val += (bundle.stocks || 0) * stockUnitYield(owner) * 12;
  val += (bundle.rentals || 0) * rentalUnitYield(owner) * 12;
  val += (bundle.keptCardIds || []).length * 250;
  return Math.round(val);
}

function evaluateTradeForBot(fromPlayer, toBot, offer) {
  const botGets = bundleValue(fromPlayer, offer.give);
  const botGives = bundleValue(toBot, offer.get);
  if (botGets >= botGives) return { decision: "accept", message: toBot.name + " says: Fair deal! Accepted." };
  const gap = Math.max(100, Math.ceil((botGives - botGets) / 50) * 50);
  if (fromPlayer.cash >= (offer.give.cash || 0) + gap) {
    return { decision: "counter", counterCash: (offer.give.cash || 0) + gap, message: toBot.name + " counters: Add " + money(gap) + " cash and it is a deal." };
  }
  return { decision: "decline", message: toBot.name + " declines: Offer is short by about " + money(gap) + "." };
}

/* ---------- Player Creation & Initialization ---------- */
function makePlayer(idx, name, rival, avatarId, job, mode) {
  const startRing =
    mode === "sandbox-suburban" ? "suburban" :
    mode === "sandbox-corporate" ? "corporate" :
    mode === "sandbox-cyberwar" ? "cyberwar" : "grind";
  const married = startRing !== "grind";
  const starterSeats =
    startRing === "suburban" ? ["analyst", "bookkeeper", "scout"] :
    startRing === "corporate" ? ["analyst", "bookkeeper", "scout", "marketer", "hr", "legal"] :
    startRing === "cyberwar" ? OFFICE_SEATS.map((s) => s.id) : [];
  const startLaps = startRing === "suburban" ? 3 : startRing === "corporate" ? 6 : startRing === "cyberwar" ? 9 : 0;

  return {
    id: "p" + idx,
    name: name.trim() || "Player " + (idx + 1),
    rival: !!rival,
    avatarId,
    jobId: job.id,
    jobTitle: job.title,
    aiRisk: !!job.aiRisk,
    aiDisrupted: false,
    debtFreeStockBonus: job.debtFreeStockBonus || 0,
    baseStockMult: job.baseStockMult || 1,
    extraCardDraw: !!job.extraCardDraw,
    isInfluencer: !!job.isInfluencer,
    perkLabel: job.perkLabel || "",
    autoInvest: false,
    lossMult: job.lossMult,
    ring: startRing,
    pos: 0,
    ringLaps: 0,
    totalLaps: startLaps,
    married,
    partnerPay: married ? 2500 : 0,
    baseSalary: job.takeHome,
    cash: startRing === "cyberwar" ? 14000 : startRing === "corporate" ? 8500 : startRing === "suburban" ? 4500 : 2000,
    housing: job.rent + (married ? 400 : 0),
    carPayment: job.car,
    accidents: 0,
    phone: job.phone,
    living: job.living,
    studentLoan: job.debt,
    creditCard: job.creditCard,
    kids: 0,
    billsLowered: 0,
    cardExpenseDelta: 0,
    cardPassiveBonus: 0,
    stocks: startRing === "corporate" || startRing === "cyberwar" ? 2 : 0,
    portfolio: {},
    paperTradeStats: { trades: 0, realizedPnl: 0, totalBought: 0, totalSold: 0 },
    rentals: startRing === "corporate" || startRing === "cyberwar" ? 2 : 0,
    businesses: startRing === "corporate" || startRing === "cyberwar"
      ? [{ id: "seed_biz_" + idx, title: "Solar Install Co.", monthly: 1200, ring: "suburban", trade: "Solar" }]
      : [],
    partnerDeals: [],
    n8nNodes: [],
    heirAssignments: { stocks: 0, trades: 0, war: 0, studio: 0 },
    robotUpgrades: startRing === "cyberwar"
      ? [
          { id: "bot_solar_drone_seed_" + idx, modelId: "bot_solar_drone", tier: 2, level: 1, title: "Solar-Panel-Cleaning Spray Drones (Tier 2)", baseTitle: "Solar-Panel-Cleaning Spray Drones (Tier 2)", baseCost: 2050, baseMonthly: 600, monthlyBonus: 600, trade: "Solar", leased: false },
          { id: "bot_painter_seed_" + idx, modelId: "bot_painter", tier: 2, level: 1, title: "Robot Painter Crew (Tier 2)", baseTitle: "Robot Painter Crew (Tier 2)", baseCost: 1900, baseMonthly: 550, monthlyBonus: 550, trade: "Painting", leased: false },
        ]
      : [],
    warSquadsReserve: startRing === "cyberwar" ? 5 : startRing === "corporate" ? 2 : 0,
    keptCards: [],
    seats: starterSeats,
    auditShieldUsed: { grind: false, suburban: false, corporate: false, cyberwar: false },
    buyoutUsed: { grind: false, suburban: false, corporate: false, cyberwar: false },
    backToGrindReturn: null,
  };
}

function createInitialTerritories(players) {
  // Fair territory distribution for 1 to 6 players (no p0 3-territory snowball or p4/p5 0-territory lockout!)
  const starterSlots = ["t_solar_west", "t_dome_north", "t_trade_hub", "t_north_gate", "t_airbnb", "t_skyline"];
  const assigned = {};
  players.forEach((p, idx) => {
    if (starterSlots[idx]) assigned[starterSlots[idx]] = p.id;
  });
  return CYBER_TERRITORIES_TEMPLATE.map((t) => {
    const owner = assigned[t.id] || "machine";
    const squads = owner === "machine" ? t.squads : 4;
    const shield = owner === "machine" ? t.shield : false;
    return { ...t, owner, squads, shield };
  });
}

function unlockSeatForLap(p, ring, lapNumber) {
  const seat = OFFICE_SEATS.find((s) => s.ring === ring && s.lap === lapNumber);
  if (!seat || p.seats.includes(seat.id)) return { seats: p.seats, unlocked: null };
  return { seats: [...p.seats, seat.id], unlocked: seat };
}

function checkWinner(players, mode, territories, market = null) {
  const neededTerr = players.length >= 5 ? 4 : 6;
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (mode === "sandbox-cyberwar" || p.ring === "cyberwar") {
      const owned = territories.filter((t) => t.owner === p.id).length;
      const citadelHeld = territories.find((t) => t.id === "t_machine_mid")?.owner === p.id;
      if ((owned >= neededTerr || citadelHeld) && passiveIncome(p, territories, market, players) >= totalExpenses(p, territories)) {
        return i;
      }
    } else if (mode !== "full" && passiveIncome(p, territories, market, players) >= totalExpenses(p, territories)) {
      return i;
    }
  }
  return null;
}

/* ---------- AI Coach Tip Generator ---------- */
function generateAiCoachTip(p, territories, market = null) {
  const pass = passiveIncome(p, territories, market);
  const exp = totalExpenses(p, territories);
  const gap = Math.max(0, exp - pass);
  const tips = [];

  if (p.creditCard > 1000) {
    tips.push("Pay down your " + money(p.creditCard) + " credit card balance first — it costs " + money(creditCardPayment(p)) + " a month.");
  }
  if (p.ring === "grind") {
    tips.push("Level 1 (The Grind): Study the Past 6-Month Market Report & 3 Chart Signals in the S&P 500 + Tech Stocks hub, build $5,000/mo net cash flow (10% raises each lap), and Get Married to enter Level 2.");
  } else if (p.ring === "suburban") {
    tips.push("Level 2 (Business Owner): Launch Solar-Powered AC ($8k Heat Pump Rebates + Load Controllers), a Solar Lease-Loan & Bonus Depreciation Fund, or PowrGrid Edge Compute for residual monthly income!");
  } else if (p.ring === "corporate") {
    tips.push("Level 3 (Robot Empire): Market reports shift into Futuristic AI Forecasts! Deploy Window Bots, Solar Spray Drones, Robot Maids, Teslara Cybercabs, and Automated Factory Logistics to build your Level 4 army.");
  } else {
    const owned = territories.filter((t) => t.owner === p.id).length;
    tips.push("Level 4 (Family Legacy): You lead " + owned + " of 10 community hubs. Grow your AI Builder Teams, mentor your grown Heirs, and expand your legacy!");
  }
  tips.push("Goal tracker: Passive income is " + money(pass) + " of " + money(exp) + " expenses (remaining gap: " + money(gap) + " a month).");
  return tips;
}

/* ---------- HVAC Story Campaign: Heatwave Rescue (Pretend Ads & Paper Trades Only — Nothing Real) ---------- */
const HVAC_AD_CHANNELS = [
  { id: "yard_signs", label: "Pretend Neighborhood Yard Signs & Door Hangers", budget: 200, cpm: 14, ctr: 0.042, leadRate: 0.24, closeRate: 0.42, avgJobProfit: 145, note: "Low pretend spend, steady neighborhood trust, great for $89 AC tune-ups." },
  { id: "short_video", label: "Pretend 30-Sec Cooling Tip Short Video", budget: 300, cpm: 11, ctr: 0.055, leadRate: 0.18, closeRate: 0.36, avgJobProfit: 165, note: "High pretend reach showing how dirty coils spike summer power bills." },
  { id: "search_emergency", label: "Pretend Local Search Ad: 'AC Not Cooling Today'", budget: 350, cpm: 24, ctr: 0.072, leadRate: 0.34, closeRate: 0.50, avgJobProfit: 195, note: "Higher pretend click cost, highest emergency booking intent during a heatwave." },
];

const HVAC_AB_VARIANTS = [
  { id: "rebate_hook", title: "Variant A: '$8,000 Heat-Pump Rebate Eligibility Check'", ctr: 0.068, leadRate: 0.28, closeRate: 0.38, avgJobProfit: 260, desc: "Leads with state HEEHR $8k heat-pump rebate savings + lower monthly bills." },
  { id: "audit_hook", title: "Variant B: 'Free 15-Point Summer AC Efficiency Check'", ctr: 0.054, leadRate: 0.32, closeRate: 0.44, avgJobProfit: 215, desc: "Low-friction pretend offer that books fast tune-ups and uncovers upgrade needs." },
];

const HVAC_STORY_CHAPTERS = [
  {
    id: "ch1_heatwave_ad",
    step: 1,
    title: "Chapter 1 · 108°F Heatwave Dispatch (Pretend Local Ad)",
    art: "art/robots-solar-hvac.jpg",
    story: "A 108°F heatwave slams your neighborhood. Families' electric bills are jumping and older AC units are tripping breakers. Before buying heavy trucks, test one small PRETEND local ad campaign with virtual game cash to learn impressions, clicks, cost-per-lead, and booked tune-ups.",
    lesson: "Learn unit economics safely: Pretend Ad Spend → Leads → Booked Jobs → Virtual Net Profit (Zero real ads or real money).",
  },
  {
    id: "ch2_paper_trade",
    step: 2,
    title: "Chapter 2 · Grid Strain & First Paper Trade (SOLAC / CMPUT)",
    art: "art/n8n-workflow-studio.jpg",
    story: "Every afternoon AC surge strains the regional power grid. You spot how real-world cooling demand connects to simulated tickers SOLAC (SunCool Solar HVAC) and CMPUT (PowrGrid Compute). Place a PRETEND paper trade with virtual cash to track entry price vs market movement.",
    lesson: "Practice reading supply/demand links using 100% paper trades — no real brokerage, no real money.",
  },
  {
    id: "ch3_rebate_ab",
    step: 3,
    title: "Chapter 3 · $8,000 Heat-Pump Rebate A/B Pretend Ad Test",
    art: "art/family-partner-ad-studio.jpg",
    story: "State HEEHR heat-pump rebate portals open! Instead of guessing which headline works, run a $350 PRETEND A/B ad split test comparing two family-safe hooks. Pick the winner to unlock a recurring virtual HVAC Rebate Partner Funnel (+$320/mo game cash).",
    lesson: "Test two pretend ad hooks side-by-side before scaling a virtual budget.",
  },
  {
    id: "ch4_hvac_bot",
    step: 4,
    title: "Chapter 4 · Diagnostic Helper Bot & Prompt Guardrail",
    art: "art/ai-disruption-ledger.jpg",
    story: "Your pretend rebate funnel brought in 18 simulated inquiries overnight! Deploy a Tier 1 HVAC Diagnostic Helper Bot (story pilot discount: $800 virtual cash) and wire the Prompt Guardrail so automated follow-ups stay polite, rate-limited, and never spam families.",
    lesson: "Automation needs guardrails: bots handle diagnostics & scheduling while guardrails protect customer trust.",
  },
  {
    id: "ch5_microgrid_finale",
    step: 5,
    title: "Chapter 5 · Solar-AC Neighborhood Microgrid Finale",
    art: "art/3d-printed-housing-resort.jpg",
    story: "Bundle Solar-Powered AC, Smart Load Controllers, and your Paper-Trade reserve into a neighborhood peak-shaving showcase. Run one final pretend community campaign, review your combined Pretend Ad ROAS + Paper Trade P/L scorecard, and claim the HVAC Grid Hero bonus!",
    lesson: "Combine skilled trade cash flow, disciplined pretend marketing, and paper-trade reserves to rise above the machine.",
  },
];

function createInitialHvacStory() {
  return {
    active: false,
    simulationOnly: true,
    chapterIdx: 0, // 0..4, 5 = complete
    completed: false,
    selectedChannelId: "search_emergency",
    adRuns: [], // { chapter, label, spend, impressions, clicks, leads, bookings, revenue, netProfit, cpl, roas }
    abTestResult: null,
    chosenAbWinner: null,
    paperTradeTicker: "SOLAC",
    paperTradeEntryPrice: null,
    paperTradeShares: 0,
    storyNotes: [],
  };
}

function simulatePretendHvacAd(channelId, seedOffset = 0, customBudget = null) {
  const ch = HVAC_AD_CHANNELS.find((c) => c.id === channelId) || HVAC_AD_CHANNELS[0];
  const spend = customBudget || ch.budget;
  // Deterministic-feeling gentle variance (~0.92x to 1.14x) so campaigns feel alive yet fair
  const wave = 0.94 + (((seedOffset * 37 + spend) % 21) / 100);
  const impressions = Math.max(2500, Math.round((spend / ch.cpm) * 1000 * wave));
  const clicks = Math.max(30, Math.round(impressions * ch.ctr));
  const leads = Math.max(4, Math.round(clicks * ch.leadRate));
  const bookings = Math.max(2, Math.round(leads * ch.closeRate));
  const revenue = Math.round(bookings * ch.avgJobProfit);
  const netProfit = revenue - spend;
  const cpl = Math.round(spend / Math.max(1, leads));
  const roas = Number((revenue / Math.max(1, spend)).toFixed(2));
  return {
    simulationOnly: true,
    channelId: ch.id,
    label: ch.label,
    spend,
    impressions,
    clicks,
    leads,
    bookings,
    revenue,
    netProfit,
    cpl,
    roas,
  };
}

function simulatePretendHvacABTest(seedOffset = 0) {
  const totalSpend = 350;
  const half = 175;
  const results = HVAC_AB_VARIANTS.map((v, idx) => {
    const wave = 0.96 + ((((seedOffset + idx * 11) * 29) % 17) / 100);
    const impressions = Math.round((half / 16) * 1000 * wave);
    const clicks = Math.max(20, Math.round(impressions * v.ctr));
    const leads = Math.max(4, Math.round(clicks * v.leadRate));
    const bookings = Math.max(2, Math.round(leads * v.closeRate));
    const revenue = Math.round(bookings * v.avgJobProfit);
    const cpl = Math.round(half / Math.max(1, leads));
    const roas = Number((revenue / half).toFixed(2));
    return { ...v, spend: half, impressions, clicks, leads, bookings, revenue, netProfit: revenue - half, cpl, roas };
  });
  const recommendedId = results[0].netProfit >= results[1].netProfit ? results[0].id : results[1].id;
  return { simulationOnly: true, totalSpend, variants: results, recommendedId };
}

function getHvacStorySummary(story, p, market) {
  const s = story || createInitialHvacStory();
  const totalAdSpend = (s.adRuns || []).reduce((sum, r) => sum + (r.spend || 0), 0);
  const totalAdRevenue = (s.adRuns || []).reduce((sum, r) => sum + (r.revenue || 0), 0);
  const totalAdProfit = totalAdRevenue - totalAdSpend;
  const blendedRoas = totalAdSpend > 0 ? Number((totalAdRevenue / totalAdSpend).toFixed(2)) : 0;
  const paper = portfolioPaperMetrics(p, market);
  return {
    chapterIdx: s.chapterIdx || 0,
    totalChapters: HVAC_STORY_CHAPTERS.length,
    completed: !!s.completed,
    adRunsCount: (s.adRuns || []).length,
    totalAdSpend,
    totalAdRevenue,
    totalAdProfit,
    blendedRoas,
    paperUnrealizedPnl: paper.unrealizedPnl,
    paperRealizedPnl: paper.realizedPnl,
    paperTotalPnl: paper.unrealizedPnl + paper.realizedPnl,
  };
}

/* ---------- Save Validator & Normalizer (Freeze-Proof Saved Turns) ---------- */
function sanitizePromptForSave(prompt) {
  if (!prompt || typeof prompt !== "object") return null;
  const copy = { ...prompt };
  // Never persist auditPending because its onConfirmed callback cannot survive JSON serialization
  copy.auditPending = null;
  copy.auditMsg = "";
  return copy;
}

function isValidSave(v) {
  if (!v || typeof v !== "object") return false;
  if (!Array.isArray(v.players) || v.players.length < 1 || v.players.length > 6) return false;
  if (!Number.isInteger(v.turn) || v.turn < 0 || v.turn >= v.players.length) return false;
  if (!v.decks || !Array.isArray(v.decks.robot)) return false;
  return v.players.every((p) => (
    p && typeof p.name === "string" &&
    (p.ring === "cyberwar" || !!RING_SPACES[p.ring]) &&
    Number.isFinite(p.cash) && Number.isFinite(p.baseSalary) &&
    Array.isArray(p.keptCards) && p.keptCards.length <= MAX_KEPT_CARDS &&
    Array.isArray(p.robotUpgrades)
  ));
}

function normalizeLoadedSave(saved, rawDecks = null) {
  if (!isValidSave(saved)) return null;
  const players = saved.players.map((pl, idx) => {
    const ring = (pl.ring === "cyberwar" || RING_SPACES[pl.ring]) ? pl.ring : "grind";
    const ringLen = RING_SPACES[ring] ? RING_SPACES[ring].length : 1;
    const safePos = ring === "cyberwar" ? 0 : (((Number.isInteger(pl.pos) ? pl.pos : 0) % ringLen) + ringLen) % ringLen;
    return {
      id: "p" + idx,
      portfolio: {},
      paperTradeStats: { trades: 0, realizedPnl: 0, totalBought: 0, totalSold: 0 },
      debtFreeStockBonus: 0,
      baseStockMult: 1,
      extraCardDraw: false,
      isInfluencer: false,
      perkLabel: "",
      autoInvest: false,
      partnerDeals: [],
      n8nNodes: [],
      heirAssignments: { stocks: 0, trades: 0, war: 0, studio: 0 },
      businesses: [],
      seats: [],
      warSquadsReserve: 0,
      auditShieldUsed: { grind: false, suburban: false, corporate: false, cyberwar: false },
      buyoutUsed: { grind: false, suburban: false, corporate: false, cyberwar: false },
      backToGrindReturn: null,
      ...pl,
      ring,
      pos: safePos,
      cash: Number.isFinite(pl.cash) ? Math.max(0, Math.round(pl.cash)) : 2000,
      creditCard: Number.isFinite(pl.creditCard) ? Math.max(0, Math.round(pl.creditCard)) : 0,
      studentLoan: Number.isFinite(pl.studentLoan) ? Math.max(0, Math.round(pl.studentLoan)) : 0,
      robotUpgrades: (Array.isArray(pl.robotUpgrades) ? pl.robotUpgrades : []).map((r) => ({
        modelId: getRobotModelId(r),
        level: r.level || 1,
        leased: !!r.leased,
        ...r,
      })),
    };
  });

  const turn = Math.max(0, Math.min(players.length - 1, saved.turn));
  const rawPhase = saved.phase === "moving" ? "roll" : (saved.phase || "roll");
  const winner = (Number.isInteger(saved.winner) && saved.winner >= 0 && saved.winner < players.length) ? saved.winner : null;
  const phase = winner !== null ? "won" : (["roll", "resolve"].includes(rawPhase) ? rawPhase : "roll");

  let prompt = sanitizePromptForSave(saved.prompt);
  if (phase === "roll" || phase === "won") prompt = null;
  if (prompt && !prompt.space) {
    const activeP = players[turn];
    prompt.space = (RING_SPACES[activeP.ring] && RING_SPACES[activeP.ring][activeP.pos]) || RING_SPACES.grind[0];
  }

  let decks = saved.decks;
  const requiredKeys = ["lifeGrindGood", "lifeGrindBad", "lifeSubGood", "lifeSubBad", "bizSub", "bizCorp", "robot"];
  const decksIncomplete = !decks || !decks.discards || requiredKeys.some((k) => !Array.isArray(decks[k]) || !Array.isArray(decks.discards[k]));
  if (decksIncomplete && rawDecks) {
    decks = createDeckQueues(rawDecks);
  } else if (decksIncomplete) {
    decks = { ...(decks || {}), discards: { ...(decks && decks.discards ? decks.discards : {}) } };
    for (const k of requiredKeys) {
      if (!Array.isArray(decks[k])) decks[k] = [];
      if (!Array.isArray(decks.discards[k])) decks.discards[k] = [];
    }
  }

  let market = saved.market || createInitialMarket();
  if (!Array.isArray(market.stocks) || market.stocks.length === 0) {
    market = createInitialMarket();
  } else {
    market = {
      ...createInitialMarket(),
      ...market,
      manualAdvancesThisTurn: Number.isFinite(market.manualAdvancesThisTurn) ? market.manualAdvancesThisTurn : 0,
      predictions: (market.predictions && typeof market.predictions === "object") ? market.predictions : {},
      stocks: market.stocks.map((st) => {
        const baseDef = TECH_STOCKS_BASE.find((b) => b.ticker === st.ticker);
        return {
          ...st,
          sector: st.sector === "Cyber Security" ? "Cyber Defense" : st.sector,
          basePrice: st.basePrice || (baseDef ? baseDef.price : st.price),
          dividend: baseDef ? baseDef.dividend : st.dividend,
        };
      }),
    };
  }

  const territories = Array.isArray(saved.territories) && saved.territories.length > 0
    ? saved.territories
    : createInitialTerritories(players);

  const hvacStory = saved.hvacStory && typeof saved.hvacStory === "object"
    ? { ...createInitialHvacStory(), ...saved.hvacStory, simulationOnly: true }
    : createInitialHvacStory();

  return {
    saveVersion: SAVE_VERSION,
    mode: saved.mode || "full",
    players,
    territories,
    market,
    turn,
    roundCount: Number.isInteger(saved.roundCount) && saved.roundCount >= 1 ? saved.roundCount : 1,
    phase,
    die: Number.isInteger(saved.die) ? saved.die : null,
    decks,
    prompt,
    log: Array.isArray(saved.log) && saved.log.length > 0 ? saved.log.slice(0, 70) : ["Resumed saved game."],
    winner,
    auditorMode: !!saved.auditorMode,
    boardView: saved.boardView || (players[turn].ring === "cyberwar" ? "cyberwar" : "illustrated"),
    selectedTerritoryId: saved.selectedTerritoryId || (territories.find((t) => t.owner === players[turn].id)?.id || territories[0]?.id || null),
    lastBattle: saved.lastBattle || null,
    hvacStory,
  };
}

function saveGame(state) {
  try {
    const payload = {
      ...state,
      saveVersion: SAVE_VERSION,
      prompt: sanitizePromptForSave(state.prompt),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch { return false; }
}
function loadGame(rawDecks = null) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return normalizeLoadedSave(parsed, rawDecks);
  } catch { return null; }
}
function clearGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}
