(() => {
  "use strict";

  const trigger = document.getElementById("quick-check");
  const home = document.getElementById("home-screen");
  if (!trigger || !home || typeof HTMLDialogElement === "undefined") return;

  const summary = document.getElementById("check-summary");
  const storageKey = "bm-sprinter.quick-check.v3";
  const tasks = [
    {
      title: "Find the verb",
      prompt: "Yang manakah kata kerja?",
      choices: ["kereta", "mencuci", "biru"],
      correctChoice: 1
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
  window.quickCheckTasks = tasks;
  const paints = ["Orange", "Cyan", "Purple", "Lime"];
  const observations = { independent: "On my own", helped: "With help", skip: "Skipped" };
  const choiceLabels = { correct: "Correct", incorrect: "Incorrect", skip: "Skipped" };
  const malay = 'lang="ms" translate="no" class="notranslate"';
  const button = (action, label, style = "secondary") =>
    `<button type="button" class="qc-button qc-${style}" data-check-action="${action}">${label}</button>`;

  function normalizeAnswers(saved) {
    return tasks.map((task, index) => {
      const answer = saved?.[index];
      if (task.choices) {
        const choice = Number.isInteger(answer?.choice) && task.choices[answer.choice] ? answer.choice : null;
        const status = choice === null ? (answer?.status === "skip" ? "skip" : null)
          : choice === task.correctChoice ? "correct" : "incorrect";
        return { choice, status };
      }
      const response = typeof answer?.response === "string" ? answer.response : "";
      const status = Object.hasOwn(observations, answer?.status) && (answer.status === "skip" || response.trim())
        ? answer.status : null;
      return { response, status };
    });
  }

  function readStorage(key) {
    try {
      return JSON.parse(window.practiceStore.getItem(key));
    } catch {
      // Keep the check available in memory when local storage is denied.
      return null;
    }
  }

  const saved = readStorage(storageKey);
  const previous = saved ? null : readStorage("bm-sprinter.quick-check.v2");
  const legacy = saved || previous ? null : readStorage("bm-sprinter.quick-check.v1");
  let run = saved?.run;
  let seen = (saved ?? previous ?? legacy)?.seen === true;
  let result = saved?.result ? normalizeAnswers(saved.result) : null;
  if (result?.some(({ status }) => !status)) result = null;
  let draft = saved?.draft ? normalizeAnswers(saved.draft.answers) : null;
  if (previous?.draft || previous?.result) {
    draft = normalizeAnswers(previous.draft?.answers ?? previous.result);
  } else if (legacy?.draft || legacy?.result) {
    draft = normalizeAnswers();
    const response = (legacy.draft ?? legacy.result).response;
    if (typeof response === "string") draft[2].response = response;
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
      window.practiceStore.setItem(storageKey, JSON.stringify({ seen, draft: draft && { answers: draft, step }, result, run }));
      window.dispatchEvent(new Event("sprintersave"));
    } catch {
      // The current visit still works without local storage.
    }
  }

  function markSeen() {
    seen = true;
    save();
  }

  function recommend(answers) {
    if (answers[0].status !== "correct") {
      return ["1-1", "Start with quick questions on verbs and other Malay basics."];
    }
    if (answers[1].status !== "independent") {
      return ["1-1", "Start with Malay basics and practise finding clues in a short passage."];
    }
    return ["1-1", "Start with quick questions on words and a short Malay passage."];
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
      <p>Pick an answer, then try two short writing tasks in Malay.</p>
      <div class="qc-actions">
        ${button("start", 'Quick check <span class="qc-arrow" aria-hidden="true">→</span>', "primary")}
        ${button("practice", "Go to plan")}
        <button type="button" class="qc-button" data-cloud>Restore progress</button>
        <button type="button" class="qc-button" data-coach-login>Coach sign-in</button>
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

    if (task.choices) {
      const marked = answer.choice !== null;
      show(task.title, `
        <div class="qc-passage"><p ${malay} id="qc-question">${task.prompt}</p></div>
        <div class="qc-choices" role="group" aria-labelledby="qc-question">
          ${task.choices.map((choice, index) => `
            <button type="button" class="qc-button qc-secondary qc-choice notranslate"
              lang="ms" translate="no" data-check-choice="${index}" aria-pressed="${answer.choice === index}"
              ${marked ? "disabled" : ""}>${choice}</button>`).join("")}
        </div>
        ${marked ? `<p class="qc-feedback" id="qc-feedback" tabindex="-1">
          ${choiceLabels[answer.status]}. Correct answer <span ${malay}>${task.choices[task.correctChoice]}</span>.
          <span ${malay}>Ravi mencuci kereta.</span>
        </p>` : ""}
        <div class="qc-actions">
          ${marked ? button("continue", "Continue", "primary") : button("skip-choice", "Skip", "text")}
        </div>${navigation}`, progress);
      return;
    }

    show(task.title, `
      <div class="qc-passage">
        ${task.context ? `<p ${malay} id="qc-context">${task.context}</p>` : ""}
        <p ${malay} id="qc-question">${task.prompt}</p>
      </div>
      <p id="qc-write-help">${task.coaching}</p>
      <label class="qc-field" for="quick-check-response">Your answer</label>
      <textarea id="quick-check-response" ${malay} rows="2"
        aria-describedby="${task.context ? "qc-context " : ""}qc-question qc-write-help"></textarea>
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
        ${tasks.map(({ title, prompt, choices, correctChoice }, index) => {
          const answer = result[index];
          return `
          <div>
            <dt>${title}</dt>
            <dd><span ${malay}>${prompt}</span></dd>
            ${choices ? `
            <dd>
              <span class="qc-review-status">${choiceLabels[answer.status]}</span>
              ${answer.choice === null ? "" : `<span ${malay} data-check-review-answer="0"></span>`}
            </dd>
            <dd>Correct answer <span ${malay}>${choices[correctChoice]}</span></dd>` : `
            <dd>
              <span class="qc-review-status">${observations[answer.status]}</span>
              <span ${malay} data-check-review-answer="${index}" ${answer.response.trim() ? "" : "hidden"}></span>
            </dd>`}
          </div>`;
        }).join("")}
      </dl>
      <div class="qc-actions">${button("result", "Back to recommendation", "primary")}</div>`);
    panel.querySelectorAll("[data-check-review-answer]").forEach((element) => {
      const index = Number(element.dataset.checkReviewAnswer);
      const answer = result[index];
      element.textContent = tasks[index].choices?.[answer.choice] ?? answer.response;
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
    const { checkAction, checkPaint, checkChoice, checkStatus, session } = control.dataset;
    if (checkPaint !== undefined) {
      window.setSprinterPaint?.(Number(checkPaint));
    } else if (checkChoice !== undefined && step === 1 && draft) {
      const choice = Number(checkChoice);
      draft[0] = { choice, status: choice === tasks[0].correctChoice ? "correct" : "incorrect" };
      markSeen();
      showStep();
      panel.querySelector("#qc-feedback").focus();
    } else if ((checkAction === "continue" || checkAction === "skip-choice") && step === 1 && draft) {
      if (checkAction === "skip-choice") draft[0].status = "skip";
      step += 1;
      markSeen();
      showStep();
    } else if (checkStatus && draft) {
      draft[step - 1].status = checkStatus;
      if (step < tasks.length) {
        step += 1;
        markSeen();
        showStep();
        return;
      }
      result = draft;
      run = crypto.randomUUID();
      window.homework?.keepCheck(result, run);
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
  if (previous || legacy) save();
  updateSummary();
  if (window.practiceStore.role !== "coach" && !seen && !draft && !result && typeof state !== "undefined" && !Object.keys(state.records).length) open(true);
})();
