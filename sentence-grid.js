"use strict";

// The bank is shuffled once per question. Save indices so a reload keeps the same layout.
window.sentenceGrid = function (host, tiles, answer, save, tip) {
  const solution = tiles.join(" ");
  if (!answer.bank) {
    const order = tiles.map((_, index) => index);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    if (order.every((value, i) => value === i)) order.push(order.shift());
    answer.bank = order;
    answer.build = [];
  }

  function render() {
    const won = answer.checkedBuild === solution;
    const selected = answer.build;
    const lastTry = answer.checkedBuild === selected.map(i => tiles[i]).join(" ");
    const hint = answer.attempts >= 2 ? `Try this order: <span lang="ms">${solution}</span>` : tip || "Who does it comes first.";
    host.innerHTML = `<div class="tile-tray" lang="ms" translate="no"></div>
      <div class="tile-bank" lang="ms" translate="no"></div>
      <button class="tile-check" type="button" ${won || lastTry || selected.length !== tiles.length ? "disabled" : ""}>Check order</button>
      <p role="status" translate="no"${!won && lastTry ? ' class="tile-retry"' : ""}>${won ? "✓ Sentence complete!" : lastTry ? "Not yet. " + hint : "Tap to build · Tap again to undo"}</p>`;
    for (const [selector, order] of [[".tile-tray", selected], [".tile-bank", answer.bank]]) {
      const area = host.querySelector(selector);
      order.forEach(i => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.tile = i;
        button.textContent = tiles[i];
        button.disabled = won || (area.className === "tile-bank" && selected.includes(i));
        area.append(button);
      });
    }
    if (won) {
      host.querySelector(".tile-bank").remove();
      host.querySelector(".tile-check").remove();
    }
  }

  host.onclick = event => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    const check = button.classList.contains("tile-check");
    if (check) {
      answer.checkedBuild = answer.build.map(i => tiles[i]).join(" ");
      answer.firstBuild ??= answer.checkedBuild;
      answer.attempts = (answer.attempts || 0) + 1;
      answer.score ??= Number(answer.checkedBuild === solution);
    } else {
      const index = Number(button.dataset.tile);
      if (answer.build.includes(index)) answer.build = answer.build.filter(i => i !== index);
      else answer.build.push(index);
    }
    render();
    save(check);
  };
  render();
};
