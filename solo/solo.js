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
  const paths = {
    words: '<rect x="4" y="5" width="23" height="22" rx="5"/><path d="m10 22 5-13 5 13m-8-4h6"/>',
    tiles: '<rect x="3" y="4" width="11" height="10" rx="2"/><rect x="18" y="4" width="11" height="10" rx="2"/><rect x="3" y="18" width="11" height="10" rx="2"/><path d="M23 19v8m-4-4h8"/>',
    pencil: '<path d="m5 20 16-16q2-2 4 0l3 3q2 2 0 4L12 27l-9 2zM18 7l7 7M6 20l6 6M18 28h10"/>',
    book: '<path d="M16 8Q10 3 2 6v20q8-3 14 2 6-5 14-2V6q-8-3-14 2v20M6 12l5 1m-5 5 5 1m10-6 5-1m-5 7 5-1"/>',
    clock: '<circle cx="16" cy="18" r="11"/><path d="M13 3h6m-3 0v4m7 2 3-3M16 12v6l4 2"/>',
    flag: '<path d="M6 29V5c7-6 14 6 22 0v14c-7 6-15-6-22 0M13 4v13m8-10v13M6 12c7-6 14 6 22 0"/>',
    arrow: '<path d="M4 16h23m-10-10 10 10-10 10"/>',
  };
  const icon = id => `<svg class="symbol" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${paths[id]}</svg>`;
  const stages = [
    ["words","Words",5], ["tiles","Word order",3], ["pencil","Bina ayat",3], ["book","Karangan",1]
  ];
  const car = `<svg class="racer" aria-hidden="true" viewBox="0 0 84 32">
    <path d="M2 19h17M9 13h10M5 24h15" stroke="#62eaff" stroke-width="2" stroke-linecap="round"/>
    <path d="M21 10h-5V6h11v5l10-7h16l14 10 12 3 4 9H18l-2-8Z" fill="#ff8125" stroke="#602e19"/>
    <path d="M32 14l8-8h12l11 8Z" fill="#19385d"/><path d="M41 7h10l7 5H38Z" fill="#92deff"/>
    <path d="M39 19h21l-6 4H38Z" fill="#963516"/><path d="M72 18h6l2 3h-6Z" fill="white"/>
    <g fill="#a6d4e7" stroke="#061429" stroke-width="5"><circle cx="29" cy="24" r="5.5"/><circle cx="68" cy="24" r="5.5"/></g></svg>`;
  function welcome() {
    return `<div class="start-grid">
      <section class="circuit">
        <div class="livery" aria-hidden="true"></div>
        <img src="../practice-art/sprinter.webp" width="1400" height="933" alt="" fetchpriority="high">
        <div class="race-copy">
          <div class="series"><i></i> BM Sprinter</div>
          <h1 tabindex="-1">Solo <em>Sprint</em></h1>
          <div class="spec">${icon("clock")} 10 min <i></i> 12 questions</div>
        </div>
        <button type="button" class="launch" data-action="start">Start sprint ${icon("arrow")}</button>
      </section>
      <section class="lineup">
        <h2>Your race</h2>
        <div class="stages">${stages.map(([glyph,s,n])=>`<div>${icon(glyph)}<b>${n}</b><span>${s}</span></div>`).join("")}</div>
        <p>Try on your own. You can return to skipped questions.</p>
        <small>Leaving the page won’t pause the timer.</small>
      </section>
    </div>`;
  }
  function prompt(t) {
    return `<span ${ms}>${esc(t.prompt)}</span>${t.cue ? ` <strong lang="en" translate="no">${t.cue}</strong>` : ""}`;
  }
  function tiles(t,a) {
    const tile = (id,chosen) => `<button type="button" data-tile="${id}" ${ms} aria-label="${chosen ? "Remove" : "Add"} ${t.tiles[id]}">${t.tiles[id]}</button>`;
    return `<div class="tiles picked">${a.chosen.map(i=>tile(i,true)).join("") || '<p>Tap words in order</p>'}</div>
      <div class="tiles">${a.tiles.filter(i=>!a.chosen.includes(i)).map(i=>tile(i,false)).join("")}</div>
      <p>Tap a word again to remove it.</p>`;
  }
  function question() {
    const i=run.index, t=tasks[i], a=run.items[i];
    const stage=i<5?0:i<8?1:i<11?2:3;
    const [glyph,name]=stages[stage];
    return `<div class="drive">
      <div class="dash">
        <header>
          <div class="skill">${icon(glyph)}<span><small>Stage ${stage+1} of 4</small><b>${name}</b></span></div>
          <div class="clock">${icon("clock")}<b role="timer" id="timer"></b></div>
        </header>
        <div class="road" aria-hidden="true"><div class="lane"><i></i>${car}</div><div class="finish-line"></div></div>
        <nav aria-label="Jump to question">${run.items.map((item,j)=>`<button data-jump="${j}" ${j===i?'aria-current="step"':""}>${j+1}</button>`).join("")}</nav>
      </div>
      <section class="panel task">
        <div class="task-top"><span class="eyebrow">Question ${i+1} / 12</span><span id="answered"></span></div>
        <h1 tabindex="-1">${prompt(t)}</h1>
        ${t.tiles ? tiles(t,a) : `<textarea id="response" ${ms} ${field} aria-label="Your answer" rows="${t.cue?1:t.points?5:3}" maxlength="${t.cue?70:t.points?900:350}" placeholder="${t.cue?"Type the Malay word…":t.points?"Write three sentences…":"Write a sentence…"}">${esc(a.first)}</textarea>`}
        <footer>${i ? button("back","← Back",true) : ""}
          ${button("next", i===11 ? "Finish →" : "Next →")}
        </footer>
      </section>
      <div class="under"><button data-action="skipped" hidden>Review skipped</button>${i!==11?'<button data-action="finish">Finish early</button>':""}</div>
      <dialog id="finish" aria-labelledby="finish-title">
        <h2 id="finish-title">Finish sprint?</h2>
        <p id="finish-text"></p>
        ${button("skipped","Review blanks",true)}
        ${button("keep","Keep going",true)}
        ${button("lock","Lock answers")}
      </dialog>
    </div>`;
  }
  function updateProgress() {
    const answered=root.querySelector("#answered");
    if (!answered) return;
    const n=count();
    answered.textContent=n+" answered";
    root.querySelector(".lane").style.setProperty("--distance",100*n/tasks.length+"%");
    root.querySelector(".under [data-action=skipped]").hidden=!run.items.some((a,j)=>j<run.index && !a.first.trim());
    root.querySelectorAll("[data-jump]").forEach((b,j)=>{
      const done=!!run.items[j].first.trim();
      b.classList.toggle("filled",done);
      b.classList.toggle("skipped",!done && j<run.index);
      b.setAttribute("aria-label","Question "+(j+1)+(done?", answered":", blank"));
    });
    const next=root.querySelector("[data-action=next]");
    if (run.index!==11) next.textContent=run.items[run.index].first.trim()?"Next →":"Skip →";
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
    if (timer) {
      timer.textContent=clock(remaining);
      timer.parentElement.classList.toggle("last-minute",remaining<=60);
    }
    return false;
  }
  function handover() {
    return `<div class="panel handover">
      <div class="flag">${icon("flag")}</div>
      <p class="eyebrow">Answers locked · ${clock(Math.floor((run.end-run.start)/1000))}</p>
      <h1 tabindex="-1">Sprint complete!</h1>
      <div class="counts"><span><b>${count()}</b> answered</span><span><b>${12-count()}</b> blank</span></div>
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
      <p class="eyebrow">First answer</p>
      <div class="prompt">${prompt(t)}</div>
      <div class="first" ${ms}>${esc(a.first)||"—"}</div>
      ${a.first ? `<div class="pair">${select(i,"support","First try",help,a.support)}${marks(i,"mark",a.mark)}</div>` : "<p>Left blank</p>"}
      ${t.accept ? `<p>Expected · <span ${ms}>${t.accept.join(" / ")}</span></p>` :
        `<p>${t.points ? "1 point per relevant complete sentence, up to 3." : "1 point for a complete, relevant sentence using the given words."}</p>`}
      <div class="pair">${select(i,"help","Try again", [["","No rewrite"],...help.slice(1)],a.help||"")}</div>
      ${review}
    </article>`;
  }
  function reviewLabel(i) {
    const a=run.items[i];
    const mark=Number.isInteger(a.mark) ? a.mark+"/"+(tasks[i].points||1) : "Unmarked";
    return (a.first ? label(a.support)+" · "+mark : "Blank")+(a.help ? " + retry" : "");
  }
  function coaching() {
    return `<div class="panel coach">
      <p class="eyebrow">Coach review · ${count()} / 12 answered</p>
      <h1 tabindex="-1">Check the first tries</h1>
      <p>Change any support labels and mark the writing. Tap a row to edit.</p>
      <div class="key"><span><b>Independent</b>On his own</span><span><b>Assisted</b>One or more hints</span><span><b>Guided</b>Worked together</span></div>
      ${tasks.map((t,i)=>{
        const a=run.items[i];
        return `<details ${(a.first && a.mark==null) || a.help?"open":""}>
          <summary><b>${i+1}</b><span>${t.cue||t.skill}<small>${reviewLabel(i)}</small></span></summary>
          ${row(i)}
        </details>`;
      }).join("")}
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
      <div class="flag">${icon("flag")}</div>
      <p class="eyebrow">Solo sprint · ${clock(Math.floor((run.end-run.start)/1000))}</p>
      <h1 tabindex="-1">Sprint report</h1>
      <div class="counts"><span><b>${count()}</b> answered</span><span><b>${12-count()}</b> blank</span><span><b>${pending}</b> unmarked</span></div>
      <p>Only marked work counts towards points.</p>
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
    el.closest("details").querySelector("summary small").textContent=reviewLabel(i);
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
      const dialog=root.querySelector("#finish");
      if (action==="keep") { dialog.close(); return; }
      if (action==="lock") { lock(); return; }
      if (action==="skipped") {
        const blank=run.items.findIndex(a=>!a.first.trim());
        if (blank>=0) {run.index=blank; persist(); render();}
        return;
      }
      if (action==="finish" || (action==="next" && i===11)) {
        const blanks=tasks.length-count();
        dialog.querySelector("#finish-text").textContent=count()+" answered · "+blanks+" blank. Locking ends your first try.";
        dialog.querySelector("[data-action=skipped]").hidden=!blanks;
        dialog.showModal();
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
        input.closest("details").open=true;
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
