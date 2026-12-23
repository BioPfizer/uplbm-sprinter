"use strict";

(() => {
  const words = window.reefBank;
  const all = [...words.keys()];
  const repeated = all.filter(w => words.get(w).sessions.length > 1);
  const modes = ["Malay → English", "English → Malay", "Complete the sentence"];
  const labels = ["New", "Practise", "Mastered"];
  const store = window.practiceStore;
  const key = "bm-sprinter.reef.v1";
  const warning = document.querySelector("#warning");
  const host = document.querySelector("#view");
  const ms = 'lang="ms" translate="no" class="notranslate"';
  const text = str => String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const gem = '<i class="pearl" aria-hidden="true"></i>';
  const empty = () => ({ rounds: 0, pearls: 0, stats: {}, dive: null });
  function read() {
    const state = JSON.parse(store.getItem(key) || "null");
    if (state && !state.stats) throw Error("Bad save");
    return state || empty();
  }
  let state;
  try { state = read(); } catch {
    warning.hidden = false;
    return;
  }
  const save = () => {
    try {
      store.setItem(key, JSON.stringify(state));
      window.dispatchEvent(new Event("sprintersave"));
      warning.hidden = true;
    } catch { warning.hidden = false; }
  };
  const stat = word => state.stats[word] || { tries: 0, hits: 0, streak: 0, last: 0 };
  const level = w => !stat(w).tries ? 0 : stat(w).streak >= 3 ? 2 : 1;
  const count = n => all.filter(w => level(w) === n).length;
  const shuffle = list => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const oldest = list => shuffle(list).sort((a,b) => stat(a).last - stat(b).last);
  const active = () => state.dive && !state.dive.complete;
  const roundSize = 5;
  function choose(pool) {
    const due = oldest(pool.filter(w => level(w) === 1));
    const fresh = pool.filter(w => level(w) === 0);
    const priority = repeated.filter(w => fresh.includes(w));
    const rest = shuffle(fresh.filter(w => !priority.includes(w)));
    // Give errors another chance but leave room to discover new words.
    const review = due.slice(0, 2);
    const list = [...review, ...priority, ...rest, ...due.slice(review.length)];
    return shuffle((list.length ? list : oldest(pool)).slice(0, roundSize));
  }
  function start(pool) {
    if (!active() && pool.length) {
      const cards = choose(pool).map(word => {
        const mode = stat(word).tries % 3;
        const choices = shuffle([word, ...words.get(word).distractors]);
        return { word, mode, choices };
      });
      state.dive = { id: crypto.randomUUID(), cards, index: 0, complete: false };
      save();
    }
    if (active()) navigate("dive");
  }
  const prompt = card => {
    const item = words.get(card.word);
    return [item.word, item.meaning, item.sentence][card.mode];
  };
  const choice = (card, word) => card.mode === 0 ? words.get(word).meaning : word;
  function answer(i) {
    const d = state.dive;
    if (!active()) return;
    const card = d.cards[d.index];
    if (card.pick || !card.choices[i]) return;
    const word = card.word;
    const s = stat(word);
    card.pick = card.choices[i];
    const hit = card.pick === word;
    s.tries++;
    s.hits += Number(hit);
    s.streak = hit ? Math.min(3, s.streak + 1) : 0;
    s.last = state.rounds + 1;
    s.date = Date.now();
    s.lastPick = card.pick;
    state.stats[word] = s;
    const before = rank();
    state.best = Math.max(state.best || 0, count(2));
    if (rank() > before) d.unlocked = ranks[rank()][1];
    state.pearls += Number(hit);
    save();
    showCard(true);
  }
  function next() {
    const d = state.dive;
    if (!active() || !d.cards[d.index].pick) return;
    if (d.index < d.cards.length - 1) {
      d.index++;
      save();
      showCard();
      return;
    }
    d.complete = true;
    state.rounds++;
    save();
    window.homework?.recordRound?.(d.id, d.cards.map(c => ({
      word: c.word, question: modes[c.mode] + " · " + prompt(c),
      answer: choice(c, c.pick), correct: choice(c, c.word), score: Number(c.pick === c.word),
      points: 1, attempts: 1, skill: "vocabulary", streak: stat(c.word).streak
    })));
    navigate("results");
  }
  const button = (action, name, style = "main") =>
    `<button type="button" class="rq-btn ${style}" data-do="${action}">${name}</button>`;
  const title = (name, sub) => `<p class="eyebrow">${sub}</p><h1 tabindex="-1">${name}</h1>`;
  const ranks = [[0, "Explorer"], [1, "Diver"], [10, "Navigator"], [30, "Captain"], [60, "Admiral"], [all.length, "Reef champion"]];
  const rank = () => ranks.filter(([goal]) => goal <= (state.best || 0)).length - 1;
  function treasure() {
    const [goal, name] = ranks[rank()+1] || [];
    return goal ? `<div class="treasure"><span>${ranks[rank()][1]}</span>
      <progress value="${state.best || 0}" max="${goal}" aria-label="Best mastered count towards ${name}"></progress>
      <span>${name} · ${goal} mastered</span></div>` : '<p class="rule">🏆 Reef champion · All 91 mastered!</p>';
  }
  function summary() {
    return `<div class="stats">${[2,1,0].map(n =>
      `<button data-level="${n}" class="level-${n}"><span>${labels[n]} <b>↗</b></span><strong>${count(n)}</strong></button>`
    ).join("")}</div>`;
  }
  const picture = window.reefPicture;
  function example(item) {
    let [before, after] = item.sentence.split("___");
    const capitalise = s => s.charAt(0).toUpperCase() + s.slice(1);
    const word = before ? item.word : capitalise(item.word);
    return `<p ${ms}>${text(capitalise(before))}<mark>${text(word)}</mark>${text(after)}</p>`;
  }
  function illustratedAnswer(item, wrong) {
    return `<div class="answer-pair">
      <div>${picture(item.word)}<p>${wrong ? "✓ " : ""}<b ${ms}>${text(item.word)}</b> · ${text(item.meaning)}</p></div>
      ${wrong ? `<div class="picked">${picture(wrong.word)}
        <p>You chose <b ${ms}>${text(wrong.word)}</b> · ${text(wrong.meaning)}</p></div>` : ""}
    </div>${example(item)}`;
  }

  // A study deck is a snapshot of a list, independent of the saved dive.
  let deck = all, position = 0, returnTo = "games";
  function study(list, page) {
    if (!list.length) return;
    deck = list;
    position = 0;
    returnTo = page;
    navigate("pictures");
  }
  function pictureCard() {
    const item = words.get(deck[position]);
    const clue = window.reefClues[item.word];
    const end = position === deck.length - 1;
    const back = { bank: "Word bank", games: "Reef Quest", results: "Results" }[returnTo];
    host.innerHTML = `<section class="play study">
      <div class="dive-bar"><a href="#${returnTo}">← ${back}</a><span>${position+1} / ${deck.length}</span></div>
      <progress value="${position+1}" max="${deck.length}" aria-label="Picture cards"></progress>
      <h1 tabindex="-1" ${ms}>${text(item.word)}</h1>
      <button type="button" data-do="reveal" aria-expanded="false" aria-controls="meaning">
        ${picture(item.word)}
        <span class="hint">Tap for English</span>
        <span id="meaning" hidden>${text(item.meaning)}${clue ? `<small>${text(clue)}</small>` : ""}</span>
      </button>
      ${example(item)}
      <div class="card-nav">
        ${position ? button("previous","← Back","alt") : ""}
        ${button("forward",end ? "Done ✓" : "Next →")}
      </div>
    </section>`;
  }
  function lobby() {
    host.innerHTML = `<section class="ocean">
      <div class="intro">${title("Reef Quest", "Vocabulary game")}
        <p>Slice the right fruit. Collect pearls.</p>
        ${button("play", active() ? "Resume dive →" : "Start dive →")}
        <div class="loot">${gem} ${state.pearls} pearls <span>·</span> ${state.rounds} dives</div>
      </div></section>
      <button class="preview" data-do="study">
        <span class="samples" aria-hidden="true">${picture("hujan")}${picture("payung")}</span>
        <strong>Picture cards</strong><span aria-hidden="true">→</span>
      </button>
      <div class="row"><h2>My word bank</h2><a href="#bank">All ${all.length} words →</a></div>
      ${summary()}
      ${treasure()}
      <p class="rule">Master a word with 3 first-try wins in a row across 3 dives.</p>`;
  }
  const fruits = ["melon","orange","kiwi"];
  function showCard(justPicked = false) {
    const d = state.dive;
    const card = d.cards[d.index];
    const item = words.get(card.word);
    const hit = card.pick === item.word;
    const streak = stat(item.word).streak;
    const fruit = (i) => fruits[(i + d.index) % 3];
    host.innerHTML = `<section class="play">
      <div class="dive-bar"><a href="#games" aria-label="Pause dive">Ⅱ Pause</a>
        <div class="dots">${d.cards.map((c,i)=>`<i class="${c.pick ? c.pick === c.word ? "hit" : "miss" : i === d.index ? "now" : ""}"></i>`).join("")}</div>
        <span>${gem} ${state.pearls}</span></div>
      <p class="eyebrow">${d.index+1} / ${d.cards.length} · ${modes[card.mode]}</p>
      <h1 tabindex="-1" ${card.mode !== 1 ? ms : 'lang="en"'}>${text(prompt(card))}</h1>
      <div class="fruit-row">${card.choices.map((word,i)=>{
        const selected = card.pick === word;
        const correct = card.pick && word === card.word;
        return `<button class="fruit ${correct ? "right" : selected ? "wrong" : ""} ${selected ? "cut" : ""}" data-pick="${i}" ${card.pick ? "disabled" : ""}>
          <span aria-hidden="true" class="orb ${fruit(i)}"><i></i><i></i></span>
          <span ${card.mode ? ms : 'lang="en"'}>${correct ? "✓ " : selected ? "× " : ""}${text(choice(card,word))}</span>
        </button>`;
      }).join("")}</div>
      ${card.pick ? `<div class="feedback" role="status">
        <div class="explanation"><strong>${hit ? streak === 3 ? "Mastered! +1 pearl" : "+1 pearl · " + streak + "/3" : "Compare the words"}</strong>
        ${illustratedAnswer(item, hit ? null : words.get(card.pick))}</div>
        ${button("next", d.index + 1 === d.cards.length ? "Finish dive" : "Next →")}</div>` :
        '<p class="rule">Swipe through a fruit or tap your answer.</p>'}
      </section>`;
    if (justPicked) host.querySelector(".feedback").scrollIntoView({block:"nearest"});
    else if (!card.pick) window.scrollTo(0,0);
    host.querySelector(justPicked ? "[data-do=next]" : "h1")?.focus({preventScroll:true});
  }
  function results() {
    const cards = state.dive.cards;
    const hits = cards.filter(c=>c.pick===c.word).length;
    host.innerHTML = `<section class="results">
      ${title(hits === cards.length ? "Perfect dive!" : "Dive complete!", "Reef Quest · Dive " + state.rounds)}
      <p class="loot">${gem} ${hits} / ${cards.length} correct · ${count(2)} mastered overall</p>
      ${state.dive.unlocked ? `<p class="rule">🏆 New rank · ${text(state.dive.unlocked)}</p>` : ""}
      <ul>${cards.map(c=>`<li><span><b ${ms}>${c.word}</b> · ${text(words.get(c.word).meaning)}</span>
        <strong>${c.pick===c.word ? stat(c.word).streak + "/3 ✓" : "Retry"}</strong></li>`).join("")}</ul>
      <div class="buttons">${button("play","Next dive →")}${hits < cards.length ? button("review","See missed words","alt") + button("retry","Retry misses","alt") : ""}<a href="#bank">Word bank</a></div>
    </section>`;
  }
  let filter = -1, session = 0, query = "";
  function pool() {
    return all.filter(w => {
      const item = words.get(w);
      return (filter < 0 || level(w) === filter) && (!session || item.sessions.includes(session)) &&
        (w + " " + item.meaning).toLowerCase().includes(query.trim().toLowerCase());
    });
  }
  function bank() {
    host.innerHTML = `<section class="bank">
      ${title("Word bank", count(2) + " / " + all.length + " mastered")}
      <div class="filters">
        <input type="search" aria-label="Find a word" placeholder="Find a word…" value="${text(query)}">
        <select aria-label="Vocabulary list">${[0,1,2,3].map(n=>`<option value="${n}" ${session===n ? "selected" : ""}>${n ? "Session "+n : "All sessions"}</option>`).join("")}</select>
      </div>
      <div class="levels">${[-1,1,2,0].map(n => `<button data-level="${n}" aria-pressed="${filter===n}">${labels[n]||"All"}</button>`).join("")}</div>
      <div class="row"><strong id="matches" role="status"></strong><div class="buttons">${button("study-list","Picture cards","alt")}${button("filtered",active() ? "Resume dive" : "Play this list")}</div></div>
      <div class="entries"></div>
      </section>`;
    entries();
  }
  function entries() {
    const list = pool();
    host.querySelector("#matches").textContent = list.length + (list.length === 1 ? " word" : " words");
    host.querySelector("[data-do=study-list]").disabled = !list.length;
    host.querySelector("[data-do=filtered]").disabled = !active() && !list.length;
    host.querySelector(".entries").innerHTML = list.map(word=>{
      const item = words.get(word);
      const s = stat(word);
      const wrong = words.get(s.lastPick);
      return `<details class="level-${level(word)}">
        <summary>${picture(word)}<span ${ms}>${word}</span><small>${labels[level(word)]} · ${s.streak}/3</small></summary>
        <strong>${text(item.meaning)}</strong>
        ${example(item)}
        <p>First tries · ${s.hits}/${s.tries}${s.date ? " · " + new Date(s.date).toLocaleDateString("en-MY") : ""}</p>
        ${wrong && wrong.word !== word ? `<p>Last choice · <b ${ms}>${wrong.word}</b> · ${text(wrong.meaning)}</p>` : ""}
        ${active() ? "" : button("single", "Practise word", "alt")}
      </details>`;
    }).join("") || '<p class="rule">No words here yet. Try another filter.</p>';
  }
  function navigate(page) {
    if (location.hash === "#" + page) render();
    else location.hash = page;
  }
  function render() {
    const page = location.hash.slice(1);
    document.querySelectorAll(".tabs a").forEach(a=>{
      if (a.hash === (page === "bank" ? "#bank" : "#games")) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    document.querySelector("[data-homework]").classList.toggle("playing", page==="pictures" || (page==="dive" && !!active()));
    if (page === "pictures") pictureCard();
    else if (page === "bank") bank();
    else if (page === "dive" && active()) showCard();
    else if (page === "results" && state.dive?.complete) results();
    else lobby();
    window.scrollTo(0,0);
    host.querySelector(".feedback")?.scrollIntoView({block:"nearest"});
    host.querySelector("h1")?.focus({preventScroll:true});
  }
  host.addEventListener("input", e=>{
    if (e.target.matches("input")) { query = e.target.value; entries(); }
  });
  host.addEventListener("change", e=>{
    if (e.target.matches("select")) { session = Number(e.target.value); entries(); }
  });
  host.addEventListener("click", e=>{
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    if (b.dataset.level !== undefined) {
      filter = Number(b.dataset.level);
      if (location.hash !== "#bank") { session = 0; query = ""; navigate("bank"); }
      else bank();
    }
    if (b.dataset.pick !== undefined) answer(Number(b.dataset.pick));
    switch (b.dataset.do) {
      case "study": study(all, "games"); break;
      case "study-list": study(pool(), "bank"); break;
      case "review": study(state.dive.cards.filter(c=>c.pick!==c.word).map(c=>c.word), "results"); break;
      case "reveal": {
        const reveal = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", String(reveal));
        b.querySelector(".hint").hidden = reveal;
        b.querySelector("#meaning").hidden = !reveal;
        break;
      }
      case "previous": position--; render(); break;
      case "forward":
        if (position + 1 === deck.length) navigate(returnTo);
        else { position++; render(); }
        break;
      case "play": start(all); break;
      case "retry": start(state.dive.cards.filter(c=>c.pick!==c.word).map(c=>c.word)); break;
      case "filtered": start(pool()); break;
      case "single": start([b.closest("details").querySelector("summary span").textContent]); break;
      case "next": next(); break;
    }
  });
  // Resolve a slice on release, so crossing two targets never scores twice.
  let swipe;
  host.addEventListener("pointerdown", e=>{
    if (!e.isPrimary || !e.target.closest(".fruit-row") || state.dive.cards[state.dive.index].pick) return;
    swipe = { id:e.pointerId, x:e.clientX, y:e.clientY, pick:e.target.closest("[data-pick]")?.dataset.pick };
  });
  host.addEventListener("pointermove", e=>{
    if (swipe?.id !== e.pointerId) return;
    swipe.pick ??= document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-pick]")?.dataset.pick;
  });
  window.addEventListener("pointercancel", ()=>{ swipe = null; });
  window.addEventListener("pointerup", e=>{
    if (swipe?.id !== e.pointerId) return;
    const { x, y, pick } = swipe;
    swipe = null;
    if (pick != null && Math.hypot(x-e.clientX,y-e.clientY)>14) answer(Number(pick));
  });
  window.addEventListener("hashchange",render);
  window.addEventListener("pageshow", e=>{
    if (e.persisted) { state = read(); render(); }
  });
  render();
})();
