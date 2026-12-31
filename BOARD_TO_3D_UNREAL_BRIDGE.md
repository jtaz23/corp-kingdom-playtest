# Corp Kingdom: Board Game → 3rd-Person 3D Video Game Bridge (Unreal Engine)

This guide defines how **Corp Kingdom** transitions cleanly from the browser board game (`engine.js` + `ui.js`) into a **3rd-person 3D video game in Unreal Engine**, while keeping **Claude**, **Codex**, and **Antigravity** aligned on one shared architecture.

## 1. Core Design Principle: One Source of Truth
Do **not** duplicate economy math, robot tiers, or story rules inside Unreal Blueprints. Instead:
- **`engine.js` & versioned JSON (`saveVersion: 2`)** remain the canonical state and rules contract for cash flow, balance sheets, robot tiers (Mk I–III), pretend ad campaigns, paper trades, and HVAC Story chapters.
- **Unreal Engine** handles the 3rd-person 3D world: walking the neighborhood as the HVAC tech / founder, inspecting a home AC unit, deploying 3D trade robot crews, walking the 3D Virtual Office, and triggering mission cinematics.

## 2. How the Mode Switch Works (Board ↔ 3rd-Person 3D)
1. **Board Mode (Strategy Layer):** Player rolls turns, manages their balance sheet, runs pretend ad campaigns, places paper trades, and accepts a 3D mission (for example, *HVAC Story Chapter 1: 108°F Heatwave Service Call*).
2. **Handoff JSON (`MissionLaunchPayload`):** Board exports a lightweight JSON snapshot containing:
   - `saveVersion`, `player` (job, avatar, cash, ring, owned `robotUpgrades` with `modelId` & `level`),
   - `hvacStory` (`chapterIdx`, active pretend campaign metrics, `simulationOnly: true`),
   - `missionId` (e.g., `hvac_ch1_tuneup`, `hvac_ch4_bot_dispatch`).
3. **3rd-Person 3D Scene (Unreal Engine):**
   - Spawns the player character + their owned Tier 1–3 robot companions based on `robotUpgrades`.
   - Player walks up to the house, runs the interactive 3D diagnostic / Solar-AC load controller / robot dispatch mini-loop.
4. **Result JSON (`MissionResultPayload`):** Unreal returns a small JSON result (`missionId`, `completed`, `bonusCash`, `efficiencyScore`, `simulationOnly: true`) that `engine.js` merges back into the saved turn cleanly.

## 3. Recommended Program & Agent Split
| Layer | Tool / Owner | Responsibility |
|---|---|---|
| **Strategy Engine, Balance, Story & Web Prototype** | `jtaz23/corp-kingdom-playtest` (Antigravity / Codex) | `engine.js`, `ui.js`, `corpkingdom-decks.json`, automated balance tests, `saveVersion: 2` schema, pretend ad & paper-trade simulators. |
| **3rd-Person 3D World & Gameplay** | Unreal Engine (Local Workstation) | Character controller, neighborhood block, HVAC / Solar-AC interactables, 3D robot fleet animations, JSON load/save bridge plugin. |
| **Narrative, Design Docs & Review** | Claude / ChatGPT | Mission scripts, classroom lesson checks, PR review on feature branches (`fix/balance-and-hvac-story`). |

## 4. Safety & Classroom Guardrails (Applies to Both 2D and 3D)
- **Pretend Ads & Paper Trades Only:** Every ad campaign and stock trade in both the 2D board and 3D Unreal scenes must keep `simulationOnly: true`, use virtual game cash only, and never connect to real ad networks or real brokerages.
- **Branch-First Workflow:** Land all engine/UI/schema changes on feature branches (never directly on `main`) so every agent can inspect diffs and run headless tests cleanly.
