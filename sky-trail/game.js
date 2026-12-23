"use strict";

(() => {
  const { practiceStore: store, skyLessons: lessons, skyCards: cards, reefBank: bank } = window;
  const key = "bm-sprinter.sky.v1";
  const mount = document.querySelector("#flight");
  const warning = document.querySelector("#warning");
  const ms = 'lang="ms" translate="no"';
  const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const day = () => new Intl.DateTimeFormat("en-CA", { timeZone:"Asia/Kuala_Lumpur" }).format(new Date());
  const shuffle = arr => {
    const list = [...arr];
    for (let end = list.length - 1; end > 0; end--) {
      const i = Math.floor(Math.random() * (end + 1));
      [list[end], list[i]] = [list[i], list[end]];
    }
    return list;
  };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const sortedTiles = tiles => {
    const list = shuffle(tiles);
    if (list.join(" ") === tiles.join(" ")) list.push(list.shift());
    return list;
  };
  const read = () => JSON.parse(store.getItem(key)) || { xp:0, stats:{}, scores:{}, run:null };
  let state;
  try { state = read(); } catch { warning.hidden = false; return; }
  function save() {
    try {
      store.setItem(key, JSON.stringify(state));
      window.dispatchEvent(new Event("sprintersave"));
      warning.hidden = true;
    } catch { warning.hidden = false; }
  }
  function reefStats() {
    try { return JSON.parse(store.getItem("bm-sprinter.reef.v1"))?.stats || {}; }
    catch { return {}; }
  }
  const meaning = w => bank.get(w).meaning;
  const busy = () => state.run && !state.run.finished;
  // Put new mistakes and delayed recall before optional extra practice.
  function reviewWords() {
    const reef = reefStats(), today = day();
    return [...bank.keys()].map(word => {
      const s = state.stats[word], r = reef[word];
      const freshMiss = r && r.tries > r.hits && r.streak < 3 && (!s || r.tries > s.reefTries);
      const rank = s?.retry ? 0 : freshMiss ? 1 : s && !s.remembered && s.day !== today ? 2 : null;
      return { word, rank, time:s?.time || 0 };
    }).filter(x => x.rank != null).sort((a,b) => a.rank-b.rank || a.time-b.time).map(x=>x.word);
  }
  function blank(w, review) {
    const item = bank.get(w), card = !review && cards[w];
    const stem = card?.question || item.sentence;
    return { kind:"fill", w, stem, options:shuffle([w,...(card?.options || item.distractors)]), correct:w };
  }
  function translation(w, retry) {
    const options = shuffle([w,...bank.get(w).distractors]);
    return retry ? { kind:"retry", w, stem:w, options:options.map(meaning), correct:meaning(w) }
      : { kind:"recall", w, stem:meaning(w), options, correct:w };
  }
  function launch(index) {
    if (busy()) { render(); return; }
    const lesson = lessons[index];
    const words = lesson?.words || reviewWords().slice(0,3);
    if (!words.length) { render(); return; }
    const pairs = shuffle(words.map(meaning));
    const tasks = lesson ? [
      ...shuffle(words).map(w=>({kind:"match",w,stem:w,options:pairs,correct:meaning(w)})),
      ...shuffle(words).map(w=>blank(w,false)),
      ...shuffle(words).map(w=>({kind:"build",w,stem:meaning(w),options:sortedTiles(cards[w].tiles),correct:cards[w].tiles.join(" ")}))
    ] : [...shuffle(words).map(w=>translation(w,false)), ...shuffle(words).map(w=>blank(w,true))];
    state.run = { id:crypto.randomUUID(), title:lesson?.title || "Quick review", index, words, tasks,
      pos:lesson ? -1 : 0, answers:[], tiles:[], xp:0, finished:false };
    save();
    render();
  }
  function check(value) {
    const r = state.run, t = r.tasks[r.pos];
    if (!t || r.answers[r.pos]) return;
    const hit = value === t.correct;
    if (!hit && t.kind !== "retry" && !r.tasks.some(q => q.kind === "retry" && q.w === t.w)) {
      r.tasks.push(translation(t.w,true));
    }
    const action = {match:"Match",fill:"Complete",build:"Build a sentence",recall:"Recall",retry:"Retry"}[t.kind];
    r.answers.push({word:t.w,question:action+" · "+t.stem,skill:t.kind,answer:value,correct:t.correct,
      attempts:1,points:1,score:Number(hit)});
    const xp = hit ? t.kind === "retry" ? 2 : 5 : 0;
    state.xp += xp;
    r.xp += xp;
    save();
    render();
  }
  function advance() {
    const r = state.run;
    if (!busy() || (r.pos >= 0 && !r.answers[r.pos])) return;
    r.tiles = [];
    r.pos++;
    if (r.pos === r.tasks.length) {
      const reef = reefStats(), today = day();
      for (const w of r.words) {
        const s = state.stats[w] ||= { lessons:0 };
        const clean = r.answers.filter(a=>a.word === w).every(a=>a.score);
        const newMistake = reef[w]?.tries > s.reefTries && reef[w]?.streak === 0;
        s.remembered = !!(clean && !newMistake && (s.remembered || (s.day && !s.retry && s.day !== today)));
        s.retry = !clean;
        s.lessons++;
        s.day = today;
        s.time = Date.now();
        s.reefTries = reef[w]?.tries || 0;
      }
      r.finished = true;
      if (r.index >= 0) {
        const hits = r.answers.filter(a=>a.skill !== "retry" && a.score).length;
        state.scores[r.index] = Math.max(state.scores[r.index] || 0, hits);
      }
      save();
      window.homework?.recordRound?.(r.id, r.answers);
    } else save();
    render();
  }

  const button = (action,label,extra="") => `<button data-do="${action}" class="sky-btn ${extra}">${label}</button>`;
  const star = '<span aria-hidden="true">★</span>';
  const xp = () => `<strong class="xp">${star} ${state.xp} XP</strong>`;
  let paused = false;
  function map() {
    const due = reviewWords(), resume = busy();
    const next = lessons.findIndex((_,i)=>state.scores[i] == null);
    const total = Object.keys(state.scores).length;
    const stats = Object.entries(state.stats);
    return `<section class="horizon">
      <div><p class="eyebrow">Word lessons · ${total}/4</p><h1 tabindex="-1">Sky Trail</h1>
      <p>${resume ? "Paused · " + esc(state.run.title) : "Three words per flight"}</p>
      ${resume ? button("resume","Resume →") : next < 0 && due.length ? button("review","Quick review →") : button("start", next < 0 ? "Fly again →" : total ? "Continue →" : "Start flight →")}</div>
      <img src="ace.svg" alt="Fox pilot in a golden plane">${xp()}
    </section>
    <div class="map-head"><h2>Flight path</h2>${due.length && !resume && next >= 0 ? button("review","Quick review · "+Math.min(3,due.length),"small") : ""}</div>
    <ol class="route">${lessons.map((l,i)=>{
      const score = state.scores[i];
      return `<li><button class="stop ${score != null ? "landed" : ""} ${(resume ? state.run.index : next) === i ? "current" : ""}" data-flight="${i}" ${resume && state.run.index !== i ? "disabled" : ""}>
        <b>${score != null ? "✓" : i+1}</b>
        <span><strong>${l.title}</strong><small ${ms}>${l.words.join(" · ")}</small></span>
        <em>${resume && state.run.index===i ? "Resume" : score != null ? "Best "+score+"/9" : "→"}</em>
      </button></li>`;
    }).join("")}</ol>
    ${stats.length ? `<details class="log"><summary>Word progress · ${stats.filter(([,s])=>s.remembered).length} remembered</summary>
      <p>Get every question for a word right on two different days.</p>
      ${stats.map(([w,s])=>`<div><span ${ms}>${esc(w)}</span><strong>${s.retry ? "Practise" : s.remembered ? "Remembered" : s.day===day() ? "Check tomorrow" : "Review today"}</strong></div>`).join("")}
    </details>` : ""}`;
  }
  function result(r) {
    const first = r.answers.filter(a=>a.skill !== "retry");
    const missed = [...new Set(first.filter(a=>!a.score).map(a=>a.word))];
    const retries = r.answers.filter(a=>a.skill === "retry");
    return `<section class="sky-box finish">
      <img src="ace.svg" alt=""><p class="eyebrow">+${r.xp} XP · ${esc(r.title)}</p>
      <h1 tabindex="-1">Flight complete!</h1>
      <p>${first.filter(a=>a.score).length}/${first.length} first try${retries.length ? " · "+retries.filter(a=>a.score).length+"/"+retries.length+" on retry" : ""}</p>
      ${missed.length ? `<p>Practise again · <b ${ms}>${missed.map(esc).join(" · ")}</b></p>` : "<p>All correct! Check again another day.</p>"}
      ${button("map","Flight path →")}
    </section>`;
  }
  function warmup(r) {
    return `<p class="eyebrow">${r.title}</p><h1 tabindex="-1">Meet your words</h1>
      <div class="examples">${r.words.map(w=>`<div>
        <strong ${ms}>${w}</strong><b>${meaning(w)}</b>
        <p ${ms}>${cards[w].example}</p><small>${cards[w].clue}</small>
      </div>`).join("")}</div>
      ${button("next","Ready →")}`;
  }
  function activity(r) {
    const t = r.tasks[r.pos], a = r.answers[r.pos];
    const isBuild = t.kind === "build", match = t.kind === "match";
    const title = {match:"Match the word",fill:"Fill the gap",build:"Build the sentence",recall:"Choose the Malay word",retry:"One more try"}[t.kind];
    const choices = t.options.map((v,i)=>{
      const used = isBuild && r.tiles.includes(i);
      const colour = !isBuild && a ? v === t.correct ? "correct" : v === a.answer ? "wrong" : "" : "";
      const done = match && r.answers.slice(0,r.pos).find(ans=>ans.correct===v);
      return `<button data-option="${i}" class="opt ${colour} ${used?"used":""}" ${used||a||done?"disabled":""} ${match||t.kind==="retry" ? 'lang="en"' : ms}>${done ? (done.score ? "✓ " : "↻ ") : ""}${esc(v)}</button>`;
    }).join("");
    let question;
    if (isBuild) {
      question = `<h1 tabindex="-1">Build with “${esc(t.stem)}”</h1>
        <div class="tray" aria-label="Your sentence">${r.tiles.map((n,i)=>`<button ${ms} class="opt" data-remove="${i}" ${a?"disabled":""}>${esc(t.options[n])}</button>`).join("") || '<p>Tap the tiles in order</p>'}</div>
        <div class="tiles">${choices}</div>
        ${a ? "" : `<button data-do="check" class="sky-btn" ${r.tiles.length===t.options.length?"":"disabled"}>Check</button>`}`;
    } else if (match) {
      question = `<h1 tabindex="-1">Find the English match</h1>
        <div class="pairs"><div>${r.tasks.slice(0,3).map((q,i)=>`<span ${ms} class="opt ${i===r.pos?"target":""}">${i<r.pos ? (r.answers[i].score ? "✓ " : "↻ ") : ""}${q.w}${i===r.pos ? " →":""}</span>`).join("")}</div><div>${choices}</div></div>`;
    } else {
      question = `<h1 tabindex="-1" ${t.kind === "recall" ? 'lang="en"' : ms}>${esc(t.stem)}</h1><div class="picks">${choices}</div>`;
    }
    const note = a && !a.score && cards[t.w] ? cards[t.w].clue : "";
    const correct = isBuild ? t.correct : t.kind === "fill" ? cap(t.stem.replace("___",t.w)) : "";
    return `<p class="eyebrow">${title} · ${r.pos+1}/${r.tasks.length}</p>${question}
      ${a ? `<div class="response ${a.score?"win":""}" role="status">
        <div><strong>${a.score ? "Correct! +" + (t.kind==="retry"?2:5) + " XP" : t.kind==="retry" ? "Keep practising" : "We’ll try this again"}</strong>
        <p><b ${ms}>${esc(t.w)}</b> · ${esc(meaning(t.w))}</p>
        ${correct ? `<p ${ms}>${esc(correct)}</p>` : ""}
        ${note ? `<small>${esc(note)}</small>` : ""}</div>
        ${button("next",r.pos+1===r.tasks.length?"Finish":"Next →")}</div>` : ""}`;
  }
  function render(focus = true) {
    const r = state.run;
    const playing = busy() && !paused;
    document.querySelector("[data-homework]").classList.toggle("in-game",playing);
    if (playing) {
      mount.innerHTML = `<section class="sky-box">
        <div class="hud"><button data-do="map" aria-label="Pause flight">Ⅱ Pause</button>
          <progress aria-label="Flight progress" max="${r.tasks.length}" value="${r.answers.length}"></progress>${xp()}</div>
        ${r.pos < 0 ? warmup(r) : activity(r)}</section>`;
    } else mount.innerHTML = r?.finished && !paused ? result(r) : map();
    if (focus) {
      const feedback = mount.querySelector(".response");
      if (feedback) {
        feedback.querySelector("button").focus({preventScroll:true});
        feedback.scrollIntoView({block:"nearest"});
      } else {
        mount.querySelector("h1").focus({preventScroll:true});
        window.scrollTo(0,0);
      }
    }
  }
  mount.addEventListener("click", e=>{
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    const r = state.run;
    if (b.dataset.flight !== undefined) { paused=false; launch(Number(b.dataset.flight)); return; }
    if (b.dataset.option !== undefined) {
      const n = Number(b.dataset.option);
      const t = r.tasks[r.pos];
      if (t.kind === "build") {
        r.tiles.push(n);
        save(); render(false);
        mount.querySelector('.tiles button:enabled, [data-do="check"]:enabled')?.focus({preventScroll:true});
      } else check(t.options[n]);
      return;
    }
    if (b.dataset.remove !== undefined) {
      r.tiles.splice(Number(b.dataset.remove),1);
      save(); render(false);
      return;
    }
    switch (b.dataset.do) {
      case "next": advance(); break;
      case "map": paused=true; render(); break;
      case "resume": paused=false; render(); break;
      case "review": paused=false; launch(-1); break;
      case "start": paused=false; launch(Math.max(0, lessons.findIndex((_,i)=>state.scores[i]==null))); break;
      case "check": check(r.tiles.map(i=>r.tasks[r.pos].options[i]).join(" ")); break;
    }
  });
  document.querySelector('[href="#map"]').onclick = e=>{ e.preventDefault(); paused=true; render(); };
  window.addEventListener("pageshow", e=>{
    if (e.persisted) { state = read(); paused = !busy(); render(); }
  });
  paused = !busy();
  render();
})();
