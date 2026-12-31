# Sandbox 05 — Systems Architect Integration Agent

- **Platform:** Cross-Repo Architecture & JSON Contracts (Read-Only Architect)
- **Lead Agent:** Systems Architect AI (DeepSeek + OpenRouter reasoning tier)
- **Isolation:** Schema & architecture docs only (no live writes to OneClickZen or production DBs)
- **Mission:** Study all agent files across **Corp Kingdom**, **Virtual Office**, and **OneClickZen** to unify them into one three-layer ecosystem:
  1. **Virtual Office** = Playable World (2D Command Floor + 3D Unreal Office rooms: Leads, Jobs, Quotes, Schedule)
  2. **Corp Kingdom** = Game & Finance Layer (Income Statement, Balance Sheet, 12 personalities, Life Cards, Robot Fleets, Pretend Ads & Paper Trades)
  3. **OneClickZen** = Productivity & Automation Layer (owner-approved workflows & `business-pack.sample.json`)
- **Five Shared Contracts Owned:**
  - **Identities:** 12 characters + 9 office seats mapped to anonymized roles (zero child/customer PII)
  - **Tasks:** Safe service packs → Office room stations → Corp Kingdom quests
  - **Rewards:** Virtual cash, *"What I own covers __% of bills"*, fleet upgrades, parent-approved family goals
  - **Operations:** Hard `simulationOnly: true` boundary + explicit owner Yes/No approval gate
  - **Communication:** `saveVersion: 2`, `MissionLaunchPayload`/`MissionResultPayload`, `business-pack.sample.json`, single GitHub thread (`lowerbills-agent-hq#13`)
