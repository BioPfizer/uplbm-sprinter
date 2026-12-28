"use strict";

const weeks = Array.isArray(window.FAMILY_WEEKS) ? window.FAMILY_WEEKS : [];
const lookup = (id) => document.getElementById(id);
const homeScreen = lookup("home-screen");
const sessionScreen = lookup("session-screen");
const weekPicker = lookup("week-picker");
const weekOne = Array.isArray(window.WEEK_ONE) && window.renderWeekOne ? window.WEEK_ONE : [];
const weekTwo = Array.isArray(window.WEEK_TWO) && window.renderWeekOne ? window.WEEK_TWO : [];
const reportButton = lookup("week-report-open");
const raceLabels = ["Kata kerja", "Bina ayat", "Kata hubung", "Karangan"];
let legacyMode = false;
const storageKey = "bm-sprinter.family-practice.v1";
const noteOptions = ["Independent", "After a hint", "Together"];
const checkItems = ["Person", "Description", "Reason"];
const baselineId = "1-1";
const finalCheckId = "4-4";
const sessions = new Map();
const { christmas } = window;
const paintPicker = lookup("sprinter-paint");
let currentPaint = 0;

function setTreeLights(index) {
  if (!Number.isInteger(index) || !christmas.lights[index]) return;
  const changed = index !== currentPaint;
  currentPaint = index;
  christmas.setLights(index);
  paintPicker.querySelectorAll("[data-paint]").forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.paint) === index));
  });
  if (!changed) return;
  try {
    window.practiceStore.setItem(christmas.lightKey, String(index));
  } catch {
    // The chosen colour still applies for the current visit.
  }
}

setTreeLights(christmas.savedLights());

paintPicker.addEventListener("click", (event) => {
  const swatch = event.target.closest("button[data-paint]");
  if (swatch) setTreeLights(Number(swatch.dataset.paint));
});

lookup("scene-sky").innerHTML = christmas.lightString() + christmas.flakes();
const treeButton = lookup("hero-tree");
treeButton.addEventListener("click", () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  treeButton.classList.remove("is-twinkling");
  requestAnimationFrame(() => requestAnimationFrame(() => treeButton.classList.add("is-twinkling")));
});
treeButton.addEventListener("animationend", () => {
  if (!treeButton.getAnimations({ subtree: true }).some((animation) => animation.playState === "running")) treeButton.classList.remove("is-twinkling");
});

const routeIcons = [
  ["M4 21V10l8-6 8 6v11M7 21v-7h10v7M4 21h16m-13-4h10", "M2 12s3-6 10-6 10 6 10 6-3 6-10 6-10-6-10-6Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z", "M8 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 8v-1a6 6 0 0 1 12 0v1m2-14h6m-6 4h4m-4 4h2", "M4 10h16m-14 0v6a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4v-6M4 13H2m18 0h2M9 7c0-1 1-1 1-3m4 3c0-1 1-1 1-3"],
  ["M7 5h10a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4h-5l-6 4v-4a4 4 0 0 1-3-4V9a4 4 0 0 1 4-4Zm0 6h.1m4.9 0h.1m4.9 0h.1", "M3 7h11m-3-3 3 3-3 3m10 7H10m3-3-3 3 3 3M3 17h3m12-10h3", "M3 7 12 3l9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10M7.5 5 17 9v4", "M9.5 14.5l5-5m-6 7-2 2a3.5 3.5 0 1 1-5-5l5-5a3.5 3.5 0 0 1 5 0m1 7a3.5 3.5 0 0 0 5 0l5-5a3.5 3.5 0 0 0-5-5l-2 2"],
  ["M4 6h16v14H4zm0 4h16M8 3v5m8-5v5m-8 6h2m4 0h2m-8 3h2", "M9 20a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm0-7 13-9m-1 1v4m-4-1v3", "M17 9a5 5 0 1 0-9 3c1 1.2 2 2.3 2 4h4c0-1.7 1-2.8 2-4a5 5 0 0 0 1-3Zm-7 10h4m-3 2h2m7-11h2M2 10h2", "M14 6a4 4 0 0 0-5 5l-6 6a2 2 0 0 0 3 3l6-6a4 4 0 0 0 5-5l-2 2-2-2 2-2-1-1Z"],
  ["M3 5h18v14H3zm0 11 5-5 4 4 3-3 6 6m-5-9h.1", "M9 5h11M9 12h11M9 19h11M4 5h.1M4 12h.1M4 19h.1", "M4 20l1-5L16 4a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19l-5 1Zm10-14 4 4", "M12 21v-7m0 3C5 17 3 12 3 7c5 0 9 2 9 8m0-1c0-6 4-9 9-9 0 5-4 9-9 9"]
];

