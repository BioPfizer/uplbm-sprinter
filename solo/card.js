"use strict";

// Home page card: shows where the saved Solo Sprint is up to. Read only.
(() => {
  const card = document.querySelector("#solo-card");
  if (!card) return;
  const key = "bm-sprinter.solo.v1";
  function update() {
    const store = window.practiceStore;
    let run;
    try { run = JSON.parse(store.getItem(key) || "null"); } catch { run = null; }
    const state = !run ? "Not started"
      : run.phase === "submitted" ? "Sent ✓"
      : ["driving","pit stop","timed"].includes(run.phase) ? "Lap " + (Math.floor((run.index || 0) / 4) + 1) + " of 3"
      : store.role === "student" ? "Ready to send" : "Practice finished";
    card.querySelector("b").textContent = new Date() < new Date(2027,0,7) ? "Christmas homework · Solo Sprint" : "Solo Sprint";
    card.querySelector("small").textContent = state;
  }
  window.addEventListener("pageshow", update);
  window.addEventListener("storage", update);
  window.addEventListener("sprintsent", update);
  update();
})();
