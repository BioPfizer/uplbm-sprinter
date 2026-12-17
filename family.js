"use strict";

const weeks = Array.isArray(window.FAMILY_WEEKS) ? window.FAMILY_WEEKS : [];
const lookup = (id) => document.getElementById(id);
const homeScreen = lookup("home-screen");
const sessionScreen = lookup("session-screen");
const weekPicker = lookup("week-picker");
const weekOne = Array.isArray(window.WEEK_ONE) && window.renderWeekOne ? window.WEEK_ONE : [];
const reportButton = lookup("week-report-open");
const raceLabels = ["Kata kerja", "Bina ayat", "Kata hubung", "Karangan"];
let legacyMode = false;
const storageKey = "bm-sprinter.family-practice.v1";
const noteOptions = ["Independent", "After a hint", "Together"];
const checkItems = ["Person", "Description", "Reason"];
const baselineId = "1-1";
const finalCheckId = "4-4";
const sessions = new Map();
const paintStorageKey = "bm-sprinter.paint.v1";
const paintHues = [0, 170, 240, 65];
const paintPicker = lookup("sprinter-paint");
let currentPaint = 0;

window.setSprinterPaint = (index) => {
  if (!Number.isInteger(index) || !Object.hasOwn(paintHues, index)) return;
  const changed = index !== currentPaint;
  currentPaint = index;
  document.documentElement.style.setProperty("--car-paint", `hue-rotate(${paintHues[index]}deg)`);
  paintPicker.querySelectorAll("[data-paint]").forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.paint) === index));
  });
  if (!changed) return;
  try {
    window.practiceStore.setItem(paintStorageKey, String(index));
  } catch {
    // The selected paint still applies for the current visit.
  }
  window.dispatchEvent(new CustomEvent("sprinterpaintchange", { detail: { index } }));
};
window.getSprinterPaint = () => currentPaint;

try {
  window.setSprinterPaint(Number(window.practiceStore.getItem(paintStorageKey)));
} catch {
  // Use the default paint when browser storage is unavailable.
}

paintPicker.addEventListener("click", (event) => {
  const swatch = event.target.closest("button[data-paint]");
  if (swatch) window.setSprinterPaint(Number(swatch.dataset.paint));
});

const car = lookup("sprinter-car");
car.addEventListener("click", () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  car.classList.remove("is-revving");
  requestAnimationFrame(() => requestAnimationFrame(() => car.classList.add("is-revving")));
});
car.addEventListener("animationend", () => car.classList.remove("is-revving"));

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
  "M5 22V3m0 1c4-3 8 3 14 0v10c-6 3-10-3-14 0"
];