const weekOneIcons = [
  "M12 6c-2-3-6-3-10-2v15c4-1 8-1 10 2 2-3 6-3 10-2V4c-4-1-8-1-10 2Zm0 0v15",
  routeIcons[0][1],
  routeIcons[3][2],
  "M12 3l2.7 5.6 6.100.800-4.500 4.200 1.100 6.100L12 16.800l-5.400 2.900 1.100-6.100-4.500-4.200 6.100-.800z"
];

function routeIcon(week, index) {
  const path = newPlanSession(week, index)?.icon || (week === 0 && newPlanSession(week, index) ? weekOneIcons[index] : routeIcons[week]?.[index]) || "M6 12h12m-5-5 5 5-5 5";
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

const escapeText = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);

weeks.forEach((week, weekIndex) => {
  week.sessions.forEach((session, index) => {
    sessions.set(`${weekIndex + 1}-${index + 1}`, { session, week, weekIndex, index });
  });
});

const storageWarning = lookup("storage-warning");
let stored;
try {
  stored = JSON.parse(window.practiceStore.getItem(storageKey));
} catch {
  storageWarning.hidden = false;
}
const state = {
  week: Number.isInteger(stored?.week) && weeks[stored.week] ? stored.week : 0,
  active: sessions.has(stored?.active) ? stored.active : null,
  recent: sessions.has(stored?.recent) ? stored.recent : null,
  records: stored?.records && typeof stored.records === "object" ? stored.records : {}
};

// Keep the original written baseline separate from the new multiple-choice marks.
const baselineWork = state.records[baselineId]?.work;
if (baselineWork?.weekOne?.answers && Object.values(baselineWork.weekOne.answers)
  .some(answer => answer && ("draft" in answer || "offscreen" in answer || answer.attempted))) {
  baselineWork.writtenBaseline = baselineWork.weekOne;
  delete baselineWork.weekOne;
  state.records[baselineId].complete = Boolean(baselineWork.legacyComplete);
}

// Each curriculum owns its own answers and completion flag.
[weekOne, weekTwo].forEach((plan, week) => plan.forEach((_, index) => {
  const record = state.records[`${week + 1}-${index + 1}`];
  if (!record?.work) return;
  record.work.legacyComplete ??= record.complete && !record.work.weekOne?.complete && !record.work.verbCup;
  record.complete = !!record.work.verbCup?.complete;
}));

function entryFor(id) {
  const saved = state.records[id] || {};
  return {
    stage: Number.isInteger(saved.stage) && saved.stage >= 0 && saved.stage < sessions.get(id).session.stages.length ? saved.stage : 0,
    work: saved.work && typeof saved.work === "object" ? saved.work : {},
    independence: noteOptions.includes(saved.independence) ? saved.independence : "",
    complete: saved.complete === true
  };
}

function save() {
  try {
    window.practiceStore.setItem(storageKey, JSON.stringify(state));
    window.dispatchEvent(new Event("sprintersave"));
    storageWarning.hidden = true;
  } catch {
    storageWarning.hidden = false;
  }
}

function newPlanSession(weekIndex, index) {
  return [weekOne, weekTwo][weekIndex]?.[index] ?? null;
}

