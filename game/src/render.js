// Canvas painting: dusk battlefield, character figures, telegraphed enemy
// intent, danger zone, objective HUD, damage preview and battle log.
import { COLS, ROWS, TILE, BOARD_X, BOARD_Y, MAP, CLASSES } from './config.js';
import { tileAt, terrainAt, turnOrder, effectiveRange, victoryRank } from './world.js';

const px = x => BOARD_X + x*TILE, py = y => BOARD_Y + y*TILE;
const hash = (x,y,i) => { let h = (x*374761393 + y*668265263 + i*2246822519) >>> 0;
  h = (h ^ (h>>13)) * 1274126177 >>> 0; return ((h ^ (h>>16)) >>> 0) / 4294967295; };
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function panel(ctx,x,y,w,h,fill='rgba(16,20,44,0.92)'){
  ctx.fillStyle=fill; roundRect(ctx,x,y,w,h,12); ctx.fill();
  ctx.strokeStyle='rgba(242,184,75,0.55)'; ctx.lineWidth=1.5; ctx.stroke();}
function text(ctx,s,x,y,size=15,color='#f5ecd7',align='left',bold=false){
  ctx.fillStyle=color; ctx.font=`${bold?'bold ':''}${size}px Georgia,serif`;
  ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(s,x,y);}
