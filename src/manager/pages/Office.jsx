import { useState } from "react";
import Card from "../../teacher/components/Card";
import { DB, persist, getSaved, putSaved, TEACHERS, CLASSES, PARENT_COMPLAINTS, MESSAGES } from "../../teacher/data/demo";
import { useStored, studentByKey, studentsOf, allStudents, dayCounts, today, nowHM } from "../../teacher/components/utils";
import { Table, useTeacherStatus } from "../../Reception/components/shared";

import { Parents } from "./People";
import { FeeTotals } from "./FeeSummary";
import Hero from "../../teacher/components/Hero";
import Gauge from "../../teacher/components/Gauge";

export function Dashboard({ go }) {
  const [att] = useStored("attendance", {});
  const [status] = useTeacherStatus();
  const teachers = TEACHERS.filter((t) => !t.deleted);
  const counts = CLASSES.map((c) => ({ c, ...dayCounts(att, c) }));
  const present = counts.reduce((a, x) => a + x.P, 0), total = CLASSES.reduce((a, c) => a + studentsOf(c).length, 0);
  const tPresent = teachers.filter((t) => status(t.id, today()) === "P").length;
  const bar = (label, n, total, to) => <button key={label} className="period" onClick={() => go(to)}><span style={{ width: 90 }}>{label}</span><span className="bar grow"><div style={{ width: `${total ? (n / total) * 100 : 0}%` }} /></span><b>{n} / {total}</b></button>;
  return <>
    <Hero name="Manager" text="Here is what is happening in your school today." pills={[`${tPresent} of ${teachers.length} teachers present`, `${present} of ${total} students present`]} />
    <div className="grid">
    <Card title="Present today">
      {bar("Teachers", teachers.filter((t) => status(t.id, today()) === "P").length, teachers.length, "Teacher Attendance")}
      {counts.map((x) => bar(x.c, x.P, studentsOf(x.c).length, "Student Attendance"))}
    </Card>
    <Card title="Students present today"><Gauge value={total ? (present / total) * 100 : 0} label="Present" sub={`${present} of ${total} students`} /></Card>
    </div>
    <FeeTotals go={go} />
    <Card title="School items"><div className="kv">{DB.inventory.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div></Card>
    <Parents go={go} />
  </>;
}

const API = "https://schoolsyetem.vercel.app/api";

// Teacher ki complaint parent app me bhejna
async function sendToParent(c, key) {
  const call = async (path, body) => {
    const res = await fetch(`${API}/admin/${path}`, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
    return data;
  };
  const s = studentByKey(c.studentKey);
  if (!s) throw new Error("Student not found.");
  const [found] = await call(`students?${new URLSearchParams({ schoolKey: s.key })}`);
  if (!found) throw new Error(`${s.name} is not on the parent server. Create the parent ID first (Create parent IDs).`);
  await call("complaints", { student: found._id, by: "teacher", name: TEACHERS.find((t) => t.id === c.by)?.name || c.by, text: c.cat ? `${c.cat}: ${c.text}` : c.text });
}

// Parent ki complaint par jawab / Resolved parent app tak (id = server wali)
async function patchComplaint(c, body, key) {
  if (!/^[a-f0-9]{24}$/.test(String(c.id))) return;
  if (!key) throw new Error("Type the admin key first.");
  const res = await fetch(`${API}/admin/complaints/${c.id}`, { method: "PATCH", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
}

export function Approvals() {
  const [sent, setSent] = useStored("sent", []);
  const [list, setList] = useStored("pcomplaints", PARENT_COMPLAINTS);
  const who = (c) => studentByKey(c.studentKey)?.name;
  const [key, setKey] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(null);
  const approve = async (c) => {
    if (!key) return setNote("Type the admin key first.");
    setBusy(c.id); setNote("Sending...");
    try {
      await sendToParent(c, key);
      setSent((old) => old.map((x) => (x.id === c.id ? { ...x, approved: true, delivered: true } : x)));
      setNote(`Sent to the parent of ${who(c)}.`);
    } catch (e) {
      setNote(e instanceof TypeError ? "Could not reach the parent server." : e.message);
    }
    setBusy(null);
  };
  const sendReply = async (c, resolve) => {
    try {
      setNote("Sending...");
      await patchComplaint(c, { ...(c.reply && { reply: c.reply }), status: resolve || c.resolved ? "Resolved" : "Replied" }, key);
      setList((old) => old.map((x) => (x.id === c.id ? { ...x, replySent: c.reply, resolved: resolve || x.resolved } : x)));
      setNote("Parent app updated.");
    } catch (e) { setNote(e instanceof TypeError ? "Could not reach the parent server." : e.message); }
  };
  return <>
    <Card title="Teacher messages to parents">
      <label>Admin key<input type="password" value={key} onChange={(e) => setKey(e.target.value)} /></label>
      {note && <p className="notice" role="status">{note}</p>}
      <Table head={["Teacher", "Parent of", "Message", "Status"]} rows={sent.map((c) => [TEACHERS.find((t) => t.id === c.by)?.name || c.by, who(c), c.text,
        c.delivered ? <span className="tag ok">Sent to parent</span> : <button className="btn sm" disabled={busy !== null} onClick={() => approve(c)}>{c.approved ? "Send to parent" : "Approve and send"}</button>])} />
    </Card>
    <Card title="Parent complaints">
      <Table head={["Student", "Complaint", "Teacher reply", "Status"]} rows={list.map((c) => [who(c), c.text, c.reply || "-",
        <div className="row">{c.reply && c.replySent !== c.reply && <button className="btn sm" onClick={() => sendReply(c)}>Send reply to parent</button>}{c.resolved ? "Resolved" : <button className="btn outline sm" onClick={() => sendReply(c, true)}>Resolve</button>}</div>])} />
    </Card>
  </>;
}

export function Broadcast() {
  const [messages, setMessages] = useStored("messages", MESSAGES);
  const [f, setF] = useState({ to: "teachers", subject: "", body: "" });
  const [note, setNote] = useState("");
  const [key, setKey] = useState("");
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const toParents = async () => {
    const message = { date: today(), subject: f.subject, body: f.body };
    const students = allStudents().filter((s) => !s.deleted).map((s) => ({ schoolKey: s.key, name: s.name, className: s.cls, message }));
    let sent = 0, missing = 0;
    for (let i = 0; i < students.length; i += 25) {
      const res = await fetch(`${API}/admin/share`, { method: "PUT", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify({ students: students.slice(i, i + 25) }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
      sent += data.sent; missing += data.missing.length;
    }
    return `Sent for ${sent} student(s).${missing ? ` ${missing} have no parent ID yet.` : ""}`;
  };
  const send = async (e) => {
    e.preventDefault();
    let result = "Message saved.";
    if (f.to === "parents") {
      setNote("Sending...");
      try { result = await toParents(); }
      catch (err) { return setNote(err instanceof TypeError ? "Could not reach the parent server." : err.message); }
    }
    const base = { from: "Manager", subject: f.subject, body: f.body, date: today(), time: nowHM(), read: false };
    const added = f.to === "parents" ? [{ ...base, id: Date.now(), t: "parents", folder: "sent", to: "All parents" }]
      : TEACHERS.filter((t) => !t.deleted && (f.to === "teachers" || f.to === t.id)).map((t, i) => ({ ...base, id: Date.now() + i, t: t.id, folder: "inbox", to: t.name }));
    setMessages([...messages, ...added]); setF({ ...f, subject: "", body: "" }); setNote(result);
  };
  return <Card title="Send message"><form onSubmit={send}>
    <label>To<select name="to" value={f.to} onChange={set}><option value="teachers">All teachers</option><option value="parents">All parents</option>{TEACHERS.filter((t) => !t.deleted).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
    {f.to === "parents" && <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>}
    <label>Subject<input name="subject" required value={f.subject} onChange={set} /></label>
    <label>Message<textarea name="body" rows="5" required value={f.body} onChange={set} /></label>
    <button className="btn">Send</button>{note && <p className="notice">{note}</p>}
  </form></Card>;
}

const LABELS = { notices: "Notices", rules: "Rules", timings: "Timings (name | time)", holidays: "Holidays (YYYY-MM-DD)", contacts: "Phone numbers (role | name | phone)", exams: "Exam time table (date | subject | time)", tests: "Monthly test time table (date | subject | time)", inventory: "School items (name | count)" };
const KEYS = { contacts: ["role", "name", "phone"], exams: ["date", "subject", "time"], tests: ["date", "subject", "time"] };
function Box({ label, initial, onSubmit, onDelete }) {
  const [v, setV] = useState(initial);
  const [note, setNote] = useState("");
  return <div className="item">
    <label>{label}<textarea rows="4" value={v} onChange={(e) => { setV(e.target.value); setNote("Not saved yet."); }} /></label>
    <div className="row"><button className="btn sm" onClick={() => { onSubmit(v); setNote("Saved."); }}>Submit</button>
      {onDelete && <button className="btn outline sm" onClick={onDelete}>Delete title</button>}</div>
    {note && <p className="notice">{note}</p>}
  </div>;
}
export function Settings({ go }) {
  const [extra, setExtra] = useState(() => getSaved("extra"));
  const [title, setTitle] = useState("");
  const put = (k, v) => { putSaved("extra", k, v); setExtra(getSaved("extra")); };
  const text = (k) => DB[k].map((x) => (typeof x === "string" ? x : Object.values(x).join(" | "))).join("\n");
  const save = (k, value) => {
    const rows = value.split("\n").filter((l) => l.trim()).map((l) => {
      const p = l.split("|").map((x) => x.trim());
      if (KEYS[k]) return Object.fromEntries(KEYS[k].map((n, i) => [n, p[i] || ""]));
      return ["timings", "inventory"].includes(k) ? [p[0], p[1] || ""] : p[0];
    });
    DB[k].splice(0, DB[k].length, ...rows); persist(k);
  };
  return <Card title="Edit school information">
    <button className="btn outline" onClick={() => go("Exam Time Table")}>Edit exam and test time tables</button>
    {Object.entries(LABELS).filter(([k]) => !["exams", "tests"].includes(k)).map(([k, l]) => <Box key={k} label={l} initial={text(k)} onSubmit={(v) => save(k, v)} />)}
    {Object.entries(extra).filter(([, v]) => v !== null).map(([k, v]) => <Box key={k} label={k} initial={v} onSubmit={(x) => put(k, x)} onDelete={() => window.confirm(`Delete ${k}?`) && put(k, null)} />)}
    <label>New title<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
    <button className="btn" onClick={() => { const k = title.trim(); if (k && typeof extra[k] !== "string") { put(k, ""); setTitle(""); } }}>Add title</button>
  </Card>;
}
