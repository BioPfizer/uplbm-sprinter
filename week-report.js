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
    reading: ["2-2", "Read one delivery note aloud. Underline the people and places."],
    vocabulary: ["2-3", "Match the three classifiers to real objects, then recall them without the card."],
    grammar: ["2-1", "Act out who is included before choosing kami or kita."],
    comprehension: ["2-2", "Point to the exact words that name the sender and recipient."],
    order: ["2-2", "Put the start and destination in order, then say the full route."],
    writing: ["2-4", "Say two short ideas, then join them with kerana, supaya or tetapi."],
    confidence: ["2-1", "Rehearse one delivery together, then let the learner lead the next one."],
    concentration: ["2-2", "Cover the second note and work through the first one question at a time."]
  };
  const practiceLabels = {
    "2-1": "Kami or kita?",
    "2-2": "Who sent it? Who gets it?",
    "2-3": "Count the parcels",
    "2-4": "Connect your ideas"
  };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);

  function assess(session, progress) {
    return session.stages.flatMap((stage, stageIndex) => {
      if (!["Test", "Verify", "Retest"].includes(stage.title)) return [];
      const results = (stage.items || []).map((item, index) => {
        const score = progress?.answers?.[`${stageIndex}-${index}`]?.score;
        const marked = Number.isInteger(score) && score >= 0 && score <= item.points;
        return { skill: item.skill, points: item.points, score, marked };
      });
      const marked = results.filter((result) => result.marked).length;
      return {
        title: stage.title,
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
      const category = totals[skill] ||= { score: 0, points: 0 };
      category.score += score;
      category.points += points;
    });
    return totals;
  }

  function describeScore(assessment) {
    if (assessment.complete) return `${assessment.score} / ${assessment.points}`;
    if (assessment.marked > 0) return `${assessment.marked} of ${assessment.total} marked`;
    return "Pending";
  }

  function paper(assessment) {
    if (!assessment) return "";
    let next = "";
    if (assessment.complete) {
      const score = assessment.score;
      if (score >= 16) next = "Progress to Week 2.";
      else if (score >= 12) next = "Target the skills that lost marks.";
      else if (score >= 8) next = "Reinforce the skills that lost marks with guided examples.";
      else next = "Simplify the tasks and practise one skill at a time.";
    }
    return `<section class="wr-panel wr-paper" aria-labelledby="mini-paper-title">
      <h3 id="mini-paper-title">Mini-assessment</h3>
      ${assessment.complete ? `
        <p class="wr-paper-total" data-mini-total>${describeScore(assessment)}</p>
        <dl class="wr-marks">${Object.entries(breakdown(assessment)).map(([skill, result]) => `
          <div><dt>${safe(skills[skill])}</dt><dd>${result.score} / ${result.points}</dd></div>`).join("")}</dl>
        <p>${next}</p>` : `<p data-mini-total>Pending · ${assessment.marked} of ${assessment.total} marked</p>`}
    </section>`;
  }

  function sessionCard(report, index) {
    const { session, date, progress, assessments } = report;
    const status = progress?.complete ? "Complete" : progress ? "In progress" : "Pending";
    const current = progress && !progress.complete ? session.stages[progress.stage]?.title : "";
    return `<article class="wr-panel wr-session" aria-labelledby="wr-session-${index}">
      <p class="wr-session-meta">Session ${index + 1} · ${safe(date)} · ${status}</p>
      <h3 id="wr-session-${index}">${safe(session.title)}</h3>
      ${current ? `<p class="wr-session-meta">Current step · ${safe(current)}</p>` : ""}
      <dl class="wr-marks">${assessments.map((stage) =>
        `<div><dt>${stage.title}</dt><dd>${describeScore(stage)}</dd></div>`).join("")}</dl>
      <dl class="wr-trackers">${trackers.map((skill) => {
        const level = progress?.observations?.[skill];
        return `<div><dt>${skills[skill]}</dt><dd>${supportLevels.includes(level) ? level : "—"}</dd></div>`;
      }).join("")}</dl>
      ${progress?.note ? `<p class="wr-note"><strong>Coach note</strong> ${safe(progress.note)}</p>` : ""}
      <button type="button" class="button button-outline" data-wr-session="1-${index + 1}" aria-label="Open session ${index + 1}, ${safe(session.title)}">Open session <span aria-hidden="true">→</span></button>
    </article>`;
  }

  function weekTwoPlan(reports, miniPaper) {
    const latestScores = {};
    const latestSupport = {};
    const miniScores = miniPaper?.complete ? breakdown(miniPaper) : {};
    const reviewWords = new Set();
    reports.forEach(({ assessments, progress }, index) => {
      assessments.filter((stage) => stage.complete).forEach((stage) => {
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
      const mini = miniScores[skill];
      const reasons = [];
      if (mini && mini.score < mini.points) {
        reasons.push(`Mini-paper · ${mini.score}/${mini.points}`);
        if (score.session === 4 && score.stage !== "Test") {
          reasons.push(`Follow-up ${score.stage} · ${score.score}/${score.points}`);
        }
      } else if (score && score.score < score.points) {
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

  window.showWeekOneReport = ({ sessions, dates, readProgress, openSession, returnFocus }) => {
    if (document.getElementById("week-report-dialog")?.open) return;
    const reports = sessions.map((session, index) => {
      const progress = readProgress(index);
      return { session, progress, date: dates[index], assessments: assess(session, progress) };
    });
    const miniPaper = reports[3]?.assessments.find((stage) => stage.title === "Test");
    const complete = reports.filter(({ progress }) => progress?.complete === true).length;
    const dialog = document.createElement("dialog");
    dialog.id = "week-report-dialog";
    dialog.setAttribute("aria-labelledby", "week-report-title");
    dialog.innerHTML = `
      <header class="wr-header">
        <div><h2 id="week-report-title">Week 1 report</h2><p>15–20 Dec 2026 · ${complete} / ${reports.length} sessions complete</p></div>
        <div class="wr-header-actions">
          <button type="button" class="button button-outline" data-wr-plan>Plan Week 2</button>
          <button type="button" class="button button-outline" data-wr-close autofocus>Close</button>
        </div>
      </header>
      ${paper(miniPaper)}
      <div class="wr-sessions">${reports.map(sessionCard).join("")}</div>
      ${weekTwoPlan(reports, miniPaper)}`;
    let destination;
    dialog.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button?.dataset.wrSession) {
        destination = button.dataset.wrSession;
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
      if (destination) openSession(destination);
      else returnFocus?.focus();
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
  };
})();
