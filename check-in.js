(() => {
  "use strict";

  const trigger = document.getElementById("quick-check");
  const home = document.getElementById("home-screen");
  if (!trigger || !home || typeof HTMLDialogElement === "undefined") return;

  const summary = document.getElementById("check-summary");
  const storageKey = "bm-sprinter.quick-check.v2";
  const legacyStorageKey = "bm-sprinter.quick-check.v1";
  const tasks = [
    {
      title: "Put the words in order",
      prompt: "Susun dan tulis ayat yang betul.",
      clue: "kereta biru / Ravi / mencuci",
      coaching: "Use all three parts to write one sentence."
    },
    {
      title: "Answer the question",
      context: "Amir mengelap kereta merahnya. Kereta itu kotor selepas hujan.",
      prompt: "Mengapakah Amir mengelap keretanya?",
      coaching: "Use the passage to write your answer in Malay."
    },
    {
      title: "Make a sentence",
      prompt: "Tulis satu ayat tentang kereta impian kamu.",
      coaching: "Write one sentence in Malay. You can describe how your car looks or what it can do."
    }
  ];
  const paints = ["Orange", "Cyan", "Purple", "Lime"];
  const observations = { independent: "On my own", helped: "With help", skip: "Skipped" };
  const malay = 'lang="ms" translate="no" class="notranslate"';
  const button = (action, label, style = "secondary") =>
    `<button type="button" class="qc-button qc-${style}" data-check-action="${action}">${label}</button>`;

  function normalizeAnswers(saved) {
    return tasks.map((_, index) => {
      const answer = saved?.[index];
      const response = typeof answer?.response === "string" ? answer.response : "";
      const status = Object.hasOwn(observations, answer?.status) && (answer.status === "skip" || response.trim())
        ? answer.status : null;
      return { response, status };
    });
  }

  function readStorage(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      // Keep the check available in memory when local storage is denied.
      return null;
    }
  }

  const saved = readStorage(storageKey);
  const legacy = saved ? null : readStorage(legacyStorageKey);
  const legacyWriting = legacy?.draft ?? legacy?.result;
  let seen = (saved ?? legacy)?.seen === true;
  let result = saved?.result ? normalizeAnswers(saved.result) : null;
  if (result?.some(({ status }) => !status)) result = null;
  let draft = saved?.draft ? normalizeAnswers(saved.draft.answers) : null;
  if (legacy?.draft || legacy?.result) {
    draft = normalizeAnswers();
    if (typeof legacyWriting?.response === "string") draft[2].response = legacyWriting.response;
  }
  const firstUnfinished = draft?.findIndex(({ status }) => !status) ?? -1;
  const lastAvailableStep = firstUnfinished < 0 ? tasks.length : firstUnfinished + 1;
  let step = Math.min(Math.max(1, Number.isInteger(saved?.draft?.step) ? saved.draft.step : 1), lastAvailableStep);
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
      localStorage.setItem(storageKey, JSON.stringify({ seen, draft: draft && { answers: draft, step }, result }));
    } catch {
      // The current visit still works without local storage.
    }
  }

  function markSeen() {
    seen = true;
    save();
  }

  function recommend(answers) {
    if (answers[1].status === "helped" || answers.some(({ status }) => status === "skip")) {
      return ["1-1", "Practise finding a clue in a short passage and using it to write an answer."];
    }
    if (answers.some(({ status }) => status === "helped")) {
      return ["1-3", "Practise building your own sentences with your coach."];
    }
    return ["1-2", "Practise naming and describing two cars with your coach."];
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

  function show(title, contents, prefix = "") {
    panel.innerHTML = `${prefix}<h2 id="quick-check-title" tabindex="-1" autofocus>${title}</h2>${contents}`;
    dialog.scrollTop = 0;
    if (dialog.open) panel.querySelector("h2").focus({ preventScroll: true });
  }

  function showWelcome() {
    const selectedPaint = window.getSprinterPaint?.() ?? 0;
    show("First time here?", `
      <p>3 short Malay writing tasks.</p>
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

  function showStep() {
    const task = tasks[step - 1];
    const answer = draft[step - 1];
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

    show(task.title, `
      <div class="qc-passage">
        ${task.context ? `<p ${malay} id="qc-context">${task.context}</p>` : ""}
        <p ${malay} id="qc-question">${task.prompt}</p>
        ${task.clue ? `<p ${malay} id="qc-clue">${task.clue}</p>` : ""}
      </div>
      <p id="qc-write-help">${task.coaching}</p>
      <label class="qc-field" for="quick-check-response">Your answer</label>
      <textarea id="quick-check-response" ${malay} rows="2"
        aria-describedby="${[task.context && "qc-context", "qc-question", task.clue && "qc-clue", "qc-write-help"].filter(Boolean).join(" ")}"></textarea>
      <p class="qc-coach" id="qc-coach-prompt">How did you write it?</p>
      <div class="qc-actions qc-observations" role="group" aria-labelledby="qc-coach-prompt">
        ${Object.entries(observations).map(([value, label]) => `
          <button type="button" class="qc-button ${value === "skip" ? "qc-text" : "qc-secondary"}"
            data-check-status="${value}" ${value !== "skip" && !answer.response.trim() ? "disabled" : ""}
            aria-pressed="${answer.status === value}">${value === "skip" ? "Skip" : label}</button>`).join("")}
      </div>${navigation}`, progress);
    panel.querySelector("textarea").value = answer.response;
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
    show("Your quick check", `
      <dl class="qc-review">
        ${tasks.map(({ title, prompt, clue }, index) => `
          <div>
            <dt>${title}</dt>
            <dd><span ${malay}>${prompt}${clue ? ` ${clue}` : ""}</span></dd>
            <dd>
              <span class="qc-review-status">${observations[result[index].status]}</span>
              <span ${malay} data-check-review-answer="${index}" ${result[index].response.trim() ? "" : "hidden"}></span>
            </dd>
          </div>`).join("")}
      </dl>
      <div class="qc-actions">${button("result", "Back to recommendation", "primary")}</div>`);
    panel.querySelectorAll("[data-check-review-answer]").forEach((answer, index) => {
      answer.textContent = result[index].response;
    });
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
    const answer = draft[step - 1];
    answer.response = event.target.value;
    answer.status = null;
    panel.querySelectorAll("[data-check-status]").forEach((control) => {
      control.disabled = control.dataset.checkStatus !== "skip" && !answer.response.trim();
      control.setAttribute("aria-pressed", "false");
    });
    save();
  });

  window.addEventListener("sprinterpaintchange", (event) => {
    panel.querySelectorAll("[data-check-paint]").forEach((control) => {
      control.setAttribute("aria-pressed", Number(control.dataset.checkPaint) === event.detail.index);
    });
  });

  dialog.addEventListener("click", (event) => {
    const control = event.target.closest("button");
    if (!control || control.disabled) return;
    const { checkAction, checkPaint, checkStatus, session } = control.dataset;
    if (checkPaint !== undefined) {
      window.setSprinterPaint?.(Number(checkPaint));
    } else if (checkStatus && draft) {
      draft[step - 1].status = checkStatus;
      if (step < tasks.length) {
        step += 1;
        markSeen();
        showStep();
        return;
      }
      result = draft;
      draft = null;
      markSeen();
      updateSummary();
      showResult();
    } else if (checkAction === "back") {
      step -= 1;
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
  if (legacy) save();
  updateSummary();
  if (!seen && !draft && !result && typeof state !== "undefined" && !Object.keys(state.records).length) open(true);
})();
