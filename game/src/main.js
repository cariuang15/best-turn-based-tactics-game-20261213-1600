// Game controller: selection, movement, abilities, enemy phase, screenshots.
import { COLS, ROWS, TILE, BOARD_X, BOARD_Y } from './config.js';
import { newGame, unitAt, reachableTiles, attackTargets, damagePreview, strike,
         useSupportAbility, checkEnd, dist, effectiveRange } from './world.js';
import { planEnemyTurn } from './ai.js';
import { drawGame } from './render.js';
import { beep, toggleMute } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
let g = newGame();
let ui = { title: true, focus: null, moveTiles: null, rangeTiles: null,
           preview: null, previewAtk: null, previewDef: null, hint: '' };
let abilityArmed = false, movedThisTurn = false;
let rngState = 987654321;
const rng = () => (rngState = (rngState*1103515245 + 12345) % 2147483648) / 2147483648;

function refreshOverlays(){
  ui.preview = null;
  if (g.selected && !g.selected.acted && g.phase==='hero'){
    ui.moveTiles = movedThisTurn ? [{x:g.selected.x,y:g.selected.y}] : reachableTiles(g,g.selected);
    const targets = attackTargets(g,g.selected);
    ui.rangeTiles = [];
    const r = effectiveRange(g.selected);
    for (let y=0;y<ROWS;y++) for (let x=0;x<COLS;x++)
      if (Math.abs(x-g.selected.x)+Math.abs(y-g.selected.y) <= r && (x!==g.selected.x||y!==g.selected.y))
        ui.rangeTiles.push({x,y});
    const hover = unitAt(g,g.cursor.x,g.cursor.y);
    if (hover && targets.includes(hover)){
      ui.preview = damagePreview(g,g.selected,hover,abilityArmed);
      ui.previewAtk = g.selected; ui.previewDef = hover;
    }
    ui.hint = abilityArmed ? 'Ability armed — click a target in red range.'
      : movedThisTurn ? 'Click an enemy in red range, A for ability, or Enter to wait.'
      : 'Blue = move · Red = attack range · A = ability';
  } else { ui.moveTiles = null; ui.rangeTiles = null; }
  ui.focus = unitAt(g,g.cursor.x,g.cursor.y) || g.selected || g.units.find(u=>!u.dead&&u.side==='hero');
}
function select(u){
  g.selected = u; abilityArmed = false; movedThisTurn = false;
  if (u){ g.cursor = {x:u.x,y:u.y}; beep('select'); }
  refreshOverlays();
}
function finishHero(u){
  u.acted = true; g.selected = null; abilityArmed = false; movedThisTurn = false;
  if (checkEnd(g)){ beep(g.over==='victory'?'win':'lose'); refreshOverlays(); return; }
  if (g.units.filter(h=>!h.dead&&h.side==='hero').every(h=>h.acted)) enemyPhase();
  else refreshOverlays();
}
function enemyPhase(){
  g.phase = 'enemy'; refreshOverlays(); beep('turn');
  setTimeout(()=>{
    for (const u of g.units) u.shield = u.side==='hero' ? u.shield : 0;
    planEnemyTurn(g, rng);
    g.round++; g.phase = 'hero';
    for (const u of g.units){ u.acted = false; if (u.side==='hero') u.shield = 0; }
    if (checkEnd(g)) beep(g.over==='victory'?'win':'lose');
    else g.log.unshift(`— Round ${g.round}: your turn —`);
    refreshOverlays();
  }, 650);
}
function clickTile(x,y){
  if (ui.title){ ui.title=false; refreshOverlays(); return; }
  if (g.over){ g = newGame(); ui.title=false; select(g.units[0]); return; }
  if (g.phase !== 'hero') return;
  g.cursor = {x,y};
  const clicked = unitAt(g,x,y);
  const sel = g.selected;
  if (sel && !sel.acted){
    if (clicked && clicked.side==='enemy' && attackTargets(g,sel).includes(clicked)){
      const r = strike(g, sel, clicked, abilityArmed, rng);
      beep(r.hit?'hit':'miss'); finishHero(sel); return;
    }
    if (!movedThisTurn && ui.moveTiles?.some(t=>t.x===x&&t.y===y) && !clicked){
      sel.x=x; sel.y=y; movedThisTurn=true; beep('move'); refreshOverlays(); return;
    }
    if (clicked===sel && movedThisTurn){ finishHero(sel); return; }
  }
  if (clicked && clicked.side==='hero' && !clicked.acted) select(clicked);
  else refreshOverlays();
}
function useAbility(){
  const sel = g.selected;
  if (!sel || sel.acted || g.phase!=='hero') return;
  if (sel.cls==='knight' || sel.cls==='cleric'){
    if (useSupportAbility(g,sel)){ beep('heal'); finishHero(sel); }
    else { ui.hint='No wounded ally in lantern range.'; refreshOverlays(); }
  } else {
    abilityArmed = !abilityArmed; beep('select'); refreshOverlays();
  }
}
canvas.addEventListener('click', e=>{
  const r = canvas.getBoundingClientRect();
  const x = Math.floor(((e.clientX-r.left)*1280/r.width - BOARD_X)/TILE);
  const y = Math.floor(((e.clientY-r.top)*720/r.height - BOARD_Y)/TILE);
  if (x>=0&&y>=0&&x<COLS&&y<ROWS) clickTile(x,y);
  else if (ui.title || g.over) clickTile(0,0);
});
canvas.addEventListener('mousemove', e=>{
  const r = canvas.getBoundingClientRect();
  const x = Math.floor(((e.clientX-r.left)*1280/r.width - BOARD_X)/TILE);
  const y = Math.floor(((e.clientY-r.top)*720/r.height - BOARD_Y)/TILE);
  if (x>=0&&y>=0&&x<COLS&&y<ROWS && (x!==g.cursor.x||y!==g.cursor.y)){ g.cursor={x,y}; refreshOverlays(); }
});
window.addEventListener('keydown', e=>{
  const k = e.key.toLowerCase();
  if (k==='tab'){ e.preventDefault();
    const ready=g.units.filter(u=>!u.dead&&u.side==='hero'&&!u.acted);
    if (ready.length) select(ready[(ready.indexOf(g.selected)+1)%ready.length]); return; }
  if (k==='r'){ g=newGame(); ui.title=false; select(g.units[0]); return; }
  if (k==='m'){ toggleMute(); return; }
  if (ui.title && (k==='enter'||k===' ')){ ui.title=false; refreshOverlays(); return; }
  if (k==='a'){ useAbility(); return; }
  if (k==='e' && g.phase==='hero' && !g.over){
    for (const u of g.units.filter(u=>u.side==='hero')) u.acted=true;
    g.selected=null; enemyPhase(); return; }
  const moves={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a2:[-1,0],arrowright:[1,0],d:[1,0]};
  if (moves[k]){ e.preventDefault();
    g.cursor.x=Math.max(0,Math.min(COLS-1,g.cursor.x+moves[k][0]));
    g.cursor.y=Math.max(0,Math.min(ROWS-1,g.cursor.y+moves[k][1]));
    refreshOverlays(); return; }
  if (k==='enter'||k===' ') clickTile(g.cursor.x,g.cursor.y);
  if (k==='escape'){ g.selected=null; abilityArmed=false; refreshOverlays(); }
});
// Deterministic screenshot staging: ?shot=cover|move|attack|victory
function stageShot(name){
  ui.title=false; g=newGame();
  const [knight,archer,mage,cleric,rogue]=g.units;
  if (name==='cover'){ knight.x=3;knight.y=3; rogue.x=3;rogue.y=5; archer.x=2;archer.y=1;
    g.log.unshift('Hold the bridges — defeat the Warden and his raiders!');
    select(knight); g.cursor={x:5,y:3}; refreshOverlays(); }
  if (name==='move'){ knight.x=3;knight.y=3; archer.x=2;archer.y=1; rogue.x=3;rogue.y=5;
    g.log.unshift('Arka holds the bridge — blue tiles show his move.');
    select(knight); g.cursor={x:5,y:3}; refreshOverlays(); }
  if (name==='attack'){ archer.x=5;archer.y=2; mage.x=4;mage.y=4; knight.x=4;knight.y=3;
    const hexer=g.units.find(u=>u.cls==='hexer'); hexer.x=7;hexer.y=2; hexer.hp=14;
    const brute=g.units.find(u=>u.cls==='brute'); brute.x=6;brute.y=4; brute.hp=21;
    abilityArmed=true; select(archer); abilityArmed=true;
    g.cursor={x:7,y:2}; refreshOverlays();
    g.log.unshift('Sinta lines up Piercing Volley through the teak forest.'); }
  if (name==='victory'){ g.round=6;
    for (const u of g.units.filter(u=>u.side==='enemy')){u.dead=true;u.hp=0;}
    knight.x=8;knight.y=3; archer.x=7;archer.y=2; mage.x=7;mage.y=4; cleric.x=6;cleric.y=3; rogue.x=8;rogue.y=4;
    g.over='victory'; g.selected=null; refreshOverlays(); }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else select(g.units[0]);
function frame(t){
  for (const u of g.units) if (u.flash>0) u.flash--;
  g.floaters = g.floaters.filter(f=>++f.t<55);
  drawGame(ctx,g,ui,t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
