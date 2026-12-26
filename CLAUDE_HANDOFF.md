# Corp Kingdom v8 — Claude & OpenRouter Handoff

- **Live Playable Game (v8):** https://jtaz23.github.io/corp-kingdom-playtest/?v=8
- **28-Art Gallery + Mission Statement:** https://jtaz23.github.io/corp-kingdom-playtest/gallery.html?v=8
- **GitHub Repo / Bolt.new Import:** https://github.com/jtaz23/corp-kingdom-playtest · https://bolt.new/~/github.com/jtaz23/corp-kingdom-playtest
- **Web Release Package:** `/Users/johnhimstreet/.gemini/antigravity/scratch/corpkingdom-final/corpkingdom-web-release.zip`
- **Contact & Mission Links Wired:** `john@lowerbillsai.com` · `https://lowerbillsai.com` (via dedicated **🌟 Mission & Contact** button on Setup & Top Bar)

## What Is Finalized in v8 (Verified Syntax-Clean, Zero Stalls, Zero Cyber War Language)
1. **100% School & Kids-Safe Focus:** Removed all "Cyber War" language; Level 4 is **Family Legacy & Community Expansion** (grown-kid Heir Multipliers + AI Office + clean-tech hubs).
2. **Real Itemized Balance Sheet + Between-Turn Debt Payoff:** Displays House/Rent, Car + Insurance, Internet (`$80`), Phone (`$150`), Food (`$400 + $100/kid`), Childcare, Student Loans (`6.5% APR`), Credit Card (`24% APR`), Assets, Liabilities, and Net Worth/Equity — with **Pay Credit Card** & **Pay Student Loan** buttons active **between turns**.
3. **Real Educational Tax Write-Offs & Depreciation (CPA Review Note):** Tracks Business Computers, Heavy Work Trucks >6,000 lbs GVWR (Sec. 179 & Bonus Depreciation), Solar-AC / $8k Heat-Pump & AI Node Depreciation, and Rental Property 27.5-yr Depreciation — reducing Tax Day bills in-game.
4. **Dedicated `👶 Family` Space + 6-Player Quick Start:** Launches all 6 core professions (`Doctor, Dentist, Fitness Coach, HVAC, Solar, Roofer`) on the remastered razor-sharp 4-level board with floating illustrated card pop-ups (`IN / OUT / NET / Equity`) and illustrated SVG dice hand.

## Run 6-Model OpenRouter Verification with Claude
1. Add `OPENROUTER_API_KEY=<your-key>` to `/Users/johnhimstreet/.gemini/antigravity/scratch/corpkingdom-final/.env`.
2. Run: `python3 /Users/johnhimstreet/.gemini/antigravity/scratch/corpkingdom-final/openrouter_playtest.py --turns 40`
3. Paste results + this file to Claude for final pre-launch review before posting from `COMMUNITY_POSTS_READY.md` (`100_PLACES_TO_POST.md` and `DISTRIBUTION_2000_COMMUNITY_BLUEPRINT_FOR_CLAUDE.md`).

## Virtual Office — New Video Personality, Script & HeyGen Agent (Added Dec 25)
- **Agent Spec:** `/Users/johnhimstreet/.gemini/antigravity/scratch/virtual-office-agents/video-personality-script-agent.md`
- **Runnable Script (OpenRouter Multimodal + HeyGen v2):** `/Users/johnhimstreet/.gemini/antigravity/scratch/virtual-office-agents/run_video_pitch_agent.py`
  - Test offline: `python3 run_video_pitch_agent.py --dry-run --heygen --product "Solar-Powered AC" --platform "TikTok Shop"`
  - Live env vars: `OPENROUTER_API_KEY`, `HEYGEN_API_KEY`, `HEYGEN_AVATAR_ID`, `HEYGEN_VOICE_ID`.
- **Registered in Virtual Office Mirror:** `/Users/johnhimstreet/.gemini/antigravity/scratch/corpkingdom-final/office-mirror.json` (`Video Pitch & HeyGen Coach` + `TikTok Shop Affiliate · Video & Lead Filter` seats — ready for Claude to finish & mirror into `src/lib/office-map.ts` on a feature branch).
- **TikTok Shop Affiliate Folder + Intent Filter:** `/Users/johnhimstreet/.gemini/antigravity/scratch/virtual-office-agents/tiktok-shop-affiliate/` (`video-personality-script-agent.md` + `tiktok-office-filter.js`, 4/4 compliance assertions passing, strictly `TEST MODE`).
- **2026-Compliant Solar Assessor Agent (Replaces Outdated `474`):** `/Users/johnhimstreet/.gemini/antigravity/scratch/virtual-office-agents/solar-assessor-2026-agent.md` (drops expired residential 25D credit, enforces transparent assumptions, CPA & AI Node pilot disclaimers; registered in `office-mirror.json`).
- **20 Protected AI Sandboxes (Cloudflare + Supabase):** `/Users/johnhimstreet/.gemini/antigravity/scratch/corpkingdom-20-sandboxes/`

## Update — 300 Websites Directory + Robot Cash Flow v13 + Virtual Office Draft PR #297
- **300 Websites Directory for Claude:** `CORP_KINGDOM_300_WEBSITES_FOR_CLAUDE.md` & `corp_kingdom_300_websites.csv` (300 verified targets: 45 game portals, 45 kid/school/financial literacy platforms, 60 Reddit communities, 30 TikTok/video/social platforms, 40 crypto/Web3/meme coin hubs, 40 AI/tech launch directories, 40 finance/trade/gaming blogs + ready-to-post 30s TikTok script).
- **TikTok Account Note:** Connect John's TikTok via official OAuth/TikTok Content Posting API (never ask for raw passwords in chat); use the ready-to-post script in `CORP_KINGDOM_300_WEBSITES_FOR_CLAUDE.md`.
- **Corp Kingdom v13 (Robot Cash Flow Optimized):** Added 2 Level-1 starter cash-flow bots (`$650` Helper Bot `+$280/mo` with `$0` compute fee on 1st bot; `$950` AI Lead Setter Bot `+$420/mo`), added Solar/Compute `+15%` yield & `50%` compute discount, added n8n boost to `robotCrewIncome`, added live `🤖 Bots: +$X/mo` board strip readout & payback months in the Hangar, and replaced the fighting-robots hero/Level-4 images with the 3D tabletop board & 3D housing art.
- **Virtual Office Embed:** Draft PR #297 (`https://github.com/jtaz23/lowerbills-agent-hq/pull/297`) embeds live Corp Kingdom directly in `HQ.tsx` + `GameMode.tsx`.