function newPlanProgress(index, weekIndex = 0) {
  return state.records[`${weekIndex + 1}-${index + 1}`]?.work?.verbCup;
}

function practiceMinutes(session) {
  return session ? `${session.stages.reduce((total, stage) => total + stage.minutes, 0)} min` : "30–45 min";
}

function openWeekReport() {
  window.showWeekOneReport?.({
    sessions: weekOne,
    readProgress: (index) => newPlanProgress(index),
    labels: raceLabels,
    openSession(id, markStage) {
      openSession(id);
      if (Number.isInteger(markStage)) {
        sessionScreen.querySelector(`[data-w1-stage="${markStage}"]:enabled`)?.click();
        sessionScreen.querySelector("[data-w1-mark-answers]:not([hidden])")?.click();
      }
    },
    returnFocus: reportButton
  });
}

function hasWork(progress) {
  return progress?.complete || progress?.stage > 0 || Object.keys(progress?.answers || {}).length > 0;
}

function renderPlan() {
  const allIds = Array.from(sessions.keys());
  const remaining = allIds.filter((id) => !entryFor(id).complete);
  const started = id => {
    const { weekIndex, index } = sessions.get(id);
    return newPlanSession(weekIndex, index) ? newPlanProgress(index, weekIndex) : state.records[id];
  };
  const nextId = remaining.includes(state.recent) && started(state.recent) ? state.recent : remaining.find(started) || remaining[0];
  const completed = allIds.length - remaining.length;
  lookup("completion").hidden = sessions.size === 0;
  lookup("completion-count").textContent = `${completed} / ${sessions.size}`;
  lookup("completion-bar").max = sessions.size || 1;
  lookup("completion-bar").value = completed;
  const week = weeks[state.week];
  if (!week) {
    lookup("plan-message").textContent = "The practice sessions are unavailable. Reload the page to try again.";
    return;
  }
  const nextSession = sessions.get(nextId);
  const nextNewSession = nextSession && newPlanSession(nextSession.weekIndex, nextSession.index);
  const nextStarted = nextNewSession ? hasWork(newPlanProgress(nextSession.index, nextSession.weekIndex)) : state.records[nextId];
  lookup("hero-action").innerHTML = nextSession ? `
    <p class="hero-next-label eyebrow"><span>Week ${nextSession.weekIndex + 1} · Session ${nextSession.index + 1}</span> <span class="hero-time">${practiceMinutes(nextNewSession)}</span></p>
    <h1 class="hero-next-title" id="hero-next-title">${escapeText(nextNewSession?.title ?? nextSession.session.title)}</h1>
    <button type="button" class="button button-primary" id="hero-next-session" data-open-session="${nextId}" aria-describedby="hero-next-title">
      ${nextStarted ? "Resume" : "Start"} session <span aria-hidden="true">→</span>
    </button>` : `
    <h1 class="hero-next-title" id="hero-next-title">All sessions complete!</h1>
    <a class="button button-primary" href="#plan-title">Review plan <span aria-hidden="true">→</span></a>`;

  weekPicker.innerHTML = weeks.map((item, index) => `
    <button type="button" data-week="${index}" ${index === state.week ? 'aria-current="true"' : ""}>
      Week ${index + 1}
    </button>`).join("");
  weekPicker.style.setProperty("--n", weeks.length);
  weekPicker.style.setProperty("--i", state.week);
  lookup("week-plan").hidden = false;
  const isNewWeek = state.week === 0 && weekOne.length;
  lookup("week-title").textContent = isNewWeek ? "Verb Cup · 4 rides" : week.theme;
  reportButton.hidden = state.week > 1 || !weekOne.length || !window.showWeekOneReport;
  reportButton.textContent = state.week === 1 ? "Plan Week 2" : "Week 1 report";

  const prefix = state.week + 1;
  const firstStarted = week.sessions.findIndex((_, index) => {
    const entry = state.records[`${prefix}-${index + 1}`];
    return started(`${prefix}-${index + 1}`) && !entry.complete;
  });
  const next = firstStarted >= 0 ? firstStarted : week.sessions.findIndex((_, index) => !entryFor(`${prefix}-${index + 1}`).complete);

  lookup("session-list").innerHTML = week.sessions.map((session, index) => {
    const id = `${prefix}-${index + 1}`;
    const entry = entryFor(id);
    const newSession = newPlanSession(state.week, index);
    const title = newSession?.title ?? session.title;
    const progress = newSession ? newPlanProgress(index, state.week) : state.records[id];
    const subtitle = newSession ? (newSession.kind ?? raceLabels[index]) + " · " + window.raceCount(newSession, progress).label : "";
    const inProgress = newSession ? hasWork(progress) : !!progress;
    const action = progress?.complete ? "Review" : inProgress ? "Resume" : "Start";
    const status = progress?.complete ? "Complete" : inProgress ? "In progress" : "";
    return `
      <li class="session-row${index === next ? " session-row-next" : ""}${entry.complete ? " session-row-complete" : ""}">
        <button type="button" class="session-stop" data-open-session="${id}" ${index === next ? 'id="resume-session" aria-current="step"' : ""}
          aria-label="${action} session ${index + 1}: ${escapeText(title)}${subtitle ? ` · ${subtitle}` : ""}${status ? ` · ${status}` : ""}">
          <span class="route-node" aria-hidden="true">${entry.complete ? "✓" : index + 1}</span>
          <span class="route-card" aria-hidden="true">
            <span class="route-icon">${routeIcon(state.week, index)}</span>
            <span class="route-title">${escapeText(title)}${subtitle ? `<small class="route-date">${subtitle}</small>` : ""}</span>
            <span class="route-arrow">→</span>
          </span>
        </button>
      </li>`;
  }).join("");
  lookup("plan-message").textContent = isNewWeek && next === -1 ? "🏆 Verb Cup complete!" : "";
}

