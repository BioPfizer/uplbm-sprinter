"use strict";

const find = (id) => document.getElementById(id);
const game = document.querySelector(".game");
const track = document.querySelector(".track");
const bays = Array.from(document.querySelectorAll(".bay"));
const laneChoices = document.querySelector(".bay-grid");
const steps = Array.from(document.querySelectorAll(".progress li"));
const panels = {
  steer: find("steer-panel"),
  build: find("build-panel"),
  why: find("why-panel"),
  review: find("review-panel"),
  complete: find("finish-panel")
};
const raceStatus = find("race-status");
const radio = find("radio");
const answer = find("answer");
const retryFeedback = find("retry-feedback");
const answerFeedback = find("answer-feedback");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const rounds = [
  {
    clue: "Lorong manakah yang mempunyai dua tayar ganti?",
    lanes: ["2 tayar", "3 tayar", "1 tayar"], tyres: [2,3,1], target: 0,
    tiles: ["Saya memilih", "lorong itu", "kerana", "ada dua tayar ganti", "di situ."],
    prompt: "Mengapakah kamu memilih lorong itu?", hint: "Saya memilih lorong itu kerana …",
    model: "Saya memilih lorong itu kerana lorong itu mempunyai dua tayar ganti."
  },
  {
    clue: "Cermin kereta basah. Pilih kain untuk mengelap cermin.",
    lanes: ["berus", "baldi", "kain"], icons: ["🪥","🪣",""], target: 2,
    tiles: ["Siti", "mengambil", "sehelai kain", "dari dalam kereta."],
    prompt: "Apakah yang kamu lakukan dengan kain itu?", hint: "Saya mengelap …",
    model: "Saya mengelap cermin yang basah dengan kain."
  },
  {
    clue: "Kereta berlumpur. Pilih span untuk mencuci kereta.",
    lanes: ["skru", "span", "tayar"], icons: ["🔩","🧽","🛞"], target: 1,
    tiles: ["Amir", "menggunakan", "span", "untuk mencuci kereta."],
    prompt: "Mengapakah kamu mencuci kereta itu?", hint: "Saya mencuci kereta itu kerana …",
    model: "Saya mencuci kereta itu kerana kereta itu berlumpur."
  },
  {
    clue: "Di manakah kamu boleh menyimpan skru kecil supaya skru itu tidak hilang?",
    lanes: ["di atas jalan", "di dalam bekas", "di bawah kereta"], icons: ["🛣️","📦","🏎️"], target: 1,
    tiles: ["Kami", "membantu", "mekanik", "mengumpulkan skru."],
    prompt: "Mengapakah kamu menyimpan skru di dalam bekas? Gunakan “supaya”.",
    hint: "Saya menyimpan skru di dalam bekas supaya …",
    model: "Saya menyimpan skru di dalam bekas supaya skru itu tidak hilang."
  }
];
const laneCenters = ["17.5%", "50%", "82.5%"];
let roundIndex = 0;
let round = rounds[roundIndex];
let phase = "mission";
let moving = false;
let selectedLane = null;
let usedGuide = false;
let sentReport = false;
let laneAttempts = [];

let puzzle = {};
let stops = [];
const pitKey = "bm-sprinter.pit-lane.verb-cup.v1";
function savePit() {
  find("pit-score").textContent = stops.length + " / " + rounds.length + " stops";
  try {
    window.practiceStore.setItem(pitKey, JSON.stringify({ roundIndex, phase, puzzle, stops,
      laneAttempts, selectedLane, usedGuide, draft: answer.value, sentReport }));
    window.dispatchEvent(new Event("sprintersave"));
  } catch {
    find("pit-score").textContent = "Storage full · Keep this tab open";
  }
}

function buildSentence() {
  const render = () => {
    find("to-report").hidden = puzzle.checkedBuild !== round.tiles.join(" ");
    savePit();
  };
  showPhase("build", find("build-title"));
  window.sentenceGrid(find("pit-tiles"), round.tiles, puzzle, render);
  render();
}

