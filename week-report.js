(() => {
  "use strict";

  const skills = {
    reading: "Reading",
    vocabulary: "Vocabulary",
    grammar: "Grammar",
    comprehension: "Comprehension",
    order: "Sentence order",
    writing: "Writing",
    confidence: "Confidence",
    concentration: "Concentration"
  };
  const trackers = Object.keys(skills).filter((skill) => skill !== "order");
  const supportLevels = ["Independent", "Assisted", "Together"];
  const guidance = {
    reading: ["2-2", "Read one delivery note. Underline the people and places."],
    vocabulary: ["2-3", "Match the three classifiers to real objects, then recall them without the card."],
    grammar: ["2-1", "Do the Learn step together. Ask who is coming before choosing kami or kita."],
    comprehension: ["2-2", "Point to the exact words that name the sender and recipient."],
    order: ["2-2", "Put the start and destination in order, then write the full route."],
    writing: ["2-4", "Write two short ideas, then join them with kerana, supaya or tetapi."],
    confidence: ["2-1", "Let him tell the trip story aloud first, then write it."],
    concentration: ["2-2", "Cover the second note and work through the first one question at a time."]
  };
  const practiceLabels = {
    "2-1": "Road trip to the beach",
    "2-2": "Who sent it? Who gets it?",
    "2-3": "Count the parcels",
    "2-4": "Connect your ideas"
  };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);

  function assess(session, progress) {
    return session.stages.map((stage, stageIndex) => {
      const results = (stage.items || []).map((item, index) => {
        const answer = progress?.answers?.[`${stageIndex}-${index}`];
        const score = item.note && window.verbCup.cleared(item, answer) ? 0 : answer?.score;
        const marked = Number.isInteger(score) && score >= 0 && score <= item.points;
        return { skill: item.skill, points: item.points, score, marked, verb: item.verb };
      });
      const marked = results.filter((result) => result.marked).length;
      return {
        title: stage.title,
        needsCoach: progress?.done?.[stageIndex] && results.some(r => r.skill === "writing" && !r.marked),
        results,
        marked,
        total: results.length,
        complete: results.length > 0 && marked === results.length,
        points: results.reduce((total, result) => total + result.points, 0),
        score: results.reduce((total, result) => total + (result.marked ? result.score : 0), 0)
      };
    });
  }

  function breakdown(assessment) {
    const totals = {};
    assessment.results.forEach(({ skill, score, points }) => {
      if (!points) return;
      const category = totals[skill] ||= { score: 0, points: 0 };
      category.score += score;
      category.points += points;
    });
    return totals;
  }

  function describeScore(assessment) {
    if (!assessment.points) return `${assessment.marked} / ${assessment.total} notes`;
    if (assessment.needsCoach) return "To mark";
    if (assessment.complete) return `${assessment.score} / ${assessment.points}`;
    if (assessment.marked > 0) return `${assessment.marked} of ${assessment.total} marked`;
    return "Pending";
  }

  function podium(reports) {
    let clears = 0, total = 0, first = 0, tries = 0, pending = 0;
    reports.forEach(({session, progress}) => {
      const race = window.raceCount(session, progress);
      clears += race.count;
      total += race.total;
      session.stages.forEach((stage, j) => stage.items.forEach((q, k) => {
        const a = progress?.answers?.[j + "-" + k];
        if ((q.tiles || q.choices) && Number.isInteger(a?.score)) {
          tries++;
          first += a.score;
        } else if (!q.note && a?.attempted && a.ok !== false && !Number.isInteger(a.score)) pending++;
      }));
    });
    const essay = reports[3].progress?.answers?.["3-0"];
    return `<section class="wr-panel wr-paper">
      <h3>Verb Cup · ${clears} / ${total} done</h3>
      <p>First try · ${first} / ${tries} correct on choices and sentence builds</p>
      <p>Karangan · ${Number.isInteger(essay?.score) ? essay.score + " / 4" : essay?.attempted && essay.ok !== false ? "Awaiting coach" : "Pending"} · ${pending} written answers to mark</p>
    </section>`;
  }

  function sessionCard(report, index) {
    const { session, label, progress, assessments } = report;
    const markStage = assessments.findIndex(stage => stage.needsCoach);
    const observed = trackers.filter(skill => supportLevels.includes(progress?.observations?.[skill]));
    const status = progress?.complete ? "Complete" : progress ? "In progress" : "Pending";
    const current = progress && !progress.complete ? session.stages[progress.stage]?.title : "";
    return `<article class="wr-panel wr-session" aria-labelledby="wr-session-${index}">
      <p class="wr-session-meta">Session ${index + 1} · ${safe(label)} · ${status}</p>
      <h3 id="wr-session-${index}">${safe(session.title)}</h3>
      ${current ? `<p class="wr-session-meta">Current step · ${safe(current)}</p>` : ""}
      <dl class="wr-marks">${assessments.map((stage) =>
        `<div><dt>${stage.title}</dt><dd>${describeScore(stage)}</dd></div>`).join("")}</dl>
      ${observed.length ? `<dl class="wr-trackers">${observed.map(skill =>
        `<div><dt>${skills[skill]}</dt><dd>${progress.observations[skill]}</dd></div>`).join("")}</dl>` : ""}
      ${progress?.note ? `<p class="wr-note"><strong>Coach note</strong> ${safe(progress.note)}</p>` : ""}
      ${markStage >= 0 ? `<button type="button" class="button button-primary" data-wr-session="1-${index + 1}" data-wr-mark="${markStage}">Mark writing · ${assessments[markStage].title} →</button>` : ""}
      <button type="button" class="button button-outline" data-wr-session="1-${index + 1}" aria-label="Open session ${index + 1}, ${safe(session.title)}">Open session <span aria-hidden="true">→</span></button>
    </article>`;
  }

  function weekTwoPlan(reports) {
    const latestScores = {};
    const latestSupport = {};

    const reviewWords = new Set();
    reports.forEach(({ assessments, progress }, index) => {
      assessments.flatMap(stage => stage.results).forEach(({verb, score}) => {
        if (verb && score === 0) reviewWords.add(verb);
      });
      assessments.filter((stage) => stage.complete && stage.title !== "Teach").forEach((stage) => {
        Object.entries(breakdown(stage)).forEach(([skill, marks]) => {
          latestScores[skill] = { ...marks, stage: stage.title, session: index + 1 };
        });
      });
      trackers.forEach((skill) => {
        const level = progress?.observations?.[skill];
        if (supportLevels.includes(level)) latestSupport[skill] = { level, session: index + 1 };
      });
      if (Array.isArray(progress?.reviewWords)) {
        progress.reviewWords.forEach((word) => {
          if (typeof word === "string" && word.trim()) reviewWords.add(word.trim());
        });
      }
    });
    const suggestions = Object.entries(guidance).flatMap(([skill, [target, action]]) => {
      const score = latestScores[skill];
      const support = latestSupport[skill];
      const reasons = [];
      if (score && score.score < score.points) {
        reasons.push(`Session ${score.session} ${score.stage} · ${score.score}/${score.points}`);
      }
      if (support && support.level !== "Independent") reasons.push(`Session ${support.session} · ${support.level}`);
      if (!reasons.length) return [];
      return `<li>
        <strong>${skills[skill]}</strong>
        <p class="wr-evidence">${reasons.join(" · ")}</p>
        <p>${action}</p>
        <button type="button" class="button button-outline" data-wr-session="${target}">${practiceLabels[target]} <span aria-hidden="true">→</span></button>
      </li>`;
    });
    const evidence = Object.keys(latestScores).length || Object.keys(latestSupport).length;
    return `<section class="wr-panel wr-planner" aria-labelledby="wr-plan-title">
      <h3 id="wr-plan-title" tabindex="-1">Plan Week 2</h3>
      ${reviewWords.size ? `<p>Review words <strong lang="ms" translate="no" class="notranslate">${Array.from(reviewWords, safe).join(" · ")}</strong></p>` : ""}
      ${suggestions.length ? `<ul>${suggestions.join("")}</ul>` : `
        <p>${evidence ? "The recorded marks and support notes suggest no specific skills to revisit yet." : "Mark a check or record support to get practice suggestions."}</p>
        <button type="button" class="button button-outline" data-wr-session="2-1">Open Week 2 practice <span aria-hidden="true">→</span></button>`}
    </section>`;
  }

  window.showWeekOneReport = ({ sessions, labels, readProgress, openSession, returnFocus }) => {
    if (document.getElementById("week-report-dialog")?.open) return;
    const reports = sessions.map((session, index) => {
      const progress = readProgress(index);
      return { session, progress, label: labels[index], assessments: assess(session, progress) };
    });
    const complete = reports.filter(({ progress }) => progress?.complete === true).length;
    const dialog = document.createElement("dialog");
    dialog.id = "week-report-dialog";
    dialog.setAttribute("aria-labelledby", "week-report-title");
    dialog.innerHTML = `
      <header class="wr-header">
        <div><h2 id="week-report-title">Week 1 report</h2><p>${complete} / ${reports.length} sessions complete</p></div>
        <div class="wr-header-actions">
          <button type="button" class="button button-outline" data-wr-plan>Plan Week 2</button>
          <button type="button" class="button button-outline" data-wr-close autofocus>Close</button>
        </div>
      </header>
      ${podium(reports)}
      <div class="wr-sessions">${reports.map(sessionCard).join("")}</div>
      ${weekTwoPlan(reports)}`;
    let destination, markStage;
    dialog.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button?.dataset.wrSession) {
        destination = button.dataset.wrSession;
        markStage = Number(button.dataset.wrMark);
        dialog.close();
      } else if (button?.hasAttribute("data-wr-close")) dialog.close();
      else if (button?.hasAttribute("data-wr-plan")) {
        const title = dialog.querySelector("#wr-plan-title");
        title.focus({ preventScroll: true });
        title.scrollIntoView({ block: "start" });
      }
    });
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (destination) openSession(destination, markStage);
      else returnFocus?.focus();
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
  };
})();
