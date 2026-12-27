"use strict";

(() => {
  const store = window.practiceStore;
  const content = window.soloContent;
  const memory = window.soloMemory;
  const student = store.role === "student";
  const key = "bm-sprinter.solo.v1";
  const main = document.querySelector("#solo");
  const root = document.querySelector("#sprint");
  const send = document.querySelector("[data-homework]");
  const warning = document.querySelector("#warning");
  const announcer = document.querySelector("#announce");
  const ms = 'lang="ms" translate="no" class="notranslate"';
  const field = 'autocapitalize="off" autocomplete="off" spellcheck="false" autocorrect="off"';
  const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
  const levels = ["independent","assisted","guided"];
  const label = s => s[0].toUpperCase() + s.slice(1);
  const newNames = ["Remember","Use it","Sentences"], oldNames = ["Words","Missing word","Sentences"];
  // Sprints started before the memory words keep their own names.
  const stopName = i => (run && isOpen() && !run.items[0].q.startsWith("r-") ? oldNames : newNames)[i];
  const praise = ["Direct hit!","You got it!","Great throw!","Lovely work!"];
  const friends = window.snowFriends.list;
  const sound = window.snowSound;
  const hud = document.querySelector("#hud");
  const normalize = s => s.trim().toLowerCase().replace(/[.!?]+$/,"").replace(/\s+/g," ");
  const auto = (q,s) => q.kind === "recall" ? (s.trim() ? Number(s === q.meaning || memory.knows(q.word,s)) : null) : s.trim() && q.accept ? Number(q.accept.some(v => normalize(v) === normalize(s))) : null;
  const wordCount = s => s.trim().split(/\s+/).filter(w => /\p{L}/u.test(w)).length;
  const def = a => content.get(a.q);
  // How many questions each stop has. Sprints saved before the five-word rounds have four in each.
  const sizes = () => run?.sizes || [4,4,4];
  const firstOf = lap => sizes().slice(0,lap).reduce((a,b) => a+b,0);
  const lapOf = i => i < firstOf(1) ? 0 : i < firstOf(2) ? 1 : 2;
  const lapItems = lap => run.items.slice(firstOf(lap),firstOf(lap+1));
  const isOpen = () => run && (run.phase === "driving" || run.phase === "pit stop");

  const paths = {
    arrow: '<path d="M4 16h23m-10-10 10 10-10 10"/>',
    check: '<path d="m6 17 7 7L27 9"/>',
    flake: '<path d="M16 3v26M4.700 9.500l22.600 13M27.300 9.500 4.700 22.500M12 5l4 4 4-4M12 27l4-4 4 4"/>',
    cross: '<path d="m8 8 16 16M24 8 8 24"/>',
    again: '<path d="M7 12a10 10 0 1 1-1 8M7 4v8h8"/>',
    bulb: '<path d="M11 22c0-4-4-5-4-11a9 9 0 0 1 18 0c0 6-4 7-4 11zm1 5h8m-6 4h4"/>',
    star: '<path d="M16 3.500l3.900 8 8.700 1.200-6.300 6.100 1.500 8.700L16 23.400l-7.800 4.100 1.500-8.700-6.300-6.100 8.700-1.200z" fill="currentColor" stroke-width="1.500"/>',
    ball: '<circle cx="16" cy="16" r="11" fill="currentColor" stroke="none"/><path d="M10 13q3-5 8-4" stroke="#fff" stroke-width="2.500" opacity=".7"/>',
    loud: '<path d="M5 12v8h6l7 6V6l-7 6zM22 12q3 4 0 8M25.500 8q6 8 0 16"/>',
    quiet: '<path d="M5 12v8h6l7 6V6l-7 6zM22 12l7 8M29 12l-7 8"/>',
    send: '<path d="M28 4 3 14l10 5 5 10zM13 19 28 4"/>'
  };
  const icon = id => `<svg class="symbol" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths[id]}</svg>`;
  const button = (action, name, style = "go", extra = "") =>
    `<button type="button" class="${style}" data-action="${action}" ${extra}>${name}</button>`;

  // The 3D world behind the page. Without WebGL 2 it stays null and still pictures are used.
  const canvas = document.querySelector("#world");
  const world = window.snowWorld.create(canvas, root);
  if (!world) document.body.classList.add("flat");
  const pictures = new Map();
  const wearList = window.snowFriends.wear;
  const tapsNeeded = 3;

  let run, lastRaw, since = null, atStart = false, checking = false, lastPit = false;
  let shown = "", busy = false, taps = 0, streak = 0, drag = null, dragged = false;

  function warn(message) { warning.hidden = false; warning.textContent = message; }
  function announce(message) {
    announcer.textContent = "";
    setTimeout(() => { announcer.textContent = message; }, 60);
  }

  // Sprints saved by the earlier timed version are converted on load, keeping every answer.
  function upgrade(old) {
    if (!old) return null;
    if (old.v === 2) {
      if (!old.items.every(a => def(a))) throw Error("Unknown question");
      return old;
    }
    if (old.items.length !== 12) throw Error("Unknown save");
    const open = old.phase === "timed";
    const items = old.items.map((a,i) => {
      const q = content.get("old-" + (i+1));
      const first = (a.first || "").trim() ? a.first : "";
      const chosen = a.chosen || [];
      const full = !!first && (q.type !== "tiles" || chosen.length === q.tiles.length);
      return {q:q.id, o:a.tiles, pick:null, chosen, draft:open && !full && q.type !== "tiles" ? first : "",
        first, support:a.support || "independent", hint:false, tries:full ? 1 : 0, last:first, done:!open || full,
        mark:a.mark !== undefined ? a.mark : auto(q,first), help:a.help, revision:a.revision, revisionMark:a.revisionMark};
    });
    let index = items.findIndex(a => !a.done);
    const finished = !open || index < 0;
    if (finished) index = 11;
    const end = old.end ?? (finished ? Date.now() : undefined);
    return {v:2, id:old.id, start:old.start, end, index, items, past:{},
      active:old.end ? old.end - old.start : Math.min(Date.now() - old.start, 600000),
      phase:["queued","submitted"].includes(old.phase) ? old.phase : finished ? "finished" : "driving",
      gifts:[0,1,2].map(lap => finished || index >= 4*(lap+1))};
  }
  function read() {
    lastRaw = store.getItem(key);
    return upgrade(JSON.parse(lastRaw || "null"));
  }

  // Active time counts only while a question is on screen and the page is visible. He never sees a clock.
  function tally() {
    if (since === null || !run) return;
    const now = Date.now();
    run.active += now - since;
    since = now;
  }
  function persist() {
    tally();
    try {
      const raw = JSON.stringify(run);
      store.setItem(key,raw);
      lastRaw = raw;
      window.dispatchEvent(new Event("sprintersave"));
      warning.hidden = true;
      return true;
    } catch { warn("Can't save on this device. Keep this page open and check storage."); return false; }
  }
  function pause() {
    if (since === null) return;
    // Never write over a newer save, for example one just restored from the cloud.
    try { if (store.getItem(key) === lastRaw) persist(); } catch { /* The next answer will try again. */ }
    since = null;
  }

  function newItem(id) {
    const q = content.get(id);
    const list = q.options || q.tiles;
    let o;
    if (list) {
      o = content.shuffle(list.map((_,i) => i));
      if (q.type === "tiles" && o.every((v,i) => v === i)) o.push(o.shift());
    }
    return {q:id, o, pick:null, chosen:[], draft:"", boxes:q.kind === "story" ? ["","",""] : undefined,
      first:"", support:"independent", hint:false, tries:0, done:false};
  }
  function nextPast() {
    if (!run) return {recent:[], missed:[]};
    const gotRight = run.items.filter(a => a.mark === 1).map(a => def(a).word).filter(Boolean);
    const missed = [...new Set([...missedWords(), ...(run.past?.missed || []).filter(w => !gotRight.includes(w))])];
    const ids = run.items.map(a => a.q), stories = ids.filter(id => memory.stories.some(s => s.id === id));
    return {recent:ids.filter(id => !id.startsWith("old-")), missed:missed.slice(0,8), told:[...(run.past?.told || []),...stories].slice(-20),
      own:[...(run.past?.own || []),...run.items.filter(a => def(a).kind === "own").map(a => def(a).word)].slice(-12)};
  }
  function startRun() {
    since = null;
    const past = nextPast();
    // Each new sprint brings the friends back in other colours.
    const round = run && !isOpen() ? (run.round || 0)+1 : run?.round || 0;
    run = {v:2, round, wear:[null,null,null], id:crypto.randomUUID(), phase:"driving", start:Date.now(), index:0, active:0, past, memory:run?.memory || {},
      sizes:content.sizes, items:content.build(past,run?.memory).map(newItem), gifts:[false,false,false]};
    atStart = checking = lastPit = false;
    taps = streak = 0;
    persist();
    render();
  }

  const missedWords = () => run.items.filter(a => a.done && a.mark !== 1 && ["word","recall"].includes(def(a).kind)).map(a => def(a).word);
  const runWords = () => run.items.filter(a => def(a).kind === "recall").map(a => def(a).word);
  function question(q,a) {
    if (q.kind === "recall") return "Remember · " + q.word;
    if (q.kind === "own" && q.asked) return q.asked;
    if (q.kind === "reply") return q.ask + " · " + a.o.map(i => q.options[i]).join(" / ");
    if (q.kind === "own") return "Tulis satu ayat dengan perkataan “" + q.word + "”.";
    if (q.kind === "word") return "Picture word · " + q.meaning;
    if (q.kind === "cloze") return "Missing word · " + q.text + " · " + a.o.map(i => q.options[i]).join(" / ");
    if (q.kind === "why") return q.facts + " " + q.ask;
    if (q.kind === "story") return q.title + " " + q.guides.map(g => g[0]).join(" ");
    const list = q.tiles && a.o.map(i => q.tiles[i]).join(" / ");
    return q.kind === "old" ? [q.prompt,q.cue,list].filter(Boolean).join(" · ") : "Susun perkataan · " + list;
  }
  function answers() {
    return run.items.map((a,i) => {
      const q = def(a), revision = a.help ? a.revision?.trim() : "";
      const firstSupport = a.first ? a.support : "blank";
      const firstScore = a.first ? a.mark ?? null : null;
      return {number:i+1, skill:q.skill, question:question(q,a), first:a.first, firstSupport, firstScore,
        answer:revision || a.first, support:revision ? a.help : firstSupport, revision:revision || undefined,
        score:revision ? a.revisionMark ?? null : firstScore, points:q.points || 1, correct:q.accept?.join(" / "),
        startedAt:run.start, endedAt:run.end, elapsedSeconds:Math.round(run.active/1000)};
    });
  }
  // Puts a finished sprint in the homework queue. force = replace it after the coach changed something.
  function queue(force) {
    if (!student || !window.homework?.keepSprint || !["finished","queued"].includes(run.phase)) return;
    try {
      if (!force && run.phase === "queued" && store.getItem("bm-sprinter.homework.queue." + run.id)) return;
    } catch { return; }
    if (window.homework.keepSprint(run.id,answers(),missedWords())) {
      run.phase = "queued";
      persist();
    } else warn("Could not queue answers. Keep this page open and try again.");
  }

  function screen() {
    if (!run) return "start";
    if (checking) return "check";
    if (lastPit) return "pit";
    if (isOpen()) return atStart ? "start" : run.phase === "pit stop" ? "pit" : "question";
    return "finish";
  }

  // ---------- Telling the world what is true ----------
  const answered = lap => lapItems(lap).filter(a => a.done).length;
  // The ice has four places to crack; the last answer of a stop always makes the last one.
  const cracksOf = lap => answered(lap) === sizes()[lap] ? 4 : Math.min(3,answered(lap));
  // A star is an answer he got right (or wrote) on his own at the first try.
  const starred = a => !!a.first && a.support === "independent" && (def(a).type === "write" || a.mark === 1);
  const starCount = () => run ? run.items.filter(starred).length : 0;
  const isFree = lap => !!run && (!!run.gifts?.[lap] || !isOpen() && !(lastPit && lap === 2));
  const nowLap = () => !run ? 0 : lastPit ? 2 : run.phase === "pit stop" ? run.lap : isOpen() ? lapOf(run.index) : 2;
  function loadedSize() {
    if (screen() !== "question") return 0;
    const a = run.items[run.index], q = def(a);
    if (a.done || a.improve) return 0;
    if (q.type === "recall" && !a.tries) return a.paper ? .55 : Math.min(1,a.draft.trim().length/8)*.55;
    if (q.type === "choice" || q.type === "recall") return a.pick === null ? 0 : .55;
    if (q.type === "tiles") return a.tries && picked(q,a) === a.last ? 0 : a.chosen.length/q.tiles.length*.8;
    const text = q.kind === "story" ? a.boxes.join(" ") : a.draft;
    return a.paper ? 1 : Math.min(1,wordCount(text)/(q.points > 1 ? 14 : 7));
  }
  function showWorld() {
    if (!world) return;
    const view = screen(), area = root.querySelector(".window")?.getBoundingClientRect();
    const freed = [0,1,2].map(isFree), lap = nowLap();
    world.show({view:view === "question" || view === "pit" ? "one" : "all", lap, freed, party:view === "finish",
      cracks:[0,1,2].map(i => run ? cracksOf(i) : 0), wear:run?.wear || [null,null,null], variant:(run?.round || 0) % 3,
      tree:freed.filter(Boolean).length, loaded:busy ? 0 : loadedSize()},
      area && {left:area.left, top:area.top+(view === "question" || view === "pit" ? 0 : scrollY), width:area.width, height:area.height});
  }
  const still = name => `art/${name}.webp?v=18`;
  // Pictures of friends and presents come from the 3D world once it is ready.
  function photo(kind, which, opt = {}) {
    const id = [kind,which,opt.variant || 0,opt.wear || "",opt.joy ? 1 : 0].join(":");
    if (!pictures.has(id) && world?.ready) pictures.set(id,world.snap(kind,which,opt));
    return pictures.get(id) || still(kind === "friend" ? friends[which].id : which);
  }
  const portrait = (i, opt) => `<img alt="" width="160" height="160" src="${photo("friend",i,{variant:(run?.round || 0) % 3,wear:run?.wear?.[i],...opt})}">`;

  function pop(text, kind, lap) {
    const p = world?.place(lap), box = root.querySelector(".window");
    if (!box) return;
    const r = box.getBoundingClientRect(), el = document.createElement("p");
    el.className = "pop " + kind;
    el.setAttribute("aria-hidden","true");
    el.innerHTML = text;
    el.style.left = Math.min(r.width-90,Math.max(90,(p ? p.x : r.left+r.width/2)-r.left)) + "px";
    el.style.top = Math.max(70,(p ? p.y : r.top+90)-r.top) + "px";
    box.append(el);
    setTimeout(() => el.remove(),1700);
  }

  function start() {
    const open = isOpen();
    const lap = open ? lapOf(run.index) : 0;
    const resting = open && run.phase === "pit stop";
    const name = !open ? "Start the rescue" : resting && !run.gifts[run.lap] ? "Break the ice" : "Continue stop " + (lap+1);
    return `<div class="start">
      <div class="title">
        <h1 tabindex="-1">Snow Rescue</h1>
        <p>${open ? "Welcome back. Your friends are waiting." : "Three friends are frozen. Your answers break the ice."}</p>
      </div>
      <div class="window" data-scene></div>
      <div class="dock">
        <ol class="stops" aria-label="Your three stops">${[0,1,2].map(stopName).map((label,i) => {
          const free = isFree(i), done = open ? answered(i) : 0;
          return `<li class="${free ? "free" : i === lap ? "now" : ""}" ${i === lap ? 'aria-current="step"' : ""}>
            <span class="face${free ? "" : " frozen"}">${portrait(i,{wear:free ? run?.wear?.[i] : null})}</span>
            <span class="stop-text"><b>Stop ${i+1}</b><span>${label}</span><small>${free ? friends[i].name + " is free!" : done ? done + " of " + sizes()[i] + " done" : (open ? sizes() : content.sizes)[i] + " questions"}</small></span></li>`;
        }).join("")}</ol>
        ${button(open ? "resume" : "start", name + " " + icon("arrow"), "go launch")}
        <p class="calm">Rest whenever you like. Your game is saved.</p>
      </div>
    </div>`;
  }

  // Stop name, one mark for each question, and stars so far.
  function drawHud() {
    const view = screen(), play = view === "question" || view === "pit";
    hud.hidden = !play;
    if (!play) return;
    const lap = nowLap(), items = lapItems(lap), at = firstOf(lap), stars = starCount();
    hud.innerHTML = `<p class="where"><b>Stop ${lap+1}</b><span>${run.items[0].q.startsWith("old-") ? "Saved sprint" : stopName(lap)}</span></p>
      <ol class="marks" aria-label="Question ${Math.min(items.length,run.index-at+1)} of ${items.length}">${items.map((a,i) => `<li class="${a.done ? starred(a) ? "star" : a.first ? "done" : "" : i+at === run.index && view === "question" ? "here" : ""}">${a.done ? a.first ? icon(starred(a) ? "star" : "check") : "–" : i+1}</li>`).join("")}</ol>
      <p class="stars" aria-label="${stars} ${stars === 1 ? "star" : "stars"}">${icon("star")}<b>${stars}</b></p>`;
  }

  // Wrong picture words and tried choices are taken off the board.
  function gone(q,a) {
    const first = q.options.indexOf(a.first);
    const tried = a.tries && a.mark !== 1 && first >= 0 ? [first] : [];
    if (q.kind !== "word") return a.done ? [] : tried;
    if (!a.hint && !a.tries) return [];
    const wrong = a.o.filter(i => q.options[i] !== q.accept[0]);
    const out = a.hint ? wrong.slice(0,2) : [];
    for (const i of [...tried, ...wrong]) {
      if (out.length >= 2 && !tried.includes(i)) break;
      if (!out.includes(i)) out.push(i);
    }
    return out;
  }
  function choices(q,a) {
    const off = gone(q,a);
    return `<div class="opts${a.done ? "" : " live"}">${a.o.map(i => {
      const word = q.options[i];
      const right = a.done && word === q.accept[0];
      const wrong = a.tries && !right && (word === a.first && a.mark !== 1 || a.done && word === a.last && auto(q,a.last) !== 1);
      const state = right ? "right" : wrong ? "wrong" : off.includes(i) ? "gone" : "";
      const note = right ? "Correct answer" : wrong ? "Not this one" : off.includes(i) ? "Removed" : "";
      return `<button type="button" class="opt ${state}" data-pick="${i}" aria-pressed="${a.done ? word === a.last : a.pick === i}"
        ${a.done || off.includes(i) ? "disabled" : ""}><span ${q.kind === "recall" ? "" : ms}>${esc(word)}</span>${right ? icon("check") : wrong ? icon("cross") : ""}${note ? `<span class="sr-only">${note}</span>` : ""}</button>`;
    }).join("")}</div>`;
  }
  function tiles(q,a) {
    const tile = (i,picked) => `<button type="button" class="tile" data-tile="${i}" ${a.done ? "disabled" : ""}
      aria-label="${picked ? "Remove" : "Add"}: ${esc(q.tiles[i])}"><span ${ms}>${esc(q.tiles[i])}</span></button>`;
    const bank = a.o.filter(i => !a.chosen.includes(i));
    return `<div class="tray" aria-label="Your sentence" role="group">${a.chosen.map(i => tile(i,true)).join("") || "<p>Your sentence goes here</p>"}</div>
      ${a.done ? "" : `<div class="bank" aria-label="Words" role="group">${bank.map(i => tile(i,false)).join("")}</div>
      <p class="small">Tap a word in your sentence to take it back.</p>`}`;
  }
  const picked = (q,a) => q.type === "choice" || q.type === "recall" && a.tries ? a.pick === null ? "" : q.options[a.pick]
    : q.type === "tiles" ? a.chosen.map(i => q.tiles[i]).join(" ") : a.draft.trim();
  function canCheck(q,a) {
    if (q.type === "recall") return a.tries ? a.pick !== null : !!a.paper || !!a.draft.trim();
    if (q.type === "tiles") return a.chosen.length === q.tiles.length && picked(q,a) !== a.last;
    return !!picked(q,a) && (!a.tries || normalize(picked(q,a)) !== normalize(a.last));
  }

  function note(kind, title, body) {
    return `<div class="note ${kind}">${icon({good:"check",retry:"again",show:"bulb",hint:"bulb"}[kind])}<div><b>${title}</b>${body}</div></div>`;
  }
  function feedback(q,a) {
    const why = q.why ? `<p>${esc(q.why)}</p>` : "";
    const meaning = q.meaning && q.type === "tiles" ? `<p>It means: ${esc(q.meaning)}</p>` : "";
    if (a.done) {
      if (auto(q,a.last) === 1) return note("good", a.tries > 1 ? "Yes! You fixed it." : praise[run.index % 4], why + meaning);
      return note("show","Here is the answer", `<p><strong ${ms}>${esc(q.accept[0])}</strong></p>${why}${meaning}`);
    }
    if (a.tries) {
      const clue = q.kind === "word" ? gone(q,a).length > 2 ? "One word left. Try it!" : "Two words left. Try once more."
        : q.hint || (q.type === "tiles" ? "Start with who does it." : "Try once more.");
      return note("retry","Not yet.", `<p>${esc(clue)}</p>`);
    }
    return a.hint ? note("hint","Hint",`<p>${esc(q.hint)}</p>`) : "";
  }

  // Snowflakes: one for each different day he remembered the word without a clue.
  function flakes(word) {
    const n = memory.grown(run.memory,word);
    return `<span class="flakes" role="img" aria-label="Remembered on ${n} of ${memory.goal} days">${Array.from({length:memory.goal},(_,i) => i+1).map(i => `<i class="${i <= n ? "on" : ""}">${icon("flake")}</i>`).join("")}</span>`;
  }
  // First the word alone. He types what it means; choices only come after a real try.
  // The answering word stands out in the example answer.
  const marked = (text,use) => use ? esc(text).replace(use,`<mark>${use}</mark>`) : esc(text);
  function recall(q,a) {
    if (a.done) {
      const c = memory.cards.get(q.word), known = auto(q,a.last) === 1, own = known && a.tries === 1 && !a.paper && !a.hint;
      const art = window.wordBank.has(c.picture) ? `<span class="art">${window.wordPicture(c.picture)}</span>` : c.emoji ? `<span class="art emoji" aria-hidden="true">${c.emoji}</span>` : "";
      return `<div class="reveal">${art}<div>
          <p class="mean">${esc(q.meaning)}</p>
          ${c.root ? `<p class="family"><span ${ms}>${c.root} → ${c.word}</span></p>` : ""}
          ${c.reply ? `<p class="example" ${ms}>${esc(c.reply.rows[0].question)}<br><strong>${marked(c.reply.rows[0].answer,c.reply.use)}</strong></p>` : `<p class="example" ${ms}>${esc(c.model)}</p>`}</div></div>
        <div class="note ${known ? "good" : "show"}">${icon(known ? "check" : "bulb")}<div><b>${own ? "You remembered it!" : known ? "Yes, that is it." : "This is what it means."}</b>
          <p>${own ? memory.grown(run.memory,q.word) >= memory.goal ? "Two different days. This word is yours!" : "Remember it on one more day and it is yours." : "Say the word and its meaning once. It will come back another day."}</p></div>${flakes(q.word)}</div>`;
    }
    if (a.tries) return note(a.paper ? "hint" : "retry",a.paper ? "Which one did you write?" : "Not sure about that one.",a.paper ? "" : `<p>${esc(q.hint)}</p>`) + choices(q,a);
    return `<input data-field="draft" ${field} aria-label="What does it mean?" maxlength="60" placeholder="Type what it means…" value="${esc(a.draft)}">
      <label class="paper"><input type="checkbox" data-paper ${a.paper ? "checked" : ""}> I wrote the meaning on paper</label>
      <p class="nudge" data-nudge></p>${a.hint ? note("hint","Clue",`<p>${esc(q.hint)}</p>`) : ""}`;
  }

  function writing(q,a) {
    const why = q.kind === "why" || q.kind === "own";
    if (a.done) {
      return `<p class="small">Your answer</p><p class="yours" ${a.paper ? "" : ms}>${esc(a.revision && a.help ? a.revision : a.first)}</p>
        ${note("good","Saved. Nice work!", why ? `<p>One way to say it:</p><p><strong ${ms}>${esc(q.model)}</strong></p>` : "<p>You finished a whole answer.</p>")}`;
    }
    if (a.improve) {
      return `<p class="small">You wrote</p><p class="yours" ${ms}>${esc(a.first)}</p>
        <p class="coachline">Good reason. Now start with who and the action:</p>
        ${button("starter", `<span ${ms}>${esc(q.starter)} …</span>`, "chipbtn")}
        <textarea data-field="better" ${ms} ${field} aria-label="Your better sentence" rows="2" maxlength="350" placeholder="Write the whole sentence…">${esc(a.better || "")}</textarea>
        <p class="nudge" data-nudge></p>`;
    }
    const boxes = q.kind === "story"
      ? q.guides.map(([malay,english,starter = ""],i) => `<label class="box"><span><b aria-hidden="true">${i+1}</b><span ${ms}>${esc(malay)}</span></span>
          ${a.hint ? `<small lang="en">${esc(english)}</small>` : ""}
          <textarea data-field="${i}" ${ms} ${field} rows="1" maxlength="290" placeholder="${esc(starter)}">${esc(a.boxes[i])}</textarea></label>`).join("")
      : `<textarea data-field="draft" ${ms} ${field} aria-label="Your answer in Malay" rows="${q.points > 1 ? 5 : 3}" maxlength="${q.points > 1 ? 900 : 350}" placeholder="Write here…">${esc(a.draft)}</textarea>`;
    const help = q.kind === "own" ? note("hint","Start like this",`<p><strong ${ms}>${esc(q.starter)} …</strong></p><p>${esc(q.hint)}</p>`) : note("hint","In English",`<p>${esc(q.hint)}</p>`);
    return `${why && a.hint ? help : ""}
      ${boxes}
      <label class="paper"><input type="checkbox" data-paper ${a.paper ? "checked" : ""}> Written on paper</label>
      <p class="nudge" data-nudge></p>`;
  }

  // A gap at the start of a sentence shows its word with a capital letter.
  const inGap = (q,word) => /(^|[.?!] )____/.test(q.text) ? word.charAt(0).toUpperCase() + word.slice(1) : word;
  function ask(q,a) {
    if (q.kind === "recall") return ["What does this word mean?", `<h1 tabindex="-1" class="bigword" ${ms}>${esc(q.word)}</h1>`];
    if (q.kind === "own" && q.asked) return ["Answer in one full sentence", `<h1 tabindex="-1" class="sentence" ${ms}>${esc(q.asked)}</h1>${q.use ? `<p class="helpers">Word to use: <b ${ms}>${q.use}</b></p>` : ""}`];
    if (q.kind === "reply") return ["Throw the answer that fits", `<h1 tabindex="-1" class="sentence" ${ms}>${esc(q.ask)}</h1>`];
    if (q.kind === "own") return ["Write one sentence with this word", `<h1 tabindex="-1" class="bigword small-word" ${ms}>${esc(q.word)}</h1><p class="idea">${esc(q.ask)}</p>`];
    if (q.kind === "word") return ["Throw the right Malay word", `<div class="picture">${window.wordPicture(q.word)}</div>
      <h1 tabindex="-1" class="meaning">${esc(q.meaning)}</h1>`];
    if (q.kind === "cloze") {
      const [before,after] = q.text.split("____");
      const fill = inGap(q,a.done ? q.accept[0] : picked(q,a));
      return ["Throw the missing word", `<h1 tabindex="-1" class="sentence" ${ms}>${esc(before)}<span class="blank" data-blank>${fill ? esc(fill) : '<span class="sr-only">blank</span>'}</span>${esc(after)}</h1>`];
    }
    if (q.kind === "why") return ["Answer in Malay", `<p class="facts" ${ms}>${esc(q.facts)}</p><h1 tabindex="-1" class="sentence" ${ms}>${esc(q.ask)}</h1>`];
    if (q.kind === "story") return ["Tell a little story", `<h1 tabindex="-1" class="sentence" ${ms}>${esc(q.title)}</h1>
      ${a.hint ? `<p lang="en">${esc(q.en)}</p>` : ""}
      <p class="helpers">Words to use: ${(q.helpers || memory.helpers(q.id,runWords())).map(w => `<b ${ms}>${w}</b>`).join(" ")}</p>`];
    if (q.kind === "old") return [q.type === "tiles" ? "Tap the words in order" : "Answer in Malay",
      `<h1 tabindex="-1" class="sentence" ${ms}>${esc(q.prompt)}</h1>${q.cue ? `<p class="meaning">${esc(q.cue)}</p>` : ""}`];
    return ["Tap the words in order, then throw", '<h1 tabindex="-1" class="sentence">Build the sentence</h1>'];
  }
  function card() {
    const a = run.items[run.index], q = def(a);
    const [instruction,prompt] = ask(q,a);
    const answer = q.type === "recall" ? recall(q,a) : q.type === "choice" ? choices(q,a) + feedback(q,a)
      : q.type === "tiles" ? tiles(q,a) + feedback(q,a)
      : q.type === "type" ? `<input data-field="draft" ${ms} ${field} aria-label="Your answer" maxlength="70" placeholder="Type the Malay word…" value="${esc(a.done ? a.last : a.draft)}" ${a.done ? "disabled" : ""}>${feedback(q,a)}`
      : writing(q,a);
    const last = run.items.findIndex((item,i) => i > run.index && !item.done);
    const lapEnd = last < 0 || lapOf(last) > lapOf(run.index);
    const throwIt = icon("ball") + "Throw!";
    const primary = a.done ? button("next", (lapEnd ? "Break the ice " : "Next ") + icon("arrow"))
      : q.type !== "write" ? button("check", throwIt, "go", canCheck(q,a) ? "" : "disabled")
      : a.improve ? button("keep","Keep mine","go alt") + button("better","Save better answer")
      : button("save", throwIt);
    const tip = q.kind === "recall" ? !a.done && !a.tries && run.index === 0 ? '<p class="tip">Think first. English or Chinese is fine, and spelling does not matter.</p>' : ""
      : !a.done && !a.tries && q.type === "choice" && run.index === firstOf(lapOf(run.index)) ? `<p class="tip">Drag ${q.kind === "reply" ? "an answer" : "a word"} onto the ice, or tap it and press Throw.</p>`
      : !a.done && !a.improve && q.type === "write" ? '<p class="tip">Your snowball grows as you write.</p>' : "";
    return `<div class="play">
      <div class="window" data-scene></div>
      <section class="sheet q-${q.kind || q.type}">
        <div class="body"><div class="prompt"><p class="eyebrow">${instruction}</p>${prompt}</div><div class="answer">${answer}${tip}</div></div>
        <div class="actions">
          <div class="quiet">${a.done || a.improve ? "" : (q.hint ? button("hint", icon("bulb") + (q.kind === "recall" ? a.hint ? "Clue shown" : "Clue" : a.hint ? "Hint shown" : "Hint"), "quietbtn", a.hint || a.tries && q.type !== "write" ? "disabled" : "") : "") + button("skip","Skip","quietbtn")}</div>
          <div class="primary">${primary}</div>
        </div>
      </section>
    </div>`;
  }

  function pit() {
    const lap = nowLap(), friend = friends[lap];
    const own = lapItems(lap).filter(starred).length;
    const left = tapsNeeded-taps;
    const inside = run.gifts[lap] ? `
          <p class="eyebrow">New friend</p>
          <div class="friend-card">
            <span class="face">${portrait(lap,{joy:true})}</span>
            <div><h1 tabindex="-1">${friend.name}</h1><p>${friend.kind}</p><p class="means"><b ${ms}>${friend.id}</b> means <b>${friend.means}</b></p></div>
          </div>
          <p class="earned">${own ? `${icon("star").repeat(own)}<span>You did ${own} on your own!</span>` : "<span>You kept going. Nice work!</span>"}</p>
          <h2>Give ${friend.name} a present</h2>
          <div class="presents">${wearList.map(w => `<button type="button" data-action="wear" data-wear="${w.id}" aria-pressed="${run.wear?.[lap] === w.id}"><img alt="" width="96" height="96" src="${photo("wear",w.id)}"><span>${w.name}</span></button>`).join("")}</div>`
      : `<p class="eyebrow">All ${sizes()[lap]} answers thrown</p>
          <h1 tabindex="-1">The ice is cracking!</h1>
          <p class="big">Tap the ice to set your friend free.</p>
          ${button("smash", icon("ball") + (left === 1 ? "One more tap!" : `Tap ${left} times`), "go smash")}`;
    return `<div class="play">
      <div class="window" data-scene></div>
      <section class="sheet pit${run.gifts[lap] ? " free" : ""}">
        <div class="body">${inside}</div>
        ${run.gifts[lap] ? `<div class="actions">
          <div class="quiet">${lastPit ? "" : button("rest","Rest now","quietbtn")}</div>
          <div class="primary">${button(lastPit ? "finish" : "nextstop", (lastPit ? "See everyone " : "Next friend ") + icon("arrow"))}</div>
        </div>` : ""}
      </section>
    </div>`;
  }

  function finish() {
    const stars = starCount(), words = runWords(), kept = Object.keys(run.memory || {}).filter(w => memory.grown(run.memory,w) >= memory.goal).length;
    const cards = words.length ? words.map(w => `<li><b ${ms}>${w}</b><small>${esc(memory.cards.get(w).meaning)}</small>${flakes(w)}</li>`).join("") : missedWords().slice(0,4).map(word => `<li>${window.wordPicture(word)}<b ${ms}>${word}</b><small>${esc(window.wordBank.get(word).meaning)}</small></li>`).join("");
    const state = !student ? '<p class="sent">Practice only. Nothing is sent.</p>'
      : run.phase === "submitted" ? `<p class="sent ok">${icon("check")} Sent to your coach</p>`
      : run.phase === "queued" ? `<p class="laststep">${icon("send")} Last step: send it to your coach</p><div id="send-slot"></div>`
      : button("retry","Save for sending");
    return `<div class="finish${cards ? " with-words" : ""}">
      <div class="title"><h1 tabindex="-1">Everyone is free!</h1><p>Tap a friend to make them jump.</p></div>
      <div class="window" data-scene></div>
      <div class="dock">
        <div class="result">
          <p class="score">${icon("star")}<b>${stars}</b> of 12 stars</p>
          <p class="calm">${stars ? "Each star is an answer you did on your own." : "You kept going to the end. Well done!"}</p>
          ${state}
          ${run.phase === "submitted" || !student ? button("again","New rescue") : ""}
        </div>
        ${cards ? `<div class="meet"><h2>${!words.length ? "Words to meet again" : kept ? kept + " of " + memory.core.length + " words are yours" : "Your words today"}</h2><ul class="${words.length ? "grow" : ""}">${cards}</ul></div>` : ""}
        <p class="coachlink">${button("coach","Coach here? Check together","linkbtn")}</p>
      </div>
    </div>`;
  }

  // Optional coach check: support labels, marks and a rewrite after help.
  function select(i,k,title,list,current) {
    return `<label>${title}<select data-id="${i}" data-key="${k}">${list.map(([v,name]) => `<option value="${v}" ${v === current ? "selected" : ""}>${name}</option>`).join("")}</select></label>`;
  }
  function marks(i,k,value) {
    const max = def(run.items[i]).points || 1;
    return select(i,k,"Mark",[[null,"Unmarked"], ...Array.from({length:max+1},(_,j) => [j,j + " / " + max])],value ?? null);
  }
  function prompt(q,a) {
    if (q.kind === "word") return `Picture word: <strong lang="en">${esc(q.meaning)}</strong>`;
    return `<span ${ms}>${esc(q.kind === "old" ? [q.prompt,q.cue].filter(Boolean).join(" · ") : question(q,a).replace(/^(Missing word|Susun perkataan|Remember) · /,""))}</span>`;
  }
  function row(i) {
    const a = run.items[i], q = def(a);
    const help = levels.map(s => [s,label(s)]);
    return `<article data-item="${i}">
      <p class="asked">${prompt(q,a)}</p>
      <p class="eyebrow">First answer</p>
      <p class="yours" ${a.paper || q.kind === "recall" ? "" : ms}>${esc(a.first) || "—"}</p>
      ${a.first ? `<div class="pair">${select(i,"support","First try",help,a.support)}${marks(i,"mark",a.mark)}</div>` : "<p>Left blank</p>"}
      ${q.accept ? `<p>Expected · <span ${ms}>${esc(q.accept.join(" / "))}</span></p>`
        : `${q.model ? `<p>One way · <span ${ms}>${esc(q.model)}</span></p>` : ""}<p>${q.points > 1 ? "1 point per sentence that makes sense, up to " + q.points + "." : "1 point for a complete sentence that makes sense."}</p>`}
      <div class="pair">${select(i,"help","Try again",[["","No rewrite"], ...help.slice(1)],a.help || "")}</div>
      ${a.help ? `<label>Answer after help<textarea ${ms} ${field} rows="2" maxlength="900" data-key="revision" data-id="${i}">${esc(a.revision || "")}</textarea></label>${marks(i,"revisionMark",a.revisionMark)}` : ""}
    </article>`;
  }
  function summaryLabel(i) {
    const a = run.items[i];
    const mark = Number.isInteger(a.mark) ? a.mark + "/" + (def(a).points || 1) : "Unmarked";
    return (a.first ? label(a.support) + " · " + mark : "Blank") + (a.help ? " + retry" : "");
  }
  function tallyTable() {
    const rows = answers();
    return [false,true].map(follow => {
      const groups = window.sprintCounts(rows,follow).filter(g => !follow || g.count);
      return groups.length ? `<h2>${follow ? "After help" : "First answers"}</h2>
        <div class="tally"><div><b>Support</b><b>Answers</b><b>Marks</b></div>
        ${groups.map(g => `<div><span>${g.name}</span><b>${g.count}</b><b>${g.marks}</b></div>`).join("")}</div>` : "";
    }).join("");
  }
  function coach() {
    const seconds = Math.round(run.active/1000);
    return `<div class="coach">
      <p class="eyebrow">Coach · ${Math.floor(seconds/60)} min ${seconds % 60} s of answering</p>
      <h1 tabindex="-1">Check together</h1>
      <p>Change support labels and mark the writing. Tap a row to open it.</p>
      ${run.phase === "submitted" ? '<p class="sent">Already sent. Changes now stay on this device.</p>' : ""}
      <p class="key"><span><b>Independent</b> on his own</span><span><b>Assisted</b> with hints</span><span><b>Guided</b> worked together</span></p>
      ${run.items.map((a,i) => {
        const q = def(a);
        return `<details ${a.first && a.mark == null ? "open" : ""}>
          <summary><b>${i+1}</b><span>${q.skill}<small>${summaryLabel(i)}</small></span></summary>${row(i)}</details>`;
      }).join("")}
      <div class="totals">${tallyTable()}</div>
      <div class="actions"><div></div><div class="primary">${button("done","Done")}</div></div>
    </div>`;
  }

  const views = {start, question:card, pit, finish, check:coach};
  // Focus the heading on a new screen; otherwise keep focus where the next action is.
  function render(focus) {
    const view = screen();
    tally();
    since = view === "question" && !document.hidden ? Date.now() : null;
    if (view === "finish") queue();
    main.dataset.view = view;
    main.dataset.sent = String(run?.phase === "submitted");
    document.body.dataset.view = view;
    root.after(send);
    root.innerHTML = views[view]();
    root.querySelector("#send-slot")?.append(send);
    const next = view + ":" + (view === "question" ? run.index : "");
    if (next !== shown) {
      shown = next;
      window.scrollTo(0,0);
      root.querySelector("h1")?.focus({preventScroll:true});
    } else if (focus) root.querySelector(focus)?.focus({preventScroll:true});
    drawHud();
    showWorld();
  }
  const speak = () => {
    const el = root.querySelector(".note");
    if (el) announce([...el.querySelectorAll("b,p")].map(n => n.textContent).join(" "));
  };
  const showResult = () => (root.querySelector(".note") || root.querySelector(".actions .primary"))?.scrollIntoView({block:"nearest",behavior:"smooth"});

  function advance() {
    let next = run.index + 1;
    while (next < 12 && run.items[next].done) next++;
    const lap = lapOf(run.index);
    if (next >= 12) {
      // The last stop saves the result straight away; the cocoa break is only a celebration.
      run.index = 11;
      run.phase = "finished";
      run.end = Date.now();
      lastPit = true;
      persist();
      queue();
    } else {
      run.index = next;
      if (lapOf(next) > lap) { run.phase = "pit stop"; run.lap = lap; }
      persist();
    }
    render();
  }

  // The answer is already saved when the snowball flies; the screen changes when it lands.
  async function launch(a, from, after) {
    const mine = run, lap = lapOf(run.index), solved = !!a.done, index = solved && cracksOf(lap) === 4 ? 3 : Math.min(2,answered(lap)-(solved ? 1 : 0));
    if (world) {
      busy = true;
      document.body.classList.add("throwing");
      world.show({loaded:0});
      sound.play("whoosh");
      await world.throwAt(from,index,solved);
      busy = false;
      document.body.classList.remove("throwing");
      if (run !== mine || screen() !== "question") return render();
    }
    sound.play(solved ? "crack" : "puff");
    after();
    const own = solved && starred(a);
    streak = own ? streak+1 : 0;
    if (own) sound.play("star");
    pop(own ? icon("star") + (streak > 1 ? streak + " in a row!" : "On your own!") : solved ? "Crack!" : "Not yet", own ? "gold" : solved ? "ice" : "soft", lap);
  }

  // Remembering means typing the meaning himself, with no clue and no choices.
  function remember(q,a) {
    const own = !!a.first && a.mark === 1 && !a.paper && a.support === "independent";
    memory.mark(run.memory ||= {},q.word,own);
  }
  function check(q,a,from) {
    if (busy || !canCheck(q,a)) return;
    if (q.kind === "recall" && !a.tries && !a.paper && memory.echo(q.word,a.draft))
      return nudge("That is the Malay word. What does it mean?", "[data-field]");
    const onPaper = q.kind === "recall" && a.paper;
    const value = onPaper && !a.tries ? "On paper" : picked(q,a), right = onPaper && !a.tries ? null : auto(q,value);
    if (onPaper && a.tries) {
      a.first = "On paper, then chose: " + value;
      a.mark = right;
    } else if (!a.tries) {
      a.first = value;
      a.mark = right;
      a.support = a.hint ? "assisted" : "independent";
    } else {
      a.help = "assisted";
      a.revision = value;
      a.revisionMark = right;
    }
    a.tries++;
    a.last = value;
    a.pick = null;
    a.done = right === 1 || a.tries > 1;
    if (a.done && q.kind === "recall") remember(q,a);
    // A gap he missed brings the word back the next day.
    if (a.done && ["cloze","reply"].includes(q.kind) && a.mark !== 1 && run.memory?.[q.word]) run.memory[q.word].due = memory.later(memory.day(),1);
    persist();
    if (onPaper && !a.done) { render(".opt:enabled"); return speak(); }
    launch(a,from,() => {
      render(a.done ? "[data-action=next]" : ["choice","recall"].includes(q.type) ? ".opt:enabled" : q.type === "tiles" ? ".tile" : "[data-field]");
      speak();
      showResult();
    });
  }

  function nudge(message, selector) {
    root.querySelector("[data-nudge]").textContent = message;
    root.querySelector(selector)?.focus();
    announce(message);
  }
  function save(q,a) {
    let text;
    if (a.paper) text = "On paper";
    else if (q.kind === "story") {
      const short = a.boxes.findIndex(s => wordCount(s) < 2);
      if (short >= 0) return nudge("Nearly there! Add at least 2 words in box " + (short+1) + ".", `[data-field="${short}"]`);
      text = a.boxes.map(s => s.trim()).join(" ");
    } else {
      text = a.draft.trim();
      const reason = q.kind === "why" && /^kerana\b/i.test(text);
      const root = q.kind === "own" && memory.cards.get(q.word).root;
      if (q.asked) {
        if (q.count.length && !q.count.some(w => text.toLowerCase().includes(w))) return nudge("Use “" + q.use + "” in your answer.", "[data-field]");
      } else if (q.kind === "own" && ![q.word,root].some(w => w && text.toLowerCase().includes(w))) return nudge("Put “" + q.word + "” in your sentence.", "[data-field]");
      if (wordCount(text) < (reason ? 2 : 3)) return nudge("Write a little more. Try at least 3 words.", "[data-field]");
    }
    a.first = text;
    a.mark = null;
    a.support = a.hint ? "assisted" : "independent";
    a.tries = 1;
    if (q.kind === "why" && !a.paper && /^kerana\b/i.test(text)) a.improve = true;
    else a.done = true;
    persist();
    const after = () => {
      render(a.done ? "[data-action=next]" : "[data-action=starter]");
      if (a.done) speak();
      else announce("Good reason. Now start with who and the action.");
      showResult();
    };
    if (a.done) launch(a,null,after);
    else after();
  }

  function smash() {
    const lap = nowLap();
    if (busy || run.gifts[lap]) return;
    taps++;
    const last = taps >= tapsNeeded;
    world?.smash(lap,last);
    sound.play(last ? "shatter" : "crack");
    navigator.vibrate?.(last ? 60 : 20);
    if (!last) {
      const b = root.querySelector("[data-action=smash]");
      b.innerHTML = icon("ball") + (taps === tapsNeeded-1 ? "One more tap!" : `Tap ${tapsNeeded-taps} times`);
      return;
    }
    taps = 0;
    run.gifts[lap] = true;
    persist();
    sound.voice(lap);
    sound.play("song");
    render("h1");
    announce(friends[lap].name + " is free!");
  }
  function dress(id) {
    const lap = nowLap();
    run.wear ||= [null,null,null];
    run.wear[lap] = run.wear[lap] === id ? null : id;
    persist();
    sound.play("tap");
    sound.voice(lap);
    root.querySelectorAll("[data-wear]").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.wear === run.wear[lap])));
    showWorld();
    world?.cheer(lap);
    const face = root.querySelector(".friend-card img");
    if (face) face.src = photo("friend",lap,{variant:(run.round || 0) % 3,wear:run.wear[lap],joy:true});
    announce(run.wear[lap] ? friends[lap].name + " is wearing it" : "Taken off");
  }
  // Taps on the 3D scene: throw, crack, or make a friend jump.
  function touchScene(x,y) {
    const view = screen();
    if (busy) return;
    if (view === "pit" && !run.gifts[nowLap()]) return smash();
    if (view === "question") {
      const a = run.items[run.index], q = def(a);
      if (!a.done && q.type !== "write" && canCheck(q,a)) return check(q,a);
      return void world?.poke(nowLap());
    }
    const i = view === "pit" ? nowLap() : world ? world.pick(x,y) : -1;
    if (i >= 0 && world.poke(i)) sound.voice(i);
  }

  function act(action) {
    if (busy) return;
    if (action === "start" || action === "again") {
      document.querySelector("#hw-hint")?.replaceChildren();
      if (action === "again" && student) send.hidden = true;
      return startRun();
    }
    if (action === "resume") { atStart = false; return render(); }
    if (action === "coach") { checking = true; return render(); }
    if (action === "retry") { queue(true); return render(); }
    if (action === "done") {
      const missing = run.items.findIndex(a => a.help && !a.revision?.trim());
      if (missing >= 0) {
        const input = root.querySelector(`[data-item="${missing}"] textarea`);
        input.closest("details").open = true;
        input.focus();
        input.setCustomValidity("Add the answer or choose No rewrite.");
        input.reportValidity();
        input.setCustomValidity("");
        return;
      }
      checking = false;
      return render();
    }
    if (action === "smash") return smash();
    if (action === "wear") return;
    if (action === "nextstop" || action === "rest") {
      run.gifts[run.lap] = true;
      taps = 0;
      run.phase = "driving";
      atStart = action === "rest";
      persist();
      return render();
    }
    if (action === "finish") {
      run.gifts[2] = true;
      lastPit = false;
      persist();
      return render();
    }
    const a = run.items[run.index], q = def(a);
    if (action === "next") return advance();
    if (action === "check") return check(q,a);
    if (action === "save") return save(q,a);
    if (action === "skip") {
      a.done = a.first ? true : "skip";
      a.improve = false;
      if (q.kind === "recall") remember(q,a);
      return advance();
    }
    if (action === "hint") {
      a.hint = true;
      if (q.type === "choice" && gone(q,a).includes(a.pick)) a.pick = null;
      persist();
      render(q.type === "choice" ? ".opt:enabled" : q.type === "tiles" ? ".tile" : "[data-field]");
      return announce(q.kind === "word" ? q.hint : q.kind === "story" ? "English is now shown under each question." : q.hint);
    }
    if (action === "starter") {
      const input = root.querySelector('[data-field="better"]');
      input.value = a.better = q.starter + " ";
      persist();
      input.focus();
      input.setSelectionRange(input.value.length,input.value.length);
    }
    if (action === "keep" || action === "better") {
      if (action === "better") {
        const text = (a.better || "").trim();
        if (/^kerana\b/i.test(text) || wordCount(text) < wordCount(q.starter) + 2)
          return nudge("Start with who and the action, then add your reason.", '[data-field="better"]');
        a.help = "assisted";
        a.revision = text;
        a.revisionMark = null;
      }
      a.improve = false;
      a.done = true;
      persist();
      render("[data-action=next]");
      speak();
      showResult();
    }
  }

  function choose(q,a,b) {
    a.pick = Number(b.dataset.pick);
    persist();
    root.querySelectorAll(".opt").forEach(el => el.setAttribute("aria-pressed", String(el === b)));
    const blank = root.querySelector("[data-blank]");
    if (blank) blank.textContent = inGap(q,q.options[a.pick]);
    root.querySelector("[data-action=check]").disabled = !canCheck(q,a);
    showWorld();
  }

  // Drag a word with a finger, a pencil or a mouse and let go over the ice.
  const overIce = (x,y) => {
    const r = root.querySelector(".window")?.getBoundingClientRect();
    return !!r && x > r.left-20 && x < r.right+20 && y > r.top-20 && y < r.bottom+20;
  };
  function endDrag() {
    drag?.ghost?.remove();
    drag?.b.classList.remove("lifted");
    document.body.classList.remove("aiming");
    drag = null;
  }
  root.addEventListener("pointerdown", e => {
    dragged = false;
    const b = e.target.closest(".opts.live .opt:enabled");
    if (!b || busy || drag || e.button) return;
    drag = {b, id:e.pointerId, x:e.clientX, y:e.clientY, ghost:null};
  });
  window.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y) < 12) return;
      const g = drag.ghost = document.createElement("div");
      g.className = "ghost";
      g.setAttribute("aria-hidden","true");
      g.textContent = drag.b.querySelector("span").textContent;
      document.body.append(g);
      drag.b.classList.add("lifted");
      document.body.classList.add("aiming");
      sound.play("tap");
    }
    drag.ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-60%)`;
    drag.ghost.classList.toggle("ready",overIce(e.clientX,e.clientY));
  });
  window.addEventListener("pointerup", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const {b, ghost} = drag, hit = ghost && overIce(e.clientX,e.clientY);
    endDrag();
    if (!ghost) return;
    // The click that follows a drag must not count as a tap.
    dragged = true;
    setTimeout(() => { dragged = false; },60);
    if (!hit || !b.isConnected || busy || screen() !== "question") return;
    const a = run.items[run.index], q = def(a);
    if (a.done) return;
    choose(q,a,b);
    check(q,a,{x:e.clientX,y:e.clientY});
  });
  window.addEventListener("pointercancel", endDrag);

  root.addEventListener("click", e => {
    if (dragged) { dragged = false; return; }
    if (e.target.closest("[data-scene]")) return touchScene(e.clientX,e.clientY);
    const b = e.target.closest("button");
    // Buttons of the homework form also sit inside this area on the finish screen.
    if (!b || b.disabled || b.closest("[data-homework]")) return;
    if (b.dataset.wear) return dress(b.dataset.wear);
    if (b.dataset.action) {
      if (!["check","save","smash"].includes(b.dataset.action)) sound.play("tap");
      return act(b.dataset.action);
    }
    if (busy) return;
    if (b.dataset.pick === undefined && b.dataset.tile === undefined) return;
    const a = run.items[run.index], q = def(a);
    if (a.done) return;
    sound.play("tap");
    if (b.dataset.pick !== undefined) choose(q,a,b);
    else {
      const id = Number(b.dataset.tile);
      a.chosen = a.chosen.includes(id) ? a.chosen.filter(i => i !== id) : [...a.chosen,id];
      persist();
      render();
      (root.querySelector(".bank .tile") || root.querySelector("[data-action=check]"))?.focus({preventScroll:true});
      announce(picked(q,a) || "Sentence cleared");
      showResult();
    }
  });
  root.addEventListener("input", e => {
    const el = e.target;
    if (el.dataset.field !== undefined && screen() === "question") {
      const a = run.items[run.index], k = el.dataset.field;
      if (k === "draft" || k === "better") a[k] = el.value;
      else a.boxes[k] = el.value;
      persist();
      const button = root.querySelector("[data-action=check]");
      if (button) button.disabled = !canCheck(def(a),a);
      world?.show({loaded:loadedSize()});
      const nudged = root.querySelector("[data-nudge]");
      if (nudged) nudged.textContent = "";
    } else if (el.dataset.key === "revision" && checking) {
      const a = run.items[Number(el.dataset.id)];
      a.revision = el.value;
      a.revisionMark = auto(def(a),el.value);
      el.closest("article").querySelector('[data-key="revisionMark"]').value = String(a.revisionMark);
      persist();
      queue(true);
      root.querySelector(".totals").innerHTML = tallyTable();
    }
  });
  root.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.matches("input[data-field]")) {
      e.preventDefault();
      act("check");
    }
  });
  root.addEventListener("change", e => {
    const el = e.target;
    if (el.matches("[data-paper]")) {
      const a = run.items[run.index], button = root.querySelector("[data-action=check]");
      a.paper = el.checked;
      persist();
      if (button) button.disabled = !canCheck(def(a),a);
      world?.show({loaded:loadedSize()});
    } else if (checking && el.matches("select")) {
      const k = el.dataset.key, i = Number(el.dataset.id), a = run.items[i];
      a[k] = k === "mark" || k === "revisionMark" ? JSON.parse(el.value) : el.value;
      persist();
      queue(true);
      el.closest("details").querySelector("summary small").textContent = summaryLabel(i);
      root.querySelector(".totals").innerHTML = tallyTable();
      if (k === "help") {
        el.closest("article").outerHTML = row(i);
        root.querySelector(`[data-item="${i}"] [data-key="${a.help ? "revision" : "help"}"]`).focus({preventScroll:true});
      }
    }
  });

  function reload() {
    try { run = read(); } catch { return warn("This save could not be opened. Check Save & restore."); }
    if (!run) checking = lastPit = false;
    render();
  }
  window.addEventListener("sprintsent", e => {
    if (run?.id !== e.detail) return;
    reload();
    announce("Sent to your coach");
  });
  window.addEventListener("pageshow", e => { if (e.persisted) reload(); });
  window.addEventListener("storage", e => { if (e.key === key || e.key === "coach." + key) reload(); });
  window.addEventListener("pagehide", pause);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else if (screen() === "question") since = Date.now();
  });

  const speaker = document.querySelector("#sound");
  const drawSpeaker = () => { speaker.innerHTML = icon(sound.on ? "loud" : "quiet"); speaker.setAttribute("aria-pressed",String(sound.on)); };
  speaker.addEventListener("click", () => { sound.toggle(); drawSpeaker(); });
  drawSpeaker();
  let resizing;
  new ResizeObserver(() => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(showWorld); }).observe(document.body);
  window.addEventListener("resize", () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(showWorld); });
  // Portraits are swapped in once the 3D world has been built.
  root.addEventListener("worldready", () => {
    root.querySelectorAll(".stops .face").forEach((el,i) => { el.innerHTML = portrait(i,{wear:isFree(i) ? run?.wear?.[i] : null}); });
    showWorld();
  });

  try { run = read(); }
  catch { warn("This save could not be opened. Check Save & restore."); return; }
  document.querySelector("#practice").hidden = student;
  atStart = !!isOpen();
  render();
})();
