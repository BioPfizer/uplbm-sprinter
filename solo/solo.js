"use strict";

(() => {
  const store = window.practiceStore;
  const student = store.role === "student";
  const key = "bm-sprinter.solo.v1";
  const root = document.querySelector("#sprint");
  const warning = document.querySelector("#warning");
  const duration = 600000;
  const ms = 'lang="ms" translate="no" class="notranslate"';
  const field = 'autocapitalize="off" autocomplete="off" spellcheck="false" autocorrect="off"';
  const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const levels = ["independent","assisted","guided"];
  const label = s => s[0].toUpperCase() + s.slice(1);
  const button = (action, name, alt=false) => `<button type="button" class="go${alt ? " alt" : ""}" data-action="${action}">${name}</button>`;
  const tasks = [
    ...[
      ["to close","menutup","tutup"],
      ["after","selepas","setelah","sesudah"],
      ["to scrub","menyental","sental","menggosok","gosok"],
      ["to use","menggunakan","guna","memakai"],
      ["to look after","menjaga","jaga","memelihara","mengasuh","merawat"]
    ].map(([cue,...accept]) => ({skill:"Recall",prompt:"Tulis dalam bahasa Melayu.",cue,accept})),
    ...[
      ["Farid","menolak","basikalnya","ke garaj."],
      ["Mei","mengelap","cermin","dengan kain."],
      ["Ravi","membawa payung","kerana","hujan turun."]
    ].map(tiles => ({skill:"Word order",prompt:"Susun perkataan menjadi ayat yang betul.",tiles,accept:[tiles.join(" ")]})),
    ...[
      "Bina satu ayat dengan perkataan “memilih” dan “kasut”.",
      "Bina satu ayat dengan perkataan “membantu” dan “dapur”.",
      "Lantai kelas basah. Apakah tindakan kamu? Tulis satu ayat dengan perkataan “supaya”."
    ].map(prompt => ({skill:"Bina ayat",prompt})),
    {skill:"Karangan",prompt:"Hari sukan sudah tamat. Padang sekolah kamu kotor. Tulis tiga ayat tentang apa yang kamu lihat, apa yang kamu lakukan dan keadaan padang akhirnya.",points:3}
  ];
  const order = () => {
    const ids = [0,1,2,3];
    for (let i=3; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1));
      [ids[i],ids[j]] = [ids[j],ids[i]];
    }
    return ids.join("") === "0123" ? ids.reverse() : ids;
  };
  const normalize = s => s.trim().toLowerCase().replace(/[.!?]+$/,"").replace(/\s+/g," ");
  const auto = (t,s) => s.trim() && t.accept ? Number(t.accept.some(v => normalize(v) === normalize(s))) : null;
  const count = () => run.items.filter(a=>a.first.trim()).length;
  const clock = n => Math.floor(n/60) + ":" + String(n%60).padStart(2,"0");
  function warn(message) { warning.hidden=false; warning.textContent=message; }
  function read() { return JSON.parse(store.getItem(key) || "null"); }
  let run;
  try { run = read(); } catch { warn("This save could not be opened. Check Save & restore."); return; }
  document.querySelector("#practice").hidden = student;
  function persist() {
    try {
      store.setItem(key,JSON.stringify(run));
      window.dispatchEvent(new Event("sprintersave"));
      warning.hidden = true;
      return true;
    } catch { warn("Can't save on this device. Keep this page open and check storage."); return false; }
  }
  function start() {
    run = {id:crypto.randomUUID(),phase:"timed",start:Date.now(),index:0,
      items:tasks.map(t=>({first:"", tiles:t.tiles ? order() : undefined, chosen:[], support:"independent"}))};
    persist();
    render();
  }
  function welcome() {
    return `<div class="panel intro">
      <div class="car"><p class="eyebrow">10 minutes · 12 questions</p><h1 tabindex="-1">Solo sprint</h1></div>
      <div class="route">${["5 Words","3 Puzzles","3 Sentences","1 Story"].map(x=>`<b>${x}</b>`).join("")}</div>
      <p>Try on your own. Skip anything tricky and come back.</p>
      <p>The clock keeps running if you leave. Hand over to your coach at the finish.</p>
      ${button("start","Start 10 minutes →")}
    </div>`;
  }
  function prompt(t) {
    return `<span ${ms}>${esc(t.prompt)}</span>${t.cue ? ` <strong lang="en" translate="no">${t.cue}</strong>` : ""}`;
  }
  function tiles(t,a) {
    const tile = (id,chosen) => `<button type="button" data-tile="${id}" ${ms} aria-label="${chosen ? "Remove" : "Add"} ${t.tiles[id]}">${t.tiles[id]}</button>`;
    return `<div class="tiles picked">${a.chosen.map(i=>tile(i,true)).join("") || '<p>Tap words in order</p>'}</div>
      <div class="tiles">${a.tiles.filter(i=>!a.chosen.includes(i)).map(i=>tile(i,false)).join("")}</div>
      <p>Tap a chosen word to put it back.</p>`;
  }
  function question() {
    const i=run.index, t=tasks[i], a=run.items[i];
    return `<div class="panel drive">
      <header><p class="eyebrow">${t.skill} · ${i+1} / 12</p><b role="timer" id="timer"></b></header>
      <nav aria-label="Jump to question">${run.items.map((item,j)=>`<button data-jump="${j}" aria-label="Question ${j+1}" ${j===i?'aria-current="step"':""}>${j+1}</button>`).join("")}</nav>
      <h1 tabindex="-1">${prompt(t)}</h1>
      ${t.tiles ? tiles(t,a) : `<textarea id="response" ${ms} ${field} aria-label="Your answer" rows="${t.cue?1:t.points?5:3}" maxlength="${t.cue?70:t.points?900:350}" placeholder="Type in Malay…">${esc(a.first)}</textarea>`}
      <footer>${i ? button("back","← Back",true) : ""}${button("next", i===11 ? "Finish →" : "Next →")}</footer>
      <div class="under"><span id="answered"></span><button data-action="finish">Finish early</button></div>
    </div>`;
  }
  function updateProgress() {
    const answered=root.querySelector("#answered");
    if (!answered) return;
    answered.textContent=count() + " answered";
    root.querySelectorAll("[data-jump]").forEach((b,j)=>{
      b.classList.toggle("filled",!!run.items[j].first.trim());
    });
  }
  function lock() {
    run.end=Math.min(Date.now(),run.start+duration);
    run.phase="locked";
    for (const [i,a] of run.items.entries()) {
      a.first=a.first.trim();
      a.mark=auto(tasks[i],a.first);
    }
    persist();
    render();
  }
  function tick() {
    if (run?.phase!=="timed") return false;
    const remaining=Math.ceil((run.start+duration-Date.now())/1000);
    if (remaining<=0) { lock(); return true; }
    const timer=root.querySelector("#timer");
    if (timer) timer.textContent=clock(remaining);
    return false;
  }
  function handover() {
    return `<div class="panel intro">
      <p class="eyebrow">First answers locked · ${clock(Math.floor((run.end-run.start)/1000))}</p>
      <h1 tabindex="-1">Time to review</h1>
      <p>${count()} answered · ${12-count()} blank</p>
      <p>Pass the screen to your coach.</p>
      ${button("review","Coach review →")}
    </div>`;
  }
  function select(i,k,title,choices,current) {
    return `<label>${title}<select data-id="${i}" data-key="${k}">${choices.map(([v,name])=>`<option value="${v}" ${v===current?"selected":""}>${name}</option>`).join("")}</select></label>`;
  }
  function marks(i,k,value) {
    const max=tasks[i].points||1;
    const options=Array.from({length:max+1},(_,j)=>[j,j+" / "+max]);
    return select(i,k,"Mark",[[null,"Unmarked"],...options],value??null);
  }
  function row(i) {
    const t=tasks[i], a=run.items[i];
    const help=levels.map(s=>[s,label(s)]);
    const review=a.help ? `<label>Answer after help<textarea ${ms} ${field} rows="2" maxlength="900" data-key="revision" data-id="${i}">${esc(a.revision||"")}</textarea></label>
      ${marks(i,"revisionMark",a.revisionMark)}` : "";
    return `<article data-item="${i}">
      <p class="eyebrow">${i+1} · ${t.skill}</p>
      <div class="prompt">${prompt(t)}</div>
      <div class="first" ${ms}>${esc(a.first)||"—"}</div>
      ${a.first ? `<div class="pair">${select(i,"support","First try",help,a.support)}${marks(i,"mark",a.mark)}</div>` : "<p>Left blank</p>"}
      ${t.accept ? `<p>Expected · <span ${ms}>${t.accept.join(" / ")}</span></p>` :
        `<p>${t.points ? "1 point per relevant complete sentence, up to 3." : "1 point for a complete, relevant sentence using the given words."}</p>`}
      <div class="pair">${select(i,"help","Try again", [["","No rewrite"],...help.slice(1)],a.help||"")}</div>
      ${review}
    </article>`;
  }
  function coaching() {
    return `<div class="panel coach">
      <p class="eyebrow">Coach review · ${count()} / 12 answered</p>
      <h1 tabindex="-1">How much help?</h1>
      <p>First tries default to independent. Change any that had help.</p>
      <p><b>Assisted</b> · A hint or word meaning<br><b>Guided</b> · You worked it out together</p>
      <p>Check the automatic marks. You can leave writing unmarked. Use Try again to save a separate answer after help.</p>
      ${tasks.map((t,i)=>row(i)).join("")}
      ${button("summary","Check results →")}
    </div>`;
  }
  function answers() {
    return run.items.map((a,i)=>{
      const t=tasks[i], revision=a.help ? a.revision?.trim() : "";
      const firstSupport=a.first ? a.support : "blank";
      return {number:i+1,skill:t.skill,question:[t.prompt,t.cue,t.tiles && a.tiles.map(j=>t.tiles[j]).join(" / ")].filter(Boolean).join(" · "),
        first:a.first, firstSupport, firstScore:a.first ? a.mark : null,
        answer:revision || a.first, support:revision ? a.help : firstSupport,
        revision:revision||undefined, score:revision ? a.revisionMark??null : a.first ? a.mark : null,
        points:t.points||1,correct:t.accept?.join(" / "),
        startedAt:run.start,endedAt:run.end,elapsedSeconds:Math.round((run.end-run.start)/1000)};
    });
  }
  function results() {
    const rows=answers();
    const totals = follow => {
      const groups=window.sprintCounts(rows,follow).filter(g=>!follow || g.count);
      return groups.length ? `<h2>${follow?"After help":"First answers"}</h2>
        <div class="tally"><div><b>Support</b><b>Answers</b><b>Marks</b></div>
        ${groups.map(g=>`<div><span>${g.name}</span><b>${g.count}</b><b>${g.marks}</b></div>`).join("")}</div>` : "";
    };
    const pending=rows.filter(a=>a.first && a.firstScore==null).length+rows.filter(a=>a.revision && a.score==null).length;
    const next=run.phase==="summary" ? `<p>Check the labels before locking your review.</p>
      <footer>${button("review","Edit",true)}${button("queue",student?"Lock review":"Finish practice")}</footer>`
      : run.phase==="queued" ? '<p class="notice">Ready to send. Tap Submit homework below.</p>'
      : `<p class="notice">${student?"Submitted ✓":"Practice complete"}</p>${button("again","New sprint",true)}`;
    return `<div class="panel results">
      <p class="eyebrow">Solo sprint · ${clock(Math.floor((run.end-run.start)/1000))}</p>
      <h1 tabindex="-1">Sprint report</h1>
      <p>${12-count()} blank · ${pending} unmarked · Only marked work counts towards points.</p>
      ${totals(false)}${totals(true)}${next}
    </div>`;
  }
  function render() {
    if (run?.phase==="timed" && Date.now()>=run.start+duration) { lock(); return; }
    const view=({timed:question,locked:handover,review:coaching,summary:results,queued:results,submitted:results})[run?.phase] || welcome;
    document.querySelector(".game-tabs").hidden = !!run && run.phase !== "submitted";
    root.innerHTML=view();
    updateProgress();
    tick();
    window.scrollTo(0,0);
    root.querySelector("h1")?.focus({preventScroll:true});
  }
  function phase(next) {
    run.phase=next;
    persist();
    render();
  }
  root.addEventListener("input",e=>{
    if (tick()) return;
    const el=e.target;
    if (el.id==="response" && run.phase==="timed") {
      run.items[run.index].first=el.value;
      updateProgress();
      persist();
    } else if (el.dataset.key==="revision" && run.phase==="review") {
      const a=run.items[Number(el.dataset.id)];
      a.revision=el.value;
      a.revisionMark=auto(tasks[el.dataset.id],el.value);
      el.closest("article").querySelector('[data-key="revisionMark"]').value=String(a.revisionMark);
      persist();
    }
  });
  root.addEventListener("change",e=>{
    if (run?.phase!=="review" || !e.target.matches("select")) return;
    const el=e.target, k=el.dataset.key, i=Number(el.dataset.id), a=run.items[i];
    a[k]=k==="mark" || k==="revisionMark" ? JSON.parse(el.value) : el.value;
    if (k==="help") {
      el.closest("article").outerHTML=row(i);
      const target=root.querySelector(`[data-item="${i}"] [data-key="${a.help?"revision":"help"}"]`);
      target.focus({preventScroll:true});
    }
    persist();
  });
  root.addEventListener("click",e=>{
    const b=e.target.closest("button");
    if (!b || tick()) return;
    const action=b.dataset.action;
    if (action==="start") return start();
    if (action==="again") {
      if (confirm("Start a new attempt with the same questions? The last report will be replaced on this device.")) {
        document.querySelector("#hw-hint")?.replaceChildren();
        if (student) document.querySelector("[data-homework]").hidden=true;
        start();
      }
      return;
    }
    if (run.phase==="timed") {
      const i=run.index, a=run.items[i], t=tasks[i];
      if (b.dataset.tile!==undefined) {
        const id=Number(b.dataset.tile);
        if (a.chosen.includes(id)) a.chosen.splice(a.chosen.indexOf(id),1);
        else a.chosen.push(id);
        a.first=a.chosen.map(n=>t.tiles[n]).join(" ");
        persist();
        render();
        return;
      }
      if (action==="finish" || (action==="next" && i===11)) {
        if (confirm(`Lock your answers now? ${12-count()} blank. You can’t change first answers afterwards.`)) lock();
        else tick();
        return;
      }
      run.index=b.dataset.jump!==undefined ? Number(b.dataset.jump) : i+(action==="back"?-1:1);
      persist();
      render();
    } else if (action==="review") phase("review");
    else if (action==="summary") {
      const missing=run.items.findIndex(a=>a.help && !a.revision?.trim());
      if (missing>=0) {
        const input=root.querySelector(`[data-item="${missing}"] textarea`);
        input.focus();
        input.setCustomValidity("Add the answer or choose No rewrite.");
        input.reportValidity();
        input.setCustomValidity("");
        return;
      }
      phase("summary");
    } else if (action==="queue") {
      if (!student) phase("submitted");
      else if (window.homework.keepSprint(run.id,answers())) phase("queued");
      else warn("Could not queue answers. Keep this page open and retry.");
    }
  });
  window.addEventListener("sprintsent",e=>{
    if (run?.id===e.detail) { run=read(); render(); }
  });
  window.addEventListener("pageshow",e=>{
    if (e.persisted) { run=read(); render(); }
  });
  window.addEventListener("storage",e=>{
    if (e.key===key || e.key==="coach."+key) { run=read(); render(); }
  });
  document.addEventListener("visibilitychange",tick);
  setInterval(tick,500);
  render();
})();
