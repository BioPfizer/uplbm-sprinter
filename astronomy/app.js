"use strict";

const byId = (id) => document.getElementById(id);
const panelNames = ["date", "reason", "bonus", "review"];
const steps = document.querySelectorAll(".steps li");
const dateForm = byId("date-form");
const dateOptions = dateForm.querySelectorAll("input");
const dateCheck = byId("date-check");
const dateReveal = byId("date-reveal");
const dateNext = byId("date-next");
const correctDate = "18 Julai";
const reasonForm = byId("reason-form");
const reasonAnswer = byId("reason-answer");
const reasonExample = byId("reason-example");
const reasonCheck = byId("reason-check");
const bonusTiles = document.querySelectorAll(".tile");
const pairTotal = document.querySelectorAll('.tile[data-side="malay"]').length;
const hints = new Map([
  [byId("date-hint"), "Petunjuk Bilakah"],
  [byId("reason-hint"), "Petunjuk Mengapakah"],
  [byId("starter-hint"), "Permulaan ayat"]
]);
const openedHints = new Set();
let firstChoice = "";
let dateAttempts = 0;
let revealed = false;
let selectedTile = null;
let matchedPairs = 0;

function showPanel(name) {
  panelNames.forEach((panelName, index) => {
    const isCurrent = name === panelName;
    byId(panelName + "-panel").hidden = !isCurrent;
    if (isCurrent) {
      steps[index].setAttribute("aria-current", "step");
    } else {
      steps[index].removeAttribute("aria-current");
    }
  });
  byId(name + "-title").focus();
}

function feedback(id, message, tone) {
  const status = byId(id);
  status.textContent = message;
  if (tone) {
    status.dataset.tone = tone;
  } else {
    delete status.dataset.tone;
  }
}

hints.forEach((label, hint) => {
  hint.addEventListener("toggle", () => {
    if (hint.open) openedHints.add(label);
  });
});

function finishDate(message, tone) {
  dateOptions.forEach((option) => {
    option.checked = option.value === correctDate;
    option.disabled = true;
  });
  dateCheck.hidden = true;
  dateReveal.hidden = true;
  dateNext.hidden = false;
  feedback("date-message", message, tone);
  dateNext.focus();
}

dateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const selected = dateForm.querySelector('input[name="date"]:checked');

  if (!selected) {
    feedback("date-message", "Pilih satu tarikh untuk disemak.", "coach");
    dateOptions[0].focus();
    return;
  }

  dateAttempts++;
  if (!firstChoice) firstChoice = selected.value;
  if (selected.value === correctDate) {
    finishDate("Tepat! 18 Julai ialah tarikh bengkel pada baris Tarikh.", "good");
    return;
  }

  const clue = selected.value === "15 Julai"
    ? "15 Julai ialah tarikh akhir pendaftaran."
    : "25 Julai ialah tarikh ganti jika hujan.";
  feedback("date-message", clue + " Cuba semak baris Tarikh dalam notis.", "coach");
  dateCheck.textContent = "Semak semula";
  dateReveal.hidden = false;
});

dateReveal.addEventListener("click", () => {
  revealed = true;
  finishDate("Jawapannya 18 Julai. Baris Tarikh menunjukkan bila bengkel dijadualkan.", "coach");
});
dateNext.addEventListener("click", () => showPanel("reason"));

reasonForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!reasonAnswer.value.trim()) {
    feedback("reason-message", "Tulis alasan kamu dahulu. Satu ayat sudah memadai.", "coach");
    reasonAnswer.focus();
    return;
  }

  feedback("reason-message", "");
  reasonAnswer.readOnly = true;
  reasonCheck.hidden = true;
  reasonExample.hidden = false;
  byId("example-title").focus();
});
byId("reason-next").addEventListener("click", () => showPanel("bonus"));

function bonusProgress() {
  return matchedPairs + " daripada " + pairTotal + " padanan.";
}

function chooseTile(tile) {
  if (tile.getAttribute("aria-disabled") === "true") return;

  if (selectedTile === tile) {
    tile.setAttribute("aria-pressed", "false");
    selectedTile = null;
    feedback("bonus-message", bonusProgress());
    return;
  }

  if (!selectedTile || selectedTile.dataset.side === tile.dataset.side) {
    if (selectedTile) selectedTile.setAttribute("aria-pressed", "false");
    selectedTile = tile;
    tile.setAttribute("aria-pressed", "true");
    feedback("bonus-message", "Pilih padanannya di lajur sebelah.");
    return;
  }

  if (selectedTile.dataset.pair !== tile.dataset.pair) {
    feedback("bonus-message", "Cuba perkataan lain di lajur sebelah.", "coach");
    return;
  }

  selectedTile.setAttribute("aria-pressed", "false");
  selectedTile.setAttribute("aria-disabled", "true");
  tile.setAttribute("aria-disabled", "true");
  selectedTile = null;
  matchedPairs += 1;
  const message = matchedPairs === pairTotal ? "Semua pasangan tepat! " : "Padanan tepat! ";
  feedback("bonus-message", message + bonusProgress(), "good");
}

function resetBonus() {
  bonusTiles.forEach((tile) => {
    tile.removeAttribute("aria-disabled");
    tile.setAttribute("aria-pressed", "false");
  });
  selectedTile = null;
  matchedPairs = 0;
  feedback("bonus-message", bonusProgress());
}

bonusTiles.forEach((tile) => tile.addEventListener("click", () => chooseTile(tile)));
byId("bonus-reset").addEventListener("click", resetBonus);
byId("bonus-next").addEventListener("click", () => {
  byId("review-first").textContent = firstChoice;
  byId("review-hints").textContent = Array.from(openedHints).join(", ") || "Tiada";
  byId("review-answer").textContent = reasonAnswer.value.trim();
  byId("review-bonus").textContent = bonusProgress();
  window.homework?.recordGame("astronomy", [
    { question: byId("date-title").textContent, first: firstChoice, answer: revealed ? undefined : correctDate,
      correct: correctDate, attempts: dateAttempts, support: revealed ? "revealed" : undefined },
    { question: byId("reason-title").textContent, answer: reasonAnswer.value.trim(),
      example: reasonExample.querySelector("p").textContent, support: Array.from(openedHints).join(", ") }
  ]);
  showPanel("review");
});

byId("replay").addEventListener("click", () => {
  dateForm.reset();
  dateOptions.forEach((option) => { option.disabled = false; });
  dateCheck.textContent = "Semak pilihan";
  dateCheck.hidden = false;
  dateReveal.hidden = true;
  dateNext.hidden = true;
  firstChoice = "";
  dateAttempts = 0;
  revealed = false;
  feedback("date-message", "");

  reasonForm.reset();
  byId("reason-reflect").checked = false;
  reasonAnswer.readOnly = false;
  reasonCheck.hidden = false;
  reasonExample.hidden = true;
  feedback("reason-message", "");
  hints.forEach((label, hint) => { hint.open = false; });
  openedHints.clear();
  resetBonus();
  showPanel("date");
});
