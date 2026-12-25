"use strict";

(() => {
  const malay = 'lang="ms" translate="no"';
  const routes = [
    { sender: "Cikgu Rani", origin: "pejabat sekolah", destination: "bilik seni", recipient: "Mei" },
    { sender: "Mei", origin: "bilik seni", destination: "stor", recipient: "Iman" }
  ];
  const dates = {
    19: ["Tarikh akhir pendaftaran", "Daftar dengan Cikgu Faiz selewat-lewatnya pada 19 Ogos. Tempat terhad kepada 20 orang."],
    22: ["Klinik Basikal", "Sabtu, 8.00 hingga 10.00 pagi di gelanggang sekolah."]
  };

  const escapeHTML = (text) => text.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));

  const toyCar = `<svg viewBox="0 0 120 62" focusable="false">
    <path d="M10 46q-6-22 14-24l12-13q4-5 12-5h24q8 0 14 6l12 12q18 2 16 24-1 5-8 5H16q-5 0-6-5z" fill="#8fc4f2"/>
    <path d="M39 22 48 12h12v10zM66 12h6q5 0 9 4l6 6H66z" fill="#17244b"/>
    <path d="M10 40h104q1 5-1 7-2 4-8 4H16q-5 0-6-5z" fill="#5f9bd1"/>
    <circle cx="32" cy="50" r="11" fill="#16203f"/><circle cx="32" cy="50" r="4.500" fill="#dbe8ff"/>
    <circle cx="90" cy="50" r="11" fill="#16203f"/><circle cx="90" cy="50" r="4.500" fill="#dbe8ff"/>
  </svg>`;

  function raceLane(letter, clue, distance) {
    return `<div class="learn-lane learn-lane-${letter.toLowerCase()}">
      <strong class="learn-lane-label">Kereta ${letter}</strong>
      <span class="learn-screen-reader">${clue}</span>
      <div class="learn-track" aria-hidden="true">
        <div class="learn-tiles"><span>1</span><span>2</span><span>3</span></div>
        <span class="learn-race-car" style="--learn-travel: ${distance * 100}%">
          ${toyCar}
        </span>
      </div>
      <div class="learn-distance" aria-hidden="true"><span>${distance} jubin</span></div>
    </div>`;
  }

  function raceVisual() {
    return `<section class="learn-card learn-race" aria-label="Compare the cars">
      <div class="learn-race-lanes notranslate" ${malay}>
        ${raceLane("A", "Badan kereta berkilat. Tiada lumpur pada rodanya.", 1)}
        ${raceLane("B", "Lumpur melekat pada badan kereta.", 3)}
      </div>
      <div class="learn-race-footer">
        <button class="learn-button learn-primary" type="button" data-learn-race lang="en">Start</button>
        <span class="learn-clock notranslate" ${malay} aria-hidden="true"><span data-learn-clock>0.0</span> / 5 saat</span>
      </div>
      <span class="learn-screen-reader notranslate" ${malay} data-learn-race-result role="status"></span>
    </section>`;
  }

  function routeStops({ sender, origin, destination, recipient }) {
    return `<div class="learn-stop">
      <span><small>daripada</small><strong>${sender}</strong></span>
      <span><small>dari</small><strong>${origin}</strong></span>
    </div>
    <div class="learn-stop">
      <span><small>ke</small><strong>${destination}</strong></span>
      <span><small>kepada</small><strong>${recipient}</strong></span>
    </div>`;
  }

  function routeVisual() {
    return `<section class="learn-card learn-route" aria-label="Parcel routes">
      <div class="learn-route-toolbar">
        <strong class="notranslate" ${malay} data-learn-parcel-label>Bungkusan A</strong>
        <div class="learn-toggle" role="group" aria-label="Choose a parcel" lang="en">
          <button class="learn-button" type="button" data-learn-route="0" aria-pressed="true">A</button>
          <button class="learn-button" type="button" data-learn-route="1" aria-pressed="false">B</button>
        </div>
      </div>
      <div class="learn-route-line" aria-hidden="true"><span class="learn-parcel"></span></div>
      <div class="learn-route-stops notranslate" ${malay} data-learn-stops aria-live="polite" aria-atomic="true">${routeStops(routes[0])}</div>
    </section>`;
  }

  function dateDetail(day) {
    const [name, detail] = dates[day];
    return `<strong>${name}</strong><p>${detail}</p>`;
  }

  function dateVisual() {
    return `<section class="learn-card learn-dates notranslate" ${malay} aria-label="Tarikh Klinik Basikal">
      <strong class="learn-month">Ogos</strong>
      <div class="learn-date-strip" role="group" aria-label="Ogos">
        <span>18</span><button class="learn-button" type="button" data-learn-date="19" aria-pressed="true" aria-label="19 Ogos">19</button>
        <span>20</span><span>21</span><button class="learn-button" type="button" data-learn-date="22" aria-pressed="false" aria-label="22 Ogos">22</button>
      </div>
      <div class="learn-date-detail" data-learn-date-detail aria-live="polite" aria-atomic="true">${dateDetail(19)}</div>
    </section>`;
  }

  function bookVisual(sessionIndex, picture) {
    if (!picture) return "";
    const captions = window.FAMILY_WEEKS[3].sessions[sessionIndex].visual.items.slice(0, 3);
    return `<section class="learn-card learn-books" aria-label="Book drive pictures">
      <div class="learn-book-frame notranslate" ${malay}>
        ${picture}
        <div class="learn-book-panels" role="group" aria-label="Pilih gambar">
          ${captions.map(({ label }, index) => `<button type="button" data-learn-panel="${index}" aria-label="${escapeHTML(label)}"><span>${escapeHTML(label.split(" · ")[1])}</span></button>`).join("")}
        </div>
      </div>
      <div class="learn-book-detail" hidden>
        <div class="notranslate" ${malay} aria-live="polite" aria-atomic="true">
          ${captions.map(({ label, text }, index) => `<div data-learn-caption="${index}" hidden><strong>${escapeHTML(label)}</strong><p>${escapeHTML(text)}</p></div>`).join("")}
        </div>
        <button class="learn-button" type="button" data-learn-full lang="en">Show all pictures</button>
      </div>
    </section>`;
  }

  function runRace(button) {
    const race = button.closest(".learn-race");
    if (race.dataset.state === "running") return;
    const clock = race.querySelector("[data-learn-clock]");
    const result = race.querySelector("[data-learn-race-result]");
    const duration = 5000;
    race.dataset.state = "running";
    button.textContent = "Moving…";
    button.setAttribute("aria-disabled", "true");
    result.textContent = "Kedua-dua kereta bergerak selama lima saat.";
    clock.textContent = "0.0";
    const start = performance.now();

    function tick(now) {
      if (!race.isConnected) return;
      const elapsed = Math.min(duration, Math.max(0, now - start));
      const display = (Math.floor(elapsed / 100) / 10).toFixed(1);
      if (clock.textContent !== display) clock.textContent = display;
      if (elapsed < duration) {
        requestAnimationFrame(tick);
        return;
      }
      race.dataset.state = "done";
      button.textContent = "Watch again";
      button.removeAttribute("aria-disabled");
      result.textContent = "Dalam lima saat, Kereta A bergerak sejauh satu jubin. Kereta B bergerak sejauh tiga jubin.";
    }

    requestAnimationFrame(tick);
  }

  function selectRoute(button) {
    const route = button.closest(".learn-route");
    const index = Number(button.dataset.learnRoute);
    route.querySelectorAll("[data-learn-route]").forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
    route.querySelector("[data-learn-parcel-label]").textContent = `Bungkusan ${index === 0 ? "A" : "B"}`;
    route.querySelector("[data-learn-stops]").innerHTML = routeStops(routes[index]);
    const parcel = route.querySelector(".learn-parcel");
    parcel.getAnimations().forEach((animation) => animation.cancel());
    parcel.classList.add("learn-delivered");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      parcel.animate([{ left: "0%" }, { left: "100%" }], { duration: 1100, easing: "ease-in-out" });
    }
  }

  function selectDate(button) {
    const calendar = button.closest(".learn-dates");
    calendar.querySelectorAll("[data-learn-date]").forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
    calendar.querySelector("[data-learn-date-detail]").innerHTML = dateDetail(button.dataset.learnDate);
  }

  function showBookPanel(books, index) {
    const full = index === undefined;
    const previous = books.dataset.panel;
    books.querySelector(".learn-book-panels").hidden = !full;
    books.querySelector(".learn-book-detail").hidden = full;
    books.querySelectorAll("[data-learn-caption]").forEach((caption) => {
      caption.hidden = caption.dataset.learnCaption !== index;
    });
    if (full) {
      delete books.dataset.panel;
      books.querySelector(`[data-learn-panel="${previous}"]`)?.focus({ preventScroll: true });
    } else {
      books.dataset.panel = index;
      books.querySelector("[data-learn-full]").focus({ preventScroll: true });
    }
  }

  window.learningVisual = function (weekIndex, sessionIndex, picture = "") {
    if (weekIndex === 0 && sessionIndex === 1) return raceVisual();
    if (weekIndex === 1 && sessionIndex === 1) return routeVisual();
    if (weekIndex === 2 && sessionIndex < 2) return dateVisual();
    if (weekIndex === 3 && sessionIndex < 3) return bookVisual(sessionIndex, picture);
    return "";
  };

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".learn-card button");
    if (!button) return;
    if (button.hasAttribute("data-learn-race")) runRace(button);
    else if (button.hasAttribute("data-learn-route")) selectRoute(button);
    else if (button.hasAttribute("data-learn-date")) selectDate(button);
    else if (button.hasAttribute("data-learn-panel")) showBookPanel(button.closest(".learn-books"), button.dataset.learnPanel);
    else if (button.hasAttribute("data-learn-full")) showBookPanel(button.closest(".learn-books"));
  });
})();
