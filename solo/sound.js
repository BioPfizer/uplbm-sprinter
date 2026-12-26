"use strict";

// Small sounds made on the spot. They only play after a tap, and one button turns them off.
(() => {
  const key = "snow-rescue.sound";
  let ctx = null, out = null, on = true;
  try { on = localStorage.getItem(key) !== "off"; } catch { /* Sound still works for this visit. */ }
  function wake() {
    if (!on) return false;
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const soft = ctx.createDynamicsCompressor();
        out = ctx.createGain();
        out.gain.value = .5;
        out.connect(soft).connect(ctx.destination);
      }
      if (ctx.state !== "running") ctx.resume();
      return true;
    } catch { return false; }
  }
  function tone(freq, at = 0, len = .3, {type = "sine", vol = .3, to = freq, hold = .01} = {}) {
    const t = ctx.currentTime+at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq,t);
    if (to !== freq) o.frequency.exponentialRampToValueAtTime(to,t+len);
    g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(vol,t+hold);
    g.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t+len+.05);
  }
  const bell = (f,at,vol = .2,len = 1.1) => { tone(f,at,len,{vol}); tone(f*2.76,at,len*.5,{vol:vol*.3}); tone(f*5.4,at,len*.2,{vol:vol*.14}); };
  function hiss(at,len,{from = 1200, to = from, q = .8, vol = .4, type = "bandpass"} = {}) {
    const n = Math.ceil(ctx.sampleRate*len), buf = ctx.createBuffer(1,n,ctx.sampleRate), d = buf.getChannelData(0), t = ctx.currentTime+at;
    for (let i = 0; i < n; i++) d[i] = (Math.random()*2-1)*(1-i/n)**1.6;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = type; f.Q.value = q; g.gain.value = vol;
    f.frequency.setValueAtTime(from,t); f.frequency.exponentialRampToValueAtTime(to,t+len);
    s.connect(f).connect(g).connect(out);
    s.start(t);
  }
  const shard = (at,vol) => { for (let i = 0; i < 6; i++) tone(2100+Math.random()*3600,at+Math.random()*.16,.1+Math.random()*.2,{type:"triangle",vol:vol*(.3+Math.random()*.7)}); };
  const voices = [
    () => { tone(900,0,.13,{to:1500,type:"triangle",vol:.22}); tone(1000,.15,.16,{to:1750,type:"triangle",vol:.22}); },
    () => { tone(620,0,.14,{to:980,type:"sawtooth",vol:.07}); tone(700,.17,.2,{to:1180,type:"sawtooth",vol:.07}); },
    () => { tone(210,0,.2,{to:330,type:"triangle",vol:.4}); tone(250,.22,.26,{to:390,type:"triangle",vol:.4}); }
  ];
  const sounds = {
    tap:() => tone(560,0,.09,{to:760,type:"triangle",vol:.16}),
    whoosh:() => hiss(0,.42,{from:500,to:2600,vol:.32}),
    crack:() => { hiss(0,.2,{from:3200,to:1400,vol:.8,q:.5}); tone(150,0,.18,{to:60,type:"triangle",vol:.5}); shard(.01,.12); },
    star:() => [784,1047,1319].forEach((f,i) => bell(f,.12+i*.08,.13,.7)),
    puff:() => { hiss(0,.3,{from:900,to:300,vol:.5,type:"lowpass"}); tone(330,.08,.2,{to:270,vol:.14}); },
    shatter:() => { hiss(0,.7,{from:4200,to:900,vol:1,q:.4}); tone(120,0,.35,{to:42,type:"triangle",vol:.7}); for (let i = 0; i < 4; i++) shard(i*.09,.16); },
    // The tune is Jingle Bells (1857), as a music box.
    song:() => [[330,0],[330,.22],[330,.44],[330,.88],[330,1.1],[330,1.32],[330,1.76],[392,1.98],[262,2.2],[294,2.53],[330,2.64]].forEach(([f,t]) => { bell(f*2,t+.5,.15,.9); bell(f*4,t+.5,.03,.5); })
  };
  window.snowSound = {
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem(key,on ? "on" : "off"); } catch { /* Same as above. */ } if (on) { this.play("tap"); } else ctx?.suspend(); return on; },
    play(name) { if (wake()) sounds[name]?.(); },
    voice(i) { if (wake()) voices[i]?.(); }
  };
})();
