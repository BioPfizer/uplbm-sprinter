"use strict";

// Home page card: shows where the saved Solo Sprint is up to. Read only.
(() => {
  const card = document.querySelector("#solo-card");
  if (!card) return;
  const key = "bm-sprinter.solo.v1";
  // Each saved sprint knows how many questions its stops have; older ones have four in each.
  const stopOf = run => { const [a,b] = run.sizes || [4,4], i = run.index || 0; return i < a ? 1 : i < a+b ? 2 : 3; };
  function update() {
    const store = window.practiceStore;
    let run;
    try { run = JSON.parse(store.getItem(key) || "null"); } catch { run = null; }
    const name = {1:"Dictation",2:"Short karangan"}[run?.part];
    const state = !run ? "Not started"
      : name ? name + (run.phase === "submitted" ? " · Sent ✓" : run.phase === "granny" ? " · Granny’s turn" : ["driving","pit stop"].includes(run.phase) ? " · Started" : store.role === "student" ? " · Ready to send" : " · Finished")
      : run.phase === "submitted" ? "Sent ✓"
      : ["driving","pit stop","timed"].includes(run.phase) ? "Stop " + stopOf(run) + " of 3"
      : store.role === "student" ? "Ready to send" : "Practice finished";
    card.querySelector("b").textContent = window.christmas.festive() ? "Christmas homework · Solo Sprint" : "Solo Sprint";
    card.querySelector("small").textContent = state;
    decorate(run);
  }
  // His tree on the home page wears the gifts earned in the saved Solo Sprint.
  function decorate(run) {
    const tree = document.querySelector("#hero-tree");
    if (!tree) return;
    const done = run?.part !== 1 && ["finished","queued","submitted"].includes(run?.phase);
    // Sprints saved by the earlier timed version have no gift list.
    const gifts = [0,1,2].map(stop => done || Boolean(run?.gifts?.[stop]));
    tree.innerHTML = window.christmas.tree({lights: gifts[0] ? 2 : 1, baubles: gifts[1], star: gifts[2], presents: done});
  }
  window.addEventListener("pageshow", update);
  window.addEventListener("storage", update);
  window.addEventListener("sprintsent", update);
  update();
})();
