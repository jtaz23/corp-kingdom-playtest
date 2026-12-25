# ⚡ Corp Kingdom — Vibe-Coding & Zero-Cost Architecture Efficiency Guide (Open for Builder Input)

> **Goal:** Build and scale **Corp Kingdom** (375+ cards, 2 board maps, 100 AI interactions, classroom multiplayer, and live Virtual Office telemetry) **as efficiently as possible with code and vibe coding—keeping hosting and AI costs near $0** so schools and kids get it free.

---

## 1. Current Zero-Cost Stack (Why It Already Runs for $0)
- **Pure Static Web Build:** `engine.js` (pure state/rules) + `ui.js` (rendering & interactions) + `corpkingdom-decks.json` (data-driven 375 cards) → compiled by `build_game.py` into a single `index.html`.
- **Zero Backend / Zero Database Bills:** Hosted free on **GitHub Pages** (`https://jtaz23.github.io/corp-kingdom-playtest/`), with `localStorage` auto-save and zero login friction on school Chromebooks.
- **Automated Zero-Credit Testing:** Headless JavaScriptCore (`jsc`) multi-AI stress tests run 300–1,250 turns in seconds locally to catch turn-freeze bugs before deploying—spending **$0** in Lovable/Bolt/API credits.

---

## 2. Top 5 Efficiency Questions for Vibe-Coders & Devs (Jump In!)
1. **Modular Vibe-Coding Without Token Bloat:** `ui.js` is ~3,100 lines. What's the cleanest zero-build (ES Modules) or lightweight Vite split (`board.js`, `modals.js`, `dice.js`, `ai-bots.js`, `maps/*.json`) so AI coding tools (Cursor, Claude, Antigravity, Lovable, Bolt) edit one small file at a time with 5× fewer bugs and tokens?
2. **Cheapest / Free Live AI Interactions for Classrooms:** For features in our [Top 100 AI Interaction Ideas](./TOP_100_AI_INTERACTION_IDEAS.md) (Boardroom Debates, Hallucination Spotter, Bill Negotiator, AI Movie Studio), what's the best $0 / near-$0 setup—**Cloudflare Workers AI**, **OpenRouter `:free`**, **Gemini Flash-Lite**, or **in-browser WebLLM / Transformers.js** with deterministic fallbacks?
3. **Free 4-Player Classroom Rooms (No Server Bill):** What's the easiest vibe-codable multiplayer sync for 4 students on Chromebooks—**WebRTC / PeerJS** (4-digit room code, zero server), **Supabase Realtime** free tier, or **PartyKit / Cloudflare Durable Objects**?
4. **Data-Driven Maps & Card Packs:** How should we structure a clean JSON schema so teachers, students, or forum nerds can drop in a custom map (e.g., *Classic 4-Ring* vs. *Fast-Track Spiral*) or themed card pack without touching a single line of JS?
5. **Visual Polish With Minimal Code:** Best lightweight libraries or CSS patterns for smooth board-piece hopping, 3D dice physics (Hand-Drag + Button), and snappy Chromebook performance without bloating bundle size?
