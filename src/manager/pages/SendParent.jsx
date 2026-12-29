import { maxOf } from "../../teacher/components/paper";
import { useState } from "react";
import Card from "../../teacher/components/Card";
import SharedNow from "./SharedNow";
import { getPlan, PAPERS, TEACHERS, DAYS, SLOTS, HOLIDAYS, INFO, CONTACTS, getSaved } from "../../teacher/data/demo";
import { allStudents, today, sessionStart } from "../../teacher/components/utils";
import { getPhotos } from "../../teacher/components/StudentPhoto";
import { allocate } from "../../Exam/ExamMore";
import { studentFee } from "./FeeSummary";
import { usePayments } from "../../Reception/components/shared";
import { classList } from "../../Reception/components/shared";
import { getExams, getSubs } from "../../Exam/examStore";

const API = "https://schoolsyetem.vercel.app/api";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ITEMS = { "Fees": "fees", "Class teachers": "teachers", "Attendance": "attendance", "Class time table": "classTable", "Admit card": "admit", "Overall progress": "progress", "School information": "info", "Student photo": "photo", "Exam time table": "examTable", "Monthly test time table": "testTable", "Monthly test result": "monthlyTest", "Exam result": "exam", "Online exam result": "online", "Paper recheck": "recheckOpen" };
const sum = (list) => list.reduce((a, v) => a + Number(v), 0);

// Sirf wohi cheezein jo manager ne chuni hain
// Exam admit card: paper, time aur seat
function admit(s) {
  const all = read("school_examdesk", []);
  const papers = all.filter((p) => p.cls === s.cls).sort((a, b) => a.date.localeCompare(b.date)).map((p) => {
    const mine = allocate(all.filter((x) => x.date === p.date && x.start === p.start)).out[s.cls];
    let n = allStudents().filter((x) => !x.deleted && x.cls === s.cls).findIndex((x) => x.key === s.key);
    let seat = "Room not given";
    for (const part of mine.parts) { if (n < part.count) { seat = `Room ${part.no}, desk ${part.from + n}`; break; } n -= part.count; }
    return { subject: p.subject, date: p.date, time: `${p.start} to ${p.end}`, seat };
  });
  return { no: `${today().slice(0, 4)}-${s.gr || s.key}`, name: s.name, father: s.father, cls: s.cls, roll: s.roll, papers };
}

// 1 January se aaj tak: present, absent, leave, holiday, weekend
// Saal ki dates sirf ek baar banao, har student ke liye dobara nahi
let yearCache = { until: "", days: [] };
function yearDays() {
  const until = today(), from = sessionStart();
  if (yearCache.until !== until || yearCache.from !== from) {
    const days = [];
    for (let d = new Date(`${from}T12:00:00`); d.toLocaleDateString("en-CA") <= until; d.setDate(d.getDate() + 1)) {
      days.push({ date: d.toLocaleDateString("en-CA"), day: d.getDay() });
    }
    yearCache = { until, from, days };
  }
  return yearCache.days;
}

function fullYear(s, att = read("teacher2_attendance", {})) {
  const out = [];
  for (const { date, day } of yearDays()) {
    const status = HOLIDAYS.includes(date) ? "H" : day === 0 ? "SU" : day === 6 ? "SA" : att[`${s.cls}|${date}`]?.marks[s.key];
    if (status) out.push({ date, status });
  }
  return out;
}

function progress(s, result, att) {
  const percent = (got, max) => (max ? Math.round((got / max) * 100) : null);
  const days = fullYear(s, att).filter((x) => ["P", "A", "L"].includes(x.status));
  const items = [{ label: "Attendance", percent: percent(days.filter((x) => x.status === "P").length, days.length) }];
  ["Monthly Test", "Exam"].forEach((type) => {
    const list = result(type);
    items.push({ label: type, percent: percent(sum(list.map((r) => r.obtained)), sum(list.map((r) => r.total))) });
  });
  const online = getSubs().filter((x) => x.studentKey === s.key && x.checked).map((x) => ({ got: x.mcq.got + sum(Object.values(x.written || {})), max: sum((getExams().find((e) => e.id === x.examId)?.questions || []).map((q) => q.marks)) })).filter((x) => x.max);
  items.push({ label: "Online exam", percent: percent(sum(online.map((x) => x.got)), sum(online.map((x) => x.max))) });
  // Parent ko sirf Manager ki final report jati hai
  const saved = read("teacher2_finalReports", {})[`${s.key}|${sessionStart().slice(0, 4)}`];
  const final = saved ? { ratings: saved.ratings, grade: saved.grade, comment: saved.comment, date: saved.date } : null;
  return { date: today(), items: items.filter((i) => i.percent !== null), final };
}

