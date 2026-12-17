"use strict";

window.createStudentAccess = ({ root, request, write, hash, sessionToken }) => {
  const isPin = code => /^\d{8}$/.test(code);
  const valid = (code, role) => (role === "student" && isPin(code)) || /^[A-Z2-9]{16}$/.test(code);
  const clean = input => input.value.normalize("NFKC").toUpperCase()
    .replace(/[\s\p{Dash_Punctuation}\u2212\u00ad\u200b-\u200f\u2060\ufeff]/gu, "");

  function codeField(form, label, toggle) {
    const input = form.querySelector("input");
    let mode;
    function setMode(next) {
      mode = next;
      const numeric = mode === "pin";
      label.textContent = numeric ? "Student PIN" : mode === "coach" ? "Coach code" : "Student code";
      input.placeholder = numeric ? "8 digits" : "16 characters";
      input.inputMode = numeric ? "numeric" : "text";
      toggle.hidden = mode === "coach";
      toggle.textContent = numeric ? "Use 16-character code" : "Use 8-digit PIN";
    }
    function message() {
      const code = clean(input);
      if (valid(code, mode === "coach" ? "coach" : "student")) {
        return isPin(code) ? "8 / 8 · Ready to pair" : "16 / 16 · Ready to pair";
      }
      if (mode === "pin" && !/[A-Z]/.test(code)) {
        if (/\D/.test(code) || code.length > 8) return "Enter exactly 8 digits.";
        return code.length ? code.length + " / 8 · Keep typing" : "Enter your 8-digit PIN.";
      }
      if (/[^A-Z2-9]/.test(code) || code.length > 16) return "Check the 16-character code.";
      return code.length ? code.length + " / 16 · Keep typing" : "Enter your 16-character code.";
    }
    toggle.onclick = () => {
      setMode(mode === "pin" ? "code" : "pin");
      input.value = "";
      input.dispatchEvent(new Event("input"));
      input.focus();
    };
    setMode("pin");
    return { setMode, message };
  }

  const get = (path, token) => request(root + path, { method: "GET", headers: { Authorization: "Bearer " + token } });
  const fail = pinMessage => Object.assign(new Error("Student pairing"), { pinMessage });
  const decide = (uid, token, state) => write("pairRequests/" + uid + "?updateMask.fieldPaths=state&currentDocument.exists=true", { state }, token);

  // The PIN only creates a request. Firestore still requires explicit coach approval.
  async function pair(uid, token, code, status, coachToken) {
    const path = "pairRequests/" + uid;
    const tag = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, "0");
    const until = Date.now() + 600000;
    const proof = await hash("bm-sprinter.student-pin.v1." + code);
    try {
      await write("devices/" + uid, { role: "studentPin", proof }, token);
    } catch (e) {
      if (e.status === 403) throw fail("Check your student PIN and try again.");
      throw e;
    }
    await write(path, { tag, state: "pending", until }, token);
    // Switching directly from a signed-in Coach already has a trusted approver.
    if (coachToken) {
      await decide(uid, coachToken, "approved");
      return;
    }
    status.textContent = "Show your coach " + tag + ". Keep this open for approval.";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.textContent = "Cancel pairing";
    status.after(cancel);
    let cancelled = false;
    cancel.onclick = () => { cancelled = true; };
    const dialog = status.closest("dialog");
    const stop = () => { cancelled = true; };
    dialog?.addEventListener("close", stop);
    try {
      while (Date.now() < until) {
        await new Promise(resolve => setTimeout(resolve, 4000));
        if (cancelled || !status.isConnected) throw fail("Pairing cancelled.");
        if (document.hidden) continue;
        const doc = await get(path, token);
        if (cancelled) throw fail("Pairing cancelled.");
        if (doc.fields.state.stringValue === "approved") return;
        if (doc.fields.state.stringValue !== "pending") throw fail("Your coach declined this request.");
      }
      throw fail("Pairing timed out. Enter your PIN again.");
    } finally {
      cancel.remove();
      dialog?.removeEventListener("close", stop);
    }
  }

  async function approvals(host) {
    host.textContent = "Checking requests…";
    try {
      const token = await sessionToken();
      const pending = [];
      let page;
      do {
        const result = await get("pairRequests?pageSize=100" + (page ? "&pageToken=" + encodeURIComponent(page) : ""), token);
        for (const doc of result.documents || []) {
          const fields = doc.fields;
          if (fields.state.stringValue === "pending" && Number(fields.until.integerValue) > Date.now()) pending.push(doc);
        }
        page = result.nextPageToken;
      } while (page);
      host.textContent = pending.length ? "Approve only the number shown on his device." :
        "No pending requests. Have him enter his PIN, then tap Approve a device again.";
      for (const doc of pending) {
        const uid = doc.name.split("/").pop();
        const row = document.createElement("div");
        row.className = "device-request";
        for (const state of ["approved","declined"]) {
          const action = document.createElement("button");
          action.type = "button";
          action.textContent = (state === "approved" ? "Approve " : "Decline ") + doc.fields.tag.stringValue;
          action.onclick = async () => {
            for (const el of row.children) el.disabled = true;
            try {
              await decide(uid, await sessionToken(), state);
              row.textContent = "Device " + state + ".";
            } catch { row.textContent = "Could not update request. Refresh the list."; }
          };
          row.append(action);
        }
        host.append(row);
      }
    } catch { host.textContent = "Could not load requests. Try again."; }
  }
  return { pair, approvals, isPin, clean, valid, codeField };
};