function renderCoach(text, goal) {
  if (window.practiceStore.role !== "coach") return "";
  return `<details class="stage-coach">
    <summary>Coach note</summary>
    ${goal ? `<p>${escapeText(goal)}</p>` : ""}
    <p>${escapeText(text)}</p>
  </details>`;
}

function renderVisual(visual, weekIndex, sessionIndex, firstCardOnly) {
  const hasPicture = weekIndex === 3 && sessionIndex < 3;
  const picture = hasPicture ? `<img src="./practice-art/book-drive.webp" width="1600" height="800"
    class="notranslate" translate="no" lang="ms" alt="Murid-murid menerima buku sumbangan, menyusun buku di atas meja dan memasukkan buku ke dalam kotak.">` : "";
  const renderCards = (items, firstNumber = 1) => `
    <ol class="cue-list notranslate" translate="no" lang="ms" start="${firstNumber}">${items.map((item, index) => `
      <li><span class="cue-number" aria-hidden="true">${firstNumber + index}</span><div><strong>${escapeText(item.label)}</strong>
      <p>${escapeText(item.text)}</p></div></li>`).join("")}</ol>`;
  return `
    <aside class="practice-visual" id="practice-visual" aria-labelledby="visual-title" tabindex="-1">
      <p class="eyebrow">Session cue</p>
      <h2 id="visual-title" class="notranslate" translate="no" lang="ms">${escapeText(visual.title)}</h2>
      ${window.learningVisual?.(weekIndex, sessionIndex, picture) || picture}
      ${firstCardOnly ? `
        ${renderCards(visual.items.slice(0, 1))}
        ${visual.items.length > 1 ? `<details class="more-clues"><summary>More clues</summary>${renderCards(visual.items.slice(1), 2)}</details>` : ""}
      ` : renderCards(visual.items)}
      ${hasPicture ? '<a class="picture-link" href="./practice-art/book-drive.webp" target="_blank" rel="noopener">Open larger picture <span aria-hidden="true">↗</span></a>' : ""}
      <a class="visual-jump" href="#stage-title">Back to activity</a>
    </aside>`;
}

