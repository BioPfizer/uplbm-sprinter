"use strict";

// The three snow friends, their presents and everything else that stands in the snow.
// Every shape is built here from soft primitives; nothing is downloaded.
(() => {
  const E = window.snowEngine;
  const { hex, blend, smooth, egg, ball, stick, block, ring, join, turn, mirror, carve, globe, tube, weld, pose } = E;
  const white = hex("#ffffff"), snow = hex("#f4f9ff"), ink = hex("#1a1538"), gold = hex("#ffb71c"), red = hex("#e8263f"), pink = hex("#ff8fa6");

  // Names are real Malay words, so meeting a friend teaches one more word.
  const friends = [
    {id:"pipi", name:"Pipi", kind:"Penguin chick", means:"cheeks", height:1.78, wide:.72, look:.55,
      colours:[["#27408f","#ffffff","#ff9a1f"],["#e8527d","#fff6f1","#ffb52e"],["#15836f","#ffffff","#ff8b3d"]]},
    {id:"salji", name:"Salji", kind:"Arctic fox", means:"snow", height:1.9, wide:.78, look:.7,
      colours:[["#62b0f7","#ffffff","#2a5fc4"],["#ffb347","#fffaf0","#e0702a"],["#b79af5","#ffffff","#6a48c9"]]},
    {id:"gebu", name:"Gebu", kind:"Baby yeti", means:"fluffy", height:1.86, wide:.95, look:.6,
      colours:[["#a77bf0","#ffdccb","#fff1d0"],["#56cfae","#ffe6d6","#fff6dc"],["#ff8d8d","#ffeadb","#fff6dc"]]}
  ];

  const eyeball = (x,y,z,r) => {
    // Dark and glossy with a lighter lower half and two highlights.
    const low = hex("#5a46a8");
    return weld([
      [globe(x,y,z,r*.92,r*1.12,r*.62,(a,b) => blend(ink,low,smooth(.05,-.95,b)*.75),.95,0,14)],
      [globe(x+r*.3,y+r*.42,z+r*.5,r*.3,r*.34,r*.16,white,.2,1,8)],
      [globe(x-r*.32,y-r*.42,z+r*.5,r*.15,r*.16,r*.1,white,.2,1,6)]
    ]);
  };
  const arc = (x,y,z,w,h,r,c,bend = 0) => {
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI*i/12; pts.push([x-Math.cos(a)*w,y+Math.sin(a)*h,z-Math.cos(a)**2*bend]); }
    return weld([[tube(pts,r,c,.5,8)],...[0,12].map(i => [globe(...pts[i],r,r,r,c,.5,0,6)])]);
  };
  // Eyes and mouths are separate so faces can change.
  function face(parent, x, y, z, r, mouth, tilt = 0) {
    const [mx,my,mz,mw] = mouth;
    const lip = hex("#4a1c3a"), tongue = hex("#ff6f86");
    return [
      {name:"eyes", parent, pivot:[0,y,z], mesh:weld([[eyeball(x,y,z,r)],[eyeball(-x,y,z,r)]])},
      {name:"joy", parent, pivot:[0,y,z], mesh:weld([1,-1].map(s => [arc(s*x,y-r*.35,z+r*.42,r*.85,r*.95,r*.2,ink,r*.25)]))},
      {name:"smile", parent, pivot:[mx,my,mz], mesh:arc(mx,my,mz,mw,-mw*.55,mw*.14,lip,mw*.2)},
      {name:"grin", parent, pivot:[mx,my,mz], mesh:carve(join(.02,egg(mx,my-mw*.25,mz-.01,mw*.95,mw*.72,mw*.4)),
        [mx-mw*1.2,my-mw*1.4,mz-mw,mx+mw*1.2,my+mw*.8,mz+mw],mw*.12,(a,b) => blend(tongue,lip,smooth(my-mw*.55,my-mw*.38,b)),{gloss:.5})},
      {name:"oh", parent, pivot:[mx,my,mz], mesh:globe(mx,my-mw*.1,mz,mw*.3,mw*.36,mw*.2,lip,.5,0,8)}
    ];
  }

  function pipi([coat,chest,beak]) {
    const A = hex(coat), B = hex(chest), C = hex(beak), deep = blend(A,ink,.35);
    const body = join(.34,egg(0,.62,0,.6,.6,.54),egg(0,1.2,.02,.53,.49,.49));
    const paint = (x,y,z) => {
      const belly = Math.hypot(x/.43,(y-.52)/.47), mask = Math.hypot((Math.abs(x)-.18)/.265,(y-1.2)/.3), chin = Math.hypot(x/.3,(y-1.02)/.2);
      const t = (1-smooth(.96,1.04,Math.min(belly,mask,chin)))*smooth(.02,.12,z);
      return blend(blend(A,deep,smooth(-.1,-.55,z)*.6),B,t);
    };
    const wing = turn(egg(.6,.62,0,.12,.36,.22),[.55,.9,0],[0,0,.32]);
    const feet = mirror(join(.07,egg(.24,.07,.2,.17,.075,.2),ball(.13,.055,.38,.06),ball(.25,.055,.42,.065),ball(.36,.055,.37,.06)));
    const tuft = join(.05,stick([0,1.62,0],[-.03,1.84,-.02],.07,.025),stick([.05,1.62,0],[.12,1.79,-.02],.06,.02),stick([-.06,1.62,0],[-.16,1.76,-.02],.055,.02));
    const wings = s => carve((x,y,z) => wing(x*s,y,z),s > 0 ? [.3,.1,-.35,1.05,1.1,.35] : [-1.05,.1,-.35,-.3,1.1,.35],.035,x => blend(A,deep,.25),{gloss:.3});
    return [
      {name:"body", mesh:carve(body,[-.75,-.05,-.7,.75,1.8,.7],.025,paint,{gloss:.34})},
      {name:"tuft", parent:"body", pivot:[0,1.6,0], mesh:carve(tuft,[-.3,1.45,-.2,.3,1.95,.2],.022,() => A,{gloss:.3})},
      {name:"armL", parent:"body", pivot:[.55,.92,0], mesh:wings(1)}, {name:"armR", parent:"body", pivot:[-.55,.92,0], mesh:wings(-1)},
      {name:"feet", mesh:carve(feet,[-.55,-.05,-.1,.55,.25,.6],.028,() => C,{gloss:.35})},
      {name:"beak", parent:"body", pivot:[0,1.09,.5], mesh:carve(join(.05,egg(0,1.1,.51,.135,.075,.13),egg(0,1.06,.49,.1,.05,.1)),[-.25,.9,.3,.25,1.25,.72],.018,(x,y) => blend(C,hex("#d9641a"),smooth(1.075,1.045,y)*.7),{gloss:.55})},
      {name:"cheeks", parent:"body", mesh:weld([1,-1].map(s => [globe(0,0,0,.095,.07,.03,pink,.15,0,10),pose([s*.33,1.03,.445],[0,s*.62,0])]))},
      ...face("body",.185,1.25,.475,.1,[0,.985,.5,.1]).filter(p => p.name !== "smile" && p.name !== "oh" && p.name !== "grin"),
      {name:"grin", parent:"body", pivot:[0,1.03,.5], mesh:globe(0,1.015,.515,.085,.075,.09,hex("#b3283f"),.4,0,10)}
    ];
  }

  function salji([coat,chest,deepC]) {
    const A = hex(coat), B = hex(chest), D = hex(deepC);
    const body = join(.16,egg(0,.42,-.04,.4,.44,.38),egg(0,.6,.16,.27,.25,.22),
      mirror(egg(.33,.2,-.02,.19,.22,.3)),mirror(stick([.13,.5,.2],[.2,.1,.36],.12,.095)),mirror(egg(.21,.075,.42,.12,.08,.16)),egg(0,.3,.16,.2,.26,.2));
    const bodyPaint = (x,y,z) => {
      const bib = 1-smooth(.9,1.05,Math.hypot(x/.25,(y-.63)/.27)), sock = smooth(.17,.12,y)*smooth(.12,.2,z);
      return blend(blend(A,D,sock*.85),B,bib*smooth(.05,.15,z));
    };
    const head = join(.14,egg(0,1.12,.04,.52,.4,.42),mirror(turn(egg(.45,1.0,.06,.2,.12,.16),[.45,1,.06],[0,0,-.5])),egg(0,1.0,.42,.17,.12,.16));
    const headPaint = (x,y,z) => {
      const muzzle = Math.hypot(x/.3,(y-.96)/.17), side = Math.hypot((Math.abs(x)-.4)/.27,(y-.97)/.15), brow = Math.hypot((Math.abs(x)-.16)/.075,(y-1.36)/.045);
      return blend(A,B,(1-smooth(.92,1.06,Math.min(muzzle,side,brow)))*smooth(-.12,.06,z));
    };
    const ear = (x,y,z) => {
      const t = E.clamp((y-1.32)/.56,0,1), w = .2*(1-t)**.8+.02;
      return Math.max(Math.hypot((x-.33-t*.1)/1,(z-.0)/.55)-w, y-1.9)*.62;
    };
    const earPaint = () => (x,y) => blend(A,D,smooth(.5,.62,(y-1.32)/.56));
    const inner = s => carve(turn(egg(s*.365,1.52,.085,.082,.2,.03),[s*.365,1.52,.085],[-.17,0,-s*.17]),[s*.365-.16,1.28,-.02,s*.365+.16,1.76,.2],.017,() => blend(pink,B,.3),{gloss:.1});
    const path = [];
    for (let i = 0; i <= 8; i++) { const t = i/8; path.push([.1+.78*Math.sin(t*1.9),.2+t*t*1.02,-.36-.22*Math.sin(t*3)+t*.22]); }
    const tail = join(.12,...path.map((p,i) => ball(...p,.1+.17*Math.sin(Math.min(1,(i+.6)/8.6)*2.75))));
    const tailPaint = (x,y) => blend(A,B,smooth(.78,.9,y+Math.sin(x*22)*.035));
    const ears = s => carve((x,y,z) => ear(x*s,y,z),s > 0 ? [.05,1.2,-.2,.72,1.98,.2] : [-.72,1.2,-.2,-.05,1.98,.2],.025,earPaint(s),{gloss:.12});
    return [
      {name:"body", mesh:carve(body,[-.62,-.05,-.5,.62,.98,.68],.025,bodyPaint,{gloss:.14})},
      {name:"tail", parent:"body", pivot:[.1,.25,-.32], mesh:carve(tail,[-.3,-.15,-.95,1.3,1.6,.25],.036,tailPaint,{gloss:.1})},
      {name:"head", parent:"body", pivot:[0,.8,.02], mesh:carve(head,[-.8,.6,-.45,.8,1.62,.72],.024,headPaint,{gloss:.14})},
      {name:"earL", parent:"head", pivot:[.33,1.36,0], mesh:weld([[ears(1)],[inner(1)]])}, {name:"earR", parent:"head", pivot:[-.33,1.36,0], mesh:weld([[ears(-1)],[inner(-1)]])},
      {name:"nose", parent:"head", mesh:carve(join(.03,egg(0,1.06,.575,.068,.045,.045),egg(0,1.035,.58,.035,.04,.035)),[-.12,.95,.48,.12,1.14,.68],.013,() => ink,{gloss:.95})},
      {name:"cheeks", parent:"head", mesh:weld([1,-1].map(s => [globe(0,0,0,.085,.055,.03,pink,.15,0,10),pose([s*.36,.985,.355],[0,s*.75,0])]))},
      ...face("head",.225,1.16,.405,.1,[0,.955,.565,.075])
    ];
  }

  function gebu([coat,skin,hornC]) {
    const A = hex(coat), S = hex(skin), H = hex(hornC), light = blend(A,white,.42), deep = blend(A,ink,.22);
    // Rows of tufts: each row flares out at its lower edge and ends in points.
    const shag = (x,y,z,rows = .19,count = 7) => {
      const a = Math.atan2(x,z), row = Math.floor(y/rows), w = Math.abs(Math.sin(a*count+row*1.7+y*1.2));
      const t = y/rows+w*.42, f = t-Math.floor(t);
      return (1-f)**1.6*.085+w*.012;
    };
    const base = join(.3,egg(0,.72,0,.68,.62,.56),egg(0,1.22,.02,.6,.5,.5));
    const body = (x,y,z) => base(x,y,z)*.92-shag(x,y,z)*smooth(-.02,.2,y)*(1-.75*smooth(.3,.6,z)*smooth(.6,.8,y)*smooth(.62,.4,Math.abs(x)));
    const fur = (x,y,z) => blend(blend(A,deep,smooth(.5,.05,y)*.5),light,smooth(.05,.095,shag(x,y,z))*.7+smooth(1.45,1.75,y)*.25);
    const visage = join(.12,mirror(egg(.15,1.19,.46,.255,.255,.14)),egg(0,1.06,.47,.34,.2,.14));
    const armF = join(.12,stick([.62,.98,.04],[.84,.55,.14],.17,.16),ball(.86,.46,.17,.155));
    const arm = (x,y,z) => armF(x,y,z)*.9-shag(x-.75,y,z-.1,.15,4)*.6*smooth(.45,.56,y);
    const arms = s => carve((x,y,z) => arm(x*s,y,z),s > 0 ? [.35,.2,-.3,1.2,1.3,.5] : [-1.2,.2,-.3,-.35,1.3,.5],.032,
      (x,y,z) => y < .47 ? S : fur(x-s*.75,y,z-.1),{gloss:.08,slack:2.2});
    const feet = mirror(join(.06,egg(.29,.12,.2,.22,.135,.29),ball(.17,.1,.47,.085),ball(.3,.1,.51,.09),ball(.42,.1,.46,.08)));
    const horn = s => tube(Array.from({length:12},(_,i) => { const t = i/11; return [s*(.33+.2*Math.sin(t*1.7)),1.5+t*.36,.04-.06*t]; }),t => .1*(1-t)**.75+.012,t => blend(H,hex("#e2a85d"),Math.abs(Math.sin(t*13))**6*.55+smooth(.6,1,t)*.35),.5,14);
    const fang = s => carve(stick([s*.085,.985,.605],[s*.085,1.05,.6],.026,.012),[s*.085-.05,.93,.54,s*.085+.05,1.1,.66],.01,() => white,{gloss:.7});
    return [
      {name:"body", mesh:carve(body,[-.95,-.08,-.85,.95,1.95,.8],.036,fur,{gloss:.08,slack:2.4})},
      {name:"visage", parent:"body", mesh:carve(visage,[-.5,.78,.2,.5,1.5,.7],.026,() => S,{gloss:.22})},
      {name:"horns", parent:"body", mesh:weld([[horn(1)],[horn(-1)]])},
      {name:"armL", parent:"body", pivot:[.6,1,.04], mesh:arms(1)}, {name:"armR", parent:"body", pivot:[-.6,1,.04], mesh:arms(-1)},
      {name:"feet", mesh:carve(feet,[-.62,-.05,-.15,.62,.34,.68],.03,(x,y,z) => z > .3 ? S : blend(S,A,smooth(.3,.2,z)),{gloss:.18})},
      {name:"nose", parent:"body", mesh:globe(0,1.13,.61,.062,.045,.05,hex("#f0708a"),.7,0,10)},
      {name:"cheeks", parent:"body", mesh:weld([1,-1].map(s => [globe(0,0,0,.075,.05,.025,pink,.15,0,10),pose([s*.29,1.065,.575],[0,s*.42,0])]))},
      {name:"fangs", parent:"body", mesh:weld([[fang(1)],[fang(-1)]])},
      ...face("body",.175,1.23,.565,.1,[0,1.03,.615,.1])
    ];
  }

  // ---------- Presents to wear ----------
  // Built around a head whose top is at the origin; each friend says where that is and how big.
  const heads = {
    pipi:{part:"body",top:[0,1.6,0],size:1,neck:[0,.89,.02],girth:[.6,.55],tilt:-.05}, salji:{part:"head",top:[0,1.45,.02],size:.86,neck:[0,.74,.05],girth:[.4,.4],tilt:.1},
    gebu:{part:"body",top:[0,1.79,.03],size:1.04,neck:[0,.82,.03],girth:[.75,.66],tilt:0}
  };
  const wear = [
    {id:"hat", name:"Santa hat", make() {
      const cone = join(.12,stick([0,.02,0],[.03,.3,-.02],.33,.2),stick([.03,.3,-.02],[.2,.47,-.03],.2,.11),stick([.2,.47,-.03],[.4,.4,-.02],.11,.07));
      const band = (x,y,z) => ring(0,-.02,0,.36,.095)(x,y,z)-.012*Math.sin(x*42)*Math.sin(y*42)*Math.sin(z*42);
      const puff = (x,y,z) => ball(.46,.34,0,.12)(x,y,z)-.014*Math.sin(x*46)*Math.sin(y*46)*Math.sin(z*46);
      return weld([[carve(cone,[-.45,-.1,-.45,.6,.7,.45],.032,() => red,{gloss:.1})],[carve(band,[-.55,-.2,-.55,.55,.16,.55],.03,() => snow,{gloss:.05,slack:2})],[carve(puff,[.28,.16,-.2,.64,.54,.2],.026,() => snow,{gloss:.05,slack:2})]]);
    }},
    {id:"antlers", name:"Antlers", make() {
      const c = hex("#9a5b32"), tip = hex("#e9b679"), t2 = t => blend(c,tip,smooth(.55,1,t));
      const side = s => [
        [tube(Array.from({length:14},(_,i) => { const t = i/13; return [s*(.17+.33*Math.sin(t*1.5)),.02+t*.58,-.03]; }),t => .056-.022*t,t2,.35)],
        [tube(Array.from({length:8},(_,i) => { const t = i/7; return [s*(.35-.17*t*t),.26+t*.26,0]; }),t => .044-.02*t,t2,.35)],
        [tube(Array.from({length:8},(_,i) => { const t = i/7; return [s*(.42+.23*Math.sin(t*1.3)),.36+t*.14,0]; }),t => .042-.018*t,t2,.35)]
      ].map(([m]) => [m]);
      const band = tube(Array.from({length:22},(_,i) => { const a = Math.PI*i/21; return [Math.cos(a)*.5,Math.sin(a)*.44-.38,0]; }),.036,red,.4,10);
      const bell = globe(0,.085,.05,.07,.07,.07,gold,.85,0,12);
      return weld([...side(1),...side(-1),[band],[bell]]);
    }},
    {id:"crown", name:"Crown", make() {
      const gem = [hex("#ff3f63"),hex("#2fb0ff"),hex("#25c281")];
      const wall = (x,y,z) => {
        const a = Math.atan2(x,z), top = .1+.17*Math.abs(Math.cos(a*2.5))**1.4, r = Math.hypot(x,z)-.3-(y+.05)*.18;
        return Math.max(Math.abs(r)-.028,y-top,-.1-y)*.7;
      };
      const list = [[carve(wall,[-.5,-.16,-.5,.5,.38,.5],.022,() => gold,{gloss:.8})],[tube(Array.from({length:33},(_,i) => { const a = i/32*Math.PI*2; return [Math.cos(a)*.31,-.07,Math.sin(a)*.31]; }),.036,hex("#ffcf4a"),.8,10)]];
      for (let i = 0; i < 5; i++) { const a = i*Math.PI*2/5; list.push([globe(Math.sin(a)*.36,.3,Math.cos(a)*.36,.042,.042,.042,hex("#ffe08a"),.85,0,8)],[globe(Math.sin(a)*.335,.05,Math.cos(a)*.335,.05,.058,.035,gem[i%3],.95,0,8)]); }
      return weld(list);
    }},
    {id:"scarf", name:"Scarf", neck:true, make([gx,gz]) {
      const stripe = t => Math.floor(t) % 2 ? red : white;
      const loop = (x,y,z) => { const k = Math.hypot(x/gx,z/gz); return Math.hypot((k-1)*Math.min(gx,gz),(y-.02*Math.cos(x*4))/1.35)-.085; };
      const end = join(.05,stick([.2,0,gz*.98],[.26,-.2,gz*1.06+.03],.075,.085),stick([.26,-.2,gz*1.06+.03],[.29,-.4,gz*1.0+.06],.085,.095));
      return weld([[carve(loop,[-gx-.2,-.22,-gz-.2,gx+.2,.22,gz+.2],.03,(x,y,z) => stripe((Math.atan2(x/gx,z/gz)/Math.PI+1)*11),{gloss:.06})],
        [carve((x,y,z) => Math.max(end(x,y,z),-.42-y),[-.02,-.52,gz*.7,.5,.16,gz*1.3+.12],.026,(x,y) => stripe(-y*13+4),{gloss:.06})]]);
    }}
  ];

  // ---------- Scenery ----------
  // Three or four soft skirts, each with a rim of snow like icing.
  function pine(green,shade,caps = 1) {
    const rows = [[.35,1,1.2],[.95,.8,1.05],[1.52,.6,.95],[2.04,.4,.8]];
    const top = (a,b,k) => { const h = Math.max(k-Math.abs(a-b),0)/k; return Math.max(a,b)+h*h*k*.25; };
    const skirt = ([y,r,h]) => (x,Y,z) => {
      const q = Math.hypot(x,z), a = Math.atan2(x,z), w = r*(1-E.clamp((Y-y)/h,0,1))**.9*(1+.035*Math.sin(a*7+y*5));
      return top(top(q-w,(y-.12*(q/r)**2)-Y,.12),Y-y-h+.05,.08)*.6;
    };
    const tree = join(.03,...rows.map(skirt)), G = hex(green), D = hex(shade);
    const paint = (x,Y,z,n) => {
      const q = Math.hypot(x,z), a = Math.atan2(x,z);
      // The skirt this point belongs to is the widest one here.
      let best = 0, row = rows[0], up = 0;
      for (const r of rows) { const w = Y < r[0]-.16 ? 0 : r[1]*(1-E.clamp((Y-r[0])/r[2],0,1))**.9; if (w > best) { best = w; row = r; } }
      up = Y-row[0]+.12*(q/row[1])**2;
      const edge = row[1]*(.2+.075*Math.sin(a*5+row[0]*9)+.045*Math.sin(a*11+row[0]*4));
      const ice = caps*smooth(edge+.03,edge-.03,up)*smooth(-.75,-.2,n[1])+caps*smooth(2.6,2.66,Y);
      return [...blend(blend(D,G,smooth(-.02,.62,up/row[2]+.1)),snow,Math.min(1,ice)),.05];
    };
    return weld([
      [carve(tree,[-1.2,.1,-1.2,1.2,2.95,1.2],.045,paint,{slack:2.2})],
      [tube([[0,-.4,0],[0,.5,0]],.15,hex("#7d5138"),.1,12)]
    ]);
  }
  function present(c,ribbon,w = .3,h = .28) {
    const a = hex(c), b = hex(ribbon), bow = s => tube(Array.from({length:13},(_,i) => { const t = i/12*Math.PI; return [s*Math.sin(t)*.17,h*2+.02+Math.sin(t)*.13-.0*t,Math.cos(t)*.06]; }),.035,b,.5,8);
    return weld([[carve(join(.01,block(0,h*.86,0,w*.94,h*.86,w*.94,.04),block(0,h*1.75,0,w*1.04,h*.25,w*1.04,.04)),[-w*1.3,-.05,-w*1.3,w*1.3,h*2.3,w*1.3],.032,
      (x,y,z) => Math.abs(x) < w*.2 || Math.abs(z) < w*.2 ? b : a,{gloss:.4})],[bow(1)],[bow(-1)],[globe(0,h*2+.03,0,.06,.05,.06,b,.5,0,8)]]);
  }
  function cane(stripe = "#e8263f") {
    const c = hex(stripe), pts = [];
    for (let i = 0; i <= 12; i++) pts.push([0,i/12*1.25,0]);
    for (let i = 1; i <= 16; i++) { const a = Math.PI*i/16*1.08; pts.push([.26-Math.cos(a)*.26,1.25+Math.sin(a)*.26,0]); }
    return tube(pts,.085,(t,w) => Math.sin(t*46+w) > .1 ? white : c,.75,16);
  }
  function snowman() {
    const lumps = (x,y,z) => .008*Math.sin(x*14)*Math.sin(y*13)*Math.sin(z*15);
    const coal = hex("#2b2742");
    const body = join(.07,ball(0,.46,0,.48),ball(0,1.08,0,.35),ball(0,1.56,0,.27));
    const items = [[carve((x,y,z) => body(x,y,z)-lumps(x,y,z),[-.6,-.08,-.6,.6,1.95,.6],.045,() => [...snow,-1])],
      [tube([[0,1.55,.24],[0,1.54,.5]],t => .052*(1-t)+.008,hex("#ff8a2a"),.3,10)],
      [carve(ring(0,1.33,0,.25,.075),[-.42,1.2,-.42,.42,1.46,.42],.03,(x,y,z) => Math.floor((Math.atan2(x,z)/Math.PI+1)*7)%2 ? hex("#1f9e74") : white,{gloss:.05})],
      [tube([[0,1.74,0],[0,1.79,0]],.31,coal,.3,24)],[tube([[0,1.78,0],[0,2.1,0]],.2,coal,.3,24)],[tube([[0,1.795,0],[0,1.86,0]],.208,red,.3,24)],
      [globe(0,2.1,0,.2,.01,.2,coal,.3,0,10)],[globe(0,1.795,0,.31,.01,.31,coal,.3,0,10)],[globe(0,1.74,0,.31,.01,.31,coal,.3,0,10)]];
    for (const [x,y,z,r] of [[.09,1.62,.245,.032],[-.09,1.62,.245,.032],[0,1.16,.345,.036],[0,1.0,.345,.036],[0,.72,.4,.04]]) items.push([globe(x,y,z,r,r,r*.7,coal,.6,0,8)]);
    for (const s of [1,-1]) items.push([tube([[s*.3,1.12,0],[s*.55,1.3,.05],[s*.78,1.42,.1]],.025,hex("#7d5138"),.1,8)],[tube([[s*.6,1.33,.06],[s*.66,1.48,.06]],.018,hex("#7d5138"),.1,6)]);
    return weld(items);
  }
  function star(r = .3) {
    const C = hex("#ffc62e");
    const f = (x,y,z) => {
      const a = Math.atan2(x,y), s = Math.PI/5, k = Math.abs(((a%(2*s))+3*s)%(2*s)-s), q = Math.hypot(x,y);
      const px = q*Math.cos(k), py = q*Math.sin(k);
      return Math.max((px*.384+py*.923-r*.384),0)*.75+Math.max(Math.abs(z)-.09*(1-q/r*.8),0)*.6-.02;
    };
    return carve(f,[-r*1.3,-r*1.3,-.2,r*1.3,r*1.3,.2],r*.07,() => [...C,.6,.35],{slack:3});
  }

  const makers = {pipi, salji, gebu};
  window.snowFriends = {
    list:friends, wear, heads, makers, pine, present, cane, snowman, star,
    parts:(index,variant) => makers[friends[index].id](friends[index].colours[variant % 3])
  };
})();
