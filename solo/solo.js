"use strict";

(() => {
  const store = window.practiceStore;
  const content = window.soloContent;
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
  const lapNames = ["Words","Missing word","Sentences"];
  const upgrades = ["Snow tyres","Roof lights","Gold star"];
  const praise = ["Nice driving!","You got it!","Smooth move!","Great!"];
  const festive = () => new Date() < new Date(2027,0,7);
  const normalize = s => s.trim().toLowerCase().replace(/[.!?]+$/,"").replace(/\s+/g," ");
  const auto = (q,s) => s.trim() && q.accept ? Number(q.accept.some(v => normalize(v) === normalize(s))) : null;
  const wordCount = s => s.trim().split(/\s+/).filter(w => /\p{L}/u.test(w)).length;
  const def = a => content.get(a.q);
  const lapOf = i => Math.floor(i/4);
  const isOpen = () => run && (run.phase === "driving" || run.phase === "pit stop");

  const paths = {
    arrow: '<path d="M4 16h23m-10-10 10 10-10 10"/>',
    check: '<path d="m6 17 7 7L27 9"/>',
    cross: '<path d="m8 8 16 16M24 8 8 24"/>',
    again: '<path d="M7 12a10 10 0 1 1-1 8M7 4v8h8"/>',
    bulb: '<path d="M11 22c0-4-4-5-4-11a9 9 0 0 1 18 0c0 6-4 7-4 11zm1 5h8m-6 4h4"/>',
    send: '<path d="M28 4 3 14l10 5 5 10zM13 19 28 4"/>'
  };
  const icon = id => `<svg class="symbol" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths[id]}</svg>`;
  const button = (action, name, style = "go", extra = "") =>
    `<button type="button" class="${style}" data-action="${action}" ${extra}>${name}</button>`;

  // Side view of the number 12 sprinter. up = [snow tyres, roof lights, gold star].
  function car(up = []) {
    const wheel = x => up[0]
      ? `<g transform="translate(${x} 76)"><circle r="19" fill="#141c2b"/><circle r="18.5" fill="none" stroke="#f2fbff" stroke-width="5" stroke-dasharray="6 5.6"/><circle r="10" fill="#9fe2ff" stroke="#fff" stroke-width="2"/><path d="M-8 0H8M0-8V8M-6-6 6 6M-6 6 6-6" stroke="#1d5b88" stroke-width="2"/></g>`
      : `<g transform="translate(${x} 77)"><circle r="17" fill="#141c2b"/><circle r="9" fill="#b4c9db"/><path d="M-8 0H8M0-8V8" stroke="#3b5269" stroke-width="2.5"/></g>`;
    return `<svg class="racer" viewBox="0 0 220 100" aria-hidden="true">
      <path d="M7 40h22v-6H4zM16 40l8 14" fill="#19304f" stroke="#c6f25c" stroke-width="3" stroke-linejoin="round"/>
      <path d="M14 75 11 57Q13 49 26 48L58 44Q80 23 105 23H130Q148 26 164 44L197 50Q213 55 209 70L207 76H16Z" fill="#ff8125" stroke="#8c3b12" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M70 44Q84 29 104 29H113V44ZM120 29H129Q142 31 153 44H120Z" fill="#163257" stroke="#9fe2ff" stroke-width="2"/>
      <path d="M16 66H206" stroke="#fdf0d5" stroke-width="5"/>
      <path d="M150 76h56l4 4h-56z" fill="#c6f25c"/>
      <path d="m194 54 13 4-2 5-12-3z" fill="#e8fbff"/>
      <circle cx="112" cy="59" r="12" fill="#fdf0d5"/><text x="112" y="64" text-anchor="middle" font-size="14" font-weight="900" font-family="system-ui,sans-serif" fill="#14284d">12</text>
      ${up[1] ? `<g class="up-lights"><path d="M92 23v-5h42v5" fill="none" stroke="#20344f" stroke-width="4"/><g fill="#fff3a8" stroke="#8a6a12" stroke-width="1.5"><circle cx="96" cy="14" r="5.5"/><circle cx="108" cy="14" r="5.5"/><circle cx="120" cy="14" r="5.5"/><circle cx="132" cy="14" r="5.5"/></g><path d="M96 4V1M108 4V0M120 4V0M132 4V1M140 10l5-2M88 10l-5-2" stroke="#fff3a8" stroke-width="2.5" stroke-linecap="round"/></g>` : ""}
      ${up[2] ? `<path class="up-star" d="m74 43 4 8.600 9.400 1.100-7 6.400 1.900 9.300-8.300-4.700-8.300 4.700 1.900-9.300-7-6.400 9.400-1.100z" fill="#ffd83d" stroke="#8a5a00" stroke-width="2" stroke-linejoin="round"/>` : ""}
      ${wheel(52)}${wheel(170)}</svg>`;
  }
  const gift = `<svg viewBox="0 0 120 120" aria-hidden="true">
    <rect x="22" y="54" width="76" height="56" rx="8" fill="#e9483f"/><rect x="52" y="54" width="16" height="56" fill="#ffd45e"/>
    <g class="lid"><rect x="15" y="38" width="90" height="22" rx="7" fill="#ff6a58"/><rect x="52" y="38" width="16" height="22" fill="#ffd45e"/>
    <path d="M60 38C30 40 30 10 46 14Q56 18 60 38Q64 18 74 14C90 10 90 40 60 38Z" fill="none" stroke="#ffd45e" stroke-width="8" stroke-linejoin="round"/></g></svg>`;

  let run, lastRaw, since = null, atStart = false, checking = false, lastPit = false;
  let carAt = {lap:-1,pos:0}, shown = "", opening = false;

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
    return {recent:run.items.map(a => a.q).filter(id => !id.startsWith("old-")), missed:missed.slice(0,8)};
  }
  function wordStats() {
    try { return JSON.parse(store.getItem("bm-sprinter.reef.v1") || "null")?.stats || {}; }
    catch { return {}; }
  }
  function startRun() {
    since = null;
    const past = nextPast();
    run = {v:2, id:crypto.randomUUID(), phase:"driving", start:Date.now(), index:0, active:0, past,
      items:content.build(past,wordStats()).map(newItem), gifts:[false,false,false]};
    atStart = checking = lastPit = false;
    carAt = {lap:-1,pos:0};
    persist();
    render();
  }

  const missedWords = () => run.items.filter(a => a.done && a.mark !== 1 && def(a).kind === "word").map(a => def(a).word);
  function question(q,a) {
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

  function start() {
    const open = isOpen();
    const lap = open ? lapOf(run.index) : 0;
    const resting = open && run.phase === "pit stop";
    const name = !open ? "Start" : resting && !run.gifts[run.lap] ? "Open your gift" : "Continue lap " + (lap+1);
    const dots = (n, cls) => `<div class="${cls}" aria-hidden="true">${"<i></i>".repeat(n)}</div>`;
    return `<div class="start">
      <section class="circuit">
        ${festive() ? dots(18,"snow") + dots(16,"lights") : ""}
        <img src="../practice-art/sprinter.webp" width="1400" height="933" alt="" fetchpriority="high">
        <div class="race-copy">
          <p class="chip">${festive() ? "Christmas homework" : "BM Sprinter"}</p>
          <h1 tabindex="-1">Solo <em>Sprint</em></h1>
          <p class="promise">3 short laps. Rest whenever you like.</p>
        </div>
        ${button(open ? "resume" : "start", name + " " + icon("arrow"), "go launch")}
      </section>
      <ol class="path" aria-label="Your three laps">${lapNames.map((s,i) => {
        const done = open && i < lap;
        return `<li class="${done ? "done" : i === lap ? "now" : ""}" ${i === lap ? 'aria-current="step"' : ""}>
          <span class="node" aria-hidden="true">${done ? icon("check") : i+1}</span>
          <span><b>Lap ${i+1}</b>${s}<small>${done ? "Done" : "4 questions"}</small></span></li>`;
      }).join("")}</ol>
    </div>`;
  }

  function track(lap) {
    const pos = run.items.slice(lap*4,lap*4+4).filter(a => a.done).length;
    if (carAt.lap !== lap) carAt = {lap,pos};
    const at = run.index - lap*4;
    return `<div class="track">
      <p class="lap"><b>Lap ${lap+1} of 3</b><span>${run.items[0].q.startsWith("old-") ? "Saved sprint" : lapNames[lap]}</span></p>
      <div class="road" aria-hidden="true"><div class="lane">
        ${[1,2,3,4].map(k => `<i class="post${k <= pos ? " passed" : ""}${k === 4 ? " flag" : ""}" style="left:${k*25}%"></i>`).join("")}
        <div class="runner" style="left:${carAt.pos*25}%" data-to="${pos*25}">${car(run.gifts)}</div>
      </div></div>
      <p class="sr-only">Question ${at+1} of 4</p>
    </div>`;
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
    return `<div class="opts">${a.o.map(i => {
      const word = q.options[i];
      const right = a.done && word === q.accept[0];
      const wrong = a.tries && !right && (word === a.first && a.mark !== 1 || a.done && word === a.last && auto(q,a.last) !== 1);
      const state = right ? "right" : wrong ? "wrong" : off.includes(i) ? "gone" : "";
      const note = right ? "Correct answer" : wrong ? "Not this one" : off.includes(i) ? "Removed" : "";
      return `<button type="button" class="opt ${state}" data-pick="${i}" aria-pressed="${a.done ? word === a.last : a.pick === i}"
        ${a.done || off.includes(i) ? "disabled" : ""}><span ${ms}>${esc(word)}</span>${right ? icon("check") : wrong ? icon("cross") : ""}${note ? `<span class="sr-only">${note}</span>` : ""}</button>`;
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
  const picked = (q,a) => q.type === "choice" ? a.pick === null ? "" : q.options[a.pick]
    : q.type === "tiles" ? a.chosen.map(i => q.tiles[i]).join(" ") : a.draft.trim();
  function canCheck(q,a) {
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

  function writing(q,a) {
    const why = q.kind === "why";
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
    return `${q.kind === "why" && a.hint ? note("hint","In English",`<p>${esc(q.hint)}</p>`) : ""}
      ${boxes}
      <label class="paper"><input type="checkbox" data-paper ${a.paper ? "checked" : ""}> Written on paper</label>
      <p class="nudge" data-nudge></p>`;
  }

  function ask(q,a) {
    if (q.kind === "word") return ["Tap the Malay word", `<div class="picture">${window.wordPicture(q.word)}</div>
      <h1 tabindex="-1" class="meaning">${esc(q.meaning)}</h1>`];
    if (q.kind === "cloze") {
      const [before,after] = q.text.split("____");
      const fill = a.done ? q.accept[0] : picked(q,a);
      return ["Choose the missing word", `<h1 tabindex="-1" class="sentence" ${ms}>${esc(before)}<span class="blank" data-blank>${fill ? esc(fill) : '<span class="sr-only">blank</span>'}</span>${esc(after)}</h1>`];
    }
    if (q.kind === "why") return ["Answer in Malay", `<p class="facts" ${ms}>${esc(q.facts)}</p><h1 tabindex="-1" class="sentence" ${ms}>${esc(q.ask)}</h1>`];
    if (q.kind === "story") return ["Tell a little story", `<h1 tabindex="-1" class="sentence" ${ms}>${esc(q.title)}</h1>
      ${a.hint ? `<p lang="en">${esc(q.en)}</p>` : ""}
      <p class="helpers">Words to use: ${q.helpers.map(w => `<b ${ms}>${w}</b>`).join(" ")}</p>`];
    if (q.kind === "old") return [q.type === "tiles" ? "Tap the words in order" : "Answer in Malay",
      `<h1 tabindex="-1" class="sentence" ${ms}>${esc(q.prompt)}</h1>${q.cue ? `<p class="meaning">${esc(q.cue)}</p>` : ""}`];
    return ["Tap the words in order", '<h1 tabindex="-1" class="sentence">Build the sentence</h1>'];
  }
  function driving() {
    const a = run.items[run.index], q = def(a);
    const [instruction,prompt] = ask(q,a);
    const answer = q.type === "choice" ? choices(q,a) + feedback(q,a)
      : q.type === "tiles" ? tiles(q,a) + feedback(q,a)
      : q.type === "type" ? `<input data-field="draft" ${ms} ${field} aria-label="Your answer" maxlength="70" placeholder="Type the Malay word…" value="${esc(a.done ? a.last : a.draft)}" ${a.done ? "disabled" : ""}>${feedback(q,a)}`
      : writing(q,a);
    const last = run.items.findIndex((item,i) => i > run.index && !item.done);
    const lapEnd = last < 0 || lapOf(last) > lapOf(run.index);
    const primary = a.done ? button("next", (lapEnd ? "Finish lap " : "Next ") + icon("arrow"))
      : q.type !== "write" ? button("check", "Check", "go", canCheck(q,a) ? "" : "disabled")
      : a.improve ? button("keep","Keep mine","go alt") + button("better","Save better answer")
      : button("save","Save answer");
    return `<div class="drive">${track(lapOf(run.index))}
      <section class="card q-${q.kind}">
        <p class="eyebrow">${instruction}</p>
        <div class="split"><div class="prompt">${prompt}</div><div class="answer">${answer}</div></div>
        <div class="actions">
          <div class="quiet">${a.done || a.improve ? "" : (q.hint ? button("hint", icon("bulb") + (a.hint ? "Hint shown" : "Hint"), "quietbtn", a.hint || a.tries && q.type !== "write" ? "disabled" : "") : "") + button("skip","Skip","quietbtn")}</div>
          <div class="primary">${primary}</div>
        </div>
      </section>
    </div>`;
  }

  function pit() {
    const lap = lastPit ? 2 : run.lap;
    const items = run.items.slice(lap*4,lap*4+4);
    const own = items.filter(a => a.first && a.support === "independent" && (def(a).type === "write" || a.mark === 1)).length;
    const opened = run.gifts[lap] || (lastPit && run.gifts[2]);
    const worn = [0,1,2].map(i => i < lap || i === lap && opened);
    return `<div class="pit card${opening ? " opening" : ""}">
      <p class="eyebrow">Pit stop</p>
      <h1 tabindex="-1">Lap ${lap+1} done</h1>
      <p class="big">${own ? `You did ${own} on your own!` : "You kept going. Nice work!"}</p>
      <div class="garage">${car(worn)}
        ${opened ? `<p class="prize">New: <b>${upgrades[lap]}</b></p>`
          : `<button type="button" class="gift" data-action="gift">${gift}<span>Tap to open your gift</span></button>`}
      </div>
      <div class="actions">
        <div class="quiet">${lastPit ? "" : button("rest","Rest now","quietbtn")}</div>
        <div class="primary">${button(lastPit ? "finish" : "nextlap", (lastPit ? "Finish line " : "Next lap ") + icon("arrow"))}</div>
      </div>
    </div>`;
  }

  function finish() {
    const scored = run.items.filter(a => def(a).accept);
    const own = scored.filter(a => a.first && a.support === "independent" && a.mark === 1).length;
    const cards = missedWords().slice(0,4).map(word => `<li>${window.wordPicture(word)}<b ${ms}>${word}</b><small>${esc(window.wordBank.get(word).meaning)}</small></li>`).join("");
    const state = !student ? '<p class="sent">Practice only. Nothing is sent.</p>'
      : run.phase === "submitted" ? `<p class="sent ok">${icon("check")} Sent to your coach</p>`
      : run.phase === "queued" ? `<p class="laststep">${icon("send")} Last step: send it to your coach</p><div id="send-slot"></div>`
      : button("retry","Save for sending");
    return `<div class="finish card${cards ? " with-words" : ""}">
      <div class="trophy">
        <p class="eyebrow">Finish line</p>
        <h1 tabindex="-1">You finished!</h1>
        <div class="garage winner">${car([true,true,true])}<i aria-hidden="true"></i></div>
        <p class="score">${own ? `On your own: <b>${own} of ${scored.length}</b>` : "You kept going to the end!"}</p>
        ${state}
        ${run.phase === "submitted" || !student ? button("again","New sprint") : ""}
      </div>
      ${cards ? `<div class="meet"><h2>Words to meet again</h2><ul>${cards}</ul></div>` : ""}
      <p class="coachlink">${button("coach","Coach here? Check together","linkbtn")}</p>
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
    return `<span ${ms}>${esc(q.kind === "old" ? [q.prompt,q.cue].filter(Boolean).join(" · ") : question(q,a).replace(/^(Missing word|Susun perkataan) · /,""))}</span>`;
  }
  function row(i) {
    const a = run.items[i], q = def(a);
    const help = levels.map(s => [s,label(s)]);
    return `<article data-item="${i}">
      <p class="asked">${prompt(q,a)}</p>
      <p class="eyebrow">First answer</p>
      <p class="yours" ${a.paper ? "" : ms}>${esc(a.first) || "—"}</p>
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
    return `<div class="coach card">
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

  const views = {start, question:driving, pit, finish, check:coach};
  // Focus the heading on a new screen; otherwise keep focus where the next action is.
  function render(focus) {
    const view = screen();
    tally();
    since = view === "question" && !document.hidden ? Date.now() : null;
    if (view === "finish") queue();
    main.dataset.view = view;
    main.dataset.sent = String(run?.phase === "submitted");
    document.querySelector(".game-tabs").hidden = view === "question" || view === "pit" || view === "check";
    root.after(send);
    root.innerHTML = views[view]();
    root.querySelector("#send-slot")?.append(send);
    const next = view + ":" + (view === "question" ? run.index : "");
    if (next !== shown) {
      shown = next;
      window.scrollTo(0,0);
      root.querySelector("h1")?.focus({preventScroll:true});
    } else if (focus) root.querySelector(focus)?.focus({preventScroll:true});
    const runner = root.querySelector(".runner");
    if (runner) {
      const lap = lapOf(run.index);
      requestAnimationFrame(() => requestAnimationFrame(() => { runner.style.left = runner.dataset.to + "%"; }));
      carAt = {lap, pos:Number(runner.dataset.to)/25};
    }
  }
  const speak = () => {
    const el = root.querySelector(".note");
    if (el) announce([...el.querySelectorAll("b,p")].map(n => n.textContent).join(" "));
  };
  const showResult = () => (root.querySelector(".note") || root.querySelector(".actions .primary"))?.scrollIntoView({block:"nearest"});

  function advance() {
    let next = run.index + 1;
    while (next < 12 && run.items[next].done) next++;
    const lap = lapOf(run.index);
    if (next >= 12) {
      // The last lap saves the result straight away; the pit stop is only a celebration.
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

  function check(q,a) {
    if (!canCheck(q,a)) return;
    const value = picked(q,a), right = auto(q,value);
    if (!a.tries) {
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
    persist();
    render(a.done ? "[data-action=next]" : q.type === "choice" ? ".opt:enabled" : q.type === "tiles" ? ".tile" : "[data-field]");
    speak();
    showResult();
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
      if (wordCount(text) < (reason ? 2 : 3)) return nudge("Write a little more. Try at least 3 words.", "[data-field]");
    }
    a.first = text;
    a.mark = null;
    a.support = a.hint ? "assisted" : "independent";
    a.tries = 1;
    if (q.kind === "why" && !a.paper && /^kerana\b/i.test(text)) a.improve = true;
    else a.done = true;
    persist();
    render(a.done ? "[data-action=next]" : "[data-action=starter]");
    if (a.done) speak();
    else announce("Good reason. Now start with who and the action.");
    showResult();
  }

  function act(action) {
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
    if (action === "gift") {
      run.gifts[lastPit ? 2 : run.lap] = true;
      persist();
      opening = true;
      render(".actions .primary button");
      opening = false;
      return announce("New: " + upgrades[lastPit ? 2 : run.lap]);
    }
    if (action === "nextlap" || action === "rest") {
      run.gifts[run.lap] = true;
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

  root.addEventListener("click", e => {
    const b = e.target.closest("button");
    // Buttons of the homework form also sit inside this area on the finish screen.
    if (!b || b.disabled || b.closest("[data-homework]")) return;
    if (b.dataset.action) return act(b.dataset.action);
    if (b.dataset.pick === undefined && b.dataset.tile === undefined) return;
    const a = run.items[run.index], q = def(a);
    if (a.done) return;
    if (b.dataset.pick !== undefined) {
      a.pick = Number(b.dataset.pick);
      persist();
      root.querySelectorAll(".opt").forEach(el => el.setAttribute("aria-pressed", String(el === b)));
      const blank = root.querySelector("[data-blank]");
      if (blank) blank.textContent = q.options[a.pick];
      root.querySelector("[data-action=check]").disabled = !canCheck(q,a);
      showResult();
    } else {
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
      run.items[run.index].paper = el.checked;
      persist();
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

  try { run = read(); }
  catch { warn("This save could not be opened. Check Save & restore."); return; }
  document.querySelector("#practice").hidden = student;
  atStart = !!isOpen();
  render();
})();
