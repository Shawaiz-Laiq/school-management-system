// Students aur teachers ko school database ke saath barabar rakhta hai
import { useState, useEffect } from "react";
import { diff } from "./diff";
import { DB, TEACHERS, dropDemo, isDemoTeacher } from "./teacher/data/demo";
import { allStudents } from "./teacher/components/utils";

export const API = "https://schoolsyetem.vercel.app/api";
let token = "", role = "";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export async function call(path, method = "GET", body) {
  const res = await fetch(`${API}/school/${path}`, { method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) sessionEnded();
  if (!res.ok) throw Object.assign(new Error(data.error || `Server error ${res.status}`), { status: res.status });
  return data;
}

// ---------- Teachers ----------
const KEYS = "id name phone email qualification classTeacher reopen closed tt blocked attBlocked deleted".split(" ");
const stamp = (t) => JSON.stringify([...KEYS.map((k) => t[k] ?? ""), t.password ?? ""]);

async function pushTeacher(t) {
  const seen = read("sync_teachers", {});
  if (t._id && seen[t.id] === stamp(t)) return; // koi change nahi
  const body = Object.fromEntries([...KEYS, "joined", "password"].filter((k) => t[k] !== undefined).map((k) => [k, t[k]]));
  const doc = t._id ? await call(`teachers/${t._id}`, "PUT", body) : await call("teachers", "POST", body);
  t._id = doc._id;
  save("sync_teachers", { ...read("sync_teachers", {}), [t.id]: stamp(t) });
}

const merge = (data) => {
  // purana "null" likha hua ho to use khali samjho
  const server = ["null", "none", "-", null].includes(data.classTeacher) ? { ...data, classTeacher: "" } : data;
  const local = TEACHERS.find((x) => x.id === server.id);
  if (local) Object.assign(local, server); else TEACHERS.push({ ...server });
};

async function syncTeachers() {
  const list = await call("teachers");
  const seen = read("sync_teachers", {});
  for (const s of list) {
    if (isDemoTeacher(s)) { // database me bacha demo teacher: band karo
      if (role === "manager" && !s.deleted) await call(`teachers/${s._id}`, "DELETE");
      continue;
    }
    const local = TEACHERS.find((x) => x.id === s.id);
    // jo change pehle server tak nahi pahuncha tha, pehle wo bhejo
    if (role === "manager" && local?._id && seen[s.id] && seen[s.id] !== stamp(local)) await pushTeacher(local);
    else { merge(s); seen[s.id] = stamp(TEACHERS.find((x) => x.id === s.id)); save("sync_teachers", seen); }
  }
  if (role === "manager") for (const t of TEACHERS) if (!list.some((s) => s.id === t.id) && t.password) { delete t._id; await pushTeacher(t); }
  save("school_teachers", TEACHERS);
}

// ---------- Students (admission wale) ----------
const FIELDS = "student cls father mother cnic job bform phone parentEmail address dob disability school lastClass obtained total subjects reason guardianType guardian relation fatherCert motherCert admitted fatherDead motherDead deleted promoted passedOut".split(" ");
const record = (x) => Object.fromEntries(FIELDS.map((k) => [k, k === "parentEmail" ? x.email ?? x[k] : x[k]]).filter(([, v]) => v !== undefined));
const mark = (x) => JSON.stringify(FIELDS.map((k) => String(record(x)[k] ?? "")));
let queue = Promise.resolve(), timer;

// jo student naya hai ya badla hai (edit, class, promote) usay server par bhejo
async function pushStudents() {
  const seen = read("sync_students", {});
  const list = read("teacher2_students", []);
  let server;
  for (const x of list) {
    if (x._id && seen[x._id] === mark(x)) continue;
    try {
      if (!x._id) {
        server ||= await call("students");
        x._id = server.find((y) => y.bform === x.bform)?._id;
      }
      const doc = x._id ? await call(`students/${x._id}`, "PUT", record(x)) : await call("students", "POST", record(x));
      x._id = doc._id;
      seen[x._id] = mark(x);
    } catch (e) { fail(e); break; }
  }
  save("sync_students", seen);
  // beech me koi aur change hua ho to use na mitayen
  const ids = new Map(list.map((x) => [x.bform, x._id]));
  rawSet.call(localStorage, "teacher2_students", JSON.stringify(read("teacher2_students", []).map((x) => (ids.get(x.bform) ? { ...x, _id: ids.get(x.bform) } : x))));
}
const pushLater = () => { clearTimeout(timer); timer = setTimeout(() => { queue = queue.then(pushStudents).catch(fail); }, 800); };

async function syncStudents() {
  if (role !== "teacher") await pushStudents(); // pehle jo change reh gaya tha wo bhejo
  const server = await call("students");
  const local = read("teacher2_students", []);
  const old = Object.fromEntries(local.map((x) => [x.bform, x]));
  const onServer = new Set(server.map((x) => x.bform));
  const seen = read("sync_students", {});
  const merged = server.map((x) => {
    const mine = old[x.bform];
    if (mine?._id && seen[mine._id] && seen[mine._id] !== mark(mine)) return mine; // abhi tak nahi pahuncha
    const next = { ...mine, ...x, email: x.parentEmail };
    seen[x._id] = mark(next);
    return next;
  });
  save("sync_students", seen);
  save("teacher2_students", [...merged, ...local.filter((x) => !onServer.has(x.bform))]);
}

// server par record badla ho to is computer par bhi foran lao
export const reloadSchool = async () => { await syncStudents(); await syncStore(); };

// Login khatam: sirf aik message, phir login screen (bacha hua data login ke baad jata hai)
let ended = false;
function sessionEnded() {
  if (ended) return;
  ended = true;
  token = "";
  window.alert("Your login has ended. Please log in again. Your changes are kept and will be sent after login.");
  window.location.reload();
}
const fail = (e) => e.status !== 401 && window.alert(`School database: ${e.message}. Your change is saved on this computer only.`);
window.addEventListener("teachers-saved", async () => {
  if (!token || role !== "manager") return;
  try { for (const t of TEACHERS) await pushTeacher(t); save("school_teachers", TEACHERS); } catch (e) { fail(e); }
});

// ---------- Baaki sara data ----------
const shared = (k) => /^(school_|teacher2_)/.test(k) && !["school_role", "school_teachers", "teacher2_students"].includes(k);
const remote = {}, timers = {};
// jo save server tak nahi pahuncha
const pending = new Set(read("sync_pending", []));
const setPending = (k, on) => { on ? pending.add(k) : pending.delete(k); rawSet.call(localStorage, "sync_pending", JSON.stringify([...pending])); };
const rawSet = Storage.prototype.setItem;

async function pushKey(k) {
  const value = localStorage.getItem(k);
  const clear = () => { setPending(k, false); localStorage.removeItem(`sync_base_${k}`); };
  if (value === null || value === remote[k]) return clear();
  if (remote[k] === undefined && (value === "{}" || value === "[]")) return clear(); // khali data upload nahi
  // base = wo data jo is screen ne dekha tha
  const base = localStorage.getItem(`sync_base_${k}`) ?? remote[k];
  try {
    const path = `store/${encodeURIComponent(k)}`;
    // sada text (jaise rooms ki list) JSON nahi hota, usay poora bhejo
    const json = (t) => { try { return JSON.parse(t); } catch { return undefined; } };
    const before = json(base), after = json(value);
    if (before === undefined || after === undefined) await call(path, "PUT", { value });
    else await call(path, "PATCH", { ops: diff(before, after) });
    remote[k] = value;
    if (localStorage.getItem(k) === value) clear();
    else rawSet.call(localStorage, `sync_base_${k}`, value); // beech me naya change aa gaya
  } catch (e) {
    if (e.status === 403) clear();
    else {
      setPending(k, true);
      if (base !== undefined) try { rawSet.call(localStorage, `sync_base_${k}`, base); } catch { /* jagah nahi */ }
      fail(e);
    }
  }
}

// app jab bhi kuch save kare, database me bhi bhejo
Storage.prototype.setItem = function (k, v) {
  const old = this === window.localStorage ? this.getItem(k) : null;
  rawSet.call(this, k, v);
  if (this === window.localStorage && token && role !== "teacher" && k === "teacher2_students") return pushLater();
  if (this !== window.localStorage || !token || !shared(k) || remote[k] === String(v)) return;
  dirty = 0;
  const base = remote[k] ?? old ?? (/^\s*\[/.test(v) ? "[]" : /^\s*\{/.test(v) ? "{}" : null);
  if (base !== null && localStorage.getItem(`sync_base_${k}`) === null) try { rawSet.call(localStorage, `sync_base_${k}`, base); } catch { /* jagah nahi */ }
  setPending(k, true);
  clearTimeout(timers[k]);
  timers[k] = setTimeout(async () => { await pushKey(k); delete timers[k]; }, 800);
};

async function syncStore() {
  const list = await call("store");
  const keys = Object.keys(localStorage).filter(shared);
  // pehli dafa is computer ke data ka backup
  if (!localStorage.getItem("backup_before_sync")) {
    try { save("backup_before_sync", Object.fromEntries(keys.map((k) => [k, localStorage.getItem(k)]))); } catch { /* jagah nahi */ }
  }
  for (const row of list) {
    const { key } = row;
    let { value } = row;
    if (timers[key]) continue; // abhi bheja ja raha hai
    if (pending.has(key)) { await pushKey(key); continue; } // pehle apna change bhejo
    remote[key] = value;
    // jama kiye hue paper kabhi na mitayen: is computer wale bhi shamil karo
    if (key === "school_onlinesub") {
      const server = JSON.parse(value);
      const have = new Set(server.map((x) => `${x.examId}|${x.studentKey}`));
      const extra = read(key, []).filter((x) => !have.has(`${x.examId}|${x.studentKey}`));
      if (extra.length) value = JSON.stringify([...server, ...extra]);
    }
    rawSet.call(localStorage, key, value);
    if (value !== remote[key]) await pushKey(key);
    const items = key.startsWith("school_") && DB[key.slice(7)];
    if (Array.isArray(items)) items.splice(0, items.length, ...JSON.parse(value));
  }
  dropDemo();
  if (role === "manager") for (const k of keys) if (remote[k] === undefined) await pushKey(k);
  // exam login ke liye sare students ki list (demo aur admission dono)
  if (role !== "teacher") {
    const roster = allStudents().filter((s) => !s.deleted).map((s) => ({ id: s.gr || s.key, key: s.key, name: s.name, father: s.father, cls: s.cls, roll: s.roll }));
    rawSet.call(localStorage, "school_roster", JSON.stringify(roster));
    await pushKey("school_roster");
  }
}

// login ke baad pehle server se data lao
export async function startSync(newToken, newRole) {
  token = newToken; role = newRole;
  holdSession();
  if (role !== "teacher") await syncTeachers();
  await syncStudents();
  await syncStore();
}

// Logout: pehle bacha hua data bhejo, phir is computer se saaf karo
export async function endSync() {
  if (token && role === "teacher") await call("offline", "POST").catch(() => {});
  try {
    clearTimeout(timer);
    Object.values(timers).forEach(clearTimeout);
    await queue;
    if (role !== "teacher") await pushStudents();
    if (role === "manager") for (const t of TEACHERS) await pushTeacher(t);
    for (const k of Object.keys(localStorage).filter(shared))
      if (timers[k] || pending.has(k) || (role !== "teacher" && remote[k] !== localStorage.getItem(k))) await pushKey(k);
  } catch (e) { fail(e); }
  token = "";
  if (unsent()) window.alert("Some changes are not on the server yet, so the data stays on this computer. Log in again with internet to send them.");
  else wipe();
  window.location.reload();
}

export async function teacherLogin(id, password) {
  const res = await fetch(`${API}/school/teacher-login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, password }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
  merge(data.teacher);
  await startSync(data.token, "teacher");
  ping();
  return TEACHERS.find((x) => x.id === data.teacher.id);
}

// ---------- Khud refresh (har 20 second) ----------
let dirty = 0, busy = false;
window.addEventListener("input", () => { dirty = Date.now(); }, true);
const snapshot = () => Object.keys(localStorage).filter((k) => /^(school_|teacher2_)/.test(k)).sort().map((k) => k + localStorage.getItem(k)).join();

setInterval(async () => {
  // koi likh raha ho to us ka form na chheren
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || Date.now() - dirty < 120000;
  if (!token || busy || typing || document.hidden) return;
  busy = true;
  try {
    const before = snapshot();
    await startSync(token, role);
    if (snapshot() !== before) window.dispatchEvent(new Event("school-refresh"));
  } catch { /* agli baar */ }
  busy = false;
}, 20000);

export function useRefresh() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const f = () => setN((x) => x + 1);
    window.addEventListener("school-refresh", f);
    return () => window.removeEventListener("school-refresh", f);
  }, []);
  return n;
}

// ---------- Teacher online status ----------
const ping = () => token && role === "teacher" && call("ping", "POST").catch(() => {});
setInterval(ping, 30000);

// ---------- Student exam ----------
const post = async (path, body) => {
  const res = await fetch(`${API}/school/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Server error ${res.status}`), { status: res.status });
  return data;
};
export const examPing = (token, draft) => post("exam-ping", { token, draft });
export const examLogin = (id, password) => post("exam-login", { id, password });

// paper pehle is computer par mehfooz, phir server par; net na ho to dobara koshish
export async function examSubmit(examToken, answers) {
  if (examToken) save("pending_exam", { token: examToken, answers });
  const waiting = read("pending_exam", null);
  if (!waiting) return;
  try {
    await post("exam-submit", waiting);
    localStorage.removeItem("pending_exam");
  } catch (e) {
    // Manager ne roka ya waqt khatam: baar baar na bhejo
    if (e.status === 423 || e.status === 401) {
      localStorage.removeItem("pending_exam");
      return window.alert(`Paper not submitted: ${e.message} Tell your teacher.`);
    }
    window.alert(`Paper not sent yet: ${e.message}. Keep this page open and tell your teacher.`);
    setTimeout(() => examSubmit(), 15000);
  }
}
examSubmit();
// ---------- Logout ke baghair band hua browser ----------
// Server tak na pahuncha hua kuch ho to true
function unsent() {
  const students = read("sync_students", {}), teachers = read("sync_teachers", {});
  return read("sync_pending", []).length > 0
    || read("teacher2_students", []).some((x) => !x._id || students[x._id] !== mark(x))
    || read("school_teachers", []).some((t) => t.password && (!t._id || teachers[t.id] !== stamp(t)));
}
const saved = () => Object.keys(localStorage).filter((k) => k !== "school_role" && (/^(school_|teacher2_|sync_)/.test(k) || k === "backup_before_sync"));
function wipe() { saved().forEach((k) => localStorage.removeItem(k)); }

// Login wala har tab ye lock pakre rakhta hai (tab band = lock khatam)
let held = false;
function holdSession() {
  if (held || !navigator.locks) return;
  held = true;
  navigator.locks.request("school-session", { mode: "shared" }, () => new Promise(() => {}));
}
// App khulte waqt: koi aur tab login nahi aur sab server par hai to saaf karo
navigator.locks?.request("school-session", { ifAvailable: true }, (lock) => {
  if (sessionStorage.getItem("just_wiped")) return sessionStorage.removeItem("just_wiped");
  if (!lock || unsent() || !saved().length) return;
  wipe();
  sessionStorage.setItem("just_wiped", "1");
  window.location.reload(); // memory me pura data bhi nikal jaye
});