function choiceFeedback(activity, work) {
  if (work.choice === activity.correct) return escapeText(activity.feedback || "That’s right.");
  const hint = "Not yet. " + escapeText(activity.hint || "Read the question again, then try another choice.");
  if (!(work.attempts >= 2)) return hint;
  return `${hint}<br>The answer is <span class="notranslate" lang="ms" translate="no">${escapeText(activity.choices[activity.correct])}</span><br>${escapeText(activity.feedback || "")}`;
}

// "Tried" means checked once, three words written, or done on paper.
function tried(activity, work = {}) {
  if (Array.isArray(activity.choices)) return Boolean(work.checked || work.previousCheck) ||
    [work.checkedChoice, work.firstChoice].some(Number.isInteger);
  return Boolean(work.paper) || window.verbCup.words(work.draft).length >= 3;
}

function stepsLeft() {
  const { stages } = sessions.get(state.active).session;
  const work = state.records[state.active].work;
  return stages.map((stage, number) => ({ stage, number })).filter(({ stage, number }) => !tried(stage, work[number]));
}

function showStepsLeft() {
  const left = stepsLeft();
  const box = lookup("steps-left");
  box.hidden = !left.length;
  box.innerHTML = `<p>${left.length} step${left.length > 1 ? "s" : ""} left. Try ${left.length > 1 ? "them" : "it"}, then finish.</p>
    ${left.map(({ stage, number }) => `<button type="button" class="button button-outline" data-stage="${number}">Step ${number + 1} · ${escapeText(stage.title)}</button>`).join(" ")}`;
}

function markSteps() {
  const left = new Set(stepsLeft().map(({ number }) => number));
  sessionScreen.querySelectorAll("#stage-picker [data-stage]").forEach((button) => {
    const number = Number(button.dataset.stage);
    button.querySelector(".stage-number").textContent = left.has(number) ? number + 1 : "✓";
    button.querySelector("[data-tried]").textContent = left.has(number) ? "" : " tried";
  });
  if (!lookup("steps-left")?.hidden) showStepsLeft();
}

function renderActivity(activity, work, key, goal) {
  const isChoice = Array.isArray(activity.choices);
  const hasModel = Boolean(activity.model);
  const checked = isChoice && work.checked && Number.isInteger(work.choice);
  return `
    ${renderCoach(activity.coach, goal)}
    <p class="bm-prompt notranslate" lang="ms" translate="no" id="prompt-${key}">${escapeText(activity.prompt)}</p>
    ${isChoice ? `
      <fieldset class="choices" aria-describedby="prompt-${key}">
        <legend>Choose one answer</legend>
        ${activity.choices.map((option, index) => `<label class="choice"><input type="radio" name="choice-${key}"
          data-choice="${key}" value="${index}" ${work.choice === index ? "checked" : ""}>
          <span class="notranslate" lang="ms" translate="no">${escapeText(option)}</span></label>`).join("")}
      </fieldset>
      <button type="button" class="button button-outline check-choice" data-check="${key}" ${Number.isInteger(work.choice) && !checked ? "" : "disabled"}>Check answer</button>
      <p class="answer-feedback${checked && work.choice !== activity.correct ? " is-retry" : ""}" id="feedback-${key}" role="status"${checked ? "" : " hidden"}>${checked ? choiceFeedback(activity, work) : ""}</p>` : `
      <label class="draft-label" for="draft-${key}">Write in Malay</label>
      <textarea class="notranslate" id="draft-${key}" lang="ms" translate="no" data-draft="${key}"
        maxlength="6000" rows="5" aria-describedby="prompt-${key}"></textarea>
      <label class="w1-offscreen"><input type="checkbox" data-paper="${key}" ${work.paper ? "checked" : ""}> Written on paper</label>`}
    ${hasModel ? `
      <details class="model" data-model="${key}" ${work.revealed ? "open" : ""}>
        <summary><span class="model-closed">Example</span><span class="model-open">Hide example</span></summary>
        <p class="notranslate" lang="ms" translate="no">${escapeText(activity.model)}</p>
      </details>` : ""}`;
}

