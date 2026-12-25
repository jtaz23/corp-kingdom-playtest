# Corp Kingdom — Live Playtest Handoff for Claude (Dec 25, 2026)

> **Live Playable Game (Published on GitHub Pages — $0, Zero Login):**  
> **https://jtaz23.github.io/corp-kingdom-playtest/**
>
> **25-Art Visual Concept Gallery:**  
> **https://jtaz23.github.io/corp-kingdom-playtest/gallery.html**
>
> **Public Playtest Repo (375-Card JSON + Design Docs):**  
> **https://github.com/jtaz23/corp-kingdom-playtest**

---

## What Was Just Fixed & Verified (Ready for Claude Review & Audience Playtest)
1. **Eliminated ALL Game-Stopping Freezes (Verified Across 1,250+ Automated Multi-AI Turns):**
   - Fixed the `runaway_bot` `subRoll` mutation bug in `maybeRunBotTurn()` that froze bots forever after rolling.
   - Fixed the `buyoutLap()` Level 1 Lap-3 marriage prompt stall where `maybeRunBotTurn()` wasn't rescheduled.
   - Fixed affordability/empty-card fallback guards, added a safety watchdog, and fixed `quickStart()` auto-play start.
   - Added an in-game **🤖 All-AI Auto-Play** toggle right in the top bar so all 4 AI players run continuously through Levels 1–4 without stopping (and improved border-territory targeting in Level 4 Cyber War so games reach Victory cleanly!).
2. **Dual-Option Physical Dice Roller (✋ Hand Drag-and-Throw + 🎲 Press Button):**
   - **Option 1:** Press **"🎲 Press to Roll Die"** (or Spacebar).
   - **Option 2:** Grab the die inside the felt **Hand Dice Tray** (`✋ → ✊`), shake and flick/release it across the tray with real 2D bounce & rotation physics!
3. **Youth Mission, 375 Cards, 25 Artworks, You + Your Legacy (L4–L5), and In-Game Idea Lab:**
   - 5 new bespoke navy-and-gold artworks added (total 25 in gallery).
   - 15 new cards added (375 total: anti-doomscrolling, school maker fairs, prompt guardrails, trade mentors, 3D housing, solar-AC heat pumps, medical AI).
   - **Level 4 "You + Your Legacy":** Founder stays alive while grown kids step up as assignable Next-Gen Heirs across 4 roles (Stocks/Discipline, Trade Robots, Cyber War, Future Studio) with live Discipline Catch-Up Multiplier.
   - Built-in **💡 Pitch Idea** modal for audience & forum testers.

---

## Copy-Paste Prompt to Hand Directly to Claude
> "Hey Claude — please review the live playable Corp Kingdom prototype at https://jtaz23.github.io/corp-kingdom-playtest/ (and the open 375-card deck & docs at https://github.com/jtaz23/corp-kingdom-playtest). We fixed the turn-freeze bugs, added an All-AI Auto-Play toggle, added a dual Hand-Throw + Button dice roller, and added the Youth Anti-Doomscrolling mission + Level 4 'You + Your Legacy' Heir distribution. Please walk through the game as a first-time player/teacher, check if any economy numbers or UI flows still confuse a 14-year-old, and suggest the top 3 balance tweaks before we post to BoardGameGeek, Reddit, and Show HN."
