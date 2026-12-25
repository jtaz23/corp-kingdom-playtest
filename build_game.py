#!/usr/bin/env python3
"""Bundles styles.css, engine.js, ui.js, the 375-card local decks JSON, and office-mirror.json
into a single zero-dependency playable index.html for Corp Kingdom."""

import json
from pathlib import Path

ROOT = Path("/Users/johnhimstreet/.gemini/antigravity/scratch/corpkingdom-final")
DECKS_PATH = ROOT / "corpkingdom-decks.json"
OFFICE_PATH = ROOT / "office-mirror.json"

decks = json.loads(DECKS_PATH.read_text(encoding="utf-8"))
office = json.loads(OFFICE_PATH.read_text(encoding="utf-8"))

assert len(decks["life"]) >= 120, f"Expected >=120 life cards, got {len(decks['life'])}"
assert len(decks["business"]) >= 120, f"Expected >=120 business cards, got {len(decks['business'])}"
assert len(decks["robot"]) >= 120, f"Expected >=120 robot cards, got {len(decks['robot'])}"

css = (ROOT / "styles.css").read_text(encoding="utf-8")
engine_js = (ROOT / "engine.js").read_text(encoding="utf-8")
ui_js = (ROOT / "ui.js").read_text(encoding="utf-8")

decks_json = json.dumps(decks, separators=(",", ":")).replace("</", "<\\/")
office_json = json.dumps(office, separators=(",", ":")).replace("</", "<\\/")

total_cards = sum(len(v) for v in decks.values())

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Corp Kingdom: Rise Above the Machine — Youth Financial &amp; AI Builder Strategy Game</title>
  <meta name="description" content="A free browser strategy board game built for students, school programs, and families to beat doomscrolling, learn real-world finance &amp; skilled trades, and get excited about building with AI." />
  <style>
{css}
  </style>
</head>
<body>
  <div id="app"></div>
  <script>
window.CORPKINGDOM_DECKS = {decks_json};
window.OFFICE_MIRROR = {office_json};
  </script>
  <script>
{engine_js}
  </script>
  <script>
{ui_js}
  </script>
</body>
</html>
"""

out_path = ROOT / "index.html"
out_path.write_text(html, encoding="utf-8")
print(f"Built {out_path} ({len(html):,} bytes) with {total_cards} cards.")