function renderCheckpoint(work) {
  return `<fieldset id="checkpoint-notes" class="checkpoint">
    <legend>Help with each answer <small>Optional coach notes</small></legend>
    <div class="checkpoint-fields">
      ${checkItems.map((label, index) => `<label>${label}
        <select data-checkpoint-note="${index}">
          <option value="">Choose support</option>
          ${noteOptions.map((option) => `<option ${work.checkpoint?.[index] === option ? "selected" : ""}>${option}</option>`).join("")}
        </select>
      </label>`).join("")}
    </div>
  </fieldset>`;
}

function renderCheckComparison() {
  const earlierBaseline = state.records[baselineId]?.work?.[0]?.checkpoint || {};
  const baseline = { ...baselineWork?.weekOne?.checkpoint, ...newPlanProgress(0)?.checkpoint };
  const final = state.records[finalCheckId]?.work?.[0]?.checkpoint || {};
  return `<table class="check-comparison">
    <caption>Support at the two checks</caption>
    <thead><tr><th scope="col">Prompt</th><th scope="col">Week 1</th><th scope="col">Week 4</th></tr></thead>
    <tbody>${checkItems.map((label, index) => `<tr><th scope="row">${label}</th>
      <td>${escapeText(baseline[index] || earlierBaseline[index] || "No note")}</td><td>${escapeText(final[index] || "No note")}</td>
    </tr>`).join("")}</tbody>
  </table>`;
}