function glow(ctx,x,y,r,color){
  const g=ctx.createRadialGradient(x,y,2,x,y,r);
  g.addColorStop(0,color); g.addColorStop(1,'rgba(255,215,110,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();}

function drawTerrain(ctx, t) {
  // board frame
  ctx.fillStyle='#2a1c3f'; roundRect(ctx,BOARD_X-8,BOARD_Y-8,COLS*TILE+16,ROWS*TILE+16,14); ctx.fill();
  ctx.strokeStyle='rgba(242,184,75,0.7)'; ctx.lineWidth=2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(BOARD_X,BOARD_Y,COLS*TILE,ROWS*TILE); ctx.clip();
  for (let y=0;y<ROWS;y++) for (let x=0;x<COLS;x++) {
    const c = MAP[y][x], X=px(x), Y=py(y);
    const base = {'~':'#1d4e6e','F':'#2e5d3a','H':'#8a6b42','K':'#6e5a2e','R':'#5d5a6e','B':'#7a5230'}[c]
      || ((x+y)%2 ? '#49683c' : '#527544');
    ctx.fillStyle=base; ctx.fillRect(X,Y,TILE,TILE);
    // dusk shading: darker toward the river / east
    ctx.fillStyle=`rgba(20,12,52,${0.04+x*0.012})`; ctx.fillRect(X,Y,TILE,TILE);
    ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=1; ctx.strokeRect(X+.5,Y+.5,TILE-1,TILE-1);
    if (c==='.'||c==='F'){ // grass blades + firefly flowers, deterministic
      ctx.strokeStyle='rgba(190,255,170,0.35)'; ctx.lineWidth=1.4;
      for(let i=0;i<7;i++){const gx=X+8+hash(x,y,i)*60, gy=Y+14+hash(x,y,i+9)*52;
        ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx+3,gy-7);ctx.stroke();}
      if(hash(x,y,3)>0.55){ctx.fillStyle='#ffd76e';
        ctx.beginPath();ctx.arc(X+14+hash(x,y,4)*48,Y+16+hash(x,y,5)*44,2.2,0,7);ctx.fill();}
    }
    if (c==='~'){ ctx.fillStyle='#265f83'; ctx.fillRect(X,Y,TILE,TILE);
      ctx.strokeStyle='rgba(160,220,255,0.65)'; ctx.lineWidth=2;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(X+8,Y+18+i*20);
        ctx.quadraticCurveTo(X+26,Y+10+i*20+Math.sin(t/500+x+y)*3,X+44,Y+18+i*20);
        ctx.quadraticCurveTo(X+58,Y+24+i*20,X+68,Y+18+i*20);ctx.stroke();}
      ctx.fillStyle='rgba(255,243,214,0.5)';
      for(let i=0;i<4;i++){ctx.beginPath();
        ctx.arc(X+10+hash(x,y,i+20)*56,Y+10+hash(x,y,i+30)*56,1.8,0,7);ctx.fill();}
      ctx.fillStyle='rgba(255,255,255,0.25)'; ctx.fillRect(X,Y,3,TILE); ctx.fillRect(X+TILE-3,Y,3,TILE); }
    if (c==='F'){ for(const [ox,oy,s] of [[18,46,1],[48,38,1.25],[34,58,.9],[58,56,.75]]){
      ctx.fillStyle='#4a2f18';ctx.fillRect(X+ox-3,Y+oy,6,11);
      for(const [dy,w,col] of [[0,17,'#173d24'],[-13,13,'#1f5230'],[-24,9,'#2c6e3a']]){
        ctx.fillStyle=col; ctx.beginPath();
        ctx.moveTo(X+ox,Y+oy-30*s+dy*s);ctx.lineTo(X+ox-w*s,Y+oy+dy*s);
        ctx.lineTo(X+ox+w*s,Y+oy+dy*s);ctx.fill();}
      ctx.fillStyle='rgba(255,215,110,0.8)';
      ctx.beginPath();ctx.arc(X+ox+6*s,Y+oy-16*s,1.8,0,7);ctx.fill(); } }
    if (c==='H'){ ctx.fillStyle='#7a5c36'; ctx.beginPath();
      ctx.moveTo(X+4,Y+66);ctx.lineTo(X+38,Y+12);ctx.lineTo(X+72,Y+66);ctx.fill();
      ctx.fillStyle='#a8845a'; ctx.beginPath();
      ctx.moveTo(X+38,Y+12);ctx.lineTo(X+72,Y+66);ctx.lineTo(X+38,Y+66);ctx.fill();
      ctx.fillStyle='#f2e8ce';ctx.beginPath();ctx.moveTo(X+28,Y+28);ctx.lineTo(X+38,Y+12);
      ctx.lineTo(X+48,Y+28);ctx.lineTo(X+42,Y+24);ctx.lineTo(X+38,Y+30);ctx.lineTo(X+33,Y+24);ctx.fill();
      text(ctx,'+1 RNG',X+38,Y+68,9,'#ffe9a8','center',true); }
    if (c==='B'){ ctx.fillStyle='#96683c'; for(let i=0;i<5;i++) ctx.fillRect(X+3,Y+6+i*14,TILE-6,9);
      ctx.strokeStyle='rgba(60,36,14,0.7)';ctx.lineWidth=1;
      for(let i=0;i<5;i++) ctx.strokeRect(X+3.5,Y+6.5+i*14,TILE-7,8);
      ctx.fillStyle='#5e3d1e';ctx.fillRect(X,Y,6,TILE);ctx.fillRect(X+TILE-6,Y,6,TILE);
      for(const ox of [3,TILE-3]){ glow(ctx,X+ox,Y+8,16,'rgba(255,215,110,0.55)');
        ctx.fillStyle='#ffd76e';ctx.beginPath();ctx.arc(X+ox,Y+8,3.5,0,7);ctx.fill(); } }
    if (c==='K'){ ctx.fillStyle='#8a7440';ctx.fillRect(X+12,Y+26,52,40);
      ctx.fillStyle='#a68c4e'; for(let i=0;i<4;i++) ctx.fillRect(X+12+i*14,Y+18,9,10);
      ctx.fillStyle='#5e4a26';ctx.beginPath();ctx.moveTo(X+6,Y+28);ctx.lineTo(X+38,Y+6);
      ctx.lineTo(X+70,Y+28);ctx.fill();
      glow(ctx,X+38,Y+46,26,'rgba(255,215,110,0.6)');
      ctx.fillStyle='#ffd76e';ctx.beginPath();ctx.arc(X+38,Y+46,8+Math.sin(t/300)*1.5,0,7);ctx.fill();
      ctx.strokeStyle='#3a2c10';ctx.lineWidth=2;ctx.strokeRect(X+31,Y+36,14,20); }
    if (c==='R'){ ctx.fillStyle='#8d8aa0';ctx.fillRect(X+12,Y+34,12,30);ctx.fillRect(X+48,Y+24,12,40);
      ctx.fillRect(X+8,Y+28,60,8);
      ctx.fillStyle='#6e6a84';ctx.fillRect(X+12,Y+34,5,30);ctx.fillRect(X+48,Y+24,5,40);
      ctx.strokeStyle='#3f7a4a';ctx.lineWidth=2;ctx.beginPath();
      ctx.moveTo(X+16,Y+64);ctx.quadraticCurveTo(X+10,Y+44,X+20,Y+32);ctx.stroke();
      ctx.beginPath();ctx.moveTo(X+54,Y+64);ctx.quadraticCurveTo(X+62,Y+46,X+54,Y+30);ctx.stroke(); }
  }
  ctx.restore();
}
function drawGlyph(ctx, u, cx, cy, s) {
  const c = CLASSES[u.cls]; ctx.strokeStyle='#14102a'; ctx.fillStyle=c.color; ctx.lineWidth=3;
  const g = c.glyph;
  if (g==='shield'){ ctx.beginPath();ctx.moveTo(cx,cy-20*s);ctx.lineTo(cx+16*s,cy-12*s);
    ctx.lineTo(cx+13*s,cy+12*s);ctx.lineTo(cx,cy+22*s);ctx.lineTo(cx-13*s,cy+12*s);
    ctx.lineTo(cx-16*s,cy-12*s);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff3d6';ctx.beginPath();ctx.arc(cx,cy-2*s,6*s,0,7);ctx.fill(); }
  else if (g==='bow'){ ctx.beginPath();ctx.arc(cx-4*s,cy,19*s,-1.2,1.2);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+7*s,cy-18*s);ctx.lineTo(cx+7*s,cy+18*s);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx-14*s,cy);ctx.lineTo(cx+18*s,cy);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+18*s,cy);ctx.lineTo(cx+9*s,cy-5*s);ctx.lineTo(cx+9*s,cy+5*s);ctx.fill(); }
  else if (g==='flame'){ ctx.beginPath();ctx.moveTo(cx,cy-24*s);
    ctx.quadraticCurveTo(cx+18*s,cy-2*s,cx+9*s,cy+14*s);
    ctx.quadraticCurveTo(cx+3*s,cy+22*s,cx-4*s,cy+16*s);
    ctx.quadraticCurveTo(cx-18*s,cy+2*s,cx-6*s,cy-12*s);
    ctx.quadraticCurveTo(cx-3*s,cy-4*s,cx,cy-24*s);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffe9a8';ctx.beginPath();ctx.arc(cx,cy+8*s,6*s,0,7);ctx.fill(); }
  else if (g==='lantern'){ ctx.strokeRect(cx-11*s,cy-16*s,22*s,32*s);
    ctx.fillStyle='#ffd76e';ctx.beginPath();ctx.arc(cx,cy,9*s,0,7);ctx.fill();
    ctx.beginPath();ctx.moveTo(cx,cy-16*s);ctx.lineTo(cx,cy-24*s);ctx.stroke(); }
  else if (g==='dagger'){ ctx.beginPath();ctx.moveTo(cx+16*s,cy-20*s);ctx.lineTo(cx+4*s,cy+8*s);
    ctx.lineTo(cx-4*s,cy+2*s);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx-2*s,cy+6*s);ctx.lineTo(cx-14*s,cy+18*s);ctx.stroke(); }
  else if (g==='club'){ ctx.save();ctx.translate(cx,cy);ctx.rotate(.6);
    ctx.fillRect(-6*s,-24*s,12*s,38*s);ctx.strokeRect(-6*s,-24*s,12*s,38*s);
    ctx.beginPath();ctx.arc(0,-24*s,11*s,0,7);ctx.fill();ctx.stroke();ctx.restore(); }
  else if (g==='orb'){ ctx.beginPath();ctx.arc(cx,cy-6*s,15*s,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-5*s,cy-11*s,4*s,0,7);ctx.fill();
    ctx.strokeStyle=c.color;ctx.beginPath();ctx.moveTo(cx-16*s,cy+20*s);
    ctx.quadraticCurveTo(cx,cy+8*s,cx+16*s,cy+20*s);ctx.stroke(); }
  else if (g==='spear'){ ctx.beginPath();ctx.moveTo(cx-16*s,cy+20*s);ctx.lineTo(cx+12*s,cy-14*s);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+20*s,cy-22*s);ctx.lineTo(cx+6*s,cy-16*s);ctx.lineTo(cx+14*s,cy-6*s);
    ctx.closePath();ctx.fill();ctx.stroke(); }
  else { ctx.fillRect(cx-18*s,cy-20*s,36*s,40*s);ctx.strokeRect(cx-18*s,cy-20*s,36*s,40*s);
    ctx.fillStyle='#14102a';ctx.fillRect(cx-7*s,cy-2*s,14*s,22*s);
    ctx.fillStyle='#ffd76e';ctx.beginPath();ctx.arc(cx,cy-12*s,5*s,0,7);ctx.fill(); }
}
// A little cloaked figure: hood/head, body in class colours, weapon glyph.
function drawUnit(ctx, u, t, selected) {
  const bob = Math.sin(t/420 + u.id*1.7) * 1.6;
  const cx=px(u.x)+TILE/2, cy=py(u.y)+TILE/2-2+bob, c=CLASSES[u.cls];
  const s = u.cls==='warden' ? 1.18 : 1;
  if (u.side==='hero') glow(ctx,cx,cy,42,'rgba(255,215,110,0.28)');
  if (u.enraged) glow(ctx,cx,cy,48,'rgba(255,110,60,0.45)');
  ctx.fillStyle='rgba(0,0,0,0.4)';ctx.beginPath();ctx.ellipse(cx,cy+30,23,6.5,0,0,7);ctx.fill();
  // side ring on the ground
  ctx.strokeStyle=selected?'#fff3a6':(u.side==='hero'?'rgba(255,233,168,0.85)':'rgba(255,120,120,0.85)');
  ctx.lineWidth=selected?3.5:2.2;
  ctx.beginPath();ctx.ellipse(cx,cy+29,(selected?27+Math.sin(t/180)*2:25),8,0,0,7);ctx.stroke();
  // cloak / body
  const grad=ctx.createLinearGradient(cx,cy-24*s,cx,cy+28*s);
  grad.addColorStop(0,c.color); grad.addColorStop(1,c.dark);
  ctx.fillStyle=grad; ctx.strokeStyle='#14102a'; ctx.lineWidth=2.4;
  ctx.beginPath();
  ctx.moveTo(cx-17*s,cy+27*s);
  ctx.quadraticCurveTo(cx-19*s,cy-4*s,cx-9*s,cy-16*s);
  ctx.lineTo(cx+9*s,cy-16*s);
  ctx.quadraticCurveTo(cx+19*s,cy-4*s,cx+17*s,cy+27*s);
  ctx.quadraticCurveTo(cx,cy+21*s,cx-17*s,cy+27*s);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // belt + trim
  ctx.fillStyle='rgba(20,16,42,0.75)'; ctx.fillRect(cx-13*s,cy+10*s,26*s,5*s);
  ctx.fillStyle='#ffd76e'; ctx.fillRect(cx-3*s,cy+10*s,6*s,5*s);
  // head + hood
  ctx.fillStyle=c.dark; ctx.beginPath(); ctx.arc(cx,cy-20*s,12.5*s,0,7); ctx.fill(); ctx.stroke();
  ctx.fillStyle=u.side==='hero'?'#f2c79b':'#c9a189';
  ctx.beginPath(); ctx.arc(cx,cy-18*s,8.5*s,0,7); ctx.fill();
  ctx.fillStyle=u.side==='hero'?'#241a33':'#ff4040';
  ctx.beginPath();ctx.arc(cx-3.2*s,cy-19*s,1.5*s,0,7);ctx.arc(cx+3.2*s,cy-19*s,1.5*s,0,7);ctx.fill();
  if (u.side==='enemy'){ // horns
    ctx.strokeStyle='#e8dcc0';ctx.lineWidth=2.6;
    ctx.beginPath();ctx.moveTo(cx-10*s,cy-27*s);ctx.quadraticCurveTo(cx-17*s,cy-34*s,cx-15*s,cy-40*s);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+10*s,cy-27*s);ctx.quadraticCurveTo(cx+17*s,cy-34*s,cx+15*s,cy-40*s);ctx.stroke(); }
  if (u.cls==='warden'){ ctx.fillStyle='#ffd76e';
    ctx.beginPath();ctx.moveTo(cx-10,cy-34);ctx.lineTo(cx-6,cy-44);ctx.lineTo(cx,cy-36);
    ctx.lineTo(cx+6,cy-44);ctx.lineTo(cx+10,cy-34);ctx.closePath();ctx.fill();
    text(ctx,'BOSS',cx,cy-52,10,'#ffb35c','center',true); }
  // weapon / class emblem on the chest, offset to the side
  drawGlyph(ctx,u,cx+15*s,cy+2*s,0.52*s);
  if (u.flash>0){ctx.fillStyle='rgba(255,255,255,0.6)';
    ctx.beginPath();ctx.arc(cx,cy,27*s,0,7);ctx.fill();}
  if (u.shield>0||u.guard>0){ctx.strokeStyle='#9ad6ff';ctx.lineWidth=2.6;
    ctx.setLineDash([6,4]);ctx.beginPath();ctx.arc(cx,cy,31*s,0,7);ctx.stroke();ctx.setLineDash([]);
    text(ctx,'🛡',cx-25,cy-24,13,'#9ad6ff','center',true);}
  if (u.acted && u.side==='hero') text(ctx,'✓',cx+26,cy-26,17,'#b6ffb6','center',true);
  if (u.cooldown>0 && u.side==='hero')
    text(ctx,'⏳'+u.cooldown,cx+25,cy+16,11,'#cfc4ea','center',true);
  // name pill + HP bar
  const first=u.name.split(' ')[0];
  ctx.fillStyle='rgba(10,8,32,0.72)';
  const wName=ctx.measureText(first).width+22;
  roundRect(ctx,cx-wName/2,py(u.y)+2,wName,15,7);ctx.fill();
  text(ctx,first,cx,py(u.y)+10,10.5,u.side==='hero'?'#ffe9a8':'#ffb3b3','center',true);
  const w=54, hy=py(u.y)+TILE-13;
  ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(cx-w/2,hy,w,9);
  ctx.fillStyle=u.hp/u.maxHp>0.35?'#7ee08a':'#ff6b6b';
  ctx.fillRect(cx-w/2+1,hy+1,(w-2)*Math.max(0,u.hp/u.maxHp),7);
  text(ctx,`${u.hp}/${u.maxHp}`,cx,hy+4.5,9,'#fff','center',true);
}
export function drawGame(ctx, g, ui, t) {
  const grad=ctx.createLinearGradient(0,0,0,720);
  grad.addColorStop(0,'#1a1440');grad.addColorStop(.45,'#4a2a52');grad.addColorStop(1,'#14102a');
  ctx.fillStyle=grad;ctx.fillRect(0,0,1280,720);
  for(let i=0;i<70;i++){ctx.fillStyle=`rgba(255,243,214,${0.25+hash(i,7,1)*0.6})`;
    ctx.beginPath();ctx.arc(hash(i,3,2)*1280,hash(i,5,3)*110,hash(i,9,4)*1.6+0.5,0,7);ctx.fill();}
  glow(ctx,1226,40,52,'rgba(255,215,110,0.4)');
  ctx.fillStyle='#ffd76e';ctx.beginPath();ctx.arc(1226,40,22,0,7);ctx.fill();
  ctx.fillStyle='#4a2a52';ctx.beginPath();ctx.arc(1217,34,19,0,7);ctx.fill();
  text(ctx,'BENTENG LENTERA TERAKHIR',36,30,29,'#ffe9a8','left',true);
  text(ctx,'Last Lantern Keep · turn-based tactics',38,56,14,'#cfc4ea');
  const heroes=g.units.filter(u=>!u.dead&&u.side==='hero').length;
  const foes=g.units.filter(u=>!u.dead&&u.side==='enemy').length;
  panel(ctx,36,72,430,34,'rgba(16,20,44,0.88)');
  text(ctx,`Objective: defeat the Warden & raiders · Enemies ${foes}/6 · Heroes ${heroes}/5`,
       50,89,13.5,'#f5ecd7','left',true);
  text(ctx,`ROUND ${g.round} · ${g.phase==='hero'?'YOUR TURN':'ENEMY TURN'}`,812,28,19,
       g.phase==='hero'?'#b6ffb6':'#ff9a9a','center',true);
  panel(ctx,560,46,505,46);
  text(ctx,'TURN ORDER',574,69,11,'#f2b84b','left',true);
  turnOrder(g).slice(0,11).forEach((u,i)=>{
    const x=668+i*36;ctx.fillStyle=CLASSES[u.cls].dark;ctx.beginPath();ctx.arc(x,69,15,0,7);ctx.fill();
    ctx.strokeStyle=g.selected===u?'#fff3a6':(u.side==='hero'?'#ffe9a8':'#ff9a9a');
    ctx.lineWidth=g.selected===u?3:2;ctx.stroke();
    if(u.acted&&u.side==='hero'){ctx.fillStyle='rgba(0,0,0,0.55)';
      ctx.beginPath();ctx.arc(x,69,15,0,7);ctx.fill();}
    drawGlyph(ctx,u,x,69,0.5);});
  drawTerrain(ctx,t);
  // danger zone under everything else
  if (ui.dangerOn && ui.danger && g.phase==='hero' && !g.over)
    for (const tile of ui.danger){
      ctx.fillStyle='rgba(255,60,60,0.17)';ctx.fillRect(px(tile.x)+2,py(tile.y)+2,TILE-4,TILE-4);
      ctx.fillStyle='rgba(255,110,110,0.5)';
      ctx.beginPath();ctx.arc(px(tile.x)+TILE-11,py(tile.y)+11,3,0,7);ctx.fill();}
  if (ui.moveTiles) for (const tile of ui.moveTiles){
    ctx.fillStyle=`rgba(110,200,255,${0.22+Math.sin(t/260)*0.07})`;
    roundRect(ctx,px(tile.x)+4,py(tile.y)+4,TILE-8,TILE-8,10);ctx.fill();
    ctx.strokeStyle='rgba(190,235,255,0.95)';ctx.lineWidth=1.6;ctx.stroke();
    ctx.fillStyle='rgba(230,248,255,0.9)';
    ctx.beginPath();ctx.arc(px(tile.x)+TILE/2,py(tile.y)+TILE/2,3.4,0,7);ctx.fill();}
  if (ui.rangeTiles) for (const tile of ui.rangeTiles){
    ctx.fillStyle='rgba(255,90,90,0.20)';ctx.fillRect(px(tile.x)+9,py(tile.y)+9,TILE-18,TILE-18);}
  // enemy intent telegraphs
  if (ui.intents && g.phase==='hero' && !g.over)
    for (const it of ui.intents){
      if (!it.canStrike) continue;
      const x1=px(it.foe.x)+TILE/2,y1=py(it.foe.y)+22,x2=px(it.target.x)+TILE/2,y2=py(it.target.y)+22;
      ctx.strokeStyle=it.kills?'rgba(255,40,40,0.95)':'rgba(255,120,90,0.75)';
      ctx.lineWidth=it.kills?3.4:2.8;ctx.setLineDash([7,6]);
      ctx.beginPath();ctx.moveTo(x1,y1);
      ctx.quadraticCurveTo((x1+x2)/2,Math.min(y1,y2)-34,x2,y2);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=it.kills?'#ff2828':'#ff7a5c';
      ctx.beginPath();ctx.arc(x2,y2-26,10,0,7);ctx.fill();
      text(ctx,'!',x2,y2-26,14,'#fff','center',true);}
  for (const u of g.units.filter(u=>!u.dead)) drawUnit(ctx,u,t,g.selected===u);
  // targetable enemies get corner brackets
  if (ui.targets) for (const u of ui.targets){
    ctx.strokeStyle='#ff5c5c';ctx.lineWidth=3;const X=px(u.x)+5,Y=py(u.y)+5,L=16,S=TILE-10;
    for(const [cx0,cy0,dx,dy] of [[X,Y,1,1],[X+S,Y,-1,1],[X,Y+S,1,-1],[X+S,Y+S,-1,-1]]){
      ctx.beginPath();ctx.moveTo(cx0+dx*L,cy0);ctx.lineTo(cx0,cy0);ctx.lineTo(cx0,cy0+dy*L);ctx.stroke();}}
  // cursor brackets
  ctx.strokeStyle='#fff3a6';ctx.lineWidth=3;
  {const X=px(g.cursor.x)+2,Y=py(g.cursor.y)+2,L=18,S=TILE-4;
   for(const [cx0,cy0,dx,dy] of [[X,Y,1,1],[X+S,Y,-1,1],[X,Y+S,1,-1],[X+S,Y+S,-1,-1]]){
     ctx.beginPath();ctx.moveTo(cx0+dx*L,cy0);ctx.lineTo(cx0,cy0);ctx.lineTo(cx0,cy0+dy*L);ctx.stroke();}}
  for (const f of g.floaters){
    ctx.font='bold 19px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.strokeStyle='rgba(10,8,32,0.9)';ctx.lineWidth=4;
    const fx=px(f.x)+38,fy=py(f.y)+14-f.t*1.1;
    ctx.strokeText(f.text,fx,fy);ctx.fillStyle=f.color;ctx.fillText(f.text,fx,fy);}
  drawSidePanel(ctx,g,ui);
  // tutorial / controls footer
  panel(ctx,28,660,776,44,'rgba(16,20,44,0.88)');
  text(ctx,ui.tutorial||'① Select a hero  ② Move on blue  ③ Hover an enemy to preview  ④ Strike, Guard (G) or Ability (A)',
       44,682,14.5,'#ffe9a8','left',true);
  text(ctx,'Tab next · E end turn · D danger zone · R restart · M mute',1244,682,13,'#9fb7d9','right');
  if (g.over) drawEnd(ctx,g);
  if (ui.title) drawTitle(ctx,t);
}
function drawSidePanel(ctx,g,ui){
  panel(ctx,824,118,420,532);
  const u=ui.focus;
  if (u){ const c=CLASSES[u.cls];
    drawUnitBadge(ctx,u,872,152);
    text(ctx,u.name,906,142,21,c.color,'left',true);
    text(ctx,`${u.side==='hero'?'● Hero':'● Enemy'} · ${terrainAt(u.x,u.y).name} (+${terrainAt(u.x,u.y).def} DEF)${u.enraged?' · ENRAGED':''}`,
         906,166,13.5,'#cfc4ea');
    const rows=[['HP',`${u.hp} / ${u.maxHp}`],['ATK',c.atk+(u.enraged?'+3':'' )],
      ['DEF',c.def+(u.shield?` +${u.shield} shield`:'')+(u.guard?` +${u.guard} guard`:'')],
      ['MOVE',c.move],['RANGE',effectiveRange(u)],['SPEED',c.speed]];
    rows.forEach((r,i)=>{const x=848+(i%3)*132,y=198+Math.floor(i/3)*42;
      text(ctx,r[0],x,y,11,'#f2b84b','left',true);text(ctx,String(r[1]),x,y+17,17,'#fff','left',true);});
    panel(ctx,848,282,372,62,u.cooldown>0?'rgba(44,44,64,0.9)':'rgba(60,44,16,0.9)');
    text(ctx,'★ '+c.ability+(u.side==='hero'?(u.cooldown>0?`  (⏳ ready in ${u.cooldown})`:'  [A]'):'' ),
         864,301,15.5,'#ffe9a8','left',true);
    text(ctx,c.abilityText,864,324,13,'#f5ecd7');
  }
  if (ui.preview){ const p=ui.preview;
    panel(ctx,848,356,372,112,'rgba(70,20,28,0.95)');
    text(ctx,'DAMAGE PREVIEW',864,374,13,'#ff9a9a','left',true);
    text(ctx,`${ui.previewAtk.name} → ${ui.previewDef.name}`,864,395,14.5,'#fff','left',true);
    text(ctx,`${p.dmg} damage · ${p.hit}% hit${p.kills?' · ☠ LETHAL!':''}`,864,420,19,'#ffd76e','left',true);
    text(ctx,`${p.flank?'Flanked +2 dmg · ':''}${p.cover?`Cover +${p.cover} DEF · `:''}${p.counter?`Counter ${p.counter} back`:'No counterattack'}`,
         864,445,13,'#cfc4ea');
  } else {
    text(ctx,ui.hint||'Select a hero: blue = move, red = attack range.',848,372,13.5,'#f5ecd7');
    const threats=(ui.intents||[]).filter(i=>i.canStrike);
    text(ctx,threats.length?'⚠ ENEMY INTENT — they strike next phase:':'No enemy can strike next phase. Advance!',
         848,396,13,threats.length?'#ff9a9a':'#b6ffb6','left',true);
    threats.slice(0,3).forEach((it,i)=>
      text(ctx,`• ${it.foe.name.split('·')[1]?.trim()||it.foe.name} → ${it.target.name.split(' ')[0]}: ${it.dmg} dmg (${it.hit}%)${it.kills?' ☠':''}`,
           864,418+i*21,13,'#ffd7d7'));
    if(!threats.length) text(ctx,'Red dashed line = incoming attack. Guard (G) or move away.',864,418,12.5,'#9fb7d9');
  }
  text(ctx,'TERRAIN',848,486,11,'#f2b84b','left',true);
  text(ctx,'Forest +2 DEF · Hill +1 DEF, +1 ranged range',848,506,12.5,'#cfc4ea');
  text(ctx,'Keep +3 DEF · Bridges = only river crossing',848,526,12.5,'#cfc4ea');
  text(ctx,'Flank (ally beside target) +2 dmg · Guard G +3 DEF',848,546,12.5,'#cfc4ea');
  text(ctx,'BATTLE LOG',848,576,11,'#f2b84b','left',true);
  g.log.slice(0,3).forEach((line,i)=>text(ctx,line.slice(0,54),848,596+i*21,12.5,'#e8e0f5'));
}
function drawUnitBadge(ctx,u,x,y){
  const c=CLASSES[u.cls];
  ctx.fillStyle=c.dark;ctx.beginPath();ctx.arc(x,y,23,0,7);ctx.fill();
  ctx.strokeStyle=u.side==='hero'?'#ffe9a8':'#ff9a9a';ctx.lineWidth=2.5;ctx.stroke();
  drawGlyph(ctx,u,x,y,0.85);
}
function drawTitle(ctx,t){
  ctx.fillStyle='rgba(10,8,32,0.55)';ctx.fillRect(0,0,1280,720);
  panel(ctx,270,120,740,460,'rgba(16,20,44,0.97)');
  glow(ctx,640,205,90,'rgba(255,215,110,0.5)');
  text(ctx,'🏮',640,200,54,'#ffd76e','center',true);
  text(ctx,'BENTENG LENTERA TERAKHIR',640,262,38,'#ffe9a8','center',true);
  text(ctx,'Last Lantern Keep — a turn-based tactics battle',640,296,16,'#cfc4ea','center');
  text(ctx,'The Warden has broken the river gate. Five heroes hold two bridges.',640,336,16,'#f5ecd7','center');
  text(ctx,'① Move on blue tiles   ② Preview every blow   ③ Read enemy intent',640,378,16,'#b6ffb6','center',true);
  text(ctx,'Flank, guard, forest and hills decide who falls. Beware the enraged Warden.',640,408,15,'#cfc4ea','center');
  text(ctx,'▶  CLICK OR PRESS ENTER TO BEGIN',640,472,23,'#ffd76e','center',true);
  text(ctx,'Mouse + keyboard · Tab next hero · A ability · G guard · E end turn',640,518,14,'#9fb7d9','center');
}
function drawEnd(ctx,g){
  ctx.fillStyle='rgba(10,8,32,0.62)';ctx.fillRect(0,0,1280,720);
  panel(ctx,320,190,640,340,'rgba(16,20,44,0.97)');
  const win=g.over==='victory';
  text(ctx,win?'🏮 VICTORY — THE LANTERN BURNS ON':'THE LANTERN GOES DARK',640,262,30,
       win?'#ffe9a8':'#ff9a9a','center',true);
  const heroes=g.units.filter(u=>!u.dead&&u.side==='hero').length;
  text(ctx,win?`The Warden falls in round ${g.round}. ${heroes} heroes still stand.`
              :`The raiders take the Keep in round ${g.round}.`,640,308,17,'#f5ecd7','center');
  if(win){ ctx.fillStyle='#ffd76e';ctx.beginPath();ctx.arc(640,378,40,0,7);ctx.fill();
    ctx.strokeStyle='#8a5a17';ctx.lineWidth=3;ctx.stroke();
    text(ctx,victoryRank(g),640,380,44,'#5e3d1e','center',true);
    text(ctx,`Damage dealt ${g.stats.dealt} · taken ${g.stats.taken} · healed ${g.stats.healed} · foes felled ${g.stats.kills}/6`,
         640,442,15,'#cfc4ea','center'); }
  text(ctx,'Press R or click to play again',640,492,18,'#ffd76e','center',true);
}
export { px, py };
