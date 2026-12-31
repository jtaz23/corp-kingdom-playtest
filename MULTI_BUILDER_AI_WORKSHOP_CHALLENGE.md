# Multi-Builder AI Workshop Challenge — Directive & Vibe-Code Map

> **Platform-Neutral Test Blueprint** (Test Case #1: **Corp Kingdom**)  
> Built to stress-test live multi-person AI workshops and webinars where everyday builders spin up personalized SaaS apps and interactive tools with AI assistance—safely, fast, and comparably.

---

## 1. Core Golden Rules
1. **One Sandbox · One Assignment · One Branch/Project Per Tool:** No two builders or tools write to the same branch or live project. `main` stays protected.
2. **Simulation & Sandbox Safety First:** Pretend ads, paper trades, synthetic sample data only. Zero real customer PII, zero live ad spend, zero unapproved external sends.
3. **CI & Budget Discipline:** Push once per finished, tested milestone (`[skip ci]` on docs-only commits). Prefer free/credit-backed inference tiers first (Hugging Face credits + low-cost OpenRouter routing).
4. **Apples-to-Apples Comparison:** Every sandbox is scored on the same Contest Rubric at the end of the sprint.

---

## 2. Eight-Sandbox Topology (4 Builders + 4 Dedicated System Tracks)

```mermaid
flowchart TB
  W[Live Tony Robbins / Hormozi Webinar Host] --> D[Shared Directive & Vibe-Code Map]
  D --> S1[Sandbox 1 · Bolt<br/>Owner: Apple Claude<br/>Branch: bolt/ui-prototype]
  D --> S2[Sandbox 2 · Base44 Free<br/>Owner: Antigravity<br/>Branch: fix/balance-and-hvac-story]
  D --> S3[Sandbox 3 · Base44 Paid<br/>Owner: Codex<br/>Branch: codex/base44-paid]
  D --> S4[Sandbox 4 · Lovable<br/>Owner: Claude Mac<br/>Branch: lovable/prototype]

  DS[DeepSeek + OpenRouter<br/>1-4 Models / Parallel Assist] -.-> S1 & S2 & S3 & S4
  HF[Hugging Face Credits<br/>Fast Open-Weight Models] -.-> S1 & S2 & S3 & S4
  PX[Perplexity / Spirit<br/>Live Research & Prompt Checks] -.-> S1 & S2 & S3 & S4

  S1 & S2 & S3 & S4 --> S5[Sandbox 5 · Systems Architect Integration<br/>Virtual Office + Corp Kingdom + OneClickZen]
  S6[Sandbox 6 · Multi-Website Ecosystem<br/>AI Node · Lower Bills · Airco · Game -> OneClickZen] --> S5
  S7[Sandbox 7 · Home Service Businesses<br/>Free Family Games · Trade Recruiting · Starter Packs] --> S5
  S5 & S6 & S7 --> S8[Sandbox 8 · The Hormozi Sandbox<br/>Referrals · Step-Up Ladder · Webinar Pitch Hooks]
  S8 --> R[Contest Scorecard & Live Demo]
```

| Sandbox | Platform / Track | Agent File | Owner / Agent | Scope (1 Assignment) |
|---|---|---|---|---|
| **Sandbox 1** | **Bolt** | `sandboxes/sandbox-01-bolt.md` | Apple Claude | Browser UI prototype (dashboard, board, life cards, income/expense views) on `bolt/ui-prototype` |
| **Sandbox 2** | **Base44 (Free)** | `sandboxes/sandbox-02-base44-free.md` | Antigravity | Corp Kingdom core balance, HVAC story (pretend ads/paper trades), 12 personalities & Life Cards on `fix/balance-and-hvac-story` |
| **Sandbox 3** | **Base44 (Paid)** | `sandboxes/sandbox-03-base44-paid.md` | Codex | Paid Base44 app / Jobs & backend data flow on dedicated branch |
| **Sandbox 4** | **Lovable** | `sandboxes/sandbox-04-lovable.md` | Claude Mac | Lovable SaaS / Virtual Office interface track + Unreal 3D Office alignment |
| **Sandbox 5** | **Systems Architect Integration** | `sandboxes/sandbox-05-integration-architect.md` | Systems Architect AI | Unifies Virtual Office (Playable World), Corp Kingdom (Game & Finance), and OneClickZen (Productivity & Automation) across Identities, Tasks, Rewards, Operations & Communication |
| **Sandbox 6** | **Multi-Website Ecosystem** | `sandboxes/sandbox-06-website-ecosystem.md` | Ecosystem Funnel AI | Connects AI Node (`ainodesolar.com`), Lower Bills AI (`lowerbillsai.com`), `airco.solar`, Virtual Office & Corp Kingdom into OneClickZen |
| **Sandbox 7** | **Home Service Businesses** | `sandboxes/sandbox-07-home-services.md` | Vertical Trade AI | Free family/kids trade games ("give this to my kid"), COPPA-safe next-gen trade recruiting funnel & trade SaaS starter packs |
| **Sandbox 8** | **The Hormozi Sandbox** | `sandboxes/sandbox-08-hormozi-webinar.md` | Growth & Webinar AI | Ties everything together: referral loops, step-up monetization ladder & Tony Robbins / Hormozi *"Did you ever think...?"* webinar pitch hooks |

---

## 3. Multi-AI Workshop Assist Stack (Scaling to Many Webinar Attendees)

To support **10–100+ live workshop attendees** building personalized SaaS products simultaneously:

1. **DeepSeek + OpenRouter (1-to-4 Model Routing Test):**
   - **Primary Low-Cost Engine:** Route high-volume workshop coding, prompt reviews, and sandbox coordination through **DeepSeek** (direct or via OpenRouter) first to keep per-attendee costs tiny.
   - **Role A — Architect Model:** Turns an attendee's 3-sentence SaaS idea into a 1-page feature + data map.
   - **Role B — Vibe-Code Builder Model:** Generates clean UI + mock state for their sandbox.
   - **Role C — QA & Guardrail Reviewer Model:** Checks for broken buttons, math bugs, or unsafe data fields before demo.
   - **Role D — Copy & Story Coach Model:** Writes realistic onboarding copy, pretend ad hooks, and user stories.
   - *Test metric:* Compare **1 single OpenRouter model** helping all 4 sandboxes vs. **4 specialized OpenRouter models** (1 per role) on speed, token cost, and error rate.
2. **Hugging Face (Credit-Backed Open Models):**
   - Offload high-volume bulk tasks (generating 12 character profiles, Life Card vignettes, synthetic sample packs, or attendee starter templates) to Hugging Face Inference using existing credits to keep OpenRouter spend minimal.
3. **Perplexity & Spirit (Research & Verification Assist):**
   - **Perplexity:** Fast cited market/industry facts (e.g., HVAC seasonal trends, SaaS pricing benchmarks) for attendee briefs.
   - **Spirit:** Lightweight workflow/prompt-routing checks and automated QA summaries before final submission.

---

## 4. Two-Step Build Method: Visual Map → Vibe-Code Map

### Step A — Visual Map (5 Minutes)
Every workshop participant fills out a 5-box napkin map before writing a single line of code:
1. **Who is the user?** (e.g., Local HVAC tech, solo fitness coach, family learning money)
2. **Core Loop (3 steps):** Input → Action → Reward (e.g., Roll / Draw Life Card → Make Money Decision → Update "What I Own Covers __% of Bills")
3. **3 Screens Max:** Setup/Picker · Main Workspace/Board · Result/Scorecard
4. **Data Contract (1 JSON object):** What gets saved between turns/sessions
5. **Safety Lock:** Synthetic data only (`simulationOnly: true`), zero live payments/ads

### Step B — Vibe-Code Map (Drop-In Prompts, 20 Minutes)
Participants execute 4 short, sequenced vibe-code prompts in their sandbox:
1. **Prompt 1 — Skeleton & State:** *"Build a single-page prototype with these 3 screens and one clean JSON state object (save/load to localStorage, zero external APIs, simulation-only banner)."*
2. **Prompt 2 — Core Engine & Math:** *"Implement the exact core loop math and unit tests in a pure logic file with zero DOM dependencies."*
3. **Prompt 3 — Story & Personality Layer:** *"Add character personalities, realistic life/customer scenarios, and clear visual feedback on every action."*
4. **Prompt 4 — Polish & Export:** *"Run self-checks for NaN, broken saves, and edge cases; export a JSON summary card for the Contest Demo."*

---

## 5. Contest Test Rules & Comparison Scorecard (100 Points)

| Category | Weight | How It's Scored |
|---|---|---|
| **Speed to Working Prototype** | **20 pts** | Time from kick-off to first clickable, end-to-end working loop |
| **Zero-Crash Reliability & Saved State** | **25 pts** | Reload/resume works cleanly, headless/smoke tests pass, zero `NaN` or stuck turns |
| **UX Clarity & Real-World Value** | **20 pts** | First-time user understands the app in <15 seconds; realistic, motivating scenarios |
| **Safety & Isolation Hygiene** | **20 pts** | Dedicated branch/sandbox only, `simulationOnly: true`, zero real PII/spend, `main` untouched |
| **AI Cost & Efficiency** | **15 pts** | Credits/tokens used across OpenRouter / Hugging Face / platform credits per finished feature |

---

## 6. Live Webinar Run-of-Show (60-Minute Directive)
- **00–08 min:** Kickoff + pick your personalized SaaS / game track + fill out the 5-box **Visual Map**.
- **08–15 min:** Assign sandbox + isolated branch/project + paste **Vibe-Code Prompt 1**.
- **15–40 min:** Build sprint with OpenRouter + Hugging Face AI assist (**Prompts 2 & 3**).
- **40–50 min:** Self-test & safety audit (**Prompt 4**) + post branch/demo link to the GitHub Workshop Thread.
- **50–60 min:** Side-by-side **Contest Scorecard** comparison + winner & lessons learned.

---

## 7. Separate Integration Track — Sandbox 5 (Systems Architect AI)

Running alongside the 4 builder sandboxes as a dedicated **Integration Track**, **Sandbox 5** deploys a **Systems Architect AI** that reads the agent files across **Corp Kingdom**, the **Virtual Office**, and **OneClickZen**—without writing directly to any live app—to unify them cleanly:

### Three-Layer Product Architecture
| Layer | System | Role |
|---|---|---|
| **Playable World** | **Virtual Office** (2D Floor + Unreal 3D Office) | Rooms and interactive stations (Leads, Jobs, Quotes, Schedule, Virtual Command Desks) players walk up to and explore. |
| **Game & Finance Layer** | **Corp Kingdom** (`engine.js`, `ui.js`, `corpkingdom-decks.json`) | Turn loop, Income Statement & Balance Sheet, 12 character personalities, realistic Life Card stories, tiered robot upgrades, pretend ads & paper trades (`simulationOnly: true`). |
| **Productivity & Automation Layer** | **OneClickZen** | Business templates, owner-approved task packs (`business-pack.sample.json`), scheduling & workflow automation — strictly isolated from kid/player data. |

### Five Shared Contracts Mapped by Sandbox 5
1. **Shared Identities:** Maps the 12 Corp Kingdom characters (`b1`–`b6`, `g1`–`g6`) and 9 Virtual Office seats (`office-mirror.json`) to anonymized role tags (planner, builder, operator) with **zero child or customer PII**.
2. **Shared Tasks:** Translates safe, anonymized service templates from OneClickZen (`business-pack.sample.json`) into playable Virtual Office room stations and Corp Kingdom quests / Life Cards.
3. **Shared Rewards:** Connects completed tasks to virtual game cash, ownership progress (*"What I own covers __% of bills"*), Mk I–III fleet upgrades, and parent-approved family goals (no gambling, no real-money risk).
4. **Shared Operations:** Enforces hard isolation (`simulationOnly: true` on all game ads/paper trades), branch-per-tool boundaries, and an explicit owner **Yes/No approval gate** before any student/game idea moves toward OneClickZen.
5. **Shared Communication:** Standardizes handoffs across agents and runtimes using versioned JSON payloads (`saveVersion: 2`, `MissionLaunchPayload` / `MissionResultPayload`, `business-pack.sample.json`) and one shared GitHub coordination thread (`jtaz23/lowerbills-agent-hq#13`, zero duplicate mailboxes).

---

## 8. Sandbox 6 — Hormozi Funnel & Multi-Website Ecosystem Track

Sandbox 6 uses dedicated AI agent files to map how every public website and interactive touchpoint connects cleanly into **OneClickZen** using a high-value **Hormozi-style Lead-Magnet Funnel** (while keeping youth/classroom play strictly safe and PII-free):

1. **Top of Funnel (Free High-Value Magnets):**
   - **Corp Kingdom** (free browser strategy game + classroom/family financial literacy)
   - **Lower Bills AI** (`lowerbillsai.com`) — bill-reduction & efficiency calculators
   - **AI Node Solar** (`ainodesolar.com`) & **Airco Solar** (`airco.solar`) — solar, Solar-AC, and $8k heat-pump rebate education *(never `premium.solar`)*
2. **Middle of Funnel (Interactive Experience & Workshop):**
   - **Multi-Builder AI Workshop / Live Webinar** + **Virtual Office Interactive Preview** where adult business owners see how AI agents organize Leads, Quotes, Jobs, and Scheduling.
3. **Core Offer & Conversion (Adult Business Owners Only):**
   - **OneClickZen** onboarding — simple, owner-approved business productivity & automation tailored to their trade, with explicit consent and zero kid/game data crossover.
4. **Safety Firewall:**
   - Youth/student game sessions never collect personal data or trigger sales outreach; adult business owners opt in explicitly on business websites or workshop registration pages.

---

## 9. Sandbox 7 — Home Service Businesses Track

Sandbox 7 focuses specifically on **Home Service Businesses**—the core vertical powering both real-world OneClickZen operators and realistic Corp Kingdom trade stories:

- **Target Trades:** HVAC (AC tune-ups, Solar-AC, $8k heat-pump rebates), Solar, Roofing, Lawn & Turf, Painting, Window Cleaning, and general local home services.
- **What Sandbox 7 Produces:**
  1. **Trade Starter Packs (`business-pack.sample.json` variants):** Rounded sample services, seasonal demand hooks (e.g., 108°F summer heatwave), and safe pretend ad / quote / schedule missions for each trade.
  2. **Free Family & Kids Trade Games ("Give This to My Kid"):** Free, zero-login mini-games and Corp Kingdom trade editions that home-service owners can hand to their own kids, customers' families, and local schools to teach real-world trades + money + AI without doomscrolling.
  3. **Next-Gen Trade Recruiting Funnel (COPPA-Safe & Parent/School-Approved):** Uses the free trade games to spark real interest in HVAC, Solar, Roofing, and AI-assisted trades—routing interested **adults (18+)** or **parent/school-approved** apprenticeship inquiries into local home-service hiring pipelines (strictly zero child PII collection; explicit adult opt-in only).
  4. **Personalized SaaS Workshop Templates:** Reusable Vibe-Code templates so a home-service owner attending a live workshop can spin up their own custom Lead/Quote/Schedule mini-app in 30 minutes.
  5. **Game-to-Office Loop:** Feeds authentic trade stories and unit economics (impressions → clicks → leads → booked jobs → monthly cash flow) into Corp Kingdom's pretend simulator and into OneClickZen's owner-approved workflows.

---

## 10. Sandbox 8 — The Hormozi Sandbox (Referrals, Step-Up Monetization & Tony Robbins / Hormozi Webinar Engine)

Sandbox 8 (`sandboxes/sandbox-08-hormozi-webinar.md`) ties all 7 sandboxes together into one high-energy live webinar and ethical growth engine:
- **Referral Loop:** Shareable Contest Scorecards & free family trade games (*"Give this to your kid + invite 3 home-service owners to the live AI Workshop Challenge"*).
- **Step-Up Value Ladder (Adult Business Owners Only):** Free Corp Kingdom & calculators → Live 60-Min Multi-Builder AI Workshop → OneClickZen Starter → Virtual Office & Automation Scale Tier (youth/classroom mode stays 100% free and PII-free).
- **Tony Robbins / Hormozi Webinar Hook Format:** High-contrast visual reveal + *"Did you ever think...?"* pain/curiosity hook → live sandbox demo showing the exact solution in real time.



