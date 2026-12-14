// Pure tactics simulation: units, movement flood-fill, combat math, turn order.
import { COLS, ROWS, MAP, TERRAIN, CLASSES, HERO_STARTS, ENEMY_STARTS } from './config.js';

let nextId = 1;
export function makeUnit(cls, side, x, y) {
  const c = CLASSES[cls];
  return { id: nextId++, cls, side, x, y, hp: c.hp, maxHp: c.hp, acted: false,
           shield: 0, guard: 0, cooldown: 0, enraged: false, flash: 0, dead: false, name: c.name };
}
export function newGame(seed = 20261213) {
  nextId = 1;
  const units = [
    ...HERO_STARTS.map(([c,x,y]) => makeUnit(c,'hero',x,y)),
    ...ENEMY_STARTS.map(([c,x,y]) => makeUnit(c,'enemy',x,y)),
  ];
  return { units, round: 1, phase: 'hero', selected: null, cursor: {x:1,y:3},
           log: ['The lanterns are lit. Defeat the Warden and his raiders!'],
           over: null, seed, floaters: [], shake: 0, stats: { dealt: 0, taken: 0, healed: 0, kills: 0 } };
}
export const tileAt = (x,y) => (x<0||y<0||x>=COLS||y>=ROWS) ? '~' : MAP[y][x];
export const terrainAt = (x,y) => TERRAIN[tileAt(x,y)];
export const unitAt = (g,x,y) => g.units.find(u => !u.dead && u.x===x && u.y===y) || null;
export const dist = (a,b) => Math.abs(a.x-b.x) + Math.abs(a.y-b.y);
export function effectiveRange(u) {
  const c = CLASSES[u.cls];
  return c.range + (c.range > 1 && tileAt(u.x,u.y) === 'H' ? 1 : 0);
}
export function reachableTiles(g, u) {
  const budget = CLASSES[u.cls].move, seen = new Map(), q = [{x:u.x,y:u.y,c:0}];
  seen.set(u.x+','+u.y, 0);
  while (q.length) {
    const cur = q.shift();
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const x = cur.x+dx, y = cur.y+dy, t = terrainAt(x,y);
      if (t.cost > 90) continue;
      const occ = unitAt(g,x,y);
      if (occ && occ.side !== u.side) continue;
      const cost = cur.c + t.cost, key = x+','+y;
      if (cost <= budget && (seen.get(key) === undefined || cost < seen.get(key))) {
        seen.set(key, cost); q.push({x,y,c:cost});
      }
    }
  }
  const out = [];
  for (const key of seen.keys()) {
    const [x,y] = key.split(',').map(Number);
    if (!unitAt(g,x,y) || (x===u.x && y===u.y)) out.push({x,y});
  }
  return out;
}
export function attackTargets(g, u, from = u) {
  const r = effectiveRange({...u, x: from.x, y: from.y});
  return g.units.filter(t => !t.dead && t.side !== u.side && dist(from,t) <= r && dist(from,t) >= 1);
}
export function damagePreview(g, atk, def, useAbility = false) {
  const a = CLASSES[atk.cls], d = CLASSES[def.cls];
  let power = a.atk + (atk.enraged ? 3 : 0);
  if (useAbility && atk.cls === 'rogue' && 'FH'.includes(tileAt(atk.x,atk.y))) power += 6;
  // Flanking: an ally of the attacker beside the target opens the guard.
  const flank = g.units.some(u => !u.dead && u.side === atk.side && u.id !== atk.id && dist(u,def) === 1);
  if (flank) power += 2;
  let guard = d.def + (def.shield||0) + (def.guard||0);
  const cover = terrainAt(def.x,def.y).def;
  guard += (useAbility && atk.cls === 'archer') ? 0 : cover;
  const dmg = Math.max(1, power - guard);
  const hit = Math.max(55, Math.min(98, 88 - cover*6 - (dist(atk,def)-1)*4 + (tileAt(atk.x,atk.y)==='H'?6:0) + (flank?8:0)));
  const counter = (!def.dead && dist(atk,def) <= effectiveRange(def))
    ? Math.max(1, Math.floor(((d.atk + (def.enraged?3:0)) - a.def - (atk.shield||0) - (atk.guard||0) - terrainAt(atk.x,atk.y).def) / 2)) : 0;
  return { dmg, hit, cover, counter, flank, kills: dmg >= def.hp };
}
export function turnOrder(g) {
  return [...g.units].filter(u=>!u.dead)
    .sort((a,b) => CLASSES[b.cls].speed - CLASSES[a.cls].speed || a.id - b.id);
}
export function checkEnd(g) {
  const heroes = g.units.some(u=>!u.dead && u.side==='hero');
  const foes = g.units.some(u=>!u.dead && u.side==='enemy');
  if (!foes) g.over = 'victory';
  else if (!heroes) g.over = 'defeat';
  return g.over;
}
export function applyDamage(g, target, amount, label) {
  target.hp -= amount; target.flash = 12;
  if (target.side === 'enemy') g.stats.dealt += amount; else g.stats.taken += amount;
  if (target.cls === 'warden' && !target.enraged && target.hp > 0 && target.hp <= target.maxHp/2) {
    target.enraged = true;
    g.floaters.push({ x: target.x, y: target.y, text: 'ENRAGED +3 ATK', color: '#ffb35c', t: 0 });
    g.log.unshift('The Warden is ENRAGED — +3 ATK! Finish him or fall back.');
  }
  g.floaters.push({ x: target.x, y: target.y, text: '-'+amount, color:'#ffd7d7', t: 0 });
  if (target.hp <= 0) { target.hp = 0; target.dead = true; if (target.side==='enemy') g.stats.kills++;
    g.log.unshift(`${target.name} falls!`); }
  else if (label) g.log.unshift(label);
  checkEnd(g);
}
export function strike(g, atk, def, useAbility, rng) {
  if (useAbility) atk.cooldown = 2;
  const p = damagePreview(g, atk, def, useAbility);
  const roll = Math.floor(rng()*100);
  if (roll >= p.hit) {
    g.floaters.push({ x: def.x, y: def.y, text:'MISS', color:'#cfe3ff', t:0 });
    g.log.unshift(`${atk.name} misses ${def.name} — ${p.cover ? 'the '+terrainAt(def.x,def.y).name.toLowerCase()+' cover saved them' : 'the blow goes wide'} (${p.hit}% hit).`);
    return { hit:false, ...p };
  }
  applyDamage(g, def, p.dmg, `${atk.name} hits ${def.name} for ${p.dmg}${p.flank?' (flanked!)':''}.`);
  if (useAbility && atk.cls === 'mage' && !g.over) {
    for (const t of g.units.filter(t=>!t.dead && t.side==='enemy' && t!==def && dist(t,def)===1))
      applyDamage(g, t, 5, `Ember Burst splashes ${t.name} for 5.`);
  }
  if (!def.dead && p.counter > 0 && !g.over)
    applyDamage(g, atk, p.counter, `${def.name} counters for ${p.counter}.`);
  return { hit:true, ...p };
}
export function useSupportAbility(g, u) {
  if (u.cls === 'knight') {
    let n = 0;
    for (const t of g.units.filter(t=>!t.dead && t.side==='hero' && dist(t,u)<=1)) { t.shield = 4; n++; }
    u.cooldown = 2; g.log.unshift(`Arka raises Aegis Wall — ${n} allies shielded (+4 DEF).`);
    return true;
  }
  if (u.cls === 'cleric') {
    const hurt = g.units.filter(t=>!t.dead && t.side==='hero' && t.hp<t.maxHp && dist(t,u)<=2)
      .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
    if (!hurt) return false;
    const healed = Math.min(14, hurt.maxHp - hurt.hp);
    hurt.hp += healed; g.stats.healed += healed; u.cooldown = 2;
    g.floaters.push({x:hurt.x,y:hurt.y,text:'+'+healed,color:'#b6ffb6',t:0});
    g.log.unshift(`Dewi's Lantern Mend heals ${hurt.name} for ${healed}.`);
    return true;
  }
  return false;
}

export function guardAction(g, u) {
  u.guard = 3;
  g.floaters.push({ x: u.x, y: u.y, text: 'GUARD +3 DEF', color: '#9ad6ff', t: 0 });
  g.log.unshift(`${u.name} guards (+3 DEF until next round).`);
}
// Tiles an enemy could strike next phase: reachable tile + weapon range.
export function dangerTiles(g) {
  const seen = new Set();
  for (const foe of g.units.filter(u => !u.dead && u.side === 'enemy')) {
    for (const tile of reachableTiles(g, foe)) {
      const r = effectiveRange({ ...foe, x: tile.x, y: tile.y });
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++)
        if (Math.abs(x-tile.x) + Math.abs(y-tile.y) <= r && tileAt(x,y) !== '~')
          seen.add(x + ',' + y);
    }
  }
  return [...seen].map(k => { const [x,y] = k.split(',').map(Number); return {x,y}; });
}
export function victoryRank(g) {
  const heroes = g.units.filter(u => !u.dead && u.side === 'hero').length;
  if (g.over !== 'victory') return '—';
  if (heroes >= 5 && g.round <= 8) return 'S';
  if (heroes >= 4 && g.round <= 11) return 'A';
  if (heroes >= 3) return 'B';
  return 'C';
}