// Manager ki Edit Information wali cheezein
const schoolInfo = (message) => ({
  date: today(), message,
  notices: INFO.notices, rules: INFO.rules, holidays: HOLIDAYS,
  timings: INFO.timings.map(([a, b]) => `${a}: ${b}`),
  contacts: CONTACTS.map((c) => `${c.role}: ${c.name}, ${c.phone}`),
  extra: Object.entries(getSaved("extra")).filter(([, v]) => v),
});

// Sirf is class ke class teacher aur period teachers
function classTeachers(cls) {
  const same = (c) => String(c || "").trim().toLowerCase() === String(cls).trim().toLowerCase();
  return TEACHERS.filter((t) => !t.deleted).flatMap((t) => {
    const subjects = [...new Set(DAYS.flatMap((d) => (t.tt?.[d] || []).filter((p) => p && same(p.cls)).map((p) => p.subject)))].filter(Boolean);
    const head = same(t.classTeacher);
    if (!head && !subjects.length) return [];
    return [{ label: `${t.name} (${[head && "Class Teacher", ...subjects].filter(Boolean).join(", ")})`, subjects, head }];
  }).sort((a, b) => b.head - a.head);
}

// Jama aur baqi fee (is saal ki)
export function feeList(s, payments, discounts) {
  const { left, due } = studentFee(payments, discounts, s);
  const paid = payments.filter((p) => p.key === s.key)
    .map((p, i) => ({ _id: `p${i}`, date: p.date || p.month, title: `${p.type} fee ${p.month}`, method: p.method || "-", amount: Number(p.amount), status: "Paid" }));
  const unpaid = due.map((d) => ({ _id: `${d.type}-${d.month}`, date: d.month, title: `${d.type} fee ${d.month}`, method: "-", amount: d.amount, status: "Unpaid" }));
  return { left, due: due[0]?.month || "-", list: [...unpaid, ...paid], account: read("school_payaccount", "") };
}

export function pack(s, item, remove, att) {
  if (remove) return { schoolKey: s.key, name: s.name, className: s.cls, [ITEMS[item]]: null };
  const items = [item];
  const out = { schoolKey: s.key, name: s.name, className: s.cls };
  const marks = read("teacher2_marks", {});
  const result = (type) => read("teacher2_papers", PAPERS)
    .filter((p) => p.cls === s.cls && (p.type || "Monthly Test") === type && marks[`${p.id}|${s.key}`])
    .map((p) => ({ subject: p.subject, date: p.date, obtained: sum(marks[`${p.id}|${s.key}`].m), total: maxOf(p) }));
  if (items.includes("Class teachers") || items.includes("Class time table")) out.teachers = classTeachers(s.cls);
  if (items.includes("Attendance")) out.attendance = fullYear(s, att);
  if (items.includes("Overall progress")) out.progress = progress(s, result, att);
  if (items.includes("Student photo")) out.photo = getPhotos()[s.key] || null;
  if (items.includes("Admit card")) out.admit = admit(s);
  if (items.includes("Class time table")) out.classTable = [{ day: "Day", cells: SLOTS.map((x) => x.start) }, ...DAYS.map((d) => ({ day: d, cells: SLOTS.map((_, i) => {
    const t = TEACHERS.find((x) => !x.deleted && x.tt[d]?.[i]?.cls === s.cls);
    return t ? t.tt[d][i].subject : "Free";
  }) }))];
  if (items.includes("Exam time table")) out.examTable = getPlan(s.cls, "Exam");
  if (items.includes("Monthly test time table")) out.testTable = getPlan(s.cls, "Monthly Test");
  if (items.includes("Paper recheck")) out.recheckOpen = true;
  if (items.includes("Monthly test result")) out.monthlyTest = result("Monthly Test");
  if (items.includes("Exam result")) out.exam = result("Exam");
  if (items.includes("Online exam result")) out.online = getSubs().filter((x) => x.studentKey === s.key && x.checked).flatMap((x) => {
    const e = getExams().find((y) => y.id === x.examId);
    return e ? [{ subject: e.subject, date: e.date, obtained: x.mcq.got + sum(Object.values(x.written || {})), total: sum(e.questions.map((q) => q.marks)) }] : [];
  });
  return out;
}