function showPhase(next, heading) {
  phase = next;
  game.dataset.phase = next;
  find("mission-copy").hidden = next !== "mission";
  find("clue-copy").hidden = next !== "steer";
  Object.entries(panels).forEach(([name, panel]) => {
    panel.hidden = name !== next;
  });

  const currentStep = { mission: -1, steer: 0, build: 1, why: 2, review: 2, complete: 2 }[next];
  steps.forEach((step, index) => {
    step.classList.toggle("passed", index < currentStep || next === "complete");
    if (index === currentStep) step.setAttribute("aria-current", "step");
    else step.removeAttribute("aria-current");
  });

  if (heading) heading.focus();
}

function report(message, announcement = message) {
  find("track-message").textContent = message;
  raceStatus.textContent = announcement;
}

function positionCar(x, y) {
  track.style.setProperty("--car-x", x);
  track.style.setProperty("--car-y", y);
}

function setSteeringAvailability(available, removeFromTabOrder = false) {
  bays.forEach((bay) => {
    bay.setAttribute("aria-disabled", String(!available));
    bay.tabIndex = removeFromTabOrder ? -1 : 0;
  });
  find("auto-steer").disabled = !available;
}

function startRound(saved) {
  round = rounds[roundIndex];
  puzzle = saved?.puzzle || {};
  selectedLane = null;
  laneAttempts = saved?.laneAttempts || [];
  usedGuide = false;
  sentReport = false;
  moving = false;
  answer.value = saved?.draft || "";
  retryFeedback.hidden = true;
  answerFeedback.hidden = true;
  radio.open = false;
  find("why-help").open = false;
  find("lane-question").textContent = round.clue;
  find("why-question").textContent = round.prompt;
  find("pit-hint").textContent = round.hint;

  bays.forEach((bay, index) => {
    const rack = bay.querySelector(".rack");
    rack.replaceChildren();
    for (let n = 0; n < (round.tyres?.[index] || 1); n++) {
      const icon = document.createElement("span");
      icon.className = round.tyres ? "tyre" : "tool";
      icon.textContent = round.icons?.[index] || "";
      if (round.lanes[index] === "kain") {
        icon.innerHTML = `<svg width="51" height="42" viewBox="0 0 64 50">
          <path fill="#678dc1" d="M7 18L49 8l11 28-42 11-13-8Z"/>
          <path fill="#acd6ff" d="M6 12L45 2l14 26-41 12L5 35Z"/>
          <path fill="#5485aa" d="M6 12l13 21-1 7L5 35z"/>
          <path stroke="#fff" stroke-width="2" fill="none" d="M11 12l12 20 33-9M18 39l41-11"/>
        </svg>`;
      }
      rack.append(icon);
    }
    const label = bay.querySelector(".count");
    label.lang = "ms";
    label.translate = false;
    label.textContent = round.lanes[index];
    bay.setAttribute("aria-label", `Choose lane ${index + 1}, ${round.lanes[index]}`);
    delete bay.dataset.outcome;
  });
  laneChoices.inert = false;
  laneChoices.removeAttribute("aria-hidden");
  setSteeringAvailability(true);
  track.dataset.state = "reset";
  positionCar("50%", "79%");
  // Apply the starting position while the car's transition is disabled.
  track.querySelector(".rig").getBoundingClientRect();
  track.dataset.state = "start";
  showPhase("steer", find("lane-question"));
  report("Ready to steer", "");
  if (saved && saved.phase !== "steer" && saved.selectedLane === round.target) {
    selectedLane = saved.selectedLane;
    usedGuide = saved.usedGuide;
    setSteeringAvailability(false, true);
    laneChoices.inert = true;
    laneChoices.setAttribute("aria-hidden", "true");
    bays[selectedLane].dataset.outcome = "correct";
    track.dataset.state = "pit";
    positionCar(laneCenters[selectedLane], "54%");
    report("Stopped in lane " + (selectedLane + 1));
    find("report-title").textContent = "Lane " + (selectedLane + 1) + " reached";
    if (saved.phase === "build") buildSentence();
    else if (saved.phase === "why") showPhase("why", find("report-title"));
    else if (saved.phase === "review") showReview(saved.sentReport ? answer.value.trim() : "", true);
    else if (saved.phase === "complete") {
      sentReport = saved.sentReport;
      finishStop();
    }
  }
  savePit();
}

