# Sandbox 01 — Bolt UI Prototype Agent

- **Platform:** Bolt (`bolt.new`)
- **Lead Agent:** Apple Claude
- **Isolation:** Dedicated branch (`bolt/ui-prototype`), never `main`
- **AI Assist Stack:** DeepSeek (fast UI/CSS codegen) + OpenRouter + Hugging Face credits
- **Mission:** Build the sleek browser UI prototype for Corp Kingdom (game board, 12-character picker, realistic Life Card story modal, "What I Own Covers __% of Bills" bar, and Income/Expense dashboard) consuming `engine.js` without changing core math.
- **Safety Lock:** `simulationOnly: true` everywhere, zero live API keys pasted into prompts, zero real spend.
- **Handoff:** Post branch/preview notes on `jtaz23/lowerbills-agent-hq#13` (0 CI minutes).
