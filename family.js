"use strict";

const weeks = Array.isArray(window.FAMILY_WEEKS) ? window.FAMILY_WEEKS : [];
const lookup = (id) => document.getElementById(id);
const homeScreen = lookup("home-screen");
const sessionScreen = lookup("session-screen");
const weekPicker = lookup("week-picker");
const storageKey = "bm-sprinter.family-practice.v1";
const noteOptions = ["Independent", "After a hint", "Together"];
const checkItems = ["Person", "Description", "Reason"];
const baselineId = "1-1";
const finalCheckId = "4-4";
const sessions = new Map();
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
  stored = JSON.parse(localStorage.getItem(storageKey));
} catch {
  storageAvailable = false;
}
const state = {
  week: Number.isInteger(stored?.week) && weeks[stored.week] ? stored.week : 0,
  active: sessions.has(stored?.active) ? stored.active : null,
  recent: sessions.has(stored?.recent) ? stored.recent : null,
  records: stored?.records && typeof stored.records === "object" ? stored.records : {}
};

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
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  const message = storageAvailable
    ? "Progress and drafts stay in this browser on this device."
    : "Browser storage is unavailable. Keep this page open to retain your work.";
  lookup("storage-note").textContent = message;
  if (lookup("session-storage-note")) lookup("session-storage-note").textContent = message;
}

function renderPlan() {
  const allIds = Array.from(sessions.keys());
  const remaining = allIds.filter((id) => !entryFor(id).complete);
  const nextId = remaining.includes(state.recent) ? state.recent : remaining.find((id) => state.records[id]) || remaining[0];
  const completed = allIds.length - remaining.length;
  lookup("completion").hidden = sessions.size === 0;
  lookup("completion-count").textContent = `${completed} of ${sessions.size} sessions`;
  lookup("completion-bar").max = sessions.size || 1;
  lookup("completion-bar").value = completed;
  const week = weeks[state.week];
  if (!week) {
    lookup("plan-message").textContent = "The practice sessions are unavailable. Reload the page to try again.";
    return;
  }
  const nextSession = sessions.get(nextId);
  lookup("hero-action").innerHTML = nextSession ? `
    <p class="hero-next-label eyebrow">Week ${nextSession.weekIndex + 1} · Session ${nextSession.index + 1}</p>
    <p class="hero-next-title" id="hero-next-title">${escapeText(nextSession.session.title)}</p>
    <button type="button" class="button button-primary" id="hero-next-session" data-open-session="${nextId}" aria-describedby="hero-next-title">
      ${state.records[nextId] ? "Resume" : "Start"} session <span aria-hidden="true">→</span>
    </button>` : `
    <p class="hero-next-title">All sessions complete!</p>
    <a class="button button-primary" href="#plan-title">Review the practice plan <span aria-hidden="true">→</span></a>`;

  weekPicker.innerHTML = weeks.map((item, index) => `
    <button type="button" data-week="${index}" ${index === state.week ? 'aria-current="true"' : ""}>
      Week ${index + 1}
    </button>`).join("");
  lookup("week-plan").hidden = false;
  lookup("week-theme").textContent = week.theme;
  lookup("week-title").textContent = week.title;
  lookup("week-goal").textContent = week.goal;

  const prefix = state.week + 1;
  const firstStarted = week.sessions.findIndex((_, index) => {
    const entry = state.records[`${prefix}-${index + 1}`];
    return entry && !entry.complete;
  });
  const next = firstStarted >= 0 ? firstStarted : week.sessions.findIndex((_, index) => !entryFor(`${prefix}-${index + 1}`).complete);

  lookup("session-list").innerHTML = week.sessions.map((session, index) => {
    const id = `${prefix}-${index + 1}`;
    const entry = entryFor(id);
    const started = Boolean(state.records[id]);
    const action = entry.complete ? "Review" : started ? "Resume" : "Start";
    const status = entry.complete ? "Complete" : started ? "In progress" : "";
    return `
      <li class="session-row${index === next ? " session-row-next" : ""}">
        <span class="session-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
        <div class="session-description">
          <h4>${escapeText(session.title)}</h4>
          <p>${escapeText(session.goal)}</p>
        </div>
        <div class="session-action">
          ${status ? `<span class="session-status ${entry.complete ? "is-complete" : ""}">${status}</span>` : ""}
          <button type="button" class="button ${index === next ? "button-primary" : "button-outline"}"
            data-open-session="${id}" ${index === next ? 'id="resume-session"' : ""}
            aria-label="${action} session ${index + 1}: ${escapeText(session.title)}">${action} <span aria-hidden="true">→</span></button>
        </div>
      </li>`;
  }).join("");
  lookup("plan-message").textContent = "";
}

function renderCoach(text) {
  return `<aside class="stage-coach"><p class="eyebrow">Coach note</p><p>${escapeText(text)}</p></aside>`;
}

function renderVisual(visual, weekIndex, sessionIndex) {
  const hasPicture = weekIndex === 3 && sessionIndex < 3;
  return `
    <aside class="practice-visual" id="practice-visual" aria-labelledby="visual-title" tabindex="-1">
      <p class="eyebrow">Session cue</p>
      <div class="notranslate" translate="no" lang="ms">
        <h2 id="visual-title">${escapeText(visual.title)}</h2>
        ${hasPicture ? `<img src="./practice-art/book-drive.webp" width="1600" height="800"
          alt="Murid-murid menerima buku sumbangan, menyusun buku di atas meja dan memasukkan buku ke dalam kotak.">` : ""}
        <ol>${visual.items.map((item, index) => `
          <li><span class="cue-number" aria-hidden="true">${index + 1}</span><div><strong>${escapeText(item.label)}</strong>
          <p>${escapeText(item.text)}</p></div></li>`).join("")}</ol>
      </div>
      ${hasPicture ? '<a class="picture-link" href="./practice-art/book-drive.webp" target="_blank" rel="noopener">Open larger picture <span aria-hidden="true">↗</span></a>' : ""}
      <a class="visual-jump" href="#stage-title">Back to the activity</a>
    </aside>`;
}

