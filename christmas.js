"use strict";

// Shared Christmas drawings, tree light colour and the homework date label.
// Light comes from the top right in every drawing.
(() => {
  // One place for the date rule: until 7 January 2027 the practice is labelled Christmas homework.
  const festive = () => new Date() < new Date(2027,0,7);

  // Saved by index under the key the old colour picker used, so a saved choice keeps its place.
  const lightKey = "bm-sprinter.paint.v1";
  const lights = [["Warm gold","#ffd66e"],["Ice blue","#8fdcff"],["Berry","#ff7598"],["Green","#8af0a4"]];
  function setLights(index) {
    document.documentElement.style.setProperty("--tree-light", (lights[index] || lights[0])[1]);
  }
  function savedLights() {
    try { return Number(window.practiceStore.getItem(lightKey)) || 0; }
    catch { return 0; }
  }

  const art = (cls, box, body) => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;

  // Side view, flying to the right. Two reindeer pull a berry sleigh full of presents.
  const deer = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M181 70 164 86 150 84M194 74 184 93 171 95M231 72 246 87 263 82M221 76 228 95 242 99" stroke="#8f5a34" stroke-width="7"/>
      <path d="M150 84h.1M171 95h.1M263 82h.1M242 99h.1" stroke="#3d2619" stroke-width="8"/>
    </g>
    <path d="M172 58q-12-9-6-15 9 1 14 12z" fill="#f6ead6"/>
    <ellipse cx="204" cy="65" rx="35" ry="18" fill="#b77a4a"/>
    <path d="M176 73q26 14 58 0-9 12-29 12t-29-12z" fill="#e3bd92"/>
    <path d="M186 52q18-6 36 1" fill="none" stroke="#cf9462" stroke-width="4" stroke-linecap="round"/>
    <path d="M219 57 238 30q9-8 18 2l-19 39q-12 4-18-14z" fill="#b77a4a"/>
    <path d="M238 52q-8 14-6 25" fill="none" stroke="#f6ead6" stroke-width="6" stroke-linecap="round"/>
    <g fill="none" stroke="#f3dcae" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M248 24q-10-7-8-21M242 13l-9-4M240 6l6-4M255 24q0-9 11-14l2-7M265 11l9 1"/>
    </g>
    <path d="M243 27q-13-2-15-11 12-2 18 6z" fill="#8f5a34"/>
    <path d="M241 36q1-15 17-14 10 2 14 12l8 4q4 9-5 11-9 3-17-2-16 2-17-11z" fill="#b77a4a"/>
    <path d="M262 39q12-3 19 2 3 8-6 9-9 2-14-4z" fill="#e3bd92"/>
    <circle cx="279" cy="41" r="3.6" fill="#3d2619"/>
    <circle cx="259" cy="34" r="2.6" fill="#2a1a12"/><circle cx="260" cy="33" r=".9" fill="#fff"/>
    <path d="M224 50q11 13 27 8" fill="none" stroke="#c83f58" stroke-width="6" stroke-linecap="round"/>
    <circle cx="240" cy="62" r="4.6" fill="#ffd66e"/><path d="M237 62h6" stroke="#9a6b16" stroke-width="1.4"/>`;

  const sleigh = () => art("sleigh", "0 0 320 116",
    `<g transform="translate(22 -8)">${deer.replace(/#b77a4a/g,"#8b5b3b").replace(/#8f5a34/g,"#6b4228").replace(/#e3bd92/g,"#b4906e").replace(/#f6ead6|#f3dcae/g,"#c9b291").replace(/#c83f58/g,"#94304a").replace(/#ffd66e/g,"#c99f45")}</g>
    <path d="M117 66Q165 84 230 56" fill="none" stroke="#ffd66e" stroke-width="2.2"/>
    ${deer}
    <path d="M22 50q-9-36 22-35 8-12 20-2 26 1 22 39z" fill="#a9744a"/>
    <path d="M64 13q24 4 22 39H66q6-24-2-39z" fill="#bd8a5d"/>
    <path d="M42 17q9 5 22-2" fill="none" stroke="#ffd66e" stroke-width="3.4" stroke-linecap="round"/>
    <g transform="rotate(-10 40 34)"><rect x="29" y="24" width="23" height="24" rx="3" fill="#3fae86"/><path d="M38 24h5v24h-5z" fill="#eafff6"/></g>
    <g transform="rotate(9 78 40)"><rect x="66" y="30" width="24" height="22" rx="3" fill="#8fdcff"/><path d="M75 30h5v22h-5z" fill="#fff"/></g>
    <path d="M14 45q10-9 17 3 6 15 23 15h42q11 0 12-14 1-11 11-10 9 3 6 17-5 33-36 33H47Q18 88 14 45z" fill="#d6455e"/>
    <path d="M18 62q10 22 36 22h36q18 0 27-13-9 17-30 17H47q-24 0-29-26z" fill="#a82c47"/>
    <path d="M24 49q8 22 32 22h44q14 0 16-19" fill="none" stroke="#ffd66e" stroke-width="4" stroke-linecap="round"/>
    <path d="M96 66q12-2 17-12" fill="none" stroke="#ff8a9d" stroke-width="3" stroke-linecap="round"/>
    <g fill="none" stroke="#f0b94d" stroke-width="6" stroke-linecap="round">
      <path d="M46 87 40 103M92 87l5 16"/><path d="M18 104h99q22 0 20-15-3-10-14-6"/>
    </g>
    <path d="M24 102.5h88" stroke="#ffe7a8" stroke-width="2" stroke-linecap="round"/>`);

  const bulb = (x,y,s=1,glow=true) => `<g class="bulb" transform="translate(${x} ${y}) scale(${s})">
    ${glow ? '<circle r="10" style="fill:var(--tree-light,#ffd66e)" opacity=".22"/>' : ""}
    <rect x="-2.6" y="-7.4" width="5.2" height="3.6" rx="1" fill="#1b4a3c"/>
    <ellipse cy="1" rx="4.6" ry="5.6" style="fill:var(--tree-light,#ffd66e)"/>
    <circle cx="1.6" cy="-1" r="1.5" fill="#fff" opacity=".9"/></g>`;
  const strand = (wire, points) => `<path d="${wire}" fill="none" stroke="#1d5443" stroke-width="2.2" stroke-linecap="round"/>${points.map(([x,y]) => bulb(x,y)).join("")}`;
  const bauble = (x,y,c,dark,r=10) => `<g transform="translate(${x} ${y})">
    <rect x="-3.4" y="${-r-4}" width="6.8" height="6" rx="1.5" fill="#f0c35a"/>
    <circle r="${r}" fill="${c}"/>
    <path d="M${-r*.92} ${r*.25}A${r} ${r} 0 0 0 ${r*.75} ${r*.66}Q${-r*.15} ${r*.55} ${-r*.92} ${r*.25}z" fill="${dark}"/>
    <circle cx="${r*.36}" cy="${-r*.38}" r="${r*.25}" fill="#fff" opacity=".85"/></g>`;
  const snow = "#eef6ff", snowShade = "#c3d8f4";
  const tier = (shape, shade, light, caps) => `<path d="${shape}" fill="#2c8a6b"/><path d="${shade}" fill="#1f6b55"/>
    <path d="${light}" fill="none" stroke="#4fb58c" stroke-width="5" stroke-linecap="round"/>${caps}`;
  // Snow resting on one branch: from a point up the slope down to the tip. side is -1 left, 1 right.
  const drift = (x,y,side,w=1) => `<path d="M${x} ${y}q${-side*3*w} ${-9*w} ${-side*14*w} ${-13*w}q${-side*9*w} ${-9*w} ${-side*17*w} ${-22*w}q${-side*1*w} ${12*w} ${side*2*w} ${17*w}q${-side*7*w} ${1*w} ${-side*8*w} ${8*w}q${side*6*w} ${-2*w} ${side*11*w} ${3*w}q${side*1*w} ${7*w} ${side*8*w} ${6*w}q${side*4*w} ${-3*w} ${side*8*w} ${1*w}q${side*5*w} ${3*w} ${side*10*w} 0z" fill="${snow}"/>`;
  const drifts = (cx,x,y,w) => drift(cx-x,y,-1,w) + drift(cx+x,y,1,w);
  const hem = (points) => points.map(([x,y,r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.34}" fill="${snow}" opacity=".92"/>`).join("");

  const giftBox = (x,y,w,h,c,dark,band,rot=0) => `<g transform="translate(${x} ${y}) rotate(${rot} ${w/2} ${h/2})">
    <rect width="${w}" height="${h}" rx="4" fill="${c}"/><rect width="${w*.3}" height="${h}" rx="4" fill="${dark}"/>
    <rect x="${w*.44}" width="${w*.14}" height="${h}" fill="${band}"/>
    <rect x="-2" width="${w+4}" height="${h*.24}" rx="3" fill="${c}"/><rect x="${w*.44}" width="${w*.14}" height="${h*.24}" fill="${band}"/>
    <path d="M${w*.51} 0q${-w*.36} 2 ${-w*.3} ${-h*.24}q${w*.18} ${-h*.08} ${w*.3} ${h*.24}q${w*.12} ${-h*.32} ${w*.3} ${-h*.24}q${w*.06} ${h*.26} ${-w*.3} ${h*.24}z" fill="none" stroke="${band}" stroke-width="3.6" stroke-linejoin="round"/></g>`;

  // The tree is built in layers. lights: 0 none, 1 one strand at home, 2 the whole tree.
  function tree({lights = 0, baubles = false, star = false, presents = false, label = ""} = {}) {
    return `<svg class="tree" viewBox="0 0 300 372" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} focusable="false">
    <ellipse cx="150" cy="346" rx="132" ry="17" fill="#8fb0dd" opacity=".55"/>
    <path d="M26 348q40-30 124-26t124 26q-60 20-124 20T26 348z" fill="${snow}"/>
    <rect x="134" y="292" width="32" height="44" rx="6" fill="#7a5134"/><rect x="152" y="292" width="14" height="44" rx="6" fill="#95684a"/>
    ${tier("M150 164q34 78 112 132 10 14-10 16-20-3-32 8-16-14-36 2-18-14-34 0-17-14-34-1-20-16-36-2-13-11-32-7-20-2-10-16 78-54 112-132z",
      "M150 164q-34 78-112 132-10 14 10 16 19-3 32 7 16-14 36 1 10-60 34-156z", "M178 214q26 44 72 80",
      drifts(150,118,307,1.25) + hem([[118,308,12],[184,309,13]]))}
    ${tier("M150 112q28 66 92 110 10 14-10 15-18-3-29 8-15-13-31 1-12-12-23 0-13-12-28 1-16-13-32-1-12-12-30-8-19-1-9-15 64-45 100-111z",
      "M150 112q-28 66-92 110-10 14 9 15 18-3 30 8 15-13 32 0 8-52 21-133z", "M175 154q22 36 57 64",
      drifts(150,98,235,1.1) + hem([[134,233,11],[196,236,9]]))}
    ${tier("M150 66q22 50 72 86 9 13-9 14-16-2-25 7-13-11-27 1-11-10-22 0-13-11-26 1-13-11-27-2-11-7-20-5-18-2-6-16 50-36 80-86z",
      "M150 66q-22 50-72 86-12 14 6 16 9-2 20 5 14-13 27-1 7-40 19-106z", "M170 100q17 27 42 46",
      drifts(150,77,166,.95) + hem([[136,166,10]]))}
    ${tier("M150 30q15 36 52 62 8 12-9 12-13-1-19 6-11-10-24 1-11-10-24-1-11-7-19-6-16-1-8-12 37-27 51-62z",
      "M150 30q-15 36-52 62-8 12 9 12 12-1 19 6 6-30 24-80z", "M164 53q12 18 29 32",
      drifts(150,56,104,.78) + hem([[160,103,8]]))}
    <g class="layer-lights-a"${lights ? "" : ' display="none"'}>
      ${strand("M101 151q52 22 112-6", [[108,153],[134,160],[162,160],[188,155],[207,147]])}
      ${strand("M62 288q90 34 180-10", [[72,291],[102,299],[133,303],[165,300],[197,295],[228,283]])}
    </g>
    <g class="layer-lights-b"${lights > 1 ? "" : ' display="none"'}>
      ${strand("M126 93q28 12 52-6", [[132,95],[153,97],[172,90]])}
      ${strand("M80 220q68 28 142-10", [[90,223],[116,230],[145,231],[174,227],[204,218]])}
    </g>
    <g class="layer-baubles"${baubles ? "" : ' display="none"'}>
      ${bauble(150,76,"#ff6f86","#c83f58",8)}${bauble(121,135,"#ffd66e","#d99b27",9)}${bauble(178,131,"#8fdcff","#4a9fd6",9)}
      ${bauble(98,199,"#ff6f86","#c83f58")}${bauble(150,204,"#f4f8ff","#b7c9ea")}${bauble(201,195,"#ffd66e","#d99b27")}
      ${bauble(75,267,"#8fdcff","#4a9fd6",11)}${bauble(123,271,"#ffd66e","#d99b27",11)}${bauble(178,273,"#ff6f86","#c83f58",11)}${bauble(227,259,"#f4f8ff","#b7c9ea",10)}
    </g>
    <g class="layer-star"${star ? "" : ' display="none"'}>
      <circle cx="150" cy="30" r="27" fill="#ffd66e" opacity=".2"/><circle cx="150" cy="30" r="18" fill="#ffd66e" opacity=".22"/>
      <path d="M150 4l8 17 18 2-14 13 4 19-16-10-16 10 4-19-14-13 18-2z" fill="#ffd15c" stroke="#ffd15c" stroke-width="3" stroke-linejoin="round"/>
      <path d="M150 4l8 17 18 2-14 13 4 19-16-10z" fill="#ffe49a"/>
    </g>
    <g class="layer-presents"${presents ? "" : ' display="none"'}>
      ${giftBox(52,318,46,34,"#d6455e","#a82c47","#ffd66e",-3)}${giftBox(198,322,54,31,"#58b8e8","#3a8fc4","#ffffff",2)}
      ${giftBox(101,333,30,24,"#f0b94d","#cf9230","#c83f58",4)}
    </g>
    </svg>`;
  }

  const gift = () => art("gift-art", "0 0 120 120",
    `<ellipse cx="60" cy="111" rx="48" ry="6" fill="#050b20" opacity=".3"/>
    <rect x="22" y="54" width="76" height="56" rx="8" fill="#d6455e"/><path d="M22 62a8 8 0 0 1 8-8h10v56H30a8 8 0 0 1-8-8z" fill="#a82c47"/>
    <rect x="53" y="54" width="14" height="56" fill="#ffd66e"/>
    <g class="lid"><rect x="15" y="38" width="90" height="22" rx="7" fill="#ee5c72"/><path d="M15 45a7 7 0 0 1 7-7h14v22H22a7 7 0 0 1-7-7z" fill="#c43b55"/>
    <rect x="53" y="38" width="14" height="22" fill="#ffd66e"/>
    <path d="M60 37C34 40 29 14 44 14q11 2 16 23c5-21 9-23 16-23 15 0 10 26-16 23z" fill="none" stroke="#ffd66e" stroke-width="8" stroke-linejoin="round"/></g>`);

  const house = () => art("house-art", "0 0 100 92",
    `<ellipse cx="50" cy="83" rx="49" ry="8" fill="#eef6ff"/>
    <rect x="66" y="12" width="13" height="28" rx="2" fill="#8a4a52"/><rect x="63" y="9" width="19" height="7" rx="3.5" fill="#eef6ff"/>
    <path d="M17 42h66v40q0 3-3 3H20q-3 0-3-3z" fill="#c2566a"/><path d="M17 42h20v43H20q-3 0-3-3z" fill="#9d3e54"/>
    <path d="M50 12 92 46q3 6-4 6H12q-7 0-4-6z" fill="#3b4f86"/>
    <path d="M50 8 93 43q3 7-5 6L50 20 12 49q-8 1-5-6z" fill="#eef6ff"/>
    <rect x="23" y="55" width="19" height="17" rx="3" fill="#ffd66e"/><path d="M32.500 55v17M23 63.500h19" stroke="#a86a2b" stroke-width="2"/>
    <rect x="54" y="55" width="20" height="30" rx="8" fill="#6e3f2a"/><circle cx="64" cy="65" r="6" fill="none" stroke="#3fae86" stroke-width="3.4"/>
    <circle cx="64" cy="71" r="2.200" fill="#ff6f86"/><circle cx="70" cy="75" r="1.800" fill="#ffd66e"/>`);

  const cocoa = () => art("cocoa-art", "0 0 90 90",
    `<g fill="none" stroke="#eef6ff" stroke-width="3.5" stroke-linecap="round" opacity=".55"><path d="M31 27q-7-7 0-13t0-11M48 27q-7-7 0-13t0-11"/></g>
    <path d="M62 44h8q13 2 11 16-3 13-19 12" fill="none" stroke="#d6455e" stroke-width="8" stroke-linecap="round"/>
    <path d="M13 34h54v34q0 17-27 17T13 68z" fill="#d6455e"/><path d="M13 34h15v47q-15-4-15-13z" fill="#a82c47"/>
    <ellipse cx="40" cy="34" rx="27" ry="7" fill="#7a4630"/>
    <rect x="25" y="27" width="13" height="10" rx="4" fill="#fff6ea" transform="rotate(-9 31 32)"/><rect x="40" y="29" width="13" height="10" rx="4" fill="#fff" transform="rotate(10 46 34)"/>
    <path d="M40 50v18M32 54.500l16 9M48 54.500l-16 9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);

  // Small pictures of the three gifts.
  const giftIcons = [
    () => art("gift-icon", "0 0 40 40", `<path d="M3 11q17 14 34 0" fill="none" stroke="#2f7a62" stroke-width="2.5" stroke-linecap="round"/>${bulb(8,21,1.2,false)}${bulb(20,26,1.2,false)}${bulb(32,21,1.2,false)}`),
    () => art("gift-icon", "0 0 40 40", `<path d="M20 3v6" stroke="#cfe0ff" stroke-width="2"/>${bauble(20,23,"#ff6f86","#c83f58",13)}`),
    () => art("gift-icon", "0 0 40 40", `<path d="M20 3l5 11 12 1.500-9 8 2.500 12.500L20 29.500 9.500 36 12 23.500l-9-8L15 14z" fill="#ffd15c" stroke="#ffd15c" stroke-width="2" stroke-linejoin="round"/><path d="M20 3l5 11 12 1.500-9 8 2.500 12.500L20 29.500z" fill="#ffe49a"/>`)
  ];

  const flakes = () => `<div class="snowfall" aria-hidden="true">${"<i></i>".repeat(12)}</div>`;

  // A sagging string of bulbs in the chosen colour.
  function lightString(count = 11) {
    return `<div class="light-string" aria-hidden="true"><svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 1Q50 33 100 1" vector-effect="non-scaling-stroke"/></svg>${Array.from({length:count}, (_,i) => {
      const t = (i + .5) / count;
      return `<i style="left:${(t*100).toFixed(2)}%;top:${(1 + 64*t*(1-t)).toFixed(2)}%"></i>`;
    }).join("")}</div>`;
  }

  // Progress strip: the sleigh glides along a string of bulbs to the cosy house.
  // done and total set how far it is; from is where it starts so it can glide.
  function ride(done, total, stops = total, from = done) {
    const at = total ? done / total : 0;
    return `<div class="ride-line" aria-hidden="true" style="--distance:${total ? from / total : 0}">
      <div class="ride-wire">${Array.from({length:stops}, (_,i) => `<i class="ride-bulb${(i+1)/stops <= at + 1e-6 ? " lit" : ""}" style="left:${(i+1)/stops*100}%"></i>`).join("")}
      <span class="ride-sleigh">${sleigh()}</span></div>${house()}
    </div>`;
  }

  setLights(savedLights());
  window.christmas = {festive, lightKey, lights, setLights, savedLights, sleigh, tree, gift, house, cocoa, giftIcons, flakes, lightString, ride};
})();
