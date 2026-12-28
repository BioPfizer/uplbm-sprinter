"use strict";

(() => {
  const cup = window.verbCup;
  const assessmentStages = ["Test", "Verify", "Retest"];
  const supportLevels = ["Independent", "After a hint", "Together"];
  const observationLevels = ["Independent", "Assisted", "Together"];
  const observations = ["Reading", "Vocabulary", "Grammar", "Comprehension", "Writing", "Confidence", "Concentration"];
  const malay = 'lang="ms" translate="no"';
  const escapeText = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);

  function selectOptions(options, value, placeholder) {
    return `<option value="">${placeholder}</option>${options.map((option) => `
      <option${option === value ? " selected" : ""}>${option}</option>`).join("")}`;
  }

  function hasManualResponse(answer) {
    return Boolean(answer.draft?.trim() || answer.offscreen);
  }

  function renderReference(stage, reviewWords) {
    const illustration = stage.picture ?? (stage.deck ? cup.garage() : "");
    if (!illustration && !stage.passage && !stage.words?.length) return "";
    return `<aside class="w1-reference" aria-label="Reading and clues">
      ${stage.picture ?? ""}
      ${stage.passage ? `<p class="w1-passage notranslate" ${malay}>${escapeText(stage.passage)}</p>` : ""}
      ${stage.picture ? "" : illustration}
      ${stage.words?.length ? `<div class="w1-word-bank">
        <p id="w1-word-label">★ ${stage.meanings ? "Guess first. Then tap a word to check it" : "Tap words to practise again"}</p>
        ${stage.meanings ? '<p class="w1-meaning" data-w1-meaning role="status"></p>' : ""}
        <ul class="w1-words" aria-labelledby="w1-word-label">${stage.words.map((word, number) => `<li>
          <button type="button" class="notranslate" ${malay} data-w1-word="${number}" aria-pressed="${reviewWords.includes(word)}">${escapeText(word)}</button>
        </li>`).join("")}</ul>
      </div>` : ""}
    </aside>`;
  }

  function choiceFeedback(item, answer) {
    if (!Number.isInteger(answer.checkedChoice) || answer.choice !== answer.checkedChoice) return "";
    const inMalay = text => `<span class="notranslate" ${malay}>${escapeText(text)}</span>`;
    if (answer.checkedChoice === item.correct)
      return `<span>✓ ${escapeText(item.why)}</span>${item.example ? "<br>" + inMalay(item.example) : ""}`;
    if (answer.attempts >= 2)
      return `<span class="w1-answer">The answer is “${inMalay(item.choices[item.correct])}”. ${escapeText(item.why)}</span>`;
    return `<span class="w1-retry">Not yet. ${escapeText(item.hint)}</span>${item.clue ? "<br>" + inMalay(item.clue) : ""}`;
  }

  function renderChoices(item, answer) {
    const checked = Number.isInteger(answer.score);
    const choiceChecked = answer.choice === answer.checkedChoice;
    const won = answer.checkedChoice === item.correct;
    const disabled = !Number.isInteger(answer.choice) || choiceChecked;

    return `<fieldset class="choices" aria-labelledby="w1-prompt">
      ${item.choices.map((option, index) => `<label class="choice">
        <input type="radio" name="w1-choice" data-w1-choice value="${index}"
          ${answer.choice === index ? "checked" : ""} ${won ? "disabled" : ""}>
        <b aria-hidden="true">${"ABC"[index]}</b>
        <span class="notranslate" ${malay}>${escapeText(option)}</span>
      </label>`).join("")}
    </fieldset>
    <button type="button" class="button button-outline" data-w1-check ${won ? "hidden" : ""} ${disabled ? "disabled" : ""}>${checked ? "Check again" : "Check"}</button>
    <div class="w1-feedback" data-w1-feedback>${choiceFeedback(item, answer)}</div>
    ${won && answer.attempts === 1 ? '<p class="w1-mark-note">★ First try</p>' : ""}`;
  }

  function renderManual(item, answer, reviewReady, coachOpen) {
    const differs = answer.attempted && (Boolean(answer.offscreen) !== answer.firstOffscreen || (answer.draft ?? "") !== answer.firstDraft);
    return `<div class="w1-manual">
      <label class="w1-visually-hidden" for="w1-draft">Your answer</label>
      <textarea class="notranslate" ${malay} id="w1-draft" maxlength="${item.essay ? 3000 : 800}" data-w1-draft ${item.essay ? "data-essay" : ""} aria-describedby="w1-prompt"></textarea>
      <div class="cup-meter" data-meter>${cup.meter(item, answer)}</div>
      <label class="w1-offscreen"><input type="checkbox" data-w1-offscreen ${answer.offscreen ? "checked" : ""}> Written on paper</label>
      <p class="w1-mark-note" data-nudge role="status">${answer.ok === false ? escapeText(cup.missing(item, answer)) : ""}</p>
      ${answer.attempted ? `<p class="w1-mark-note" data-edit-note>${!hasManualResponse(answer) ? "Add your answer to continue." : "Saved"}</p>` : `<button type="button" class="button button-outline" data-w1-submit ${hasManualResponse(answer) ? "" : "disabled"}>Save answer</button>`}
      ${reviewReady && answer.attempted && !item.note ? `<details class="w1-coach" data-w1-coach ${coachOpen ? "open" : ""}>
        <summary>Coach</summary>
        ${item.model ? `<h4>Sample answer</h4><p class="notranslate" ${malay}>${escapeText(item.model)}</p>` : ""}
        ${item.rubric ? `<h4>Marking guide</h4><p>${escapeText(item.rubric)}</p>` : ""}
        <label class="w1-field">Coach mark
          <select data-w1-score ${hasManualResponse(answer) ? "" : "disabled"}>
            <option value="">Unmarked</option>${Array.from({ length: item.points + 1 }, (_, points) => `<option value="${points}" ${points === answer.score ? "selected" : ""}>${points} / ${item.points}</option>`).join("")}
          </select>
        </label>
        <p class="w1-mark-note" data-w1-mark-note>Mark the current response against the guide. Edits clear the mark.</p>
        ${differs ? `<details class="w1-first-answer"><summary>First answer</summary>
          ${answer.firstDraft ? `<p class="notranslate" ${malay}>${escapeText(answer.firstDraft)}</p>` : ""}
          ${answer.firstOffscreen ? '<p>Written on paper.</p>' : ""}
        </details>` : ""}
      </details>` : ""}
    </div>`;
  }

  window.renderWeekOne = (index, progress, hooks) => {
    const session = hooks.session ?? window.WEEK_ONE?.[index];
    const screen = document.getElementById("session-screen");
    if (!session || !screen) return;

    progress.stage = session.stages[progress.stage] ? Number(progress.stage) : 0;
    progress.answers ??= {};
    progress.done ??= session.stages.map(() => false);
    progress.observations ??= {};
    progress.checkpoint ??= {};
    progress.items ??= {};
    progress.reviewWords ??= [];
    progress.complete = progress.complete === true;

    screen.innerHTML = `<div class="week-one-player">
      <header class="session-header w1-header">
        <div>
          <p class="eyebrow">Week ${hooks.week ?? 1} · Session ${index + 1}</p>
          <h1 id="session-title" tabindex="-1">${escapeText(session.title)}</h1>
          <p class="w1-goal">${escapeText(session.goal)}</p>
          ${progress.complete ? '<p class="finished-note">Session complete</p>' : ""}
        </div>
        ${hooks.legacy ? '<button type="button" class="button button-outline" data-w1-legacy>Earlier work</button>' : ""}
      </header>
      <nav class="stage-picker w1-steps" aria-label="Session steps" data-w1-steps></nav>
      ${cup.track(index)}
      <div data-w1-stage-body></div>
      ${cup.previous(index, hooks.previous)}
      <p class="w1-visually-hidden" role="status" data-w1-status></p>
    </div>`;

    const player = screen.firstElementChild;
    const field = (selector) => player.querySelector(selector);
    const step = () => session.stages[progress.stage];
    const itemIndex = () => progress.items[progress.stage] ?? 0;
    const currentItem = () => window.itemFor(step().items[itemIndex()], progress.answers[`${progress.stage}-${itemIndex()}`]);
    const keyAt = (position) => `${progress.stage}-${position}`;
    const currentAnswer = () => progress.answers[keyAt(itemIndex())] ??= {};
    const readAnswer = (position) => progress.answers[keyAt(position)] ?? {};
    const attempted = (item, position) => cup.cleared(item, readAnswer(position));
    const attemptsComplete = () => step().items.every(attempted);
    const reviewReady = () => !assessmentStages.includes(step().title) || attemptsComplete();
    const needsMark = (item, position) => !item.note && attempted(item, position) && !Number.isInteger(readAnswer(position).score);
    const firstOpen = () => session.stages.findIndex((_, number) => !progress.done[number]);
    const announce = (message) => { field("[data-w1-status]").textContent = message; };

    function renderSteps() {
      const { count, total, label } = window.raceCount(session, progress);
      field(".ride-line").style.setProperty("--distance", count / total);
      player.querySelectorAll(".ride-bulb").forEach((bulb, number) => bulb.classList.toggle("lit", (number + 1) / 4 <= count / total));
      field(".cup-hud output").textContent = (count === total ? "⭐ " : "") + label;
      field(".cup-xp").textContent = count * 10 + " XP";
      const open = firstOpen();
      field("[data-w1-steps]").style.setProperty("--n", session.stages.length);
      field("[data-w1-steps]").style.setProperty("--i", progress.stage);
      field("[data-w1-steps]").innerHTML = session.stages.map((stage, number) => `
        <button type="button" data-w1-stage="${number}" ${number === progress.stage ? 'aria-current="step"' : ""}
          ${open !== -1 && number > open ? "disabled" : ""} ${progress.done[number] ? 'data-w1-done' : ""}>
          <span class="stage-number" aria-hidden="true">${progress.done[number] ? "✓" : number + 1}</span>
          <span><strong>${escapeText(stage.title)}</strong><small>${escapeText(stage.minutes)} min</small></span>
          ${progress.done[number] ? '<span class="w1-visually-hidden"> complete</span>' : ""}
        </button>`).join("");
    }

    function renderActivity() {
      const activity = field("[data-w1-activity]");
      const item = currentItem();
      if (!item) {
        activity.innerHTML = "";
        return;
      }
      const coachOpen = field("[data-w1-coach]")?.open ?? false;
      const position = itemIndex();
      const answer = readAnswer(position);
      // A choice picked on the old wording but never checked must not move to a new word.
      if (step().items[position].was && !answer.rev && item === step().items[position]) delete answer.choice;
      const firstUnanswered = step().items.findIndex((question, number) => !attempted(question, number));
      const ready = reviewReady();
      const unmarked = ready ? step().items.filter(needsMark).length : 0;
      activity.innerHTML = `
        <div class="w1-item-toolbar">
          <nav class="w1-items" aria-label="Questions" ${step().items.length === 1 ? "hidden" : ""}>
            ${step().items.map((question, number) => {
              const pending = ready && needsMark(question, number);
              return `<button type="button" data-w1-item="${number}"
                aria-label="Question ${number + 1}${pending ? ", needs a coach mark" : attempted(question, number) ? ", answered" : ""}"
                ${position === number ? 'aria-current="step"' : ""} ${attempted(question, number) ? 'data-w1-done' : ""}
                ${pending ? 'data-w1-review' : ""}
                ${firstUnanswered !== -1 && number > firstUnanswered && !attempted(question, number) ? "disabled" : ""}>${number + 1}</button>`;
            }).join("")}
          </nav>
          <button type="button" class="button button-outline w1-mark-answers" data-w1-mark-answers ${unmarked ? "" : "hidden"}>Mark answers <span data-w1-mark-count>${unmarked}</span></button>
        </div>
        <div class="w1-question-heading">
          <p class="w1-question-number">${escapeText(step().title)} · ${position + 1} / ${step().items.length}</p>
          <p class="cup-reward">${attempted(item, position) ? "✓ " : ""}+10 XP</p>
        </div>
        <h3 class="bm-prompt notranslate" ${malay} id="w1-prompt" tabindex="-1">${escapeText(item.prompt)}</h3>
        ${item.en ? `<details class="w1-english"><summary>In English</summary><p>${escapeText(item.en)}</p></details>` : ""}
        ${item.root ? `<strong class="cup-root" ${malay}>${item.root} → ?</strong>` : ""}
        ${item.tiles ? '<div data-tiles></div>' : item.choices ? renderChoices(item, answer) : renderManual(item, answer, ready, coachOpen)}
        ${Number.isInteger(item.checkpoint) ? `<label class="w1-field w1-checkpoint">Support <small>Optional</small>
          <select data-w1-checkpoint>${selectOptions(supportLevels, progress.checkpoint[item.checkpoint], "Choose if observed")}</select>
        </label>` : ""}`;
      if (item.tiles) window.sentenceGrid(field("[data-tiles]"), item.tiles, currentAnswer(), checked => {
        if (checked) saveAttempt(attempted(item, position) ? "Sentence complete!" : "Not yet.");
        else hooks.save();
      }, item.hint);
      const draft = field("[data-w1-draft]");
      if (draft) draft.value = answer.draft ?? "";
    }

    function renderObservations() {
      if (progress.stage !== session.stages.length - 1) return "";
      return `<details class="w1-observations">
        <summary>Observations</summary>
        <div class="w1-observation-grid">
          ${observations.map((label) => {
            const key = label.toLowerCase();
            return `<label class="w1-field">${label}
              <select data-w1-observation="${key}">${selectOptions(observationLevels, progress.observations[key], "Choose if observed")}</select>
            </label>`;
          }).join("")}
        </div>
        <label class="w1-field w1-note">Note
          <textarea data-w1-note></textarea>
        </label>
      </details>`;
    }

    function renderNavigation() {
      const lastStage = progress.stage === session.stages.length - 1;
      const lastItem = itemIndex() >= step().items.length - 1;
      const teaching = step().items.length === 0;
      const showFinish = lastStage && lastItem;
      const disabled = !teaching && (lastItem ? !attemptsComplete() : !attempted(currentItem(), itemIndex()));
      field("[data-w1-navigation]").innerHTML = `
        ${progress.stage > 0 || itemIndex() > 0 ? '<button type="button" class="button button-outline" data-w1-back><span aria-hidden="true">←</span> Back</button>' : ""}
        ${showFinish ? `<button type="button" class="button button-primary" data-w1-finish
          ${!progress.complete && firstOpen() !== -1 ? "disabled" : ""}>${progress.complete ? "Back to practice plan" : "Finish session"} <span aria-hidden="true">✓</span></button>`
          : `<button type="button" class="button button-primary" data-w1-next ${disabled ? "disabled" : ""}>
            ${!lastItem ? "Next" : escapeText(session.stages[progress.stage + 1].title)} <span aria-hidden="true">→</span></button>`}`;
    }

    function renderStage() {
      const stage = step();
      const reference = stage.plan ? cup.notes(progress, stage.plan, session) : renderReference(stage, progress.reviewWords);
      const teaching = stage.items.length === 0;
      field("[data-w1-stage-body]").innerHTML = `<section class="stage w1-stage${teaching ? " w1-stage-teach" : ""}" aria-labelledby="stage-title">
        <div class="w1-stage-header">
          <h2 class="w1-visually-hidden" id="stage-title" tabindex="-1">${escapeText(stage.title)}</h2>
          ${stage.coach && window.practiceStore.role === "coach" ? `<details class="stage-coach w1-stage-coach">
            <summary>Coach</summary><p>${escapeText(stage.coach)}</p>
          </details>` : ""}
        </div>
        <div class="w1-stage-grid${reference ? " w1-with-reference" : ""}">
          ${reference}
          <div class="w1-work">
            <div data-w1-activity></div>
            ${renderObservations()}
            <div class="stage-navigation w1-navigation" data-w1-navigation></div>
          </div>
        </div>
      </section>`;
      const note = field("[data-w1-note]");
      if (note) note.value = progress.note ?? "";
      renderSteps();
      renderActivity();
      renderNavigation();
    }

    function goToStage(number, back = false) {
      progress.stage = number;
      if (back) progress.items[number] = Math.max(0, step().items.length - 1);
      renderStage();
      hooks.save();
      field("#stage-title").focus();
    }

    function goToItem(number) {
      progress.items[progress.stage] = number;
      field("[data-w1-coach]")?.removeAttribute("open");
      renderActivity();
      renderNavigation();
      hooks.save();
      field("#w1-prompt").focus();
    }

    function saveAttempt(message) {
      if (attempted(currentItem(), itemIndex())) {
        const badge = field(".cup-xp");
        badge.classList.remove("boost");
        void badge.offsetWidth;
        badge.classList.add("boost");
      }
      if (attemptsComplete()) progress.done[progress.stage] = true;
      renderSteps();
      renderActivity();
      renderNavigation();
      hooks.save();
      announce(message);
      (field("[data-w1-next]:enabled, [data-w1-finish]:enabled") ?? field("#w1-prompt"))?.focus({ preventScroll: true });
    }

    function updateMarkIndicators() {
      const markAnswers = field("[data-w1-mark-answers]");
      const unmarked = reviewReady() ? step().items.filter(needsMark).length : 0;
      if (markAnswers) {
        markAnswers.hidden = unmarked === 0;
        field("[data-w1-mark-count]").textContent = unmarked;
      }
      const position = itemIndex();
      const itemButton = field(`[data-w1-item="${position}"]`);
      const answered = Boolean(attempted(currentItem(), position));
      const pending = reviewReady() && needsMark(currentItem(), position);
      itemButton.toggleAttribute("data-w1-done", answered);
      itemButton.toggleAttribute("data-w1-review", pending);
      itemButton.setAttribute("aria-label", `Question ${position + 1}${pending ? ", needs a coach mark" : answered ? ", answered" : ""}`);
    }

    function changeManual(fieldChanged) {
      const answer = currentAnswer();
      const property = fieldChanged.hasAttribute("data-w1-draft") ? "draft" : "offscreen";
      const value = property === "draft" ? fieldChanged.value : fieldChanged.checked;
      if (answer[property] === value) return;
      answer[property] = value;
      field("[data-meter]").innerHTML = cup.meter(currentItem(), answer);
      const editNote = field("[data-edit-note]");
      if (editNote) editNote.textContent = hasManualResponse(answer) ? "Edits saved." : "Add your answer to continue.";
      const submit = field("[data-w1-submit]");
      const score = field("[data-w1-score]");
      if (submit) submit.disabled = !hasManualResponse(answer);
      if (score) score.disabled = !hasManualResponse(answer);
      if (answer.attempted) answer.ok = cup.enough(currentItem(), answer);
      field("[data-nudge]").textContent = answer.attempted && !answer.ok ? cup.missing(currentItem(), answer) : "";
      if (Number.isInteger(answer.score)) {
        delete answer.score;
        if (score) score.value = "";
        const markNote = field("[data-w1-mark-note]");
        if (markNote) markNote.textContent = "Response edited. Mark the updated response against the guide.";
        announce("Response edited. Coach mark cleared.");
      }
      if (answer.attempted) {
        const done = attemptsComplete();
        // A finished session stays finished while there is still something written.
        if (done || !progress.complete || !hasManualResponse(answer)) {
          progress.done[progress.stage] = done;
          if (!done) progress.complete = false;
        }
        renderSteps();
        renderNavigation();
      }
      updateMarkIndicators();
      hooks.save();
    }

    player.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button || button.disabled) return;
      if (button.hasAttribute("data-w1-legacy")) hooks.legacy();
      else if (button.hasAttribute("data-w1-stage")) goToStage(Number(button.dataset.w1Stage));
      else if (button.hasAttribute("data-w1-item")) goToItem(Number(button.dataset.w1Item));
      else if (button.hasAttribute("data-w1-word")) {
        const word = step().words[Number(button.dataset.w1Word)];
        const selected = !progress.reviewWords.includes(word);
        if (selected) progress.reviewWords.push(word);
        else progress.reviewWords = progress.reviewWords.filter((saved) => saved !== word);
        button.setAttribute("aria-pressed", String(selected));
        const meaning = step().meanings?.[word];
        if (meaning) field("[data-w1-meaning]").innerHTML = selected ? `<b class="notranslate" ${malay}>${escapeText(word)}</b> = ${escapeText(meaning)}` : "";
        hooks.save();
      }
      else if (button.hasAttribute("data-w1-mark-answers")) {
        const firstUnmarked = step().items.findIndex(needsMark);
        if (firstUnmarked !== -1) {
          goToItem(firstUnmarked);
          field("[data-w1-coach]").open = true;
          field("[data-w1-score]").focus();
        }
      }
      else if (button.hasAttribute("data-w1-back")) {
        if (itemIndex() > 0) goToItem(itemIndex() - 1);
        else goToStage(progress.stage - 1, true);
      } else if (button.hasAttribute("data-w1-next")) {
        if (itemIndex() < step().items.length - 1) goToItem(itemIndex() + 1);
        else {
          if (!step().items.length) progress.done[progress.stage] = true;
          goToStage(progress.stage + 1);
        }
      } else if (button.hasAttribute("data-w1-check")) {
        const item = currentItem();
        const answer = currentAnswer();
        if (!Number.isInteger(answer.choice)) return;
        const correct = answer.choice === item.correct;
        // Older records have a first score but no reliable retry count.
        if (!Number.isInteger(answer.score)) answer.attempts = 0;
        if (Number.isInteger(answer.attempts)) answer.attempts++;
        if (!Number.isInteger(answer.score)) {
          answer.firstChoice = answer.choice;
          answer.score = correct ? item.points : 0;
        }
        answer.checkedChoice = answer.choice;
        saveAttempt(correct ? "Correct." : "Not yet.");
      } else if (button.hasAttribute("data-w1-submit")) {
        const answer = currentAnswer();
        if (!hasManualResponse(answer)) return;
        if (!cup.enough(currentItem(), answer)) {
          field("[data-nudge]").textContent = cup.missing(currentItem(), answer);
          hooks.save();
          return;
        }
        answer.attempted = true;
        answer.ok = true;
        answer.firstDraft = answer.draft ?? "";
        answer.firstOffscreen = Boolean(answer.offscreen);
        saveAttempt("Answer saved.");
      } else if (button.hasAttribute("data-w1-finish") && firstOpen() === -1) {
        progress.complete = true;
        hooks.save();
        hooks.finish();
      }
    });

    player.addEventListener("input", (event) => {
      const input = event.target;
      if (input.hasAttribute("data-w1-draft")) changeManual(input);
      else if (input.hasAttribute("data-w1-note")) {
        progress.note = input.value;
        hooks.save();
      }
    });

    player.addEventListener("change", (event) => {
      const input = event.target;
      if (input.hasAttribute("data-w1-offscreen")) {
        changeManual(input);
        return;
      }
      if (input.hasAttribute("data-w1-choice")) {
        const answer = currentAnswer();
        answer.choice = Number(input.value);
        const item = currentItem();
        if (item.rev && item === step().items[itemIndex()]) answer.rev = item.rev;
        field("[data-w1-check]").disabled = answer.choice === answer.checkedChoice;
        field("[data-w1-feedback]").innerHTML = choiceFeedback(item, answer);
      } else if (input.hasAttribute("data-w1-score")) {
        const answer = currentAnswer();
        if (input.value === "") delete answer.score;
        else answer.score = Number(input.value);
        announce("Coach mark updated.");
        updateMarkIndicators();
      } else if (input.hasAttribute("data-w1-checkpoint")) {
        const key = currentItem().checkpoint;
        if (input.value) progress.checkpoint[key] = input.value;
        else delete progress.checkpoint[key];
      } else if (input.hasAttribute("data-w1-observation")) {
        const key = input.dataset.w1Observation;
        if (input.value) progress.observations[key] = input.value;
        else delete progress.observations[key];
      } else return;
      hooks.save();
    });

    renderStage();
  };
})();