export default function SendParent() {
  const [key, setKey] = useState("");
  const [cls, setCls] = useState("All");
  const [who, setWho] = useState("all");
  const [item, setItem] = useState("");
  const [message, setMessage] = useState("");
  const [paidOnly, setPaidOnly] = useState(false);
  const [payments] = usePayments();
  const discounts = read("teacher2_discounts", {});
  const [note, setNote] = useState("");
  const [account, setAccount] = useState(() => read("school_payaccount", ""));
  const students = allStudents().filter((s) => !s.deleted && (cls === "All" || s.cls === cls));
  const send = async (e) => {
    e.preventDefault();
    const remove = e.nativeEvent.submitter?.value === "remove";
    const chosen = students.filter((s) => who === "all" || s.key === who);
    if (item === "Admit card" && !remove && !chosen.some((s) => read("school_examdesk", []).some((p) => p.cls === s.cls))) return setNote("No exam is set for these students. Use Exam Setup first.");
    const allowed = item === "Admit card" && !remove && paidOnly ? chosen.filter((s) => studentFee(payments, discounts, s).left === 0) : chosen;
    const att = read("teacher2_attendance", {});
    const finals = read("teacher2_finalReports", {});
    const ready = item === "Overall progress" && !remove ? allowed.filter((s) => finals[`${s.key}|${sessionStart().slice(0, 4)}`]) : allowed;
    if (item === "Overall progress" && !remove && !ready.length) return setNote("Make the final report first: Students, Overall Progress Reports.");
    const list = ready.filter((s) => remove || item !== "Admit card" || read("school_examdesk", []).some((p) => p.cls === s.cls)).map((s) => ({ ...pack(s, item, remove, att), ...(item === "Fees" && !remove ? { fees: feeList(s, payments, discounts) } : {}), ...(item === "School information" && !remove ? { info: schoolInfo(message.trim()) } : {}) }));
    if (!list.length) return setNote("No student has a cleared fee in this list.");
    setNote("Sending...");
    try {
      // Chhote hisson me bhejo (server ki request size limit), 3 hisse ek saath
      const batches = [];
      for (let i = 0; i < list.length; i += 25) batches.push(list.slice(i, i + 25));
      const data = { sent: 0, missing: [] };
      const post = async (students) => {
        const res = await fetch(`${API}/admin/share`, { method: "PUT", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify({ students }) });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || `Server error ${res.status}`);
        data.sent += body.sent;
        data.missing.push(...body.missing);
      };
      for (let i = 0; i < batches.length; i += 3) await Promise.all(batches.slice(i, i + 3).map(post));
      setNote(`${item}: ${remove ? "removed" : "sent"} for ${data.sent} student(s).${data.missing.length ? ` Not on the parent server (create their parent ID first): ${data.missing.slice(0, 8).join(", ")}${data.missing.length > 8 ? " and more" : ""}` : ""}`);
    } catch (err) {
      setNote(err instanceof TypeError ? "Could not reach the parent server." : err.message);
    }
  };
  return <>
  <Card title="Send information to parents">
    <form onSubmit={send}>
      <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
      <label>Class<select value={cls} onChange={(e) => { setCls(e.target.value); setWho("all"); }}>{["All", ...classList()].map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Student<select value={who} onChange={(e) => setWho(e.target.value)}><option value="all">Everyone in this list ({students.length})</option>{students.map((s) => <option key={s.key} value={s.key}>{s.name} ({s.cls})</option>)}</select></label>
      <p className="notice">Choose one thing</p>
      <div className="seg">{Object.keys(ITEMS).map((i) => <button type="button" key={i} aria-pressed={item === i} onClick={() => { setItem(i); setNote(""); }}>{i}</button>)}</div>
      {item === "Fees" && <label>School account for online payment (bank / JazzCash). Leave empty to turn Pay Online off.<textarea rows="3" value={account} onChange={(e) => { setAccount(e.target.value); localStorage.setItem("school_payaccount", JSON.stringify(e.target.value)); }} /></label>}
      {item === "School information" && <label>Message to parents (optional)<textarea rows="4" value={message} onChange={(e) => setMessage(e.target.value)} /></label>}
      {item === "Admit card" && <label>Who gets the admit card<select value={paidOnly ? "paid" : "all"} onChange={(e) => setPaidOnly(e.target.value === "paid")}><option value="all">All students</option><option value="paid">Only students with no pending fee ({students.filter((s) => (who === "all" || s.key === who) && studentFee(payments, discounts, s).left === 0).length})</option></select></label>}
      <div className="row">
        <button className="btn" value="send" disabled={!item}>{item === "Paper recheck" ? "Open recheck" : "Send to parent app"}</button>
        <button className="btn outline" value="remove" disabled={!item}>{item === "Paper recheck" ? "Close recheck" : "Remove from parent app"}</button>
      </div>
      {note && <p className="notice" role="status">{note}</p>}
    </form>
  </Card>
  <SharedNow api={API} adminKey={key} students={students} items={ITEMS} refresh={note.startsWith("Sending") ? "" : note} />
  </>;
}