function routeIcon(week, index) {
  const path = (newPlanSession(week, index) ? weekOneIcons[index] : routeIcons[week]?.[index]) || "M6 12h12m-5-5 5 5-5 5";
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

let storageAvailable = true;
let stored;
try {
  stored = JSON.parse(window.practiceStore.getItem(storageKey));
} catch {
  storageAvailable = false;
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
weekOne.forEach((_, index) => {
  const record = state.records[`1-${index + 1}`];
  if (!record?.work) return;
  record.work.legacyComplete ??= record.complete && !record.work.weekOne?.complete && !record.work.verbCup;
  record.complete = !!record.work.verbCup?.complete;
});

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
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  const message = storageAvailable
    ? window.practiceStore.role === "preview" ? "Student view · Your practice here won’t change his answers."
      : window.practiceStore.role === "coach" ? "Coach practice is separate from student homework."
      : "Drafts save here. Submit homework sends completed answers to your coach."
    : "Browser storage is unavailable. Keep this page open to retain your work.";
  lookup("storage-note").textContent = message;
  if (lookup("session-storage-note")) lookup("session-storage-note").textContent = message;
}

function newPlanSession(weekIndex, index) {
  return weekIndex === 0 ? weekOne[index] : null;
}

function newPlanProgress(index) {
  return state.records[`1-${index + 1}`]?.work?.verbCup;
}

function practiceMinutes(session) {
  return session ? `${session.stages.reduce((total, stage) => total + stage.minutes, 0)} min` : "30–45 min";
}

function openWeekReport() {
  window.showWeekOneReport?.({
    sessions: weekOne,
    readProgress: newPlanProgress,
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

function renderPlan() {
  try {
    const pit = JSON.parse(window.practiceStore.getItem("bm-sprinter.pit-lane.verb-cup.v1"));
    if (pit) lookup("pit-link-progress").textContent = pit.stops.length + "/4 stops ↗";
  } catch { /* The game link also works without local storage. */ }
  const allIds = Array.from(sessions.keys());
  const remaining = allIds.filter((id) => !entryFor(id).complete);
  const started = id => id.startsWith("1-") ? state.records[id]?.work?.verbCup : state.records[id];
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
  const nextStarted = nextNewSession ? newPlanProgress(nextSession.index) : state.records[nextId];
  lookup("hero-action").innerHTML = nextSession ? `
    <p class="hero-next-label eyebrow"><span class="status-light" aria-hidden="true"></span> Week ${nextSession.weekIndex + 1} · Session ${nextSession.index + 1} <span class="hero-time">${practiceMinutes(nextNewSession)}</span></p>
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
  lookup("week-plan").hidden = false;
  const isNewWeek = state.week === 0 && weekOne.length;
  lookup("week-title").textContent = isNewWeek ? "Verb Cup · 4 races" : week.theme;
  lookup("week-objective-title").textContent = isNewWeek ? "12 verbs to a story" : week.title;
  lookup("week-goal").textContent = isNewWeek ? "Pick the action. Build sentences. Write a karangan." : week.goal;
  reportButton.hidden = !weekOne.length || !window.showWeekOneReport;
  reportButton.textContent = state.week === 1 ? "Week 1 report · Plan Week 2" : "Week 1 report";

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
    const progress = newSession ? newPlanProgress(index) : state.records[id];
    const subtitle = newSession ? raceLabels[index] + " · " + window.raceCount(newSession, progress).label : "";
    const action = progress?.complete ? "Review" : progress ? "Resume" : "Start";
    const status = progress?.complete ? "Complete" : progress ? "In progress" : "";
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
  lookup("plan-message").textContent = isNewWeek && next === -1 ? "🏆 Verb Cup complete! Tap Submit homework." : "";
}

function renderCoach(text, goal) {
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

function renderActivity(activity, work, key, goal) {
  const isChoice = Array.isArray(activity.choices);
  const hasModel = Boolean(activity.model);
  const checked = isChoice && work.checked && Number.isInteger(work.choice);
  const correct = checked && work.choice === activity.correct;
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
      <button type="button" class="button button-outline check-choice" data-check="${key}" ${Number.isInteger(work.choice) ? "" : "disabled"}>Check answer</button>
      <p class="answer-feedback" id="feedback-${key}" role="status"${checked ? "" : " hidden"}>${checked
        ? escapeText(correct ? activity.feedback || "That’s right." : "Try another choice or talk it through with your coach.")
        : ""}</p>` : `
      <label class="draft-label" for="draft-${key}">Write in Malay</label>
      <textarea class="notranslate" id="draft-${key}" lang="ms" translate="no" data-draft="${key}"
        maxlength="6000" rows="5" aria-describedby="prompt-${key}"></textarea>`}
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
      summary() {
        goHome();
        openWeekReport();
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
      ${complete ? '<p class="finished-note" id="finished-note" tabindex="-1">Session complete. You can review your work or try the extra practice.</p>' : ""}
    </header>
    <nav class="stage-picker" id="stage-picker" aria-label="Session stages">
      ${session.stages.map((item, number) => `
        <button type="button" data-stage="${number}" ${number === entry.stage ? 'aria-current="step"' : ""}>
          <span class="stage-number" aria-hidden="true">${number + 1}</span>
          <span><strong>${escapeText(item.title)}</strong><small>${item.minutes} min</small></span>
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
        <p class="session-storage-note" id="session-storage-note">${storageAvailable
          ? "Drafts and progress are saved on this device."
          : "Browser storage is unavailable. Your work will stay here while this page is open."}</p>
      </div>
      ${checkpoint ? "" : visual}
    </div>`;
  sessionScreen.querySelectorAll("[data-draft]").forEach((field) => {
    field.value = entry.work[field.dataset.draft]?.draft ?? "";
  });
}

function showCurrent() {
  const hasSession = Boolean(state.active);
  homeScreen.hidden = hasSession;
  sessionScreen.hidden = !hasSession;
  lookup("back-to-plan").hidden = !hasSession;
  lookup("games-link").hidden = hasSession;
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
lookup("games-link").addEventListener("click", () => {
  const games = lookup("optional-games");
  games.open = true;
  games.querySelector("summary").focus({ preventScroll: true });
});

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
    const activity = sessions.get(state.active).session.stages[Number(key)];
    const feedback = lookup(`feedback-${key}`);
    feedback.hidden = false;
    feedback.textContent = work.choice === activity.correct
      ? activity.feedback || "That’s right."
      : "Try another choice or talk it through with your coach.";
    save();
  } else if (button.id === "finish-session") {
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