function renderActivity(activity, work, key) {
  const isChoice = Array.isArray(activity.choices);
  const hasModel = Boolean(activity.model);
  const checked = isChoice && work.checked && Number.isInteger(work.choice);
  const correct = checked && work.choice === activity.correct;
  return `
    ${renderCoach(activity.coach)}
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
        <summary><span class="model-closed">Show example answer</span><span class="model-open">Hide example answer</span></summary>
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
  const baseline = state.records[baselineId]?.work?.[0]?.checkpoint || {};
  const final = state.records[finalCheckId]?.work?.[0]?.checkpoint || {};
  return `<table class="check-comparison">
    <caption>Support at the two checks</caption>
    <thead><tr><th scope="col">Prompt</th><th scope="col">Week 1</th><th scope="col">Week 4</th></tr></thead>
    <tbody>${checkItems.map((label, index) => `<tr><th scope="row">${label}</th>
      <td>${escapeText(baseline[index] || "No note")}</td><td>${escapeText(final[index] || "No note")}</td>
    </tr>`).join("")}</tbody>
  </table>`;
}

function renderSession() {
  const { session, weekIndex, index } = sessions.get(state.active);
  const entry = entryFor(state.active);
  const stage = session.stages[entry.stage];
  const last = entry.stage === session.stages.length - 1;
  const extension = last && session.extension;
  const work = entry.work[entry.stage] || {};
  const extraWork = entry.work.extra || {};
  const checkpoint = entry.stage === 0 && [baselineId, finalCheckId].includes(state.active);
  sessionScreen.innerHTML = `
    <header class="session-header">
      <p class="eyebrow">Week ${weekIndex + 1} · Session ${index + 1} <span>30–45 min</span></p>
      <h1 id="session-title" tabindex="-1">${escapeText(session.title)}</h1>
      <p>${escapeText(session.goal)}</p>
      ${entry.complete ? '<p class="finished-note" id="finished-note" tabindex="-1">Session complete. You can review your work or try the extra practice.</p>' : ""}
    </header>
    <nav class="stage-picker" id="stage-picker" aria-label="Session stages">
      ${session.stages.map((item, number) => `
        <button type="button" data-stage="${number}" ${number === entry.stage ? 'aria-current="step"' : ""}>
          <span class="stage-number" aria-hidden="true">${number + 1}</span>
          <span><strong>${escapeText(item.title)}</strong><small>${item.minutes} min</small></span>
        </button>`).join("")}
    </nav>
    <div class="session-layout">
      <div>
        <section class="stage" aria-labelledby="stage-title">
          <p class="eyebrow">Step ${entry.stage + 1} of ${session.stages.length} · ${stage.minutes} min</p>
          <h2 id="stage-title" tabindex="-1">${escapeText(stage.title)}</h2>
          <a class="visual-jump" href="#practice-visual">See the session cue</a>
          ${renderActivity(stage, work, String(entry.stage))}
          ${checkpoint ? renderCheckpoint(work) : ""}
          ${last && state.active === finalCheckId ? renderCheckComparison() : ""}
          ${last ? `<fieldset id="independence-note" class="independence">
            <legend>How much help did they need? <small>Optional coach note</small></legend>
            ${noteOptions.map((option) => `<label><input type="radio" name="independence" value="${option}"
              ${entry.independence === option ? "checked" : ""}> ${option}</label>`).join("")}
          </fieldset>` : ""}
          <div class="stage-navigation">
            ${entry.stage > 0 ? '<button type="button" class="button button-outline" id="previous-stage">← Back a step</button>' : ""}
            ${last ? (entry.complete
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
      ${renderVisual(session.visual, weekIndex, index)}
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
  state.active = id;
  state.recent = id;
  state.week = sessions.get(id).weekIndex;
  state.records[id] = entryFor(id);
  showCurrent();
  save();
  lookup("session-title").focus();
}

function goHome() {
  state.active = null;
  showCurrent();
  save();
  lookup("plan-title").focus();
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

sessionScreen.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || !state.active) return;
  const record = state.records[state.active];
  if (button.hasAttribute("data-go-home")) goHome();
  else if (button.hasAttribute("data-stage")) switchStage(Number(button.dataset.stage));
  else if (button.id === "previous-stage") switchStage(record.stage - 1);
  else if (button.id === "next-stage") switchStage(record.stage + 1);
  else if (button.hasAttribute("data-check")) {
    const key = button.dataset.check;
    const work = workFor(key);
    if (!Number.isInteger(work.choice)) return;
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
    renderSession();
    save();
    lookup("finished-note").focus();
  }
});

sessionScreen.addEventListener("input", (event) => {
  const field = event.target;
  if (!state.active || !field.hasAttribute("data-draft")) return;
  workFor(field.dataset.draft).draft = field.value;
  save();
});
sessionScreen.addEventListener("change", (event) => {
  const field = event.target;
  if (!state.active) return;
  if (field.hasAttribute("data-choice")) {
    const key = field.dataset.choice;
    const work = workFor(key);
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
  if (!details.isConnected || !state.active) return;
  if (details.hasAttribute("data-model")) workFor(details.dataset.model).revealed = details.open;
  else if (details.id === "transfer-practice") workFor("extra").open = details.open;
  else return;
  save();
}, true);

if (state.active) state.records[state.active] = entryFor(state.active);
showCurrent();
save();