function afterDrive(callback, milliseconds) {
  if (reducedMotion.matches) callback();
  else window.setTimeout(callback, milliseconds);
}

function steer(index, assisted = false) {
  if (phase !== "steer" || moving) return;

  moving = true;
  setSteeringAvailability(false);
  bays.forEach((bay) => delete bay.dataset.outcome);
  const correct = index === round.target;
  const lane = index + 1;
  if (!assisted) laneAttempts.push(lane);
  bays[index].dataset.outcome = correct ? "correct" : "wrong";
  positionCar(laneCenters[index], "54%");

  if (correct) {
    usedGuide = assisted;
    selectedLane = index;
    retryFeedback.hidden = true;
    track.dataset.state = "approach";
    report(`Entering lane ${lane}`);
    afterDrive(() => {
      track.dataset.state = "pit";
      setSteeringAvailability(false, true);
      find("report-title").textContent = assisted ? `Crew guided you into lane ${lane}` : `Lane ${lane} was the match`;
      buildSentence();
      laneChoices.inert = true;
      laneChoices.setAttribute("aria-hidden", "true");
      report(`Stopped in lane ${lane}`, "");
    }, 380);
    return;
  }

  savePit();
  track.dataset.state = "wrong";
  const message = `Lane ${lane} didn’t match. Read the clue and try another lane.`;
  retryFeedback.textContent = message;
  retryFeedback.hidden = false;
  report("Ready to retry", message);

  afterDrive(() => {
    track.dataset.state = "retry";
    positionCar("50%", "79%");
    moving = false;
    setSteeringAvailability(true);
  }, 380);
}

function showReview(response, restoring = false) {
  if (!restoring && phase !== "why") return;
  sentReport = Boolean(response);
  find("review-title").textContent = sentReport ? "Report received" : "Here’s a crew example";
  find("answer-review").hidden = !response;
  find("submitted-answer").textContent = response;
  find("example-answer").textContent = round.model;
  find("review-guidance").textContent = sentReport
    ? "Compare your report with the crew’s example. Then send car 12 back out."
    : "Read how the crew describes what was in the lane. Then send car 12 back out.";
  if (!restoring) window.homework?.recordGame("pit-lane", [
    { question: round.clue, choices: round.lanes, first: laneAttempts[0], answer: selectedLane + 1,
      correct: selectedLane + 1, attempts: laneAttempts.length, support: usedGuide ? "guided" : "independent" },
    { question: "Susun frasa.", first: puzzle.firstBuild, answer: puzzle.checkedBuild, correct: round.tiles.join(" "),
      score: puzzle.score, points: 1, attempts: puzzle.attempts, skill: "order" },
    { question: find("why-question").textContent, answer: response, example: find("example-answer").textContent,
      support: response ? "written" : "example only" }
  ]);
  showPhase("review", find("review-title"));
  report("Ready to rejoin the race");
  savePit();
}

bays.forEach((bay, index) => bay.addEventListener("click", () => steer(index)));
find("start-pit-stop").addEventListener("click", () => {
  if (phase === "mission") startRound();
});
find("auto-steer").addEventListener("click", () => steer(round.target, true));
find("to-report").addEventListener("click", () => {
  if (phase !== "build" || puzzle.checkedBuild !== round.tiles.join(" ")) return;
  showPhase("why", find("report-title"));
  savePit();
});

