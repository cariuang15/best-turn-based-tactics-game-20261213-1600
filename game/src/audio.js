// Tiny synthesised sound effects — no audio files, no network.
let ctx = null, muted = false;
export function toggleMute(){ muted = !muted; return muted; }
export function beep(kind){
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { select:[660], move:[440,560], hit:[180,90], miss:[300,220],
                    heal:[720,960], turn:[520,780], win:[523,659,784,1046], lose:[392,330,262] }[kind] || [440];
    notes.forEach((freq,i)=>{
      const o=ctx.createOscillator(), g=ctx.createGain();
      o.type = kind==='hit' ? 'sawtooth' : 'sine'; o.frequency.value=freq;
      g.gain.setValueAtTime(0.08, ctx.currentTime+i*0.09);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime+i*0.09+0.16);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime+i*0.09); o.stop(ctx.currentTime+i*0.09+0.18);
    });
  } catch { /* sound is optional */ }
}
