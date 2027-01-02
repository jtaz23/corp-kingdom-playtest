# INSTRUCTIONS: Stay Focused

This is the build sandbox. Work here first, every session.

## Current focus (only this)
Make Corp Kingdom run on its own.
1. Tick loop (heartbeat) in engine.js on a fixed clock, with pause and speed.
2. Event queue that the 9 boardroom seats and 17 departments read from.
3. Read-only live-office-telemetry.json input, with offline simulated fallback.
4. Tests for tick loop, queue, and seat logic from a clean checkout.

Done means: the game advances by itself, the queue drains, tests pass, and it runs from a clean checkout.

## Hard guardrails
- No autonomous trading or selling of digital assets.
- No outreach, email, or recruiting messages sent without a human approving each one.
- No pooled or investor money (securities risk).
- No money from minors.
- No paid API fan-out (1,000 nodes every 30 seconds) until cost is approved.
- No real people's endorsements or impersonation in character personas.

## When you run out of things to do
1. Say: "Take a quick look at the playbook, then back to focus."
2. Open PLAYBOOK.md and read one item. Add a note about it if useful.
3. Return to the current focus above. Do not build from the playbook without a decision from the user.

## Work rules
- Work on a branch, not main. Open a pull request for review.
- Keep changes small. One track at a time.
- Report results plainly, including failed tests.