find("answer-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const response = answer.value.trim();
  if (response) {
    showReview(response);
    return;
  }
  answerFeedback.hidden = false;
  raceStatus.textContent = answerFeedback.textContent;
  answer.focus();
});
answer.addEventListener("input", () => { answerFeedback.hidden = true; savePit(); });
find("show-example").addEventListener("click", () => showReview(""));

find("finish-race").addEventListener("click", () => {
  if (phase !== "review") return;
  phase = "finishing";
  game.dataset.phase = phase;
  find("finish-race").setAttribute("aria-disabled", "true");
  track.dataset.state = "finishing";
  report("Back on track");
  track.scrollIntoView({ block: "nearest", behavior: "instant" });
  positionCar(laneCenters[selectedLane], "16%");

  afterDrive(finishStop, 660);
});

function finishStop() {
  track.dataset.state = "complete";
  positionCar(laneCenters[selectedLane], "16%");
  report("Car 12 back on track", "");
  if (!stops.includes(roundIndex)) stops.push(roundIndex);
  const final = stops.length === rounds.length;
  find("finish-title").textContent = final ? "🏆 All four stops cleared!" : "Pit stop " + (roundIndex + 1) + " clear!";
  find("finish-summary").textContent = [
    usedGuide ? "Crew assist" : "Lane found",
    puzzle.attempts === 1 ? "First-try build" : "Sentence built",
    sentReport ? "Report saved" : "Example viewed"
  ].join(" · ");
  find("replay-race").textContent = final ? "Race again ↻" : "Next pit stop →";
  showPhase("complete", find("finish-title"));
  find("finish-race").removeAttribute("aria-disabled");
  savePit();
}
find("replay-race").addEventListener("click", () => {
  if (phase !== "complete") return;
  roundIndex = (roundIndex + 1) % rounds.length;
  if (!roundIndex) stops = [];
  startRound();
});