function renderSession() {
  const { session, weekIndex, index } = sessions.get(state.active);
  if (newPlanSession(weekIndex, index) && !legacyMode) {
    const record = state.records[state.active];
    const { work } = record;
    work.legacyComplete ??= record.complete && !work.weekOne?.complete;
    const hasLegacy = Boolean(work.extra || session.stages.some((_, stage) => work[stage])
      || record.stage || record.independence || work.legacyComplete);
    const progress = work.verbCup ||= {};
    window.renderWeekOne(index, progress, {
      session: newPlanSession(weekIndex, index),
      week: weekIndex + 1,
      previous: work.weekOne,
      save() {
        record.complete = !!progress.complete;
        save();
      },
      finish() {
        progress.complete = true;
        record.complete = true;
        goHome();
      },
      legacy: hasLegacy ? () => switchLegacy(true) : undefined
    });
    return;
  }
  const entry = entryFor(state.active);
  const complete = legacyMode ? entry.work.legacyComplete : entry.complete;
  const stage = session.stages[entry.stage];
  const last = entry.stage === session.stages.length - 1;
  const extension = last && session.extension;
  const work = entry.work[entry.stage] || {};
  const extraWork = entry.work.extra || {};
  const checkpoint = entry.stage === 0 && [baselineId, finalCheckId].includes(state.active);
  const visual = renderVisual(session.visual, weekIndex, index, checkpoint);
  sessionScreen.innerHTML = `
    <header class="session-header">
      <p class="eyebrow">Week ${weekIndex + 1} · Session ${index + 1} <span>30–45 min</span></p>
      <h1 id="session-title" tabindex="-1">${escapeText(session.title)}</h1>
      ${legacyMode ? '<button type="button" class="button button-outline legacy-return" data-new-week-one>Back to current session</button>' : ""}
      ${complete ? '<p class="finished-note" id="finished-note" tabindex="-1">Session complete</p>' : ""}
    </header>
    <nav class="stage-picker" id="stage-picker" aria-label="Session stages" style="--n:${session.stages.length};--i:${entry.stage}">
      ${session.stages.map((item, number) => `
        <button type="button" data-stage="${number}" ${number === entry.stage ? 'aria-current="step"' : ""}>
          <span class="stage-number" aria-hidden="true">${number + 1}</span>
          <span><strong>${escapeText(item.title)}</strong><small>${item.minutes} min</small></span>
          <span class="w1-visually-hidden" data-tried></span>
        </button>`).join("")}
    </nav>
    <div class="session-layout${checkpoint ? " session-layout-checkpoint" : ""}">
      ${checkpoint ? visual : ""}
      <div class="session-work">
        <section class="stage" aria-labelledby="stage-title">
          <h2 id="stage-title" tabindex="-1">${escapeText(stage.title)}</h2>
          <a class="visual-jump" href="#practice-visual">View clues</a>
          ${renderActivity(stage, work, String(entry.stage), session.goal)}
          ${checkpoint ? renderCheckpoint(work) : ""}
          ${last && state.active === finalCheckId ? renderCheckComparison() : ""}
          ${last ? `<fieldset id="independence-note" class="independence">
            <legend>How much help did they need? <small>Optional coach note</small></legend>
            ${noteOptions.map((option) => `<label><input type="radio" name="independence" value="${option}"
              ${entry.independence === option ? "checked" : ""}> ${option}</label>`).join("")}
          </fieldset>` : ""}
          <div id="steps-left" role="status" hidden></div>
          <div class="stage-navigation">
            ${entry.stage > 0 ? '<button type="button" class="button button-outline" id="previous-stage">← Back a step</button>' : ""}
            ${last ? (complete
              ? '<button type="button" class="button button-primary" data-go-home>Back to practice plan</button>'
              : '<button type="button" class="button button-primary" id="finish-session">Finish session <span aria-hidden="true">✓</span></button>')
              : '<button type="button" class="button button-primary" id="next-stage">Next step <span aria-hidden="true">→</span></button>'}
          </div>
        </section>
        ${extension ? `<details class="extension" id="transfer-practice" ${extraWork.open ? "open" : ""}>
          <summary><span>Try it somewhere new</span><span class="optional-time">Optional · 15 min</span></summary>
          <div class="extension-content">${renderActivity(extension, extraWork, "extra")}</div>
        </details>` : ""}
      </div>
      ${checkpoint ? "" : visual}
    </div>`;
  sessionScreen.querySelectorAll("[data-draft]").forEach((field) => {
    field.value = entry.work[field.dataset.draft]?.draft ?? "";
  });
  markSteps();
}

const gameMenu = lookup("game-menu");
document.addEventListener("click", event => {
  if (!gameMenu.contains(event.target) || event.target.closest("a")) gameMenu.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && gameMenu.open) {
    gameMenu.open = false;
    lookup("games-link").focus();
  }
});

function showCurrent() {
  const hasSession = Boolean(state.active);
  gameMenu.hidden = hasSession;
  homeScreen.hidden = hasSession;
  sessionScreen.hidden = !hasSession;
  lookup("back-to-plan").hidden = !hasSession;
  if (hasSession) renderSession();
  else renderPlan();
}

function openSession(id) {
  if (!sessions.has(id)) return;
  legacyMode = false;
  state.active = id;
  state.recent = id;
  state.week = sessions.get(id).weekIndex;
  state.records[id] = entryFor(id);
  showCurrent();
  save();
  lookup("session-title")?.focus();
}

function goHome() {
  legacyMode = false;
  state.active = null;
  showCurrent();
  save();
  lookup("plan-title").focus();
}

function switchLegacy(showEarlier) {
  legacyMode = showEarlier;
  renderSession();
  lookup("session-title")?.focus();
}

function legacyPlayerActive() {
  if (!state.active) return false;
  const { weekIndex, index } = sessions.get(state.active);
  return !newPlanSession(weekIndex, index) || legacyMode;
}

function switchStage(index) {
  const session = sessions.get(state.active).session;
  if (!Number.isInteger(index) || !session.stages[index]) return;
  state.records[state.active].stage = index;
  renderSession();
  save();
  lookup("stage-title").focus();
}

