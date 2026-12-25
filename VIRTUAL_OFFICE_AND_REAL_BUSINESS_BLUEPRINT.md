# Corp Kingdom — Virtual Office Real-Business Integration & Compliant Investment Blueprint

> **Vision:** Connect the in-game **9-Seat Virtual Office** to real-world operating business telemetry (Solar-AC, LowerBills, HVAC, AI Operations) so players watch real entrepreneurship happen in real time—and create a clean, **100% legally compliant** bridge for adult supporters who want to back or invest in the real business.

---

## 1. Architecture: Real-Time Virtual Office ↔ Live Business ("Digital Twin" Bridge)

```
[Real Business Systems]           [Privacy Firewall / n8n]            [Corp Kingdom Game]
 GoHighLevel CRM / Leads   ───►   Aggregate & Strip PII     ───►   live-office-telemetry.json
 Solar / HVAC Job Board    ───►   (Every 15 mins via Cron)  ───►   (Public Read-Only CDN)
 AI Agent Task Logs        ───►   Metrics Only (No Names)   ───►   Virtual Office Seats & Ticker
```

### What Streams Live Into the Game (Safe, Aggregate Data Only)
1. **Virtual Office Seat Pulse (9 AI Seats):** Shows live status (`Working`, `Idle`, `Tasks Completed Today`) for each AI agent desk (Analyst, Bookkeeper, Scout, Marketer, HR, Legal, Ops, Deal Desk, CEO).
2. **Real-World Trade Ticker:** Anonymized, aggregate counters—e.g., *"32 Bills Lowered This Week · Avg Savings $184/mo · 4 Solar-HVAC Retrofits Completed · Active Grid Peak Alert"*.
3. **Real-Time Card & Market Modifiers (Optional "Live Mode" Toggle):** Real utility rate spikes, heat-pump rebate portal openings, or weekly business milestones dynamically trigger in-game market headlines so players learn from **real live economics**, not stale textbooks.
4. **Hard Privacy & Security Rule:** **Never** expose customer PII, API keys, CRM tokens, or bank balances to the browser. Only a server/n8n job publishes sanitized summary JSON to a static CDN / Supabase read-only table.

---

## 2. How Community Members Can "Adjust" the Game Live
- **Open Deck & Rules JSON (`corpkingdom-decks.json`):** Hosted openly in the public playtest repo so game-design nerds, teachers, and app builders can fork, tweak card numbers, test balance curves, and submit pull requests or ideas.
- **In-Game "💡 Pitch Idea" Modal:** Any player can propose a card, tweak a money value, or suggest an anti-doomscrolling mechanic and export a formatted post in one click.
- **Next Upgrade (Live Sandbox Sliders):** Add a "Game Tuner" drawer in Sandbox Mode so playtesters can adjust starting cash, lap count (e.g., 2-lap 45-min classroom sprint), AI disruption severity, and Heir multipliers right in the browser and share their favorite config!

---

## 3. 50/50 Ad-Sponsor Partnership Model: In-Game Simulation vs. Real-World Law

### A. Inside the Game (100% Safe & Awesome for Kids & Classrooms — Virtual Game Cash)
- **How it works in Corp Kingdom:** Students can fund **virtual ad budgets** for real-style trade businesses (Solar-AC, HVAC, Roofing, Lawn) **without running the trucks**—on a clean **50/50 partnership profit split**!
- **What kids learn:** Customer Acquisition Cost (CAC), Return on Ad Spend (ROAS), how a 50/50 operator-plus-capital partnership works, why bad ads lose money while good targeting + AI follow-up compounds, and how **live anonymized telemetry** from real businesses makes the numbers feel real.

### B. Real-World Money Guardrail (CRITICAL LEGAL & YOUTH-SAFETY WALL)
> **DO NOT take real money from minors/kids—and DO NOT run a passive "put money into our ads for a 50/50 profit split" pool without securities counsel!**
> 1. **Youth & School Protection:** Under federal/state law, minors cannot enter binding investment/partnership contracts, and schools will instantly ban any app that solicits real money from students. Keep **Corp Kingdom Youth & Classroom Edition 100% virtual, free, and zero-payment**.
> 2. **SEC Howey Test Warning (Even for Adults):** Taking passive cash from people ("fund our ads without running the business") in exchange for a **50/50 profit share** from your company's efforts is legally classified as a **security (investment contract)** under SEC rules. Doing that informally without an SEC exemption carries major legal liability.
> 3. **Safe Real-World Educational Bridge for Teens:** Partner with **DECA, FBLA, or high-school marketing classes** where students design sample ad creatives and AI workflows for real local trade businesses using **virtual budgets** to compete for **scholarships, internships, or grant prizes** (zero money out of students' pockets!).
> 4. **Safe Real-World Path for Adults:**
>    - **Active Affiliate / Performance Marketing (Non-Security):** Independent **adult** marketers who run *their own* ad accounts and creative effort earn standard pay-per-lead / affiliate commissions (with FTC disclosure)—not pooling passive cash into your company.
>    - **Passive Adult Investors:** Use a compliant **Regulation Crowdfunding (Reg CF)** portal (**Wefunder, StartEngine, Republic**) or **Reg D** with a securities attorney—hosted on a **separate adult investor website**, never inside the student game.

### 4 Legitimate, Proven Paths (For Adults Only)
| Path | Best For | How It Works | Compliance Overhead |
|---|---|---|---|
| **1. Regulation Crowdfunding (Reg CF)** | Everyday adult fans & players ($100+ checks) | Run an official offering through a FINRA-registered portal (**Wefunder, StartEngine, Republic**) for the operating company or game studio. | Managed by the Reg CF portal + securities counsel (~$5k–$15k legal/CPA setup). |
| **2. Regulation D (506(b) / 506(c))** | Accredited angel investors & industry partners | Private placement into the real trade/solar/AI holding company or studio LLC. | Standard private placement memo (PPM) + Form D with securities counsel. |
| **3. Reward Crowdfunding (Kickstarter / Indiegogo)** | Zero-equity launch funding + school sponsorships | Pre-sell physical tabletop Corp Kingdom boxes + **"Sponsor a Classroom Kit"** tiers. Not a security! | Very low—standard e-commerce/fulfillment. |
| **4. Customer & Affiliate Ecosystem (Non-Security)** | Real-world revenue growth without selling equity | Adult users opt in separately on the business site to lower their own utility/solar bills or earn standard referral commissions for verified leads. | Standard commercial/FTC affiliate disclosures. |

### Recommended Phased Order
1. **Now ($0):** Publish the playable game + 25-art gallery + open `corpkingdom-decks.json` on GitHub Pages and gather real community feedback.
2. **Phase 2 ($0–$20/mo):** Wire the **read-only n8n → `live-office-telemetry.json` feed** so the Virtual Office displays real anonymized business momentum live inside the game.
3. **Phase 3 (With Attorney/Portal):** Launch a **Kickstarter** (physical board + sponsor-a-school) to prove demand—then, if traction is huge, evaluate a **Reg CF (Wefunder/StartEngine)** campaign on a separate adult investor site.
