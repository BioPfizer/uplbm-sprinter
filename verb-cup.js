"use strict";

(() => {
  const ms = 'class="notranslate" lang="ms" translate="no"';
  const safe = value => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const words = text => String(text ?? "").match(/\p{L}+(?:-\p{L}+)*/gu) || [];
  const needed = item => item.essay ? 15 : 3 * item.sentences;
  // A light "did you try" check. Spelling, grammar and punctuation are for the coach.
  function enough(item, a) {
    if (a.offscreen) return true;
    const found = words(a.draft);
    return item.note ? found.some(word => word.length >= 2) : found.length >= needed(item);
  }
  function missing(item, a) {
    if (item.note) return "Good start. Write one word for your idea.";
    const more = Math.max(1, needed(item) - words(a.draft).length);
    return "Good start. Add who, the action and what. " + more + " more word" + (more > 1 ? "s" : "") + " to go.";
  }
  function cleared(item, a) {
    if (!a) return false;
    if (item.choices) return a.checkedChoice === item.correct;
    if (item.tiles) return a.checkedBuild === item.tiles.join(" ");
    return !!(a.attempted && a.ok !== false && (a.draft?.trim() || a.offscreen));
  }
  function raceCount(session, progress) {
    let total = 0, count = 0;
    session.stages.forEach((stage, j) => stage.items.forEach((item, k) => {
      total++;
      if (cleared(item, progress?.answers?.[j + "-" + k])) count++;
    }));
    return { count, total, label: `${count}/${total}` };
  }

  function track(index) {
    return `<div class="cup-hud">
      <strong>RACE 0${index + 1}</strong>
      <div class="cup-road" aria-hidden="true">
        <svg viewBox="0 0 108 40">
          <path d="M3 6h17v5H3zM7 10l5 17h7L16 9Z" fill="#9be4ff"/>
          <path d="M42 17q4-19 18-10l9 13" fill="#061329" stroke="#dcf9ff" stroke-width="3"/>
          <path d="M5 29l9-16 25-6 9 11h15l5 4 33 5 4 6H8Z" fill="#19ceff"/>
          <path d="M5 29h65l4-5 32 7v3H5z" fill="#e4fcff"/>
          <path d="M34 23h24l-8 5H37Z" fill="#174994"/>
          <g stroke="#080f1e" stroke-width="6" fill="#afcada">
            <circle cx="23" cy="28" r="9"/><circle cx="83" cy="28" r="8"/>
          </g>
        </svg>
      </div>
      <output></output>
      <strong class="cup-xp"></strong>
    </div>`;
  }

  function garage() {
    return `<details class="cup-garage"><summary>Verb garage · 28 cards</summary>
      <div ${ms}>${window.VERBS.map(([root, verb, example], i) =>
        `<details><summary>${i < 12 ? "★ " : ""}${root} → ${verb}</summary><p>${example}</p></details>`).join("")}</div>
    </details>`;
  }

  function notes(progress) {
    return `<aside class="w1-reference"><strong>Your plan</strong>
      <ol ${ms}>${[0,1,2,3].map(i => {
        const a = progress.answers["2-" + i];
        return `<li>${safe(a?.draft?.trim() || "Rujuk catatan di atas kertas.")}</li>`;
      }).join("")}</ol></aside>`;
  }

  function meter(item, answer) {
    if (answer.offscreen) return "Paper · Coach review";
    const text = (answer.draft || "").toLowerCase();
    const words = text.match(/[a-z]+(?:-[a-z]+)*/g) || [];
    if (item.note) return words.length ? "✓ Idea ready" : "Short notes are enough";
    const sentences = (text.match(/[a-z][^.!?]*[.!?]+/g) || []).length;
    const goals = [[sentences >= item.sentences && (!item.essay || sentences <= 6),
      sentences + "/" + (item.essay ? "5–6" : item.sentences) + (item.sentences > 1 ? " sentences" : " sentence")]];
    for (const link of item.links || []) goals.push([words.includes(link), link]);
    if (item.essay) {
      const verbs = window.VERBS.slice(0, 12).filter(([, verb]) => words.includes(verb)).length;
      goals.push([verbs >= 3, verbs + "/3 verbs"], [words.includes("kerana") || words.includes("supaya"), "kerana / supaya"]);
    }
    return goals.map(([met, label]) => `<span class="${met ? "met" : ""}">${met ? "✓ " : ""}${label}</span>`).join("") +
      (item.essay ? `<span>${words.length} words</span>` : "");
  }

  function previous(index, old) {
    if (!old) return "";
    const session = window.PREVIOUS_WEEK_ONE[index];
    return `<details class="w1-coach"><summary>Previous Week 1 · ${safe(session.title)} · ${old.complete ? "Complete" : "In progress"}</summary>
      <div ${ms}>${session.stages.map((step,j) => step.items.map((q,k) => {
        const a = old.answers?.[j + "-" + k];
        if (!a) return "";
        return `<p>${safe(q.prompt)} <strong>${safe(q.choices?.[a.checkedChoice ?? a.choice] ?? (a.offscreen ? "Di atas kertas" : a.draft))}</strong>
          ${Number.isInteger(a.score) ? a.score + "/" + q.points : ""}</p>`;
      }).join("")).join("")}</div><p>${safe(old.reviewWords?.join(" · "))}</p><p>${safe(old.note)}</p></details>`;
  }
  window.raceCount = raceCount;
  window.verbCup = { cleared, words, enough, missing, track, garage, notes, meter, previous };
})();
