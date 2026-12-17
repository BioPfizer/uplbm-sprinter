"use strict";

(() => {
  const key = "bm-sprinter.astronomy.v1";
  const id = name => document.getElementById(name);
  const panels = ["date", "reason", "bonus", "review"];
  const dates = [...document.querySelectorAll('[name="date"]')];
  const words = [...document.querySelectorAll("[data-word]")];
  const pictures = [...document.querySelectorAll("[data-picture]")];
  const answer = id("reason-answer");
  const correct = "18 Julai";
  const fresh = () => ({ step: 0, choice: "", attempts: [], hints: [], draft: "", compared: false, pairs: {}, selected: "" });
  let state;
  try { state = JSON.parse(window.practiceStore.getItem(key)); } catch { /* Practice works in memory too. */ }
  if (!panels[state?.step]) state = fresh();

  function save() {
    try {
      window.practiceStore.setItem(key, JSON.stringify(state));
      window.dispatchEvent(new Event("sprintersave"));
    } catch { document.querySelector("[data-cloud]").textContent = "Storage full"; }
  }

  const dateWon = () => state.attempts.at(-1) === correct;
  const matches = () => words.filter(w => state.pairs[w.dataset.word]?.at(-1) === w.dataset.word).length;
  function score() {
    const count = Number(dateWon()) + Number(state.compared) + Number(matches() === words.length);
    id("stars").setAttribute("aria-label", count + " of 3 stars");
    document.querySelectorAll("#stars i").forEach((star, i) => star.classList.toggle("won", i < count));
  }

  function render(feedback = "") {
    const current = panels[state.step];
    for (const name of panels) id(name + "-panel").hidden = name !== current;
    id("notice").hidden = state.step > 1;
    document.querySelectorAll(".steps li").forEach((el, i) => {
      if (state.step === i) el.setAttribute("aria-current","step");
      else el.removeAttribute("aria-current");
      el.classList.toggle("done", i < state.step);
      el.querySelector("b").textContent = i < state.step ? "✓" : i === 3 ? "⚑" : i + 1;
    });
    for (const el of dates) {
      el.checked = el.value === state.choice;
      el.disabled = dateWon();
    }
    id("date-message").textContent = dateWon() ? "★ Date found!" : feedback;
    id("date-check").hidden = dateWon();
    id("date-next").hidden = !dateWon();
    answer.value = state.draft;
    answer.readOnly = state.compared;
    id("reason-check").hidden = state.compared;
    id("reason-example").hidden = !state.compared;
    for (const el of [...words, ...pictures]) {
      const name = el.dataset.word || el.dataset.picture;
      el.disabled = state.pairs[name]?.at(-1) === name;
      if (el.dataset.word) el.setAttribute("aria-pressed",String(state.selected === name));
    }
    id("bonus-message").textContent = feedback || (state.selected ? "Now tap the picture." : matches() + " / 3 matched");
    id("bonus-next").hidden = matches() !== words.length;
    id("review-first").textContent = "First pick · " + (state.attempts[0] || "—") + "   /   Event · " + correct;
    id("review-answer").textContent = state.draft;
    score();
  }

  function go(step) {
    state.step = step;
    document.querySelectorAll(".lit").forEach(el => el.classList.remove("lit"));
    id("starter-hint").open = false;
    save();
    render();
    const heading = id(panels[step] + "-panel").querySelector("h2");
    heading.focus({ preventScroll: true });
    if (step === 0 || innerWidth >= 705) window.scrollTo(0,0);
    else heading.scrollIntoView({ block:"center" });
  }

  function hint(name) {
    if (!state.hints.includes(name)) state.hints.push(name);
    save();
  }
  document.querySelectorAll("[data-hint]").forEach(el => el.onclick = () => {
    const name = el.dataset.hint;
    hint(name);
    const clue = id(name + "-clue");
    clue.classList.add("lit");
    clue.scrollIntoView({ block: "nearest" });
  });
  id("starter-hint").ontoggle = event => { if (event.target.open) hint("starter"); };
  for (const option of dates) option.onchange = () => {
    state.choice = option.value;
    id("date-message").textContent = "";
    save();
  };
  id("date-form").onsubmit = event => {
    event.preventDefault();
    if (!state.choice) return render("Pick a date first.");
    if (dateWon()) return;
    state.attempts.push(state.choice);
    save();
    render(state.choice === "15 Julai" ? "Tarikh akhir pendaftaran. Cuba lagi." : "Tarikh ganti jika hujan. Cuba lagi.");
    if (dateWon()) id("date-next").focus();
  };
  id("date-next").onclick = () => go(1);
  answer.oninput = () => {
    answer.setCustomValidity("");
    state.draft = answer.value;
    save();
  };
  id("reason-form").onsubmit = event => {
    event.preventDefault();
    if (!answer.value.trim()) {
      answer.setCustomValidity("Write one sentence first.");
      answer.reportValidity();
      return;
    }
    state.compared = true;
    save();
    render();
    id("reason-next").focus();
  };
  id("reason-next").onclick = () => go(2);
  for (const word of words) word.onclick = () => {
    state.selected = word.dataset.word;
    save();
    render();
  };
  for (const picture of pictures) picture.onclick = () => {
    if (!state.selected) return render("Pick a word first.");
    const match = state.selected === picture.dataset.picture;
    (state.pairs[state.selected] ||= []).push(picture.dataset.picture);
    if (match) state.selected = "";
    save();
    render(match ? "✓ " + matches() + " / 3 matched!" : "Try another picture.");
    if (matches() === words.length) id("bonus-next").focus();
  };
  id("bonus-next").onclick = () => {
    if (state.step !== 2 || matches() !== words.length) return;
    const labels = { path: "laluan", torch: "lampu suluh", constellation: "buruj" };
    window.homework.recordGame("astronomy", [
      { question: id("date-title").textContent, first: state.attempts[0], answer: correct, correct,
        attempts: state.attempts.length, support: state.hints.includes("date") ? "clue" : "independent" },
      { question: id("reason-title").textContent, answer: state.draft.trim(),
        example: id("reason-example").querySelector("p").textContent, support: state.hints.filter(x => x !== "date").join(", ") || "independent" },
      ...words.map(word => {
        const name = word.dataset.word;
        const attempts = state.pairs[name];
        return { question: "Padankan gambar · " + labels[name], skill: "vocabulary",
          first: labels[attempts[0]], answer: labels[name], correct: labels[name], attempts: attempts.length };
      })
    ]);
    go(3);
  };
  id("replay").onclick = () => {
    state = fresh();
    document.querySelectorAll("details").forEach(el => el.open = false);
    go(0);
  };
  render();
})();
