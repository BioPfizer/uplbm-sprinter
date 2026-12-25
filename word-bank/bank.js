"use strict";

(() => {
  const words = window.wordBank;
  const all = [...words.keys()];
  const labels = ["New", "Practise", "Mastered"];
  const store = window.practiceStore;
  const key = "bm-sprinter.reef.v1";
  const host = document.querySelector("#view");
  const ms = 'lang="ms" translate="no" class="notranslate"';
  const text = str => String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  // Historical mastery is read-only. Looking at cards never changes a score.
  const state = JSON.parse(store.getItem(key) || "null") || {stats:{}};
  const stat = word => state.stats[word] || { tries: 0, hits: 0, streak: 0, last: 0 };
  const level = w => !stat(w).tries ? 0 : stat(w).streak >= 3 ? 2 : 1;
  const count = n => all.filter(w => level(w) === n).length;
  const button = (action, name, style = "main") =>
    `<button type="button" class="rq-btn ${style}" data-do="${action}">${name}</button>`;
  const title = (name, sub) => `<p class="eyebrow">${sub}</p><h1 tabindex="-1">${name}</h1>`;
  const picture = window.wordPicture;
  function example(item) {
    let [before, after] = item.sentence.split("___");
    const capitalise = s => s.charAt(0).toUpperCase() + s.slice(1);
    const word = before ? item.word : capitalise(item.word);
    return `<p ${ms}>${text(capitalise(before))}<mark>${text(word)}</mark>${text(after)}</p>`;
  }
  let deck = all, position = 0;
  function study(list) {
    if (!list.length) return;
    deck = list;
    position = 0;
    navigate("pictures");
  }
  function pictureCard() {
    const item = words.get(deck[position]);
    const clue = window.wordClues[item.word];
    const end = position === deck.length - 1;
    host.innerHTML = `<section class="play study">
      <div class="deck-bar"><a href="#bank">← Word bank</a><span>${position+1} / ${deck.length}</span></div>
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
  let filter = -1, session = 0, query = "";
  const tabs = [-1,1,2,0];
  let shownTab = 0; // where the selected capsule was, so it can slide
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
      <div class="levels segmented" style="--n:4;--i:${shownTab}">${tabs.map(n => `<button data-level="${n}" aria-pressed="${filter===n}">${labels[n]||"All"}</button>`).join("")}</div>
      <div class="row"><strong id="matches" role="status"></strong><div class="buttons">${button("study-list","Picture cards","alt")}</div></div>
      <div class="entries"></div>
      </section>`;
    entries();
    shownTab = tabs.indexOf(filter);
    const levels = host.querySelector(".levels");
    requestAnimationFrame(() => requestAnimationFrame(() => levels.style.setProperty("--i", shownTab)));
  }
  function entries() {
    const list = pool();
    host.querySelector("#matches").textContent = list.length + (list.length === 1 ? " word" : " words");
    host.querySelector("[data-do=study-list]").disabled = !list.length;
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
      </details>`;
    }).join("") || '<p class="rule">No words here yet. Try another filter.</p>';
  }
  function navigate(page) {
    if (location.hash === "#" + page) render();
    else location.hash = page;
  }
  function render() {
    const page = location.hash.slice(1);
    if (page === "pictures") pictureCard();
    else bank();
    window.scrollTo(0,0);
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
      bank();
      host.querySelector(`[data-level="${filter}"]`).focus({preventScroll:true});
    }
    switch (b.dataset.do) {
      case "study-list": study(pool()); break;
      case "reveal": {
        const reveal = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", String(reveal));
        b.querySelector(".hint").hidden = reveal;
        b.querySelector("#meaning").hidden = !reveal;
        break;
      }
      case "previous": position--; render(); break;
      case "forward":
        if (position + 1 === deck.length) navigate("bank");
        else { position++; render(); }
        break;
    }
  });
  window.addEventListener("hashchange",render);
  render();
})();
