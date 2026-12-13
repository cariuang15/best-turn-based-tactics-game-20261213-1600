// Enemy AI: advance over bridges, focus wounded heroes, respect terrain.
import { CLASSES } from './config.js';
import { reachableTiles, attackTargets, damagePreview, strike, dist, terrainAt } from './world.js';

export function planEnemyTurn(g, rng) {
  const actions = [];
  for (const foe of g.units.filter(u=>!u.dead && u.side==='enemy')) {
    if (g.over) break;
    const heroes = g.units.filter(u=>!u.dead && u.side==='hero');
    if (!heroes.length) break;
    let best = null;
    for (const tile of reachableTiles(g, foe)) {
      for (const target of attackTargets(g, foe, tile)) {
        const p = damagePreview(g, {...foe, x:tile.x, y:tile.y}, target);
        const score = p.dmg*2 + (p.kills?40:0) + (target.maxHp-target.hp) - p.counter*1.5
                    + terrainAt(tile.x,tile.y).def*2;
        if (!best || score > best.score) best = { tile, target, score };
      }
    }
    if (best) {
      foe.x = best.tile.x; foe.y = best.tile.y;
      actions.push(`${foe.name} strikes ${best.target.name}.`);
      strike(g, foe, best.target, false, rng);
    } else {
      const target = heroes.sort((a,b)=>dist(foe,a)-dist(foe,b))[0];
      const tiles = reachableTiles(g, foe)
        .sort((a,b)=> (dist(a,target)-terrainAt(a.x,a.y).def*0.4) - (dist(b,target)-terrainAt(b.x,b.y).def*0.4));
      if (tiles[0]) { foe.x = tiles[0].x; foe.y = tiles[0].y; }
      actions.push(`${foe.name} advances.`);
    }
    foe.acted = true;
  }
  return actions;
}
export const enemyCount = g => g.units.filter(u=>!u.dead && u.side==='enemy').length;
export const heroCount = g => g.units.filter(u=>!u.dead && u.side==='hero').length;
export const classSpeed = u => CLASSES[u.cls].speed;