function workFor(key) {
  const record = state.records[state.active];
  record.work[key] ||= {};
  return record.work[key];
}

weekPicker.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-week]");
  if (!button) return;
  state.week = Number(button.dataset.week);
  renderPlan();
  save();
  weekPicker.querySelector(`[data-week="${state.week}"]`).focus();
});
lookup("session-list").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-open-session]");
  if (button) openSession(button.dataset.openSession);
});
lookup("hero-action").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-open-session]");
  if (button) openSession(button.dataset.openSession);
});
lookup("back-to-plan").addEventListener("click", goHome);
reportButton.addEventListener("click", openWeekReport);

sessionScreen.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || !legacyPlayerActive()) return;
  const record = state.records[state.active];
  if (button.hasAttribute("data-new-week-one")) switchLegacy(false);
  else if (button.hasAttribute("data-go-home")) goHome();
  else if (button.hasAttribute("data-stage")) switchStage(Number(button.dataset.stage));
  else if (button.id === "previous-stage") switchStage(record.stage - 1);
  else if (button.id === "next-stage") switchStage(record.stage + 1);
  else if (button.hasAttribute("data-check")) {
    const key = button.dataset.check;
    const work = workFor(key);
    if (!Number.isInteger(work.choice)) return;
    if (!work.checked && !Number.isInteger(work.firstChoice) && !work.previousCheck) {
      work.firstChoice = work.choice;
      work.attempts = 0;
    }
    if (Number.isInteger(work.attempts)) work.attempts++;
    work.checkedChoice = work.choice;
    work.checked = true;
    const session = sessions.get(state.active).session;
    const activity = key === "extra" ? session.extension : session.stages[Number(key)];
    const feedback = lookup(`feedback-${key}`);
    feedback.hidden = false;
    feedback.innerHTML = choiceFeedback(activity, work);
    feedback.classList.toggle("is-retry", work.choice !== activity.correct);
    button.disabled = true;
    markSteps();
    save();
  } else if (button.id === "finish-session") {
    if (stepsLeft().length) {
      showStepsLeft();
      return;
    }
    record.complete = true;
    if (legacyMode) record.work.legacyComplete = true;
    renderSession();
    save();
    lookup("finished-note").focus();
  }
});

sessionScreen.addEventListener("input", (event) => {
  const field = event.target;
  if (!legacyPlayerActive() || !field.hasAttribute("data-draft")) return;
  workFor(field.dataset.draft).draft = field.value;
  markSteps();
  save();
});
sessionScreen.addEventListener("change", (event) => {
  const field = event.target;
  if (!legacyPlayerActive()) return;
  if (field.hasAttribute("data-choice")) {
    const key = field.dataset.choice;
    const work = workFor(key);
    if (work.checked && !Number.isInteger(work.firstChoice)) work.previousCheck = true;
    work.choice = Number(field.value);
    work.checked = false;
    lookup(`feedback-${key}`).hidden = true;
    sessionScreen.querySelector(`[data-check="${key}"]`).disabled = false;
    markSteps();
  } else if (field.hasAttribute("data-paper")) {
    const work = workFor(field.dataset.paper);
    if (field.checked) work.paper = true;
    else delete work.paper;
    markSteps();
  } else if (field.name === "independence") {
    state.records[state.active].independence = field.value;
  } else if (field.hasAttribute("data-checkpoint-note")) {
    const work = workFor(0);
    work.checkpoint ||= {};
    work.checkpoint[field.dataset.checkpointNote] = field.value;
  } else return;
  save();
});
sessionScreen.addEventListener("toggle", (event) => {
  const details = event.target;
  if (!details.isConnected || !legacyPlayerActive()) return;
  if (details.hasAttribute("data-model")) workFor(details.dataset.model).revealed = details.open;
  else if (details.id === "transfer-practice") workFor("extra").open = details.open;
  else return;
  save();
}, true);

if (state.active) state.records[state.active] = entryFor(state.active);
showCurrent();
save();
