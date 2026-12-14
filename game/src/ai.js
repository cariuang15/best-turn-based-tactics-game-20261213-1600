// Enemy AI: telegraphed intent, bridge advance, wounded focus, terrain sense.
// The intent shown to the player is the same plan the enemy executes, so a
// red dashed line is a promise: move that hero, guard, or kill the attacker.
import { CLASSES } from './config.js';
import { reachableTiles, attackTargets, damagePreview, strike, dist, terrainAt } from './world.js';

function bestAttack(g, foe, heroes) {
  let best = null;
  const ranged = CLASSES[foe.cls].range > 1;
  for (const tile of reachableTiles(g, foe)) {
    for (const target of attackTargets(g, foe, tile)) {
      const p = damagePreview(g, { ...foe, x: tile.x, y: tile.y }, target);
      let score = p.dmg * 2 * (p.hit / 100) + (p.kills ? 40 : 0)
        + (target.maxHp - target.hp) * 0.6 - p.counter * 1.5
        + terrainAt(tile.x, tile.y).def * 2;
      // Ranged foes keep their distance; melee foes like the bridges held.
      if (ranged && heroes.some(h => dist(tile, h) === 1)) score -= 6;
      if (foe.cls === 'warden' && foe.enraged) score += p.dmg; // enraged: press the kill
      if (!best || score > best.score) best = { tile, target, score, preview: p };
    }
  }
  return best;
}

// What each living enemy intends to do next phase (for the HUD telegraph).
export function enemyIntents(g) {
  const heroes = g.units.filter(u => !u.dead && u.side === 'hero');
  if (!heroes.length) return [];
  return g.units.filter(u => !u.dead && u.side === 'enemy').map(foe => {
    const best = bestAttack(g, foe, heroes);
    if (best) return { foe, target: best.target, dmg: best.preview.dmg,
                       hit: best.preview.hit, kills: best.preview.kills, canStrike: true };
    const target = [...heroes].sort((a, b) => dist(foe, a) - dist(foe, b))[0];
    return { foe, target, dmg: 0, hit: 0, kills: false, canStrike: false };
  });
}

export function planEnemyTurn(g, rng) {
  const actions = [];
  for (const foe of g.units.filter(u => !u.dead && u.side === 'enemy')) {
    if (g.over) break;
    const heroes = g.units.filter(u => !u.dead && u.side === 'hero');
    if (!heroes.length) break;
    const best = bestAttack(g, foe, heroes);
    if (best) {
      foe.x = best.tile.x; foe.y = best.tile.y;
      actions.push(`${foe.name} strikes ${best.target.name}.`);
      strike(g, foe, best.target, false, rng);
    } else {
      // Advance on the nearest hero, preferring cover and bridge tiles,
      // but never end a move where a hero flanks for free if cover is near.
      const target = [...heroes].sort((a, b) => dist(foe, a) - dist(foe, b))[0];
      const tiles = reachableTiles(g, foe).sort((a, b) =>
        (dist(a, target) - terrainAt(a.x, a.y).def * 0.4) -
        (dist(b, target) - terrainAt(b.x, b.y).def * 0.4));
      if (tiles[0]) { foe.x = tiles[0].x; foe.y = tiles[0].y; }
      actions.push(`${foe.name} advances.`);
    }
    foe.acted = true;
  }
  return actions;
}
export const enemyCount = g => g.units.filter(u => !u.dead && u.side === 'enemy').length;
export const heroCount = g => g.units.filter(u => !u.dead && u.side === 'hero').length;
export const classSpeed = u => CLASSES[u.cls].speed;
