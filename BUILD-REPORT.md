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

## v2 iteration (14 Dec 2026, resubmit before 23:00 WIB close)

- Characters instead of icon discs: cloaked figures with heads, class
  colours and weapons, name pills, HP bars with numbers, lantern glow for
  heroes, horns/red eyes for enemies, crowned BOSS Warden, bobbing idle,
  selection ring, guard/shield/cooldown badges.
- Living battlefield: textured grass/forest/river with foam and sparkles,
  railed lantern bridges, battlement Keep, vine ruins, stars, crescent
  moon, objective bar (enemies/heroes remaining), step-by-step tutorial
  footer, fuller side panel (ability + recharge, enemy intent list,
  terrain legend, battle log).
- Deeper tactics: telegraphed enemy intent (red dashed lines + incoming
  damage list, same plan the AI executes), toggleable danger zone (D),
  flanking (+2 dmg, +8% hit, called out in preview), Guard action (G,
  +3 DEF), ability recharge round, Warden enrage at half HP (+3 ATK),
  smarter AI (expected-damage scoring, ranged units keep distance),
  S/A/B/C victory rank with damage/healing stats.
- Balance: heroes +4 HP each, Lantern Mend 14, hexer/raider ATK -1,
  Warden 36 HP. Node simulation, competent hero bot vs AI, 8 seeds:
  6 victories (rounds 8-14, 1-3 heroes standing), 2 defeats — challenging
  but winnable; a human reading intent telegraphs does better.
- Headless Chromium screenshots 1280x720 (90-164 KiB): round-3 bridge
  battle with intent lines, rogue move range, flanking lethal preview,
  S-rank victory. Visually inspected.
