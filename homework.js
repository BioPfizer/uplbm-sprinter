// Public Firebase web configuration. Firestore rules enforce device access.
(() => {
  "use strict";
  const project = "uplbm-sprinter-84cf2";
  const apiKey = "AIzaSyCj7vzTW6-LWHClYGqfnIDe8IPMDDO8DYc";
  const container = document.querySelector("[data-homework]");
  if (!container) return;
  const prefix = "bm-sprinter.homework.";
  const root = "https://firestore.googleapis.com/v1/projects/" + project + "/databases/(default)/documents/";
  const game = document.querySelector("[data-game]")?.dataset.game;
  const field = selector => container.querySelector(selector);
  const storage = window.practiceStore;
  const role = storage.role;
  if (role === "preview") {
    container.innerHTML = '<button type="button" class="cloud-link" disabled>Submit homework · Preview only</button>';
    window.homework = { keepCheck() {} };
    window.startSprinterBackup();
    return;
  }
  const read = key => JSON.parse((key === "device" ? localStorage : storage).getItem(prefix + key));
  const save = (key, value) => (key === "device" ? localStorage : storage).setItem(prefix + key, JSON.stringify(value));
  const hash = async text => {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
  };

  // The authenticated browser can create submissions but never list or read them.
  async function request(url, params) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch(url, { ...params, credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal });
      if (!response.ok) throw Object.assign(new Error("Request failed"), { status: response.status });
      return await response.json();
    } finally { clearTimeout(timer); }
  }

  function encode(value) {
    if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
    if (value === null) return { nullValue: null };
    if (typeof value === "boolean") return { booleanValue: value };
    if (Number.isInteger(value)) return { integerValue: String(value) };
    if (typeof value === "object") {
      const entries = Object.entries(value).filter(([, v]) => v !== undefined);
      return { mapValue: { fields: Object.fromEntries(entries.map(([k,v]) => [k, encode(v)])) } };
    }
    return { stringValue: String(value) };
  }

  function write(path, data, token) {
    return request(root + path, { method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify(encode(data).mapValue) });
  }

  const access = window.createStudentAccess({ root, request, write, hash, sessionToken });

  let tokenPromise, cachedToken, refreshAfter = 0;
  async function sessionToken(code, requestedRole = role, notice = status) {
    const coachToken = code && role === "coach" && requestedRole === "student" && access.isPin(code)
      ? await sessionToken() : null;
    if (tokenPromise) {
      if (!code) return tokenPromise;
      await tokenPromise.catch(() => {});
    }
    if (!code && cachedToken && Date.now() < refreshAfter) return cachedToken;
    tokenPromise = authenticate(code, requestedRole, notice, coachToken);
    try {
      cachedToken = await tokenPromise;
      refreshAfter = Date.now() + 45 * 60 * 1000;
      return cachedToken;
    } finally { tokenPromise = null; }
  }

  async function authenticate(code, requestedRole, notice, coachToken) {
    let device = code ? null : read("device");
    let token, uid;
    if (!device) {
      if (!code) throw Error("Pair first");
      const account = await request("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + apiKey, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ returnSecureToken: true })
      });
      device = { refresh: account.refreshToken, role: requestedRole, paired: false };
      token = account.idToken;
      uid = account.localId;
    } else {
      const auth = await request("https://securetoken.googleapis.com/v1/token?key=" + apiKey, {
        method: "POST", body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: device.refresh })
      });
      device.refresh = auth.refresh_token;
      token = auth.id_token;
      uid = auth.user_id;
    }
    if (!device.paired) {
      if (!code) throw Error("Family code required");
      if (requestedRole === "student" && access.isPin(code)) {
        await access.pair(uid, token, code, notice, coachToken);
      } else {
        await write("devices/" + uid, { role: requestedRole, proof: await hash(code) }, token);
      }
      device.paired = true;
    }
    save("device", device);
    if (code && role !== requestedRole) {
      if (requestedRole === "coach") {
        try { sessionStorage.setItem("bm-sprinter.open-reports", "1"); } catch { /* Reports can also be opened manually. */ }
      }
      location.reload();
      return;
    }
    if (code) window.dispatchEvent(new Event("sprinterpaired"));
    return token;
  }

  function checkSubmission(result, run) {
    const answers = window.quickCheckTasks.map((task, i) => {
      const item = result[i];
      const choice = task.choices?.[item.choice];
      return { question: task.prompt, passage: task.context, support: item.status,
        first: choice, answer: task.choices ? choice : item.response, correct: task.choices?.[task.correctChoice] };
    });
    return { activity: "quick-check", run, answers };
  }

  function sessionWork() {
    const all = [];
    const data = JSON.parse(storage.getItem("bm-sprinter.family-practice.v1"));
    for (const [id, record] of Object.entries(data?.records || {})) {
      const [w, s] = id.split("-").map(Number);
      const work = record.work || {};
      const lesson = window.FAMILY_WEEKS[w-1]?.sessions?.[s-1];
      if (!lesson) continue;
      const current = w === 1 ? window.WEEK_ONE[s-1] : w === 2 && window.WEEK_TWO?.[s-1];
      const plans = current ? [
        [w === 1 && window.PREVIOUS_WEEK_ONE[s-1], work.weekOne],
        [current, work.verbCup, w === 1 ? "verb-cup" : "week-two"]
      ] : [];
      for (const [session, progress, plan] of plans) {
        if (!session || !progress?.complete) continue;
        const answers = [];
        session.stages.forEach((stage, j) => stage.items.forEach((current, k) => {
          const a = progress.answers[j + "-" + k];
          const item = window.itemFor(current, a);
          if (!a || !(a.attempted || a.firstBuild || Number.isInteger(a.firstChoice))) return;
          const choices = item.choices;
          answers.push({ plan, stage: stage.title, number: k+1, skill: item.skill, question: item.prompt,
            passage: stage.passage, first: choices ? choices[a.firstChoice] : a.firstBuild ?? a.firstDraft,
            answer: choices ? choices[a.checkedChoice ?? a.firstChoice] : a.checkedBuild ?? a.draft,
            firstPaper: a.firstOffscreen, paper: a.offscreen, correct: choices?.[item.correct] ?? item.tiles?.join(" "),
            example: item.model, score: a.score, points: item.points, attempts: a.attempts,
            support: progress.checkpoint?.[item.checkpoint] });
        }));
        if (answers.length) all.push({ activity: id, plan, words: progress.reviewWords, answers });
      }
      if (current ? !work.legacyComplete : !record.complete) continue;
      const answers = [];
      for (const [key, a] of Object.entries(work)) {
        const item = key === "extra" ? lesson.extension : lesson.stages[key];
        if (!item?.prompt || !a || !(a.draft?.trim() || a.paper || a.checked || Number.isInteger(a.checkedChoice))) continue;
        answers.push({ stage: item.title || key, question: item.prompt,
          first: item.choices?.[a.firstChoice], attempts: a.attempts,
          answer: item.choices ? item.choices[a.checkedChoice ?? a.choice] : a.draft, paper: a.paper || undefined,
          correct: item.choices?.[item.correct], example: item.model, support: record.independence || undefined });
      }
      if (answers.length) all.push({ activity: current ? id + "-legacy" : id, answers });
    }
    const quick = JSON.parse(storage.getItem("bm-sprinter.quick-check.v3"));
    if (quick?.result && window.quickCheckTasks) all.push(checkSubmission(quick.result, quick.run));
    return all;
  }

  container.innerHTML = `
    <form class="hw-box">
      <div class="hw-code" hidden>
        <label for="hw-code">Student code for homework</label>
        <div class="hw-entry">
          <input id="hw-code" autocomplete="one-time-code" spellcheck="false" autocorrect="off"
            autocapitalize="characters" type="password" placeholder="Student code" aria-describedby="hw-hint">
          <button type="button" aria-controls="hw-code">Show</button>
        </div>
        <button type="button" data-code-mode>Use 16-character code</button>
      </div>
      <button type="submit">Submit homework</button>
      <p id="hw-hint" role="status" aria-live="polite"></p>
      <button type="button" data-coach-login>Coach sign-in →</button>
    </form>`;
  const button = field("button[type=submit]");
  const reveal = field("[aria-controls=hw-code]");
  const coachLogin = field("[data-coach-login]");
  const input = field("input");
  const pairing = field(".hw-code");
  const status = field("p");
  let busy = false;
  const modeButton = field("[data-code-mode]");
  const { message: codeHint } = access.codeField(field("form"), field("label"), modeButton);
  input.addEventListener("input", () => { if (!busy) status.textContent = codeHint(); });
  reveal.addEventListener("click", () => {
    input.type = input.type === "password" ? "text" : "password";
    reveal.textContent = input.type === "password" ? "Show" : "Hide";
  });
  function hideCode() {
    pairing.hidden = true;
    input.value = "";
    input.type = "password";
    reveal.textContent = "Show";
  }
  function ready() {
    if (busy) return;
    hideCode();
    coachLogin.hidden = true;
    button.textContent = "Submit homework";
    status.textContent = "";
    if (role === "student") {
      try { container.hidden = !pending().length; }
      catch { container.hidden = false; }
    }
  }
  function enqueue(data) {
    if (role !== "student") return false;
    try {
      save("queue." + data.run, data);
      window.dispatchEvent(new Event("sprintersave"));
      ready();
      return true;
    } catch {
      container.hidden = false;
      status.textContent = "Storage full. This result could not be saved.";
    }
  }
  window.homework = {
    keepSprint(run, answers, words = []) {
      return enqueue({ activity:"independent-check", run, answers, words });
    },
    recordRound(run, answers) {
      if (game) enqueue({ activity: game, run, answers, words: [...new Set(answers.filter(a => !a.score).map(a => a.word))] });
    },
    keepCheck(result, run) { enqueue(checkSubmission(result, run)); }
  };

  function pending() {
    const rows = game ? [] : sessionWork();
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix + "queue.")) continue;
      const data = JSON.parse(localStorage.getItem(key));
      if (data && (!game || data.activity === game)) rows.push(data);
    }
    return rows;
  }

  field("form").addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || role === "coach") return;
    let sent = 0;
    try {
      const rows = pending();
      if (!rows.length) {
        status.textContent = "Finish an activity first.";
        return;
      }
      const paired = read("device")?.paired;
      const code = access.clean(input);
      if (!paired && !access.valid(code, "student")) {
        pairing.hidden = false;
        coachLogin.hidden = false;
        button.textContent = "Pair & submit";
        status.textContent = codeHint();
        input.focus();
        return;
      }
      busy = input.readOnly = modeButton.disabled = button.disabled = coachLogin.disabled = true;
      status.textContent = "Connecting…";
      const token = await sessionToken(paired ? "" : code);
      hideCode();
      coachLogin.hidden = true;
      button.textContent = "Submit homework";
      const done = new Set();
      for (const item of rows) {
        const data = { version: 1, activity: item.activity, run: item.run,
          answers: item.answers, words: item.words || [] };
        const id = await hash(JSON.stringify(data));
        const receipt = "sent." + item.activity + (item.plan ? "." + item.plan : "");
        if (!done.has(id) && read(receipt) !== id) {
          status.textContent = "Submitting " + (sent + 1) + "…";
          const stored = await write("submissions/" + id, data, token);
          if (!stored.createTime || !stored.name?.endsWith("/" + id)) throw Error("Missing receipt");
          save(receipt, id);
          sent++;
        }
        done.add(id);
        if (item.run) localStorage.removeItem(prefix + "queue." + item.run);
        if (item.activity === "independent-check") {
          const sprint = JSON.parse(storage.getItem("bm-sprinter.solo.v1") || "null");
          if (sprint?.id === item.run) {
            sprint.phase = "submitted";
            storage.setItem("bm-sprinter.solo.v1", JSON.stringify(sprint));
            window.dispatchEvent(new CustomEvent("sprintsent", {detail:item.run}));
          }
        }
      }
      button.textContent = "Submit homework";
      status.textContent = sent ? "Submitted ✓" : "Already submitted ✓";
    } catch (error) {
      if (error.pinMessage) status.textContent = error.pinMessage;
      else if (error.status === 403) {
        status.textContent = pairing.hidden ? "Device not authorised. Ask your coach." : "This form only accepts a Student code. For a Coach code, tap Coach sign-in below.";
      } else if (error.status === 400 || error.status === 401) {
        status.textContent = "Could not submit. Check the paired browser with your coach.";
      } else {
        status.textContent = (sent ? "Some sent. " : "") + "Submission incomplete. Check storage and connection, then retry.";
      }
    } finally {
      busy = input.readOnly = modeButton.disabled = button.disabled = coachLogin.disabled = false;
      window.dispatchEvent(new Event("sprintersave"));
    }
  });
  if (role === "coach") {
    container.innerHTML = '<button class="cloud-link" data-open-preview type="button">View as student</button> <button class="cloud-link" data-reports type="button">View student answers →</button>';
  } else if (!game) new MutationObserver(ready).observe(document.getElementById("home-screen"), {attributes:true, attributeFilter:["hidden"]});
  ready();
  window.startSprinterBackup?.({
    paired: () => !!read("device")?.paired, sessionToken, hash, access,
    takeCode() {
      const code = input.value;
      ready();
      return code;
    },
    async reports() {
      if (role !== "coach") return [];
      const token = await sessionToken();
      const decode = v => {
        if (v.arrayValue) return (v.arrayValue.values || []).map(decode);
        if (v.mapValue) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k,x]) => [k,decode(x)]));
        if (v.integerValue !== undefined) return Number(v.integerValue);
        return Object.values(v)[0];
      };
      const rows = [];
      let page;
      do {
        const url = new URL(root + "submissions");
        url.searchParams.set("pageSize", "100");
        if (page) url.searchParams.set("pageToken", page);
        const result = await request(url.href, { headers: { Authorization: "Bearer " + token } });
        for (const d of result.documents || []) rows.push({ ...decode({mapValue:d}), received:d.createTime });
        page = result.nextPageToken;
      } while (page);
      return rows.sort((a,b) => b.received.localeCompare(a.received));
    },
    async load(profile = role) {
      const token = await sessionToken();
      try {
        const doc = await request(root + "progress/" + profile, { method: "GET", headers: { Authorization: "Bearer " + token } });
        if (doc.fields?.version?.integerValue !== "1" || !doc.updateTime) throw Error("Unexpected save");
        return { data: doc.fields.data.stringValue, time: doc.updateTime };
      } catch (error) {
        if (error.status === 404) return null;
        throw error;
      }
    },
    async store(data, time) {
      const token = await sessionToken();
      const condition = time ? "updateTime=" + encodeURIComponent(time) : "exists=false";
      const result = await request(root + "progress/" + role + "?currentDocument." + condition, {
        method: "PATCH", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify(encode({ version: 1, data }).mapValue)
      });
      if (!result.updateTime) throw Error("Missing save receipt");
      return result.updateTime;
    }
  });
})();
