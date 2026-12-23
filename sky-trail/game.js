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

  const { island, picture } = window.trailArt;
  const button = (action,label,extra="") => `<button data-do="${action}" class="sky-btn ${extra}">${label}</button>`;
  const xp = () => `<strong class="xp"><span aria-hidden="true">★</span> ${state.xp} XP</strong>`;
  const plane = '<img class="ace" src="ace.svg" alt="">';
  let paused = false;
  function map() {
    const due = reviewWords(), resume = busy();
    const next = lessons.findIndex((_,i)=>state.scores[i] == null);
    const total = Object.keys(state.scores).length;
    const stats = Object.entries(state.stats);
    const activeIndex = resume ? state.run.index : next;
    const isReview = !resume && next < 0 && due.length;
    const action = resume ? "resume" : isReview ? "review" : "start";
    const label = resume ? "Resume" : isReview ? "Quick review" : next < 0 ? "Fly again" : total ? "Continue" : "Start flight";
    const target = resume ? state.run.title : isReview ? "Next up" : lessons[Math.max(next,0)].title;
    const wordCount = Math.min(3,due.length);
    return `<section class="horizon" aria-label="Flight path">
      <div class="hero-copy">
        <p class="eyebrow"><span aria-hidden="true">✦</span> ${total} / ${lessons.length} flights complete</p>
        <h1 tabindex="-1">Sky <em>Trail</em></h1>
        <p class="next-name">${esc(target)} · ${resume ? state.run.answers.length + "/" + state.run.tasks.length : (isReview ? wordCount : 3) + (isReview && wordCount===1 ? " word" : " words")}</p>
        ${button(action,label+' <span aria-hidden="true">→</span>')}
      </div>
      <div class="pilot" aria-hidden="true">${plane}</div>${xp()}
      <div class="airspace">
        <svg class="trail wide" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M125 39C240 100 280 -10 375 23S530 84 625 43S770 0 875 19"/></svg>
        <svg class="trail narrow" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M25 16Q46 2 75 16C110 46 93 50 75 66Q56 52 25 66"/></svg>
        <ol class="route">${lessons.map((l,i)=>{
          const score = state.scores[i], here = activeIndex === i;
          return `<li><button class="stop ${score!=null ? "landed" : ""} ${here ? "current" : ""}" data-flight="${i}" ${resume && !here ? "disabled" : ""} aria-label="Flight ${i+1}, ${l.title}${score!=null?", best "+score+" of 9":""}${here && resume?", resume":""}">
            <span class="land">${island(i)}<b>${score!=null?"✓":i+1}</b></span>
            <span class="sign">${l.title}${score!=null ? `<small>★ ${score}/9</small>`:""}</span>
          </button></li>`;
        }).join("")}</ol>
      </div>
    </section>
    ${resume ? '<p class="hint">Finish this flight to choose another.</p>' : due.length && next>=0 ? `<button class="review" data-do="review">
        <span class="loop" aria-hidden="true">↻</span><span><strong>Quick review</strong><small ${ms}>${due.slice(0,3).map(esc).join(" · ")}</small></span>
        <b aria-hidden="true">→</b></button>` : ""}
    ${stats.length ? `<details class="log"><summary>Word progress · ${stats.filter(([,s])=>s.remembered).length} remembered</summary>
      <p>Get every question for a word right on two different days.</p>
      ${stats.map(([w,s])=>`<div><span ${ms}>${esc(w)}</span><strong>${s.retry ? "Practise" : s.remembered ? "Remembered" : s.day===day() ? "Check tomorrow" : "Review today"}</strong></div>`).join("")}
    </details>` : ""}`;
  }
  function result(r) {
    const first = r.answers.filter(a=>a.skill !== "retry");
    const retries = r.answers.filter(a=>a.skill === "retry");
    return `<section class="sky-box finish">
      <div class="landing">${plane}</div>
      <p class="eyebrow">${esc(r.title)}</p>
      <h1 tabindex="-1">Flight complete!</h1>
      <div class="medals"><span><strong>${first.filter(a=>a.score).length}/${first.length}</strong>First try</span>
      ${retries.length ? `<span><strong>${retries.filter(a=>a.score).length}/${retries.length}</strong>Retry</span>` : ""}
      <span><strong>★ +${r.xp}</strong>XP earned</span></div>
      <div class="recap">${r.words.map(w=>`<div><b ${ms}>${esc(w)}</b><span>${esc(meaning(w))}</span>
       <small>${state.stats[w].retry?"↻ Practise":state.stats[w].remembered?"✓ Remembered":"✓ Check tomorrow"}</small></div>`).join("")}</div>
      ${button("map","Flight path →")}
    </section>`;
  }
  function warmup(r) {
    return `<p class="eyebrow">${r.title}</p><h1 tabindex="-1">Meet your words</h1>
      <div class="examples">${r.words.map(w=>`<article>
        <div class="picture">${picture(w)}</div><div class="card-copy">
        <h2 ${ms}>${w}</h2><strong>${meaning(w)}</strong>
        <p ${ms}>${cards[w].example.replace(new RegExp(w,"i"),v=>"<b>"+v+"</b>")}</p></div>
        <small>${cards[w].clue}</small>
      </article>`).join("")}</div>
      ${button("next","Start matching →")}`;
  }
  function activity(r) {
    const t = r.tasks[r.pos], a = r.answers[r.pos];
    const isBuild = t.kind === "build";
    const title = {match:"Pick the English meaning",fill:"Fill the gap",build:"Build a Malay sentence",recall:"Choose the Malay word",retry:"One more try"}[t.kind];
    const choices = t.options.map((v,i)=>{
      const used = isBuild && r.tiles.includes(i);
      const colour = !isBuild && a ? v === t.correct ? "correct" : v === a.answer ? "wrong" : "" : "";
      const badge = colour==="correct" ? "✓" : colour==="wrong" ? "×" : String.fromCharCode(65+i);
      return `<button data-option="${i}" class="opt ${colour} ${used?"used":""}" ${used||a?"disabled":""}>
        ${isBuild?"":`<b aria-hidden="true">${badge}</b>`}<span ${t.kind==="match"||t.kind==="retry" ? 'lang="en"' : ms}>${esc(v)}</span></button>`;
    }).join("");
    let question;
    if (isBuild) {
      question = `<h1 tabindex="-1">“${esc(t.stem)}”</h1>
        <div class="tray" role="group" aria-label="Your sentence">${r.tiles.map((n,i)=>`<button ${ms} class="opt" data-remove="${i}" ${a?"disabled":""}>${esc(t.options[n])}</button>`).join("") || '<p>Tap the tiles in order</p>'}</div>
        ${a?"":`<div class="tiles">${choices}</div>
        <div class="tile-footer"><button class="undo" data-do="undo" ${r.tiles.length?"":"disabled"}>↶ Undo</button>
        <button data-do="check" class="sky-btn" ${r.tiles.length===t.options.length?"":"disabled"}>Check</button></div>`}`;
    } else {
      const stem = t.kind==="fill" ? esc(t.stem).replace("___", '<span class="blank">'+(a ? esc(t.correct) : "___")+'</span>') : esc(t.stem);
      question = `<h1 class="${t.kind}" tabindex="-1" ${t.kind === "recall" ? 'lang="en"' : ms}>${stem}</h1><div class="picks">${choices}</div>`;
    }
    const note = a && !a.score && cards[t.w] ? cards[t.w].clue : "";
    return `<p class="eyebrow">${title}</p>${question}
      ${a ? `<div class="response ${a.score?"win":""}" role="status">
        <div><strong>${a.score ? "✓ Correct! +" + (t.kind==="retry"?2:5) + " XP" : t.kind==="retry" ? "↻ Keep practising" : "↻ We’ll try this again"}</strong>
        <p><b ${ms}>${esc(t.w)}</b> · ${esc(meaning(t.w))}</p>
        ${isBuild ? `<p ${ms}>${esc(t.correct)}</p>` : ""}
        ${note ? `<small>${esc(note)}</small>` : ""}</div>
        ${button("next",r.pos+1===r.tasks.length?"Finish →":"Next →")}</div>` : ""}`;
  }
  function render(focus = true) {
    const r = state.run;
    const playing = busy() && !paused;
    document.querySelector("[data-homework]").classList.toggle("in-game",playing);
    document.querySelector(".game-tabs").hidden = playing;
    if (playing) {
      const pct = Math.round(100 * r.answers.length / r.tasks.length);
      mount.innerHTML = `<section class="sky-box">
        <div class="hud"><button data-do="map" aria-label="Pause flight">Ⅱ Pause</button>
          <div class="meter" role="progressbar" aria-label="Flight progress" aria-valuenow="${r.answers.length}" aria-valuemin="0" aria-valuemax="${r.tasks.length}"><div style="width:${pct}%">${plane}</div></div>
          <span class="steps">${r.answers.length}/${r.tasks.length}</span>${xp()}</div>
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
      case "undo": r.tiles.pop(); save(); render(false); break;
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
