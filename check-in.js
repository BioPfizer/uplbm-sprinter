(() => {
  "use strict";

  const trigger = document.getElementById("quick-check");
  const home = document.getElementById("home-screen");
  if (!trigger || !home || typeof HTMLDialogElement === "undefined") return;

  const summary = document.getElementById("check-summary");
  const storageKey = "bm-sprinter.quick-check.v1";
  const passage = "Amir mengelap kereta merahnya. Kereta itu kotor selepas hujan.";
  const question = "Mengapakah Amir mengelap keretanya?";
  const writingPrompt = "Tulis satu ayat tentang kereta impian kamu.";
  const choices = ["Dia mahu mengecat keretanya.", "Keretanya kotor.", "Dia mahu menjual keretanya."];
  const paints = ["Orange", "Cyan", "Purple", "Lime"];
  const correctChoice = 1;
  const observations = { independent: "On my own", helped: "With help", skip: "Skipped" };
  const malay = 'lang="ms" translate="no" class="notranslate"';
  const button = (action, label, style = "secondary") =>
    `<button type="button" class="qc-button qc-${style}" data-check-action="${action}">${label}</button>`;

  function normalizeAnswers(saved) {
    return {
      reading: Object.hasOwn(observations, saved?.reading) ? saved.reading : null,
      choice: saved?.choice === "skip" || (Number.isInteger(saved?.choice) && choices[saved.choice]) ? saved.choice : null,
      writing: Object.hasOwn(observations, saved?.writing) ? saved.writing : null,
      response: typeof saved?.response === "string" ? saved.response : ""
    };
  }

  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey));
  } catch {
    // Keep the check available in memory when local storage is denied.
  }

  let seen = saved?.seen === true;
  let result = saved?.result ? normalizeAnswers(saved.result) : null;
  let draft = saved?.draft ? normalizeAnswers(saved.draft) : null;
  let step = 1;
  if (draft?.reading && saved.draft.step >= 2) step = 2;
  if (step === 2 && draft.choice !== null && saved.draft.step === 3) step = 3;
  let returnFocus;

  const dialog = document.createElement("dialog");
  dialog.id = "quick-check-dialog";
  dialog.className = "qc-dialog";
  dialog.setAttribute("aria-labelledby", "quick-check-title");
  dialog.innerHTML = `
    <div class="qc-top">
      <button type="button" class="qc-close" data-check-action="close" aria-label="Close quick check">×</button>
    </div>
    <div class="qc-panel"></div>`;
  document.body.append(dialog);
  if (typeof dialog.showModal !== "function") return;

  const panel = dialog.querySelector(".qc-panel");
  trigger.setAttribute("aria-haspopup", "dialog");

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ seen, draft: draft && { ...draft, step }, result }));
    } catch {
      // The current visit still works without local storage.
    }
  }

  function markSeen() {
    seen = true;
    save();
  }

  function recommend(answers) {
    if (answers.reading === "helped" || (Number.isInteger(answers.choice) && answers.choice !== correctChoice)) {
      return ["1-1", "Practise reading a short passage and finding clues with your coach."];
    }
    if (answers.reading === "independent" && answers.choice === correctChoice) {
      if (answers.writing === "helped") return ["1-3", "Practise building your own sentences with your coach."];
      if (answers.writing === "independent") return ["1-4", "Try using Malay in a kitchen activity with your coach."];
    }
    return ["1-1", "Try the first guided practice session with your coach."];
  }

  function sessionLabel(id) {
    const [week, session] = id.split("-");
    return `Week ${week}, session ${session}`;
  }

  function updateSummary() {
    if (!summary) return;
    summary.hidden = !result;
    summary.textContent = result ? `Suggested practice · ${sessionLabel(recommend(result)[0])}` : "";
  }

  function show(title, contents, prefix = "", focus = "h2") {
    panel.innerHTML = `${prefix}<h2 id="quick-check-title" tabindex="-1" autofocus>${title}</h2>${contents}`;
    dialog.scrollTop = 0;
    if (dialog.open) panel.querySelector(focus).focus({ preventScroll: focus === "h2" });
  }

  function showWelcome() {
    const selectedPaint = window.getSprinterPaint?.() ?? 0;
    show("First time here?", `
      <p>3 Malay tasks with your coach.</p>
      <div class="qc-actions">
        ${button("start", 'Quick check <span class="qc-arrow" aria-hidden="true">→</span>', "primary")}
        ${button("practice", "Go to plan")}
      </div>`, `
      <div class="qc-illustration">
        <div class="qc-time"><span aria-hidden="true"></span>3 min</div>
        <img src="./practice-art/sprinter.webp" alt="" width="1400" height="933" fetchpriority="high">
        <div class="qc-paints" role="group" aria-label="Sprinter paint">
          ${paints.map((paint, index) => `
            <button type="button" class="qc-paint qc-paint-${index}" data-check-paint="${index}"
              aria-label="${paint}" aria-pressed="${index === selectedPaint}"></button>`).join("")}
        </div>
      </div>`);
  }

  function observationButtons(field) {
    return `<div class="qc-actions qc-observations" role="group" aria-labelledby="qc-coach-prompt">
      ${Object.entries(observations).map(([value, label]) => `
        <button type="button" class="qc-button ${value === "skip" ? "qc-text" : "qc-secondary"}"
          data-check-${field}="${value}" aria-pressed="${draft[field] === value}">${value === "skip" ? "Skip" : label}</button>`).join("")}
    </div>`;
  }

  function showStep(focusFeedback = false) {
    const previousStep = panel.querySelector(".qc-route")?.dataset.step ?? step;
    const progress = `<div class="qc-progress">
      <div class="qc-route" aria-hidden="true" data-step="${step}" data-from-step="${previousStep}">
        <span class="qc-checkpoint"></span><span class="qc-checkpoint"></span><span class="qc-checkpoint"></span>
        <img src="./practice-art/sprinter.webp" alt="" width="1400" height="933">
      </div>
      <p>Task ${step} of 3</p>
    </div>`;
    const navigation = step > 1 || result ? `<div class="qc-navigation">
      ${step > 1 ? button("back", "Back", "text") : ""}
      ${result ? button("result", "Previous result", "text") : ""}
    </div>` : "";

    if (step === 1) {
      show("Read aloud", `
        <p>Read to your coach.</p>
        <div class="qc-passage"><p ${malay}>${passage}</p></div>
        <p class="qc-coach" id="qc-coach-prompt">How did you read it?</p>
        ${observationButtons("reading")}${navigation}`, progress);
      return;
    }

    if (step === 2) {
      const answered = Number.isInteger(draft.choice);
      const feedback = draft.choice === correctChoice
        ? `You found the clue. <span ${malay}>Kereta itu kotor selepas hujan.</span>`
        : `Read the clue together. <span ${malay}>Kereta itu kotor selepas hujan.</span>`;
      show("Find the clue", `
        <div class="qc-passage"><p ${malay}>${passage}</p></div>
        <p id="qc-question" class="qc-question"><span ${malay}>${question}</span></p>
        <div class="qc-choices" role="group" aria-labelledby="qc-question">
          ${choices.map((choice, index) => `
            <button type="button" class="qc-button qc-secondary qc-choice notranslate" data-check-choice="${index}"
              lang="ms" translate="no" aria-pressed="${draft.choice === index}" ${answered ? "disabled" : ""}>${choice}</button>`).join("")}
        </div>
        ${answered ? `<p id="qc-feedback" class="qc-feedback" tabindex="-1">${feedback}</p>` : ""}
        <div class="qc-actions">
          ${answered ? button("continue", "Continue", "primary") : button("skip-choice", "Skip", "text")}
        </div>${navigation}`, progress, focusFeedback ? "#qc-feedback, [data-check-action='continue']" : "h2");
      return;
    }

    show("Make a sentence", `
      <div class="qc-passage"><p ${malay}>${writingPrompt}</p></div>
      <p id="qc-write-help">Type, say it aloud or use paper.</p>
      <label class="qc-field" for="quick-check-response">Your sentence (optional)</label>
      <textarea id="quick-check-response" ${malay} rows="2" aria-describedby="qc-write-help"></textarea>
      <p class="qc-coach" id="qc-coach-prompt">How did it go?</p>
      ${observationButtons("writing")}${navigation}`, progress);
    panel.querySelector("textarea").value = draft.response;
  }

  function showResult() {
    const [id, explanation] = recommend(result);
    const sessionButton = typeof sessions !== "undefined" && sessions.has(id)
      ? `<button type="button" class="qc-button qc-primary" data-check-action="open-session" data-session="${id}">
          Open ${sessionLabel(id)}
        </button>`
      : button("practice", "Go to practice", "primary");
    show("Where to start", `
      <p>${explanation}</p>
      <div class="qc-actions">${sessionButton}${button("review", "Review your answers")}</div>
      <div class="qc-navigation">${draft ? button("resume", "Resume retake", "text") : button("retake", "Retake quick check", "text")}</div>`);
  }

  function showReview() {
    const choice = result.choice === "skip" || result.choice === null
      ? "Skipped" : `<span ${malay}>${choices[result.choice]}</span>`;
    show("Your quick check", `
      <dl class="qc-review">
        <div><dt>Read aloud</dt><dd>${observations[result.reading] || "Skipped"}</dd></div>
        <div><dt>Find the clue</dt><dd>${choice}</dd></div>
        <div><dt>Make a sentence</dt><dd>${observations[result.writing] || "Skipped"}
          <span ${malay} id="qc-review-response" ${result.response.trim() ? "" : "hidden"}></span></dd></div>
      </dl>
      <div class="qc-actions">${button("result", "Back to recommendation", "primary")}</div>`);
    panel.querySelector("#qc-review-response").textContent = result.response;
  }

  function start() {
    draft = normalizeAnswers();
    step = 1;
    markSeen();
    showStep();
  }

  function open(auto = false) {
    if (dialog.open || home.hidden) return;
    returnFocus = auto ? document.activeElement : trigger;
    if (draft) showStep();
    else if (result) showResult();
    else showWelcome();
    dialog.showModal();
  }

  function close(preferredFocus = returnFocus) {
    markSeen();
    returnFocus = preferredFocus;
    dialog.close();
  }

  dialog.addEventListener("cancel", markSeen);
  dialog.addEventListener("close", () => {
    if (dialog.open || home.hidden) return;
    const target = returnFocus?.isConnected && returnFocus !== document.body ? returnFocus : trigger;
    target.focus({ preventScroll: true });
  });

  dialog.addEventListener("input", (event) => {
    if (event.target.id !== "quick-check-response") return;
    draft.response = event.target.value;
    save();
  });

  window.addEventListener("sprinterpaintchange", (event) => {
    panel.querySelectorAll("[data-check-paint]").forEach((control) => {
      control.setAttribute("aria-pressed", Number(control.dataset.checkPaint) === event.detail.index);
    });
  });

  dialog.addEventListener("click", (event) => {
    const control = event.target.closest("button");
    if (!control) return;
    const { checkAction, checkPaint, checkReading, checkChoice, checkWriting, session } = control.dataset;
    if (checkPaint !== undefined) {
      window.setSprinterPaint?.(Number(checkPaint));
    } else if (checkReading) {
      draft.reading = checkReading;
      step = 2;
      markSeen();
      showStep();
    } else if (checkChoice !== undefined) {
      draft.choice = Number(checkChoice);
      markSeen();
      showStep(true);
    } else if (checkAction === "skip-choice") {
      draft.choice = "skip";
      step = 3;
      markSeen();
      showStep();
    } else if (checkWriting) {
      result = { ...draft, writing: checkWriting };
      draft = null;
      markSeen();
      updateSummary();
      showResult();
    } else if (checkAction === "continue" || checkAction === "back") {
      step += checkAction === "continue" ? 1 : -1;
      save();
      showStep();
    } else if (checkAction === "start" || checkAction === "retake") start();
    else if (checkAction === "resume") showStep();
    else if (checkAction === "result") showResult();
    else if (checkAction === "review") showReview();
    else if (checkAction === "close") close();
    else if (checkAction === "practice") close(document.getElementById("hero-next-session") || trigger);
    else if (checkAction === "open-session") {
      close();
      openSession(session);
    }
  });

  trigger.addEventListener("click", () => open());
  updateSummary();
  if (!seen && !draft && !result && typeof state !== "undefined" && !Object.keys(state.records).length) open(true);
})();
