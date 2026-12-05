"use strict";

const find = (id) => document.getElementById(id);
const game = document.querySelector(".game");
const track = document.querySelector(".track");
const bays = Array.from(document.querySelectorAll(".bay"));
const steps = Array.from(document.querySelectorAll(".progress li"));
const panels = {
  steer: find("steer-panel"),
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
  { target: 2, spares: [1, 2, 3] },
  { target: 3, spares: [3, 1, 2] },
  { target: 1, spares: [2, 3, 1] }
];
const wordsInMalay = ["", "satu", "dua", "tiga"];
const laneCenters = ["17.5%", "50%", "82.5%"];
let roundIndex = 0;
let round = rounds[roundIndex];
let phase = "steer";
let moving = false;
let selectedLane = null;
let usedGuide = false;

function spareTyres(count) {
  return count === 1 ? "1 spare tyre" : `${count} spare tyres`;
}

function showPhase(next, heading) {
  phase = next;
  game.dataset.phase = next;
  Object.entries(panels).forEach(([name, panel]) => {
    panel.hidden = name !== next;
  });

  const currentStep = next === "steer" ? 0 : next === "why" || next === "review" ? 1 : 2;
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

function startRound(focusQuestion = false) {
  round = rounds[roundIndex];
  selectedLane = null;
  usedGuide = false;
  moving = false;
  answer.value = "";
  retryFeedback.hidden = true;
  answerFeedback.hidden = true;
  radio.open = false;
  find("why-help").open = false;
  find("lane-question").textContent = `Lorong manakah yang mempunyai ${wordsInMalay[round.target]} tayar ganti?`;
  find("steer-hint").textContent = `Look for ${spareTyres(round.target)}.`;

  bays.forEach((bay, index) => {
    const count = round.spares[index];
    const tyres = Array.from({ length: count }, () => {
      const tyre = document.createElement("span");
      tyre.className = "tyre";
      return tyre;
    });
    bay.querySelector(".rack").replaceChildren(...tyres);
    bay.querySelector(".count").textContent = count === 1 ? "1 spare" : `${count} spares`;
    bay.setAttribute("aria-label", `Lane ${index + 1}, ${spareTyres(count)}`);
    delete bay.dataset.outcome;
  });
  bays[0].parentElement.removeAttribute("aria-hidden");
  setSteeringAvailability(true);
  track.dataset.state = "reset";
  positionCar("50%", "79%");
  // Apply the starting position while the car's transition is disabled.
  track.querySelector(".rig").getBoundingClientRect();
  track.dataset.state = "start";
  showPhase("steer", focusQuestion ? find("lane-question") : null);
  report("Ready to steer", focusQuestion ? "New race. The spare tyres have moved." : "");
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
  const correct = round.spares[index] === round.target;
  const lane = index + 1;
  bays[index].dataset.outcome = correct ? "correct" : "wrong";
  positionCar(laneCenters[index], "54%");

  if (correct) {
    usedGuide = assisted;
    selectedLane = index;
    retryFeedback.hidden = true;
    track.dataset.state = "approach";
    report(`Entering lane ${lane}`, `Lane ${lane} has ${spareTyres(round.target)}. Pulling into the pit stop.`);
    afterDrive(() => {
      track.dataset.state = "pit";
      setSteeringAvailability(false, true);
      showPhase("why", find("why-question"));
      bays[0].parentElement.setAttribute("aria-hidden", "true");
      report(`Pit stop in lane ${lane}`);
    }, 380);
    return;
  }

  track.dataset.state = "wrong";
  const message = `Lane ${lane} has ${spareTyres(round.spares[index])}. Look for ${spareTyres(round.target)} and try again.`;
  retryFeedback.textContent = message;
  retryFeedback.hidden = false;
  radio.open = true;
  report(`Lane ${lane} missed · Try again`, message);

  afterDrive(() => {
    track.dataset.state = "retry";
    positionCar("50%", "79%");
    moving = false;
    setSteeringAvailability(true);
  }, 380);
}

function showReview(response) {
  if (phase !== "why") return;
  find("answer-review").hidden = !response;
  find("submitted-answer").textContent = response;
  find("example-answer").textContent = `Saya memilih lorong itu kerana ada ${wordsInMalay[round.target]} tayar ganti di situ.`;
  showPhase("review", find("review-title"));
  report("Ready to rejoin the race");
}

bays.forEach((bay, index) => bay.addEventListener("click", () => steer(index)));
find("auto-steer").addEventListener("click", () => steer(round.spares.indexOf(round.target), true));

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
answer.addEventListener("input", () => { answerFeedback.hidden = true; });
find("show-example").addEventListener("click", () => showReview(answer.value.trim()));

find("finish-race").addEventListener("click", () => {
  if (phase !== "review") return;
  phase = "finishing";
  game.dataset.phase = phase;
  find("finish-race").setAttribute("aria-disabled", "true");
  track.dataset.state = "finishing";
  report("Back on track");
  positionCar(laneCenters[selectedLane], "16%");

  afterDrive(() => {
    track.dataset.state = "complete";
    report("Chequered flag");
    find("finish-summary").textContent = usedGuide
      ? `You reached lane ${selectedLane + 1} with crew help and crossed the finish line.`
      : `You found the lane with ${spareTyres(round.target)} and crossed the finish line.`;
    showPhase("complete", find("finish-title"));
    find("finish-race").removeAttribute("aria-disabled");
  }, 660);
});
find("replay-race").addEventListener("click", () => {
  if (phase !== "complete") return;
  roundIndex = (roundIndex + 1) % rounds.length;
  startRound(true);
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
startRound();
