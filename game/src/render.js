// Canvas painting: dusk battlefield, distinct unit silhouettes, HUD panels.
import { COLS, ROWS, TILE, BOARD_X, BOARD_Y, MAP, CLASSES } from './config.js';
import { tileAt, terrainAt, turnOrder, effectiveRange, dist } from './world.js';

const px = x => BOARD_X + x*TILE, py = y => BOARD_Y + y*TILE;
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function panel(ctx,x,y,w,h,fill='rgba(16,20,44,0.92)'){
  ctx.fillStyle=fill; roundRect(ctx,x,y,w,h,12); ctx.fill();
  ctx.strokeStyle='rgba(242,184,75,0.55)'; ctx.lineWidth=1.5; ctx.stroke();}
function text(ctx,s,x,y,size=15,color='#f5ecd7',align='left',bold=false){
  ctx.fillStyle=color; ctx.font=`${bold?'bold ':''}${size}px Georgia,serif`;
  ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(s,x,y);}

function drawTerrain(ctx, t) {
  for (let y=0;y<ROWS;y++) for (let x=0;x<COLS;x++) {
    const c = MAP[y][x], X=px(x), Y=py(y);
    const base = {'~':'#1d4e6e','F':'#2e5d3a','H':'#8a6b42','K':'#6e5a2e','R':'#5d5a6e','B':'#7a5230'}[c]
      || ((x+y)%2 ? '#49683c' : '#527544');
    ctx.fillStyle=base; ctx.fillRect(X,Y,TILE,TILE);
    ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=1; ctx.strokeRect(X+.5,Y+.5,TILE-1,TILE-1);
    if (c==='~'){ ctx.strokeStyle='rgba(160,220,255,0.6)'; ctx.lineWidth=2;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(X+8,Y+18+i*20);
        ctx.quadraticCurveTo(X+26,Y+10+i*20+Math.sin(t/500+x)*3,X+44,Y+18+i*20);
        ctx.quadraticCurveTo(X+58,Y+24+i*20,X+68,Y+18+i*20);ctx.stroke();} }
    if (c==='F'){ for(const [ox,oy,s] of [[20,44,1],[46,36,1.2],[34,56,.85]]){
      ctx.fillStyle='#173d24'; ctx.beginPath();
      ctx.moveTo(X+ox,Y+oy-34*s);ctx.lineTo(X+ox-15*s,Y+oy);ctx.lineTo(X+ox+15*s,Y+oy);ctx.fill();
      ctx.fillStyle='#4a2f18';ctx.fillRect(X+ox-3,Y+oy,6,10);} }
    if (c==='H'){ ctx.fillStyle='#a8845a'; ctx.beginPath();
      ctx.moveTo(X+8,Y+62);ctx.lineTo(X+38,Y+16);ctx.lineTo(X+68,Y+62);ctx.fill();
      ctx.fillStyle='#e8dcc0';ctx.beginPath();ctx.moveTo(X+29,Y+30);ctx.lineTo(X+38,Y+16);
      ctx.lineTo(X+47,Y+30);ctx.lineTo(X+38,Y+25);ctx.fill(); }
    if (c==='B'){ ctx.fillStyle='#96683c'; for(let i=0;i<5;i++) ctx.fillRect(X+3,Y+6+i*14,TILE-6,9);
      ctx.fillStyle='#5e3d1e';ctx.fillRect(X,Y,5,TILE);ctx.fillRect(X+TILE-5,Y,5,TILE); }
    if (c==='K'){ ctx.fillStyle='#8a7440';ctx.fillRect(X+10,Y+22,56,44);
      ctx.fillStyle='#5e4a26';ctx.beginPath();ctx.moveTo(X+4,Y+24);ctx.lineTo(X+38,Y+4);
      ctx.lineTo(X+72,Y+24);ctx.fill();
      ctx.fillStyle='#ffd76e';ctx.beginPath();ctx.arc(X+38,Y+42,9+Math.sin(t/300)*1.5,0,7);ctx.fill(); }
    if (c==='R'){ ctx.fillStyle='#8d8aa0';ctx.fillRect(X+12,Y+34,12,30);ctx.fillRect(X+48,Y+24,12,40);
      ctx.fillRect(X+8,Y+28,60,8); }
  }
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
function drawUnit(ctx, u, t, selected) {
  const cx=px(u.x)+TILE/2, cy=py(u.y)+TILE/2-4, c=CLASSES[u.cls];
  ctx.fillStyle='rgba(0,0,0,0.35)';ctx.beginPath();ctx.ellipse(cx,cy+27,24,7,0,0,7);ctx.fill();
  ctx.fillStyle=c.dark;ctx.beginPath();ctx.arc(cx,cy,27,0,7);ctx.fill();
  ctx.lineWidth=selected?4:3;ctx.strokeStyle=selected?'#fff3a6':(u.side==='hero'?'#ffe9a8':'#ff9a9a');
  ctx.stroke();
  if (u.flash>0){ctx.fillStyle='rgba(255,255,255,0.65)';ctx.beginPath();ctx.arc(cx,cy,27,0,7);ctx.fill();}
  drawGlyph(ctx,u,cx,cy,0.92);
  if (u.shield>0){ctx.strokeStyle='#9ad6ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,32,0,7);ctx.stroke();}
  const w=52;ctx.fillStyle='rgba(0,0,0,0.65)';ctx.fillRect(cx-w/2,cy+29,w,8);
  ctx.fillStyle=u.hp/u.maxHp>0.35?'#7ee08a':'#ff6b6b';
  ctx.fillRect(cx-w/2+1,cy+30,(w-2)*Math.max(0,u.hp/u.maxHp),6);
  text(ctx,`${u.hp}`,cx,cy+33,10,'#fff','center',true);
  if (u.acted && u.side==='hero') text(ctx,'✓',cx+24,cy-24,16,'#b6ffb6','center',true);
}
export function drawGame(ctx, g, ui, t) {
  const grad=ctx.createLinearGradient(0,0,0,720);
  grad.addColorStop(0,'#1a1440');grad.addColorStop(.45,'#4a2a52');grad.addColorStop(1,'#14102a');
  ctx.fillStyle=grad;ctx.fillRect(0,0,1280,720);
  ctx.fillStyle='#ffd76e';ctx.beginPath();ctx.arc(1170,64,34,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,215,110,0.18)';ctx.beginPath();ctx.arc(1170,64,58,0,7);ctx.fill();
  text(ctx,'BENTENG LENTERA TERAKHIR',36,34,30,'#ffe9a8','left',true);
  text(ctx,'Last Lantern Keep · turn-based tactics',38,62,15,'#cfc4ea');
  text(ctx,`ROUND ${g.round} · ${g.phase==='hero'?'YOUR TURN':'ENEMY TURN'}`,812,34,19,
       g.phase==='hero'?'#b6ffb6':'#ff9a9a','center',true);
  // turn order strip
  panel(ctx,600,52,470,44);
  text(ctx,'TURN ORDER',612,74,11,'#f2b84b','left',true);
  turnOrder(g).slice(0,11).forEach((u,i)=>{
    const x=700+i*33;ctx.fillStyle=CLASSES[u.cls].dark;ctx.beginPath();ctx.arc(x,74,14,0,7);ctx.fill();
    ctx.strokeStyle=u.side==='hero'?'#ffe9a8':'#ff9a9a';ctx.lineWidth=2;ctx.stroke();
    drawGlyph(ctx,u,x,74,0.5);});
  drawTerrain(ctx,t);
  // overlays
  if (ui.moveTiles) for (const tile of ui.moveTiles){
    ctx.fillStyle='rgba(110,200,255,0.26)';ctx.fillRect(px(tile.x)+3,py(tile.y)+3,TILE-6,TILE-6);
    ctx.strokeStyle='rgba(190,235,255,0.9)';ctx.strokeRect(px(tile.x)+3.5,py(tile.y)+3.5,TILE-7,TILE-7);}
  if (ui.rangeTiles) for (const tile of ui.rangeTiles){
    ctx.fillStyle='rgba(255,90,90,0.30)';ctx.fillRect(px(tile.x)+8,py(tile.y)+8,TILE-16,TILE-16);}
  for (const u of g.units.filter(u=>!u.dead)) drawUnit(ctx,u,t,g.selected===u);
  // cursor
  ctx.strokeStyle='#fff3a6';ctx.lineWidth=3;
  ctx.strokeRect(px(g.cursor.x)+2,py(g.cursor.y)+2,TILE-4,TILE-4);
  for (const f of g.floaters) text(ctx,f.text,px(f.x)+38,py(f.y)+18-f.t*1.4,20,f.color,'center',true);
  drawSidePanel(ctx,g,ui);
  text(ctx,'Click / Arrows+Enter select · Tab next hero · A ability · E end turn · R restart · M mute',
       36,692,14,'#cfc4ea');
  if (g.over) drawEnd(ctx,g);
  if (ui.title) drawTitle(ctx);
}
function drawSidePanel(ctx,g,ui){
  panel(ctx,824,118,420,532);
  const u=ui.focus;
  if (u){ const c=CLASSES[u.cls];
    text(ctx,u.name,848,146,22,c.color,'left',true);
    text(ctx,`${u.side==='hero'?'Hero':'Enemy'} · ${terrainAt(u.x,u.y).name} (+${terrainAt(u.x,u.y).def} DEF)`,848,172,14,'#cfc4ea');
    const rows=[['HP',`${u.hp} / ${u.maxHp}`],['ATK',c.atk],['DEF',c.def+(u.shield?` +${u.shield} shield`:'')],
      ['MOVE',c.move],['RANGE',effectiveRange(u)],['SPEED',c.speed]];
    rows.forEach((r,i)=>{const x=848+(i%3)*132,y=204+Math.floor(i/3)*44;
      text(ctx,r[0],x,y,11,'#f2b84b','left',true);text(ctx,String(r[1]),x,y+18,17,'#fff','left',true);});
    panel(ctx,848,292,372,64,'rgba(60,44,16,0.9)');
    text(ctx,'★ '+c.ability,864,312,16,'#ffe9a8','left',true);
    text(ctx,c.abilityText,864,336,13,'#f5ecd7');
  }
  if (ui.preview){ const p=ui.preview;
    panel(ctx,848,368,372,104,'rgba(70,20,28,0.94)');
    text(ctx,'DAMAGE PREVIEW',864,388,13,'#ff9a9a','left',true);
    text(ctx,`${ui.previewAtk.name} → ${ui.previewDef.name}`,864,410,15,'#fff','left',true);
    text(ctx,`${p.dmg} damage · ${p.hit}% hit${p.kills?' · LETHAL!':''}`,864,434,18,'#ffd76e','left',true);
    text(ctx,p.counter?`Counter: ${p.counter} damage back`:'No counterattack',864,456,13,'#cfc4ea');
  } else {
    text(ctx,ui.hint||'Select a hero: blue tiles = move, red = attack range.',848,398,14,'#cfc4ea');
    text(ctx,'Forest +2 DEF · Hill +1 DEF & +1 ranged range',848,424,13,'#9fb7d9');
    text(ctx,'Keep +3 DEF · Bridges are the only river crossing',848,446,13,'#9fb7d9');
  }
  text(ctx,'BATTLE LOG',848,496,12,'#f2b84b','left',true);
  g.log.slice(0,5).forEach((line,i)=>text(ctx,line.slice(0,52),848,520+i*24,13,'#e8e0f5'));
  panel(ctx,848,640-2,170,0); // spacer keeps layout stable
}
function drawTitle(ctx){
  ctx.fillStyle='rgba(10,8,32,0.55)';ctx.fillRect(0,0,1280,720);
  panel(ctx,290,150,700,400,'rgba(16,20,44,0.96)');
  text(ctx,'🏮 BENTENG LENTERA TERAKHIR 🏮',640,225,38,'#ffe9a8','center',true);
  text(ctx,'The Warden has broken the river gate. Five heroes hold the last lantern.',640,275,17,'#f5ecd7','center');
  text(ctx,'Move on blue tiles · strike in red range · preview every blow',640,320,16,'#b6ffb6','center');
  text(ctx,'Forest, hills and the Keep change every plan. Bridges decide the battle.',640,350,16,'#cfc4ea','center');
  text(ctx,'▶  CLICK OR PRESS ENTER TO BEGIN',640,440,22,'#ffd76e','center',true);
  text(ctx,'Keyboard + mouse · Tab next hero · A ability · E end turn',640,490,14,'#9fb7d9','center');
}
function drawEnd(ctx,g){
  ctx.fillStyle='rgba(10,8,32,0.62)';ctx.fillRect(0,0,1280,720);
  panel(ctx,340,210,600,300,'rgba(16,20,44,0.97)');
  const win=g.over==='victory';
  text(ctx,win?'🏮 VICTORY — THE LANTERN BURNS ON':'THE LANTERN GOES DARK',640,290,30,
       win?'#ffe9a8':'#ff9a9a','center',true);
  const heroes=g.units.filter(u=>!u.dead&&u.side==='hero').length;
  text(ctx,win?`The Warden falls in round ${g.round}. ${heroes} heroes still stand.`
              :`The raiders take the Keep in round ${g.round}.`,640,345,17,'#f5ecd7','center');
  text(ctx,'Press R or click to play again',640,420,18,'#ffd76e','center',true);
}
export { px, py, dist };
