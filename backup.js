"use strict";
(() => {
  const authKey = "bm-sprinter.homework.device";
  let role = "student";
  try {
    const device = JSON.parse(localStorage.getItem(authKey));
    if (device?.paired && device.role === "coach") role = "coach";
  } catch { /* Continue with on-device practice. */ }

  const previewKey = "bm-sprinter.student-preview.v1";
  const previewPrefix = "preview.";
  const clearPreview = () => {
    sessionStorage.removeItem(previewKey);
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith(previewPrefix + "bm-sprinter.")) sessionStorage.removeItem(key);
    }
  };
  let preview;
  try {
    if (role === "coach") preview = JSON.parse(sessionStorage.getItem(previewKey));
    else clearPreview();
  } catch { /* The preview needs tab storage. */ }
  if (preview) role = "preview";
  // Preserve existing student keys. Coach practice never touches those keys.
  const prefix = preview ? previewPrefix : role === "coach" ? "coach." : "";
  const store = window.practiceStore = {
    role,
    getItem: key => (preview ? sessionStorage : localStorage).getItem(prefix + key),
    setItem: (key, value) => (preview ? sessionStorage : localStorage).setItem(prefix + key, value),
    removeItem: key => (preview ? sessionStorage : localStorage).removeItem(prefix + key)
  };
  const allowed = /^bm-sprinter\.(last-page\.v1|family-practice\.v1|quick-check\.v3|pit-lane\.verb-cup\.v1|astronomy\.v1|reef\.v1|sky\.v1|solo\.v1|homework\.(queue\.[a-f0-9-]+|sent\.[a-z0-9.-]+))$/;
  const baseKey = "bm-sprinter.cloud-base.v1";

  function snapshot() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix) && allowed.test(k.slice(prefix.length))).sort();
    return JSON.stringify(Object.fromEntries(keys.map(k => [k.slice(prefix.length), localStorage.getItem(k)])));
  }

  function parse(data) {
    const values = JSON.parse(data);
    if (!values || Array.isArray(values) || typeof values !== "object") throw Error("Invalid save");
    for (const [key, value] of Object.entries(values)) {
      if (!allowed.test(key) || typeof value !== "string") throw Error("Unexpected save field");
      JSON.parse(value);
    }
    return values;
  }

  function summary(data) {
    const values = parse(data);
    const read = part => JSON.parse(values["bm-sprinter." + part] || "null");
    const records = Object.values(read("family-practice.v1")?.records || {});
    const check = read("quick-check.v3");
    const parts = [];
    if (records.length) parts.push(records.length + " sessions started · " + records.filter(r => r.complete).length + " complete");
    if (check?.result || check?.draft) parts.push("Quick check");
    const solo = read("solo.v1");
    // Saved phase names stay as they are; people see friendly words.
    const phases = { driving: "In progress", "pit stop": "Cocoa break", timed: "In progress", finished: "Finished", queued: "Ready to send", submitted: "Sent" };
    if (solo) parts.push("Solo sprint · " + (phases[solo.phase] || "Saved"));
    if (read("sky.v1") || read("reef.v1") || read("pit-lane.verb-cup.v1") || read("astronomy.v1")) parts.push("Past activities");
    if (Object.keys(values).some(k => k.includes(".queue."))) parts.push("Unsent homework");
    return parts.join(" · ");
  }

  function apply(data) {
    const next = parse(data);
    const current = parse(snapshot());
    for (const [key, value] of Object.entries(next)) store.setItem(key, value);
    for (const key of Object.keys(current)) if (!Object.hasOwn(next, key)) store.removeItem(key);
  }

  // Keep the timed attempt and any coached rewrite in different denominators.
  function sprintCounts(answers, followUp = false) {
    const groups = ["independent", "assisted", "guided"];
    return groups.map(level => {
      const list = answers.filter(a => followUp ? a.revision && a.support === level :
        a.first && a.firstSupport === level);
      const marked = list.filter(a => Number.isInteger(followUp ? a.score : a.firstScore));
      const earned = marked.reduce((n,a) => n + (followUp ? a.score : a.firstScore), 0);
      const possible = marked.reduce((n,a) => n + a.points, 0);
      const name = level[0].toUpperCase() + level.slice(1);
      return {name, count:list.length, marks:possible ? earned + "/" + possible : "—", pending:list.length-marked.length};
    });
  }
  window.sprintCounts = sprintCounts;

  function showSprint(details, answers, add) {
    const first = answers[0];
    const seconds = first.elapsedSeconds ?? 0;
    add(details, "p", "Time · " + Math.floor(seconds / 60) + " min " + seconds % 60 + " s · Blanks " + answers.filter(a=>!a.first).length);
    for (const follow of [false,true]) {
      const groups = sprintCounts(answers, follow).filter(g => !follow || g.count);
      if (!groups.length) continue;
      add(details, "strong", follow ? "After help" : "First answers");
      for (const g of groups) {
        add(details, "p", g.name + " · " + g.count + " answers · Marks " + g.marks +
          (g.pending ? " · " + g.pending + " unmarked" : ""));
      }
    }
    for (const a of answers) {
      const block = add(details, "section", "");
      add(block, "strong", a.number + ". " + a.question);
      const line = (level, answer, score) => level + " · " + answer + " · " +
        (Number.isInteger(score) ? score + "/" + a.points : "Unmarked");
      add(block, "p", a.first ? line(a.firstSupport, a.first, a.firstScore) : "Left blank");
      if (a.revision) add(block, "p", "After help · " + line(a.support, a.revision, a.score));
      if (a.correct) add(block, "p", "Expected · " + a.correct);
    }
  }

  function showReports(host, rows) {
    host.replaceChildren();
    const add = (root, tag, text) => {
      const el = document.createElement(tag);
      el.textContent = text;
      root.append(el);
      return el;
    };
    add(host, "h3", "Student submissions · " + rows.length);
    for (const row of rows) {
      const details = add(host, "details", "");
      const date = new Date(row.received).toLocaleString("en-MY", { dateStyle: "medium", timeStyle: "short" });
      if (row.activity === "independent-check" && row.answers?.length) {
        add(details, "summary", "Solo sprint · " + date);
        if (row.words?.length) add(details, "p", "Words to meet again · " + row.words.join(", "));
        showSprint(details, row.answers, add);
        continue;
      }
      const name = row.activity === "sky-trail" ? "Sky Trail" : row.activity === "reef-quest" ? "Reef Quest" : row.answers?.[0]?.plan === "verb-cup" ? "Verb Cup " + row.activity : row.activity;
      add(details, "summary", name + " · " + date);
      if (row.words?.length) add(details, "p", "Review · " + row.words.join(", "));
      for (const a of row.answers || []) {
        const block = add(details, "section", "");
        add(block, "strong", a.question);
        if (a.first != null && a.first !== a.answer) add(block, "p", "First try · " + a.first);
        add(block, "p", "Answer · " + (a.answer || (a.paper ? "On paper" : "—")));
        if (a.correct != null) add(block, "p", "Correct · " + a.correct);
        if (a.attempts) add(block, "p", "Attempts · " + a.attempts);
        if (a.support) add(block, "p", "Support · " + a.support);
        if (a.score != null) add(block, "p", "Mark · " + a.score + "/" + a.points);
      }
    }
  }

  const pageKey = "bm-sprinter.last-page.v1";
  const site = new URL("./", document.currentScript.src);
  const currentPage = () => {
    if (document.getElementById("solo")) return "solo";
    if (document.getElementById("bank")) return "bank";
    return document.getElementById("quick-check-dialog")?.open ? "quick" : "plan";
  };

  function beginPreview(remote, bank = false) {
    const values = remote ? parse(remote.data) : {};
    clearPreview();
    for (const [key, value] of Object.entries(values)) {
      if (!key.startsWith("bm-sprinter.homework.")) sessionStorage.setItem(previewPrefix + key, value);
    }
    const lastPage = JSON.parse(values[pageKey] || '"plan"');
    const screen = bank || lastPage === "reef" ? "bank" : ["quick", "solo", "bank"].includes(lastPage) ? lastPage : "plan";
    sessionStorage.setItem(previewKey, JSON.stringify({ from: location.href, time: remote?.time, screen }));
    const path = screen === "solo" ? "./solo/?v=17" : screen === "bank" ? "./word-bank/?v=17" : "./?v=17";
    location.assign(new URL(path, site));
  }

  window.startSprinterBackup = api => {
    if (preview) {
      const exit = document.querySelector(".cloud-link[data-cloud]");
      exit.textContent = "Exit student view";
      const strip = document.createElement("aside");
      strip.className = "student-preview";
      strip.textContent = preview.time
        ? "Student view · Saved " + new Date(preview.time).toLocaleString("en-MY") + " · Changes stay in this tab"
        : "Student view · No cloud save yet · Starting from the beginning";
      document.body.prepend(strip);
      exit.onclick = () => {
        clearPreview();
        const from = new URL(preview.from, site);
        location.replace(from.origin === site.origin && from.pathname.startsWith(site.pathname) ? from : site);
      };
      document.querySelectorAll("[data-cloud]:not(.cloud-link),[data-coach-login]").forEach(el => el.hidden = true);
      window.addEventListener("pageshow", event => {
        if (event.persisted && !sessionStorage.getItem(previewKey)) location.reload();
      });
      window.addEventListener("storage", event => {
        if (event.key === authKey && JSON.parse(event.newValue || "null")?.role !== "coach") {
          clearPreview();
          location.reload();
        }
      });
      if (preview.screen === "quick" && document.getElementById("quick-check-dialog")?.open === false) {
        document.getElementById("quick-check")?.click();
        preview.screen = "plan";
        sessionStorage.setItem(previewKey, JSON.stringify(preview));
      }
      return;
    }
    const dialog = document.createElement("dialog");
    dialog.id = "sprinter-cloud";
    dialog.setAttribute("aria-labelledby", "cloud-title");
    dialog.innerHTML = `<header><h2 id="cloud-title">Save &amp; restore</h2><button type="button" data-close aria-label="Close">×</button></header>
      <p id="cloud-status" role="status"></p>
      <div data-conflict hidden>
        <p>Two different saves. Choose which one to keep on both devices.</p>
        <button data-download></button><button data-upload></button>
      </div>
      <button type="button" data-sync>Sync now</button>
      <div data-coach-tools hidden>
        <button type="button" data-preview>View as student</button>
        <button type="button" data-student-bank>Student word bank</button>
        <button type="button" data-requests>Approve a device</button>
        <div data-request-list role="status"></div>
      </div>
      <button type="button" data-read>View student answers</button>
      <details data-login>
        <summary>Pair or switch profile</summary>
        <form>
          <label>Profile<select name="role"><option value="student">Student</option><option value="coach">Coach</option></select></label>
          <label><span data-code-label>Student code</span><input type="password" autocorrect="off" spellcheck="false" name="code" autocomplete="off" autocapitalize="characters" required></label>
          <button type="submit">Pair &amp; restore</button>
          <button type="button" data-code-mode>Use long code</button>
        </form>
      </details>
      <button type="button" data-end-coach hidden>Sign out of coach profile</button>
      <p data-info></p><div data-results translate="no"></div>`;
    document.body.append(dialog);
    const q = selector => dialog.querySelector(selector);
    const login = api.access.codeField(q("form"), q("[data-code-label]"), q("[data-code-mode]"));
    const paired = () => { try { return api.paired(); } catch { return false; } };
    const profile = role === "coach" ? "Coach" : "Student";
    const link = document.querySelector(".cloud-link[data-cloud]");
    let timer, saving = false, queued = false, remote, conflict = false, switching = false;
    function status(label, message) {
      link.textContent = paired() ? profile + " · " + label : "Save & restore";
      q("#cloud-status").textContent = message;
      q("[data-sync]").hidden = !paired() || conflict;
      q("[data-read]").hidden = role !== "coach" || !paired();
      q("[data-conflict]").hidden = !conflict;
      q("[data-info]").textContent = role === "coach" ? "Coach practice is separate. Switch back before sharing this device." :
        "Cloud saves include drafts. Use Submit homework to share completed answers with your coach.";
    }
    const base = () => JSON.parse(store.getItem(baseKey) || "null");
    async function remember(data, time) {
      store.setItem(baseKey, JSON.stringify({ digest: await api.hash(data), time }));
    }
    async function restore() {
      const previous = snapshot();
      if (summary(previous)) store.setItem("bm-sprinter.before-restore", previous);
      try { apply(remote.data); } catch (error) { apply(previous); throw error; }
      await remember(remote.data, remote.time);
      location.reload();
    }
    function schedule(delay = 700) {
      if (!paired() || switching || conflict) return;
      clearTimeout(timer);
      status("Saving…", "Saving progress…");
      timer = setTimeout(() => sync(), delay);
    }
    async function sync(check = false, replace = false) {
      if (!paired() || switching || (conflict && !replace)) return;
      if (saving) { queued = true; return; }
      saving = true;
      clearTimeout(timer);
      try {
        const last = base();
        if (check || remote === undefined) remote = await api.load();
        const data = snapshot();
        const digest = await api.hash(data);
        if (data === remote?.data) {
          await remember(data, remote.time);
        } else if (remote && !replace && remote.time !== last?.time) {
          if (snapshot() !== data) { queued = true; return; }
          if (digest === last?.digest || !summary(data)) {
            await restore();
            return;
          }
          if (summary(remote.data)) {
            conflict = true;
            q("[data-download]").textContent = "Use cloud · " + summary(remote.data);
            q("[data-upload]").textContent = "Use this device · " + summary(data);
            status("Choose save", "Your progress is safe on this device.");
            return;
          }
        }
        if (data !== remote?.data && summary(data)) {
          const time = await api.store(data, remote?.time);
          remote = { data, time };
          await remember(data, time);
        }
        conflict = false;
        const when = remote?.time ? new Date(remote.time).toLocaleString("en-MY") : "";
        status(remote ? "Saved" : "Ready", when ? profile + " · Cloud saved " + when : profile + " · Ready to save your first activity.");
        if (snapshot() !== data) queued = true;
        if (role === "coach") {
          try {
            if (sessionStorage.getItem("bm-sprinter.open-reports")) {
              sessionStorage.removeItem("bm-sprinter.open-reports");
              if (!dialog.open) dialog.showModal();
              review();
            }
          } catch { /* Session storage may be unavailable. */ }
        }
      } catch (err) {
        remote = undefined;
        conflict = false;
        if (err.status === 409 || err.status === 412 || err.status === 400) {
          status("Check cloud", "A different save may exist. Tap Sync now before continuing.");
        } else if (err.status === 401 || err.status === 403) {
          q("[data-login]").open = true;
          status("Pair again", "Use your private code to reconnect this browser.");
        } else {
          status("On device", "Cloud unavailable. Keep this browser’s data and tap Sync now when connected.");
        }
      } finally {
        saving = false;
        if (queued) { queued = false; schedule(350); }
      }
    }
    async function review() {
      const target = q("[data-results]");
      target.textContent = "Getting answers…";
      try { showReports(target, await api.reports()); }
      catch { target.textContent = "Could not retrieve answers. Check your coach pairing and connection."; }
      target.scrollIntoView({ block: "nearest" });
    }
    dialog.addEventListener("close", () => {
      q("input").value = "";
      q("[data-results]").replaceChildren();
    });
    if (role === "coach") {
      q("[data-coach-tools]").hidden = false;
      q("[data-student-bank]").onclick = q("[data-preview]").onclick = async event => {
        const btn = event.currentTarget;
        btn.disabled = true;
        try {
          if (saving || switching) { q("#cloud-status").textContent = "Wait for this save, then try again."; return; }
          clearTimeout(timer);
          await sync(true);
          if (!conflict) beginPreview(await api.load("student"), btn.hasAttribute("data-student-bank"));
        } catch { q("#cloud-status").textContent = "Could not open student view. Check the connection."; }
        finally { btn.disabled = false; }
      };
      q("[data-requests]").onclick = () => api.access.approvals(q("[data-request-list]"));
    }
    function labelProfile() {
      const coach = q("select").value === "coach";
      login.setMode(coach ? "coach" : "pin");
      q("form [type=submit]").textContent = coach ? "Sign in as Coach" : "Pair & restore";
    }
    q("select").onchange = labelProfile;
    document.addEventListener("click", event => {
      const button = event.target.closest("[data-cloud], [data-reports], [data-coach-login], [data-open-preview]");
      if (!button || button.disabled) return;
      const coach = button.hasAttribute("data-coach-login");
      q("[data-login]").open = coach || !paired();
      q("select").value = coach || (paired() && role === "student") ? "coach" : "student";
      labelProfile();
      if (coach) {
        q("input").value = api.takeCode();
        q("#cloud-status").textContent = "View student answers and practise separately.";
      }
      dialog.showModal();
      if (button.hasAttribute("data-reports")) review();
      if (button.hasAttribute("data-open-preview") && role === "coach") q("[data-preview]").click();
    });
    q("[data-end-coach]").hidden = role !== "coach";
    q("[data-end-coach]").onclick = () => {
      if (saving || switching) {
        q("#cloud-status").textContent = "Wait for this save before signing out.";
        return;
      }
      switching = true;
      clearTimeout(timer);
      localStorage.removeItem(authKey);
      location.reload();
    };
    q("[data-close]").onclick = () => dialog.close();
    q("[data-sync]").onclick = () => sync(true);
    q("[data-read]").onclick = review;
    q("[data-download]").onclick = () => restore().catch(() => status("On device", "Could not restore. Check device storage."));
    q("[data-upload]").onclick = () => sync(false, true);
    q("form").onsubmit = async event => {
      event.preventDefault();
      const code = api.access.clean(q("input"));
      if (!api.access.valid(code, q("select").value)) {
        q("#cloud-status").textContent = login.message();
        return;
      }
      if (saving) { q("#cloud-status").textContent = "Finishing a save. Try again in a moment."; return; }
      switching = true;
      clearTimeout(timer);
      q("form [type=submit]").disabled = true;
      q("select").disabled = q("[data-code-mode]").disabled = q("input").readOnly = true;
      try {
        q("#cloud-status").textContent = "Connecting…";
        const requested = q("select").value;
        await api.sessionToken(code, requested, q("#cloud-status"));
        q("input").value = "";
        if (requested === role) {
          switching = false;
          q("[data-login]").open = false;
          await sync(true);
        }
      } catch (e) {
        switching = false;
        q("#cloud-status").textContent = e.pinMessage || (e.status === 403 ? "Code declined. Check that the selected profile matches your code." : "Could not connect. Try again.");
      } finally {
        q("form [type=submit]").disabled = false;
        q("select").disabled = q("[data-code-mode]").disabled = q("input").readOnly = false;
      }
    };
    window.addEventListener("sprintersave", () => {
      try { store.setItem(pageKey, JSON.stringify(currentPage())); } catch { /* Main save reports storage errors. */ }
      schedule();
    });
    window.addEventListener("sprinterpaired", () => schedule(100));
    window.addEventListener("online", () => sync(true));
    window.addEventListener("pageshow", e => {
      if (!e.persisted) return;
      if (sessionStorage.getItem(previewKey)) { location.reload(); return; }
      if ((JSON.parse(localStorage.getItem(authKey) || "null")?.role || "student") !== role) location.reload();
      else sync(true);
    });
    window.addEventListener("storage", event => {
      if (event.key !== authKey && event.key !== null) return;
      const next = JSON.parse(event.newValue || "null");
      if (!next || (next.role || "student") !== role || !JSON.parse(event.oldValue || "null")?.paired) {
        switching = true;
        location.reload();
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) sync();
      else sync(true);
    });
    status("Syncing…", paired() ? "Checking your save…" : "Pair this browser to back up your work or restore a save.");
    if (paired()) sync(true);
  };
})();
