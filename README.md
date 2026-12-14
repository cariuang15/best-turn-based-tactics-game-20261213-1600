# Benteng Lentera Terakhir — Last Lantern Keep

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/cariuang15/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/cariuang15/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

A turn-based tactics battle for the make.fun bounty
**best-turn-based-tactics-game-20261213-1600** ($100, 50 paid places).
The Warden has broken the river gate: five lantern heroes — knight,
archer, pyromancer, cleric and rogue — hold two bridges against six
raiders on a 10×7 dusk battlefield. The map ends when one side falls.

## Play

Serve it locally, then open http://localhost:8080:

```
node serve.ts
```

- **Select** a hero with mouse, or arrows/WASD + Enter; **Tab** cycles heroes.
- **Blue tiles** are the move range (terrain costs movement), **red tiles**
  the attack range. Hovering an enemy shows a **damage preview**: damage,
  hit chance, cover effect, counterattack, and whether the blow is lethal.
- **A** arms the class ability: Aegis Wall (shield allies), Piercing Volley
  (ignore forest cover), Ember Burst (splash), Lantern Mend (heal 14),
  Backstab (+6 from forest or hill). Abilities recharge for a round after
  use (⏳ on the hero), so timing them matters.
- **Flanking:** an ally standing beside your target adds +2 damage and
  +8% hit — the preview calls it out. **G** guards (+3 DEF until next
  round) instead of attacking.
- **Enemy intent is telegraphed:** red dashed lines show exactly who each
  enemy will strike next phase (☠ = lethal), and the side panel lists the
  incoming damage. The faint red **danger zone** (**D** toggles it) marks
  every tile an enemy can reach and hit. Move, guard, or kill the attacker.
- **E** ends the turn; the enemy AI advances over the bridges, focuses
  wounded heroes, keeps ranged units back, and prefers defensive ground.
  At half health the Warden **enrages** (+3 ATK). Victory earns an
  S/A/B/C rank with damage/healing stats. **R** restart, **M** mute.
- Terrain decides plans: teak forest +2 DEF, hill +1 DEF and +1 range for
  ranged units, ruins +1 DEF, the Lantern Keep +3 DEF, and the river is
  impassable except at the two bridges.
- Misses explain themselves in the battle log ("the teak forest cover
  saved them"), and the turn-order strip shows every unit by speed.

`?shot=cover|move|attack|victory` stages a screenshot scene;
`shots.json` lists the four entry screenshots.

## How it is built

Plain static files, no libraries, no network requests, all art drawn
and all sound synthesised in code:

- `game/src/config.js` — classes, abilities, terrain table, the map
- `game/src/world.js` — pure simulation: movement flood-fill, combat
  math, damage preview, turn order, win/lose
- `game/src/ai.js` — enemy planning: target scoring, bridge advance
- `game/src/render.js` — dusk battlefield, unit silhouettes, HUD,
  turn-order strip, damage-preview panel, battle log
- `game/src/main.js` — controller: selection, abilities, enemy phase
- `game/src/audio.js` — synthesised effects
- `main.ts` / `serve.ts` / `vendor/makefun-game.ts` — kit hand-in

Screenshots show the round-3 bridge battle with enemy-intent telegraphs
and the danger zone, a rogue choosing position, an archer's flanking
lethal damage preview against a hexer, and the S-rank victory screen.
See `BUILD-REPORT.md` for the local verification record.
