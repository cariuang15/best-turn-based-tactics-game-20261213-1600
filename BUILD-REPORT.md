# Build report — Benteng Lentera Terakhir

Skills used: elite-builder (complete working entry, verify by running),
score-optimization (simulate → balance → re-simulate loop).

## What was built

- 10×7 grid tactics: 5 heroes (knight/archer/mage/cleric/rogue) vs
  6 enemies (raiders, hexers, brute, Warden boss), river + 2 bridges,
  forest/hill/ruins/keep terrain with DEF and movement costs.
- Move-range flood-fill (blue), attack-range overlay (red), hover
  damage preview (damage, hit %, cover, counter, lethal), turn-order
  strip by speed, battle log with miss explanations, floaters, HP bars.
- Five class abilities, enemy AI (target scoring, wounded focus,
  bridge advance), win/lose screens, keyboard + mouse, synth sound.

## Local checks

- Node simulation, naive hero bot vs AI, 3 seeds: victory round 13
  (1 hero left), defeat round 12, defeat round 15 (1 foe left) —
  challenging but winnable; a human using previews/terrain does better.
- Headless Chromium screenshots 1280×720 JPEG 70–124 KiB: cover
  battle, move overlay, damage preview, victory. Visually inspected.
- `MAKEFUN_OUTPUT_DIR` dossier run and `makefun check`: see submit log.