function paintCar() {
  const canvas = find("race-car");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  function polygon(points, fill, stroke) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function gradient(x, y, endX, endY, stops) {
    const fill = ctx.createLinearGradient(x, y, endX, endY);
    stops.forEach(([point, color]) => fill.addColorStop(point, color));
    return fill;
  }

  function box(x, y, width, height, fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, width, height);
  }

  ctx.save();
  ctx.filter = "blur(8px)";
  ctx.fillStyle = "#10131be8";
  ctx.beginPath();
  ctx.ellipse(126, 218, 102, 187, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tyre = gradient(0, 0, 36, 0, [[0, "#11171c"], [0.25, "#505a61"], [0.7, "#202a31"], [1, "#11161a"]]);
  for (const [x, y] of [[24, 65], [181, 65], [16, 306], [189, 306]]) {
    ctx.save();
    ctx.translate(x, y);
    polygon([[6, 0], [29, 0], [35, 10], [35, 49], [28, 57], [5, 57], [0, 51], [0, 7]], tyre, "#0a1115");
    for (const row of [11, 19, 27, 35, 43]) box(5, row, 24, 1, "#7a858c60");
    ctx.restore();
  }

  const body = gradient(30, 0, 212, 0, [[0, "#b74426"], [0.16, "#f87748"], [0.4, "#e94f2e"], [0.76, "#ff9b65"], [1, "#952e29"]]);
  const glass = gradient(73, 143, 168, 258, [[0, "#6ea5b4"], [0.24, "#243e4d"], [0.53, "#102b36"], [1, "#436776"]]);
  polygon([[47, 38], [74, 19], [167, 19], [193, 38], [208, 72], [210, 130], [198, 175], [193, 228], [209, 281], [213, 352], [187, 388], [53, 388], [28, 352], [31, 281], [47, 228], [42, 176], [30, 131], [31, 73]], body, "#1d1d25");
  polygon([[45, 43], [71, 20], [169, 20], [197, 43], [177, 50], [65, 50]], "#321e27");
  polygon([[61, 40], [80, 27], [163, 27], [181, 40], [172, 45], [69, 45]], "#141e26");
  polygon([[84, 49], [155, 49], [165, 118], [75, 118]], "#ff814e");
  polygon([[102, 28], [123, 28], [119, 118], [92, 118]], "#ffe8b9");
  polygon([[126, 28], [132, 28], [130, 118], [123, 118]], "#e8d799");
  polygon([[45, 56], [69, 51], [61, 77], [37, 96], [39, 76]], "#ffe6b7", "#6e3831");
  polygon([[171, 51], [195, 56], [201, 76], [203, 96], [179, 77]], "#ffe6b7", "#6e3831");
  polygon([[44, 63], [62, 56], [57, 68], [40, 82]], "#fffce1");
  polygon([[178, 56], [197, 63], [201, 82], [183, 68]], "#fffce1");
  polygon([[57, 134], [82, 116], [159, 116], [183, 134], [177, 171], [156, 182], [82, 182], [63, 171]], glass, "#252431");
  polygon([[68, 135], [94, 121], [148, 121], [112, 141]], "#d6eceb66");
  polygon([[166, 131], [178, 139], [173, 164], [170, 166]], "#b8e3eaa9");
  polygon([[80, 172], [160, 172], [169, 194], [163, 241], [155, 259], [82, 259], [73, 241], [72, 196]], "#ff925d", "#5e2d2a");
  polygon([[83, 179], [149, 179], [143, 187], [85, 187]], "#ffd7a0");
  polygon([[91, 193], [150, 193], [146, 237], [87, 237]], "#f5e9bc", "#b4553d");
  ctx.save();
  ctx.transform(1, 0, -0.17, 1, 35, 0);
  ctx.font = "bold 37px sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#202b33";
  ctx.fillText("12", 120, 228);
  ctx.restore();
  polygon([[60, 155], [74, 189], [72, 252], [55, 267], [57, 220]], glass, "#34262d");
  polygon([[181, 155], [167, 189], [169, 252], [186, 267], [183, 220]], glass, "#34262d");
  polygon([[57, 174], [41, 162], [31, 163], [31, 174], [58, 184]], "#ec8a56", "#381f28");
  polygon([[183, 174], [199, 162], [209, 163], [209, 174], [182, 184]], "#ec8a56", "#381f28");
  polygon([[80, 254], [158, 254], [174, 281], [168, 298], [71, 298], [65, 281]], glass, "#402936");
  for (const y of [271, 278, 285]) box(88, y, 65, 2, "#172a35");
  polygon([[82, 302], [156, 302], [171, 329], [163, 351], [78, 351], [67, 329]], "#f88750");
  polygon([[100, 302], [128, 302], [129, 352], [102, 352]], "#ffe8b9");
  polygon([[134, 302], [140, 302], [141, 352], [135, 352]], "#ead789");
  polygon([[36, 312], [64, 304], [65, 323], [50, 330], [36, 331]], "#9e322b");
  polygon([[176, 304], [204, 312], [204, 331], [190, 330], [175, 323]], "#9e322b");
  polygon([[42, 342], [69, 347], [70, 359], [43, 354]], "#ffb1a1", "#702125");
  polygon([[171, 347], [198, 342], [197, 354], [170, 359]], "#ffb1a1", "#702125");
  box(34, 366, 173, 13, "#1a202b");
  box(25, 367, 9, 17, "#92392e");
  box(207, 367, 9, 17, "#92392e");
  box(40, 368, 162, 3, "#6d7a7a");
  box(96, 384, 48, 8, "#232a33");
  box(99, 387, 11, 6, "#baac96");
  box(130, 387, 11, 6, "#baac96");
}

paintCar();
let resumePit;
try {
  resumePit = JSON.parse(window.practiceStore.getItem(pitKey));
} catch { /* The game can run without storage. */ }
if (rounds[resumePit?.roundIndex]) {
  roundIndex = resumePit.roundIndex;
  stops = resumePit.stops;
  startRound(resumePit);
}
