"use strict";

// The living snow world behind Solo Sprint: camera, ice, friends, snowballs, sparks and snow.
// solo.js tells it what is true (show); it only draws and never saves or marks anything.
(() => {
  const E = window.snowEngine, F = window.snowFriends;
  const { clamp, mix, smooth, hex, blend, pose, mul, apply, globe, field, weld, carve, gem } = E;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const random = (seed => () => { seed = seed*16807 % 2147483647; return seed/2147483647; })(20261225);
  const spots = [{at:[-2.45,0,.9],yaw:.2},{at:[0,0,-.9],yaw:0},{at:[2.45,0,.9],yaw:-.2}];
  // Where each snowball lands on the ice, relative to the spot.
  const marks = [[-.4,1.42],[.44,.8],[-.3,.58],[.3,1.55]];
  const front = .82, iceY = 1.04;
  // Always bright and white; the light changes a little at each stop.
  const skies = [
    {top:"#6fbdf6",fog:"#eaf6ff",sun:"#fff0d6",sky:"#b4d3f2",ground:"#c4d8f0"},
    {top:"#69cbea",fog:"#ecfafd",sun:"#fff3dc",sky:"#b1dcef",ground:"#c2e2ee"},
    {top:"#86b4ff",fog:"#fff3ea",sun:"#ffe2bd",sky:"#bccdf4",ground:"#d6d6f0"},
    {top:"#a7a9fb",fog:"#fdf0fb",sun:"#ffe3da",sky:"#c6caf6",ground:"#d9d2f2"}
  ].map(s => Object.fromEntries(Object.entries(s).map(([k,v]) => [k,hex(v)])));

  function height(x,z) {
    const d = Math.hypot(x,z+1), far = smooth(5.5,17,d);
    let y = far*(1.1+Math.sin(x*.32+1)*.8+Math.sin(z*.27+x*.12)*.7)*(z < 4 ? 1 : .35)+Math.sin(x*1.1+z*.7)*.035*smooth(1,4,d);
    for (const s of spots) { const q = Math.hypot(x-s.at[0],(z-s.at[2])*1.1); y += .07*smooth(2,1.35,q)-.07*smooth(1.35,.7,q); }
    const pond = Math.hypot((x-.1)/1.75,(z-3.15)/.95);
    return y*smooth(.95,1.15,pond)-.07*smooth(1.16,1.0,pond);
  }
  function ground() {
    const snow = hex("#f1f7ff"), ice = hex("#8fd4f7"), deep = hex("#5fb6ea");
    const paint = (x,y,z) => {
      let shade = 1;
      for (const s of spots) shade = Math.min(shade,mix(.62,1,smooth(.5,1.45,Math.hypot(x-s.at[0],z-s.at[2]))));
      return [...snow,-1,0,shade];
    };
    // The frozen pond is its own round sheet of ice, so its edge stays smooth.
    const pond = {v:[],idx:[]}, sides = 96, rings = 8;
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= sides; i++) {
      const a = i/sides*Math.PI*2, r = j/rings*(1.06+.03*Math.sin(a*3+1)+.02*Math.sin(a*5)), c = blend(deep,ice,smooth(.2,.95,r));
      pond.v.push(.1+Math.sin(a)*r*1.75,-.022,3.15+Math.cos(a)*r*.95,0,1,0,...c,1,.72,0);
      if (j < rings && i < sides) { const q = j*(sides+1)+i; pond.idx.push(q,q+1,q+sides+1,q+1,q+sides+2,q+sides+1); }
    }
    // Fine snow where the camera looks, wide snow around it.
    const inside = (x,z) => x > -6.4 && x < 6.4 && z > -5.4 && z < 6;
    return weld([[field(-30,-26,30,18,120,88,(x,z) => height(x,z)-(inside(x,z) ? .4 : .015),paint)],[field(-8.2,-6.2,8.2,8.4,250,225,height,paint)],[pond]]);
  }
  function hills() {
    // Three soft rows of far hills.
    return weld([[-27,5.2,"#dcebfb",.21,1],[-33,8.4,"#cfe2f8",.16,4],[-40,12,"#c3d8f5",.12,7]].map(([z,h,c,f,o]) =>
      [field(-60,z-6,60,z+3,120,8,(x,q) => h*(.5+.28*Math.sin(x*f+o)+.22*Math.sin(x*f*2.3+o*2)+.05*Math.sin(x*f*7))*smooth(z+3,z-2,q)-.4,() => [...hex(c),.03])]));
  }

  function create(canvas, box) {
    let gfx;
    try { gfx = E.create(canvas); } catch (error) { console.warn(error); }
    if (!gfx) return null;
    const up = m => gfx.upload(m), id = pose();
    const bits = [], still = [];
    const put = (mesh,x,z,s = 1,yaw = 0,dy = 0,lean = 0) => still.push({mesh, m:pose([x,height(x,z)+dy,z],[0,yaw,lean],[s,s,s])});
    let sharp = false, ready = false, running = false, lost = false, last = 0, time = 0, quality = 1, slow = [];
    let want = {view:"start", lap:0, cracks:[0,0,0], freed:[false,false,false], wear:[null,null,null], variant:0, loaded:0, tree:0};
    let rect = null, cam = null, shake = 0, flash = 0, tint = {...skies[0]}, glow = 0;
    const pointer = [0,0];

    // ---------- Building, a little at a time so the page stays quick ----------
    const jobs = [], kits = new Map(), wears = [];
    let shell, shards = [], snowball, fall, sparks, bulbs, dirty = true, soft = .8, seen = "", settle = 0;
    jobs.push(() => { still.push({mesh:up(ground()),m:id},{mesh:up(hills()),m:id,noShadow:true}); });
    jobs.push(() => {
      const a = up(F.pine("#2f9b74","#14604f"));
      for (const [x,z,s,y] of [[-6.2,-3.4,1.25,1],[-8.6,-1.2,1.6,2],[6.6,-3,1.35,3],[9,-.8,1.7,.5],[-4.4,-7.4,1.5,2],[4.9,-7.2,1.6,4],[-11,-5.5,2,1],[11.6,-5.4,2.1,2]]) put(a,x,z,s,y,-.34*s);
    });
    jobs.push(() => {
      const b = up(F.pine("#4fae93","#23766a"));
      for (const [x,z,s,y] of [[-2.7,-10,1.7,1],[2.4,-10.8,1.8,2],[-7.4,-10.5,2,3],[7.8,-11,2.1,4],[-13,-9,2.3,1],[13.5,-9.6,2.4,2],[0,-13.5,2,5],[-5.6,.9,.8,2],[5.9,1,.85,1]]) put(b,x,z,s,y,-.34*s);
    });
    jobs.push(() => {
      put(up(F.cane()),-4.15,2.1,.95,.5,0,.1); put(still.at(-1).mesh,4.2,2.2,.95,2.6,0,-.12);
      put(up(F.cane("#17a673")),-3.85,2.45,.7,1.2,0,-.16); put(still.at(-1).mesh,1.72,-3.3,.9,2,0,-.1);
      put(up(F.snowman()),-3.9,-2.3,.95,.42);
    });
    jobs.push(() => {
      put(up(F.present("#e8263f","#ffffff")),-1.3,-3.1,.95,.4); put(up(F.present("#2f8df0","#ffe08a",.26,.36)),-.45,-2.75,.85,-.3);
      put(up(F.present("#ffb71c","#e8263f",.34,.2)),1,-2.9,.95,.7); put(up(F.present("#17a673","#ffffff",.24,.24)),4.35,-1.6,1.1,.3);
      put(still.at(-4).mesh,3.75,-1.95,.8,1.1);
    });
    jobs.push(() => {
      // The Christmas tree: lights glow brighter as friends come free.
      const list = [[F.pine("#1f8f63","#0d5a45",.75)]], lamps = [], colours = ["#ff3f55","#ffd34d","#39a8ff","#ffffff","#ff7ab0"].map(hex);
      const radius = y => [[.35,1,1.15],[.98,.8,1],[1.55,.6,.9],[2.05,.4,.75]].reduce((r,[b,w,h]) => y < b-.06 ? r : Math.max(r,w*(1-clamp((y-b)/h,0,1))**.85),0);
      for (let i = 0; i < 46; i++) { const t = i/46, y = .42+t*2.15, a = i*2.4, r = radius(y)+.02; (i%3 ? lamps : list).push([i%3 ? globe(Math.sin(a)*r,y,Math.cos(a)*r,.036,.045,.036,colours[i%5],.6,2,6) : globe(Math.sin(a)*r,y-.03,Math.cos(a)*r,.08,.08,.08,colours[(i/3|0)%5],.9,0,12)]); }
      list.push([F.star(),pose([0,2.96,0])]);
      put(up(weld(list)),0,-4.6,1.62,.3,-.1);
      bulbs = {mesh:up(weld(lamps)),m:still.at(-1).m,noShadow:true};
    });
    for (const w of F.wear) jobs.push(() => { if (!w.neck) wears.push({...w,mesh:up(w.make())}); else wears.push({...w,mesh:F.list.map(f => up(w.make(F.heads[f.id].girth)))}); });
    jobs.push(() => {
      shell = up(carve(gem(0,iceY,0,1.2,1.14,.98,26,random,.05,.83),[-1.4,-.2,-1.2,1.4,2.4,1.2],.05,() => [1,1,1],{slack:1.6}));
      for (let i = 0; i < 5; i++) shards.push(up(carve(gem(0,0,0,.2+random()*.1,.2+random()*.14,.16,9,random,.02),[-.4,-.45,-.35,.4,.45,.35],.045,() => [1,1,1])));
      snowball = up(carve((x,y,z) => Math.hypot(x,y,z)-1+.03*Math.sin(x*7+1)*Math.sin(y*6)*Math.sin(z*8+2),[-1.15,-1.15,-1.15,1.15,1.15,1.15],.13,() => [...hex("#f8fbff"),-1]));
    });
    jobs.push(() => {
      fall = gfx.points(420);
      for (let i = 0; i < 420; i++) fall.data.set([random()*16,random()*9,random()*16,.025+random()*.05,1,1,1,.92,0,0],i*10);
      fall.send(420);
      sparks = gfx.points(700);
    });

    // ---------- Friends ----------
    const cast = F.list.map((info,i) => ({info, i, spot:spots[i], parts:null, y:0, yaw:0, vy:0, hop:0, spin:0, squash:0, joy:0, shy:0, blink:1+i, look:[0,0], turn:0, hits:new Float32Array(16), show:[0,0,0,0], jolt:0, broken:false, taps:0}));
    function kit(i,variant) {
      const key = i+":"+variant;
      if (!kits.has(key)) kits.set(key,F.parts(i,variant).map(p => ({...p,mesh:up(p.mesh)})));
      return kits.get(key);
    }
    F.list.forEach((_,i) => jobs.push(() => { cast[i].parts = kit(i,want.variant); cast[i].variant = want.variant; }));

    function poseParts(c, root, t, live) {
      // Works out where every part goes; returns parts to draw.
      const out = [], done = {}, k = c.info.id, wave = c.joy > 0;
      const breath = live ? Math.sin(t*2.1+c.i)*.012 : 0;
      const shut = live && c.blink < .13 ? .08 : 1;
      const arm = c.i === 0 ? (wave ? .75+Math.sin(t*22)*.45 : live ? .06+Math.sin(t*2.1)*.05 : .1) : (wave ? 2.1+Math.sin(t*16)*.3 : live ? .05+Math.sin(t*2.1)*.05 : 0);
      for (const p of c.parts) {
        const n = p.name;
        let r = [0,0,0], s = [1,1,1], tr = [0,0,0];
        if (n === "body") { s = [1-breath,1+breath,1-breath]; r = c.i === 1 ? [0,0,0] : [-c.look[1]*.1,c.look[0]*.3,live ? Math.sin(t*1.3+c.i)*.02 : 0]; }
        if (n === "head") r = [-c.look[1]*.22+(wave ? -.12 : 0),c.look[0]*.55,live ? Math.sin(t*1.1)*.04+(wave ? Math.sin(t*9)*.09 : 0) : 0];
        if (n === "armL") r = [0,0,arm];
        if (n === "armR") r = [0,0,-(c.i === 0 || !wave ? arm : .25)];
        if (n === "tail") r = [0,live ? Math.sin(t*(wave ? 14 : 2.4))*(wave ? .28 : .13) : 0,live ? Math.sin(t*(wave ? 14 : 2.4)+1)*.06 : 0];
        if (n === "earL" || n === "earR") r = [0,0,(n === "earL" ? -1 : 1)*(c.shy*.5+(live ? Math.max(0,Math.sin(t*1.7+(n === "earL" ? 0 : .6))-.94)*4 : 0))];
        if (n === "tuft") r = [Math.sin(t*3)*.06*(live ? 1 : 0),0,Math.sin(t*2.3)*.08*(live ? 1 : 0)];
        if (n === "eyes") { if (wave) continue; s = [1,shut,1]; }
        if (n === "joy" && !wave) continue;
        if (n === "grin" && !wave) continue;
        if (n === "oh" && (wave || live)) continue;
        if (n === "smile" && (wave || !live)) continue;
        const m = mul(p.parent ? done[p.parent] : root,pose(tr,r,s,p.pivot || [0,0,0]));
        done[n] = m;
        out.push({mesh:p.mesh,m});
      }
      return {out,done,key:k};
    }
    function wearing(c,done,index) {
      const w = wears.find(x => x.id === index);
      if (!w) return [];
      const h = F.heads[c.info.id];
      return w.neck ? [{mesh:w.mesh[c.i],m:mul(done.body,pose(h.neck))}] : [{mesh:w.mesh,m:mul(done[h.part],pose(h.top,[h.tilt,0,0],[h.size,h.size,h.size]))}];
    }

    // ---------- Sparks ----------
    function spark(at,n,make) {
      for (let i = 0; i < n && bits.length < 690; i++) bits.push({p:[...at],v:[0,0,0],life:1,age:0,g:-4,drag:1,size:.1,c:[1,1,1],kind:0,turn:random()*6,spin:0,...make(i)});
    }
    const puff = (at,power = 1) => spark(at,Math.round(34*power),() => { const a = random()*6.28, u = random()*2-1, s = (.6+random()*2.2)*power; return {v:[Math.cos(a)*s,u*s+.8,Math.sin(a)*s*.6+1.1],life:.5+random()*.5,size:.1+random()*.24,g:-2.5,drag:3,c:[1,1,1]}; });
    const stars = (at,n) => spark(at,n,() => { const a = random()*6.28, s = 1.4+random()*2.6; return {v:[Math.cos(a)*s,1.5+random()*2.8,Math.sin(a)*s*.5+.8],life:.9+random()*.7,size:.16+random()*.16,g:-4.2,drag:1.2,c:[1,.75+random()*.12,.1],kind:2,spin:(random()-.5)*8}; });
    const party = ["#ff3f63","#2f9dff","#ffc02e","#22c07f","#b06cff"].map(c => [1,3,5].map(i => parseInt(c.slice(i,i+2),16)/255));
    const confetti = (at,n) => spark(at,n,i => { const a = random()*6.28, s = 1+random()*3; return {v:[Math.cos(a)*s,3+random()*4,Math.sin(a)*s*.6+.6],life:2+random()*1.4,size:.13+random()*.08,g:-4.4,drag:1.5,c:party[i%5],kind:1,spin:(random()-.5)*12}; });

    // ---------- Snowball and ice ----------
    let shot = null, held = 0;
    const chunks = [];
    const lift = (c,x,y,z) => [c.spot.at[0]+x*Math.cos(c.spot.yaw)+z*Math.sin(c.spot.yaw), y, c.spot.at[2]-x*Math.sin(c.spot.yaw)+z*Math.cos(c.spot.yaw)];
    function through(sx,sy,d) {
      // A point d metres in front of the camera behind this spot on the screen (0 to 1).
      const v = cam.view, [tx,ty,lx,ly] = cam.lens, a = (sx*2-1+lx)*tx, b = (1-sy*2+ly)*ty;
      return [0,1,2].map(i => cam.eye[i]+(v.x[i]*a+v.y[i]*b-v.z[i])*d);
    }
    const handSpot = () => through((rect.x+rect.w/2)/innerWidth,(rect.y+rect.h*.93)/innerHeight,3.4);
    // The held snowball fits the visible part of the scene, whatever its height.
    const handSize = full => 1.7*Math.min(rect.h/innerHeight,rect.w/innerWidth*1.2)*(.055+.075*full);
    function burst(c,n,at,power) {
      for (let i = 0; i < n; i++) {
        const x = at ? at[0]+(random()-.5)*.3 : (random()-.5)*2, y = at ? at[1]+(random()-.5)*.3 : .15+random()*1.9, z = at ? front : (random()-.5)*1.5, s = at ? .25+random()*.25 : .55+random()*.95;
        chunks.push({mesh:shards[i%shards.length],p:lift(c,x,y,z),v:[(x*1.5+(random()-.5)*2)*power,(1.5+random()*3.2)*power,(z*1.4+.9+random()*1.5)*power],r:[random()*6,random()*6,random()*6],w:[(random()-.5)*9,(random()-.5)*9,(random()-.5)*9],s,age:0,life:1.5+random()*1.1});
      }
    }
    function hitIce(c,index,good) {
      const [x,y] = marks[index%4], at = lift(c,x,y,front+.06);
      puff(at,good ? 1.25 : .9);
      c.jolt = good ? .5 : .22;
      if (good) { shake = calm.matches ? 0 : .16; flash = .35; burst(c,5,[x,y],.7); stars(at,12); }
      else c.shy = 1;
    }

    // ---------- Camera ----------
    const lens = 28;
    let eye = null, at = null, shift = [0,0], trip = null, far = 12;
    function goal() {
      const W = innerWidth, H = innerHeight, r = rect || {x:0,y:0,w:W,h:H}, aspect = W/H, ty = Math.tan(lens*Math.PI/360), tx = ty*aspect;
      const wide = want.view === "all", c = cast[want.lap];
      const [w,h,look,yaw,pitch] = wide ? [8.3,3.7,[0,1.12,-.2],0,.13] : [2.75,2.75,[c.spot.at[0],1.12,c.spot.at[2]],c.spot.yaw*.55,.1];
      const d = Math.max(h/(2*ty*Math.max(r.h/H,.12)*.93),w/(2*tx*Math.max(r.w/W,.12)*.96));
      return {at:look, d, eye:[look[0]+Math.sin(yaw)*Math.cos(pitch)*d,look[1]+Math.sin(pitch)*d,look[2]+Math.cos(yaw)*Math.cos(pitch)*d],
        shift:[(r.x+r.w/2)/W*2-1,1-(r.y+r.h/2)/H*2]};
    }

    // ---------- One frame ----------
    function step(dt) {
      time += dt;
      const g = goal();
      if (!eye || calm.matches) { eye = g.eye; at = g.at; shift = g.shift; far = g.d+2.5; trip = null; }
      else if (trip) {
        trip.t = Math.min(1,trip.t+dt/trip.time);
        const e = trip.t < .5 ? 4*trip.t**3 : 1-(-2*trip.t+2)**3/2, arc = Math.sin(e*Math.PI)*trip.rise;
        eye = trip.eye.map((v,i) => mix(v,g.eye[i],e)+(i === 1 ? arc : 0));
        at = trip.at.map((v,i) => mix(v,g.at[i],e));
        shift = trip.shift.map((v,i) => mix(v,g.shift[i],e));
        far = mix(trip.far,g.d+2.5,e);
        if (trip.t === 1) trip = null;
      } else {
        const k = 1-Math.exp(-dt*7);
        eye = eye.map((v,i) => mix(v,g.eye[i],k)); at = at.map((v,i) => mix(v,g.at[i],k)); shift = shift.map((v,i) => mix(v,g.shift[i],k)); far = mix(far,g.d+2.5,k);
      }
      const sky = skies[want.view === "all" ? 0 : want.lap+1], ease = calm.matches ? 1 : 1-Math.exp(-dt*2);
      for (const k in tint) tint[k] = blend(tint[k],sky[k],ease);
      glow = mix(glow,want.tree/3,ease);
      shake *= Math.exp(-dt*9);
      flash *= Math.exp(-dt*7);

      for (const c of cast) {
        const freed = want.freed[c.i] || c.broken;
        c.joy = Math.max(0,c.joy-dt); c.shy = Math.max(0,c.shy-dt*1.2); c.jolt = Math.max(0,c.jolt-dt);
        c.blink -= dt;
        if (c.blink < 0) c.blink = 1.8+Math.random()*3.4;
        const lx = freed || want.lap === c.i ? pointer[0] : 0, ly = pointer[1], k = 1-Math.exp(-dt*5);
        c.look = [mix(c.look[0],freed ? clamp(lx+Math.sin(time*.6+c.i*2)*.25,-1,1) : 0,k),mix(c.look[1],freed ? ly : 0,k)];
        if (freed && want.party && !calm.matches && c.vy === 0 && c.y === 0 && Math.sin(time*2.2+c.i*2.1) > .985) { c.vy = 3; c.joy = .7; }
        if (c.vy || c.y > 0) {
          c.vy -= 13*dt; c.y += c.vy*dt;
          if (c.y <= 0) { c.y = 0; c.vy = 0; c.squash = 1; if (c.hop > 0) { c.hop--; c.vy = 3.4; } }
        }
        c.squash = Math.max(0,c.squash-dt*4.5);
        c.spin = Math.max(0,c.spin-dt*1.35);
        // Cracks grow outwards from each place a snowball hit.
        const n = freed ? 0 : want.cracks[c.i];
        for (let i = 0; i < 4; i++) {
          const goalR = i < n ? (n > 3 ? 1.15 : .8)+c.taps*.45 : 0;
          c.show[i] = goalR > c.show[i] ? mix(c.show[i],goalR,calm.matches ? 1 : 1-Math.exp(-dt*9)) : goalR;
          c.hits.set([marks[i][0],marks[i][1],front,c.show[i]],i*4);
        }
      }
      if (shot) {
        shot.t += dt/shot.time;
        if (shot.t >= 1) { const s = shot; shot = null; hitIce(s.c,s.index,s.good); s.done(); }
        else if (Math.random() < .8) spark(shot.p,1,() => ({v:[0,0,0],life:.35,size:.12,g:-.5,c:[1,1,1]}));
      }
      for (let i = bits.length; i--;) {
        const b = bits[i]; b.age += dt;
        if (b.age > b.life) { bits.splice(i,1); continue; }
        const d = Math.exp(-b.drag*dt);
        b.v = [b.v[0]*d,(b.v[1]+b.g*dt)*(b.kind === 1 ? Math.exp(-b.drag*dt) : 1),b.v[2]*d];
        b.p = b.p.map((v,q) => v+b.v[q]*dt); b.turn += b.spin*dt;
        if (b.p[1] < .05) { b.p[1] = .05; b.v = [0,0,0]; b.spin = 0; }
      }
      for (let i = chunks.length; i--;) {
        const b = chunks[i]; b.age += dt;
        if (b.age > b.life) { chunks.splice(i,1); continue; }
        b.v[1] -= 10.5*dt;
        b.p = b.p.map((v,q) => v+b.v[q]*dt); b.r = b.r.map((v,q) => v+b.w[q]*dt);
        const floor = .1*b.s;
        if (b.p[1] < floor) { b.p[1] = floor; b.v = [b.v[0]*.6,Math.abs(b.v[1])*.32,b.v[2]*.6]; b.w = b.w.map(v => v*.5); }
      }
    }

    function scene() {
      const solids = [bulbs], ice = [];
      for (const c of cast) {
        if (!c.parts || hidden(c)) continue;
        const freed = want.freed[c.i] || c.broken, sq = freed ? c.squash*Math.sin(c.squash*9)*.16+clamp(c.vy*.018,-.05,.08) : 0;
        const jolt = c.jolt > 0 && !calm.matches ? Math.sin(time*70)*c.jolt*.05 : 0;
        const shiver = !freed && !calm.matches && Math.sin(time*.9+c.i*2) > .55 ? Math.sin(time*46)*.006 : 0;
        const spinE = c.spin > 0 ? (1-(1-c.spin)**2) : 0;
        const root = pose([c.spot.at[0]+jolt+shiver,c.y+.01,c.spot.at[2]],[0,c.spot.yaw*.8+spinE*Math.PI*2,0],[1-sq*.5,1+sq,1-sq*.5]);
        const {out,done} = poseParts(c,root,time,freed);
        if (freed) out.push(...wearing(c,done,want.wear[c.i]));
        const frost = freed ? 0 : mix(.62,.2,want.cracks[c.i]/4);
        for (const o of out) solids.push({...o,frost,flash:freed ? c.squash*.0 : 0});
        if (!freed) ice.push({mesh:shell,m:pose([c.spot.at[0]+jolt,0,c.spot.at[2]],[0,c.spot.yaw,jolt*.4]),hits:c.hits,clear:want.cracks[c.i]/4,flash:c.i === want.lap ? flash : 0});
      }
      if (shot) {
        const t = shot.t, p = shot.from.map((v,i) => mix(v,shot.to[i],t)+(i === 1 ? Math.sin(t*Math.PI)*.75 : 0));
        shot.p = p;
        const s = mix(shot.size,.2+shot.size*.35,t);
        solids.push({mesh:snowball,noShadow:true,m:pose(p,[t*9,t*4,0],[s,s,s])});
      } else if (want.loaded && cam && rect && want.view === "one") {
        const s = handSize(want.loaded), p = handSpot();
        p[1] += Math.sin(time*3)*.02;
        solids.push({mesh:snowball,noShadow:true,m:pose(p,[time*.6,time*.4,0],[s,s,s])});
      }
      for (const b of chunks) { const s = b.s*smooth(b.life,b.life-.45,b.age); ice.push({mesh:b.mesh,m:pose(b.p,b.r,[s,s,s])}); }
      bits.forEach((b,i) => { const t = b.age/b.life, a = b.kind ? smooth(1,.7,t) : (1-t)**1.4*.9; sparks.data.set([...b.p,b.size*(b.kind ? 1 : 1+t*1.5),...b.c,a,b.kind,b.turn],i*10); });
      sparks.send(bits.length);
            return {camera:{eye,at,fov:lens,shift}, sun:[.55,.78,.62], sunC:tint.sun.map(v => v*1.02), skyC:tint.sky.map(v => v*.72), gndC:tint.ground.map(v => v*.5),
        fogC:tint.fog, topC:tint.top, far, still, changed:dirty, soft:trip || settle > 0 ? soft : 1, focus:[at[0],.8,at[2]-.3], reach:want.view === "all" ? 6.4 : 5, clip:shut(), solids, ice, time, lights:glow,
        points:[{set:fall,count:calm.matches ? 0 : 420,fall:true},{set:sparks,count:bits.length}]};
    }

    // Leaves out what sits behind the question panel once the camera has settled there.
    const shut = () => {
      if (want.view === "all" || trip || !rect || shake > .004) return null;
      const m = 40/innerWidth, n = 40/innerHeight, x = Math.max(0,rect.x/innerWidth-m), w = Math.min(1-x,rect.w/innerWidth+2*m);
      return w < .97 ? [x,0,w,1] : [0,0,1,Math.min(1,(rect.y+rect.h)/innerHeight+n)];
    };
    const hidden = c => { const q = shut(); if (!q || !cam || c.i === want.lap) return false; const p = self.place(c.i,1); return p.x/innerWidth > q[0]+q[2]+.09 || p.x/innerWidth < q[0]-.09; };
    function size() {
      const dpr = Math.min(devicePixelRatio || 1,2)*Math.min(1,quality), w = Math.round(innerWidth*dpr), h = Math.round(innerHeight*dpr), cap = Math.min(1,Math.sqrt(1.7e6*quality/(w*h)));
      const W = Math.max(2,Math.round(w*cap)), H = Math.max(2,Math.round(h*cap));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    }
    function frame(now) {
      if (!running) return;
      requestAnimationFrame(frame);
      const gap = now-last;
      last = now;
      if (jobs.length) {
        const until = performance.now()+12;
        do jobs.shift()(); while (jobs.length && performance.now() < until);
        if (jobs.length) return;
        ready = true;
        canvas.classList.add("ready");
        box?.dispatchEvent(new Event("worldready"));
      }
      if (lost) return;
      // Slower tablets get a slightly softer picture instead of a jerky one.
      if (dirty && gap < 400) { if (gap > 34) soft = Math.max(.42,soft*.93); else if (gap < 19) soft = Math.min(1,soft*1.02); }
      else if (gap < 400) slow.push(gap);
      if (slow.length > 40) { const mid = slow.sort((a,b) => a-b)[20]; slow = []; if (mid > 30 && quality > .6) quality *= .87; else if (mid < 17.8 && quality < 1.5) quality *= 1.1; }
      size();
      // Slow pages take several small steps, so everything still lands on time.
      for (let left = Math.min(.3,Math.max(.001,gap/1000)); left > 0; left -= .034) step(Math.min(left,.034));
      // The still picture is redrawn only when the camera, the light or a shadow moves.
      const airborne = cast.some(c => c.y > 0 || c.spin > 0 || c.squash > 0);
      const now2 = [eye,at,shift,far,tint.top,tint.fog].flat().map(v => v.toFixed(3)).join()+want.freed+cast.map(c => c.broken)+canvas.width+canvas.height+want.wear+shut();
      const moving = airborne || now2 !== seen;
      settle = moving ? .12 : Math.max(0,settle-gap/1000);
      dirty = moving || (settle === 0 && !sharp);
      sharp = !moving && settle === 0;
      seen = now2;
      canvas.style.transform = shake > .004 ? `translate(${((Math.random()-.5)*shake*60).toFixed(1)}px,${((Math.random()-.5)*shake*60).toFixed(1)}px) scale(1.012)` : "";
      cam = gfx.draw(scene());
    }
    function run() { if (running || document.hidden) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
    document.addEventListener("visibilitychange",() => { if (document.hidden) running = false; else run(); });
    canvas.addEventListener("webglcontextlost",e => { e.preventDefault(); lost = true; canvas.classList.remove("ready"); document.body.classList.add("flat"); });
    canvas.addEventListener("webglcontextrestored",() => location.reload());
    addEventListener("pointermove",e => { pointer[0] = e.clientX/innerWidth*2-1; pointer[1] = 1-e.clientY/innerHeight*2; },{passive:true});
    run();

    const wait = (ms,fn) => new Promise(done => setTimeout(() => { fn?.(); done(); },ms));
    const free = i => want.freed[i] || cast[i].broken;
    function cheer(i,big) {
      const c = cast[i];
      c.joy = big ? 2.6 : 1.1;
      if (calm.matches) return;
      c.vy = big ? 4.6 : 3.3; c.hop = big ? 2 : 0; c.y = Math.max(c.y,.001);
      if (big || Math.random() < .4) c.spin = 1;
    }

    const self = {
      get ready() { return ready; },
      // What is true now. A changed view or stop makes the camera fly there.
      show(next, area) {
        const moved = eye && (next.view !== want.view || next.lap !== want.lap);
        if (next.variant !== undefined && next.variant !== want.variant) cast.forEach(c => { if (ready) { c.parts = kit(c.i,next.variant); c.broken = false; c.taps = 0; } });
        if (next.loaded) held = next.loaded;
        want = {...want,...next};
        if (area) rect = {x:area.left,y:area.top,w:area.width,h:area.height};
        for (const c of cast) if (!want.freed[c.i] && want.lap !== c.i) { c.broken = false; c.taps = 0; }
        if (moved && ready && !calm.matches) trip = {t:0,time:1.5,rise:.7,eye,at,shift,far};
      },
      throwAt(from,index,good) {
        const c = cast[want.lap];
        if (!ready || !cam || lost || document.hidden) return Promise.resolve();
        if (calm.matches) { hitIce(c,index,good); return Promise.resolve(); }
        const [x,y] = marks[index%4], start = from ? through(from.x/innerWidth,from.y/innerHeight,3.4) : handSpot();
        return Promise.race([wait(1100),new Promise(done => { shot = {c,index,good,t:0,time:.46,from:start,p:start,to:lift(c,x,y,front),size:handSize(held || .5),done}; })]);
      },
      // One tap on the cracked ice. Returns true when it breaks.
      smash(i,lastTap) {
        const c = cast[i], [x,y] = marks[(c.taps+1)%4];
        c.taps++; c.jolt = .4; flash = .5; shake = calm.matches ? 0 : .12+.05*c.taps;
        if (ready) { burst(c,7,[x,y],.9); puff(lift(c,x,y,front),.7); }
        if (!lastTap) return;
        c.broken = true; flash = 1.2; shake = calm.matches ? 0 : .4;
        if (!ready) return;
        burst(c,calm.matches ? 0 : 44,null,1);
        const mid = lift(c,0,1,.6);
        puff(mid,2); stars(mid,40); confetti(lift(c,0,1.6,.3),90);
        cheer(i,true);
      },
      poke(i) { if (ready && free(i)) { cheer(i); stars(lift(cast[i],0,1.7,.4),8); return true; } if (ready) { cast[i].jolt = .15; } return false; },
      party(n = 60) { if (ready && !calm.matches) for (const x of [-2.2,0,2.2]) confetti([x,2.4,.6],n/3); },
      cheer(i) { if (ready) cheer(i); },
      // Which friend is under this point on the screen?
      pick(x,y) {
        if (!cam) return -1;
        let best = -1, near = 1e9;
        for (const c of cast) {
          const p = [c.spot.at[0],1,c.spot.at[2]], v = cam.vp, q = [0,1,3].map(r => v[r]*p[0]+v[4+r]*p[1]+v[8+r]*p[2]+v[12+r]);
          const sx = (q[0]/q[2]*.5+.5)*innerWidth, sy = (.5-q[1]/q[2]*.5)*innerHeight, size = innerHeight/(2*cam.lens[1]*q[2]);
          if (Math.abs(x-sx) < size*1.1 && Math.abs(y-sy) < size*1.25 && q[2] < near) { near = q[2]; best = c.i; }
        }
        return best;
      },
      // Where a point on a friend is on the screen, for floating words.
      place(i,high = 2.1) {
        if (!cam) return null;
        const c = cast[i], p = [c.spot.at[0],high,c.spot.at[2]], v = cam.vp, q = [0,1,3].map(r => v[r]*p[0]+v[4+r]*p[1]+v[8+r]*p[2]+v[12+r]);
        return {x:(q[0]/q[2]*.5+.5)*innerWidth,y:(.5-q[1]/q[2]*.5)*innerHeight};
      },
      // Small still pictures for buttons and friend cards.
      snap(kind,which,opt = {}) {
        if (!ready || lost) return "";
        const px = opt.px || 320, keep = [canvas.width,canvas.height], solids = [], ice = [];
        let look = [0,.95,0], eyeAt = [.7,1.5,6.6], fov = 21;
        if (kind === "friend") {
          const c = {...cast[which],parts:kit(which,opt.variant || 0),spot:{at:[0,0,0],yaw:0},look:[.15,0],joy:opt.joy ? 1 : 0,shy:0,blink:1};
          const {out,done} = poseParts(c,id,.35,true);
          solids.push(...out,...wearing(c,done,opt.wear));
        } else {
          const w = wears.find(x => x.id === which);
          if (w.neck) solids.push({mesh:w.mesh[1],m:id}); else solids.push({mesh:w.mesh,m:id});
          look = w.neck ? [0,-.12,0] : [.02,.16,0]; eyeAt = w.neck ? [-.5,1.5,3.5] : [.5,.75,3.7]; fov = 19;
        }
        canvas.width = canvas.height = px;
        dirty = true; sharp = false; seen = "";
        gfx.draw({camera:{eye:eyeAt,at:look,fov},sun:[.5,.8,.7],sunC:tint.sun.map(v => v*1.02),skyC:tint.sky.map(v => v*.8),gndC:tint.ground.map(v => v*.6),fogC:tint.fog,topC:tint.top,far:99,focus:[0,.8,0],reach:2.4,solids,ice,time:0,lights:1,bare:true});
        const url = canvas.toDataURL("image/png");
        [canvas.width,canvas.height] = keep;
        if (cam) cam = gfx.draw(scene());
        return url;
      }
    };
    return self;
  }
  window.snowWorld = {create};
})();
