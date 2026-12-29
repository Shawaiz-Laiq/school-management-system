import { useEffect, useState } from "react";
import Card from "../../teacher/components/Card";
import { DB, persist, TEACHERS, MESSAGES } from "../../teacher/data/demo";
import { call } from "../../schoolSync";
import { allStudents, useStored, today, studentByKey } from "../../teacher/components/utils";
import { studentFee } from "./FeeSummary";
import { Tabs, Table, PrintButton, usePayments } from "../../Reception/components/shared";

const FIELDS = [["father", "Father name"], ["mother", "Mother name"], ["cnic", "CNIC"], ["phone", "Phone"], ["parentEmail", "Email"], ["address", "Address"]];
const rs = (n) => `Rs. ${n.toLocaleString()}`;

export function Parents({ go }) {
  const [payments] = usePayments();
  const [discounts] = useStored("discounts", {});
  const [, setN] = useState(0);
  const [sel, setSel] = useState(null);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState("");
  const fees = (s) => studentFee(payments, discounts, s); // discount shamil
  const groups = {};
  allStudents().filter((s) => !s.deleted).forEach((s) => (groups[s.cnic || `${s.father}|${s.phone}`] ||= []).push(s));
  const all = Object.values(groups).map((kids) => {
    const info = { ...kids[0], parentEmail: kids[0].parentEmail || (kids[0].parentId ? kids[0].email : "") };
    const total = kids.map(fees).reduce((a, f) => ({ paid: a.paid + f.paid, left: a.left + f.left }), { paid: 0, left: 0 });
    return { info, kids, ...total };
  });
  const list = all.filter((p) => `${p.info.father} ${p.info.mother} ${p.info.cnic} ${p.info.phone}`.toLowerCase().includes(q.toLowerCase()));
  const open = sel && all.find((p) => p.kids.some((k) => k.key === sel));
  const submit = (e) => {
    e.preventDefault();
    const keys = open.kids.map((k) => k.key);
    DB.students.forEach((s) => keys.includes(s.key) && Object.assign(s, edit));
    persist("students");
    const added = JSON.parse(localStorage.getItem("teacher2_students")) || [];
    localStorage.setItem("teacher2_students", JSON.stringify(added.map((a) => (keys.includes(a.bform) ? { ...a, ...edit } : a))));
    setEdit(null); setN((n) => n + 1);
  };
  if (open) return <Card title={`Parent: ${open.info.father}`}>
    <button className="btn outline sm" onClick={() => { setSel(null); setEdit(null); }}>Back to parents</button>
    {edit ? <form onSubmit={submit}>
      {FIELDS.map(([k, l]) => <label key={k}>{l}<input required value={edit[k] || ""} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} /></label>)}
      <button className="btn">Submit</button>
    </form> : <>
      <div className="kv">{[...FIELDS.map(([k, l]) => [l, open.info[k]]), ["Children", open.kids.length], ["Fee paid", rs(open.paid)], ["Fee remaining", rs(open.left)]].map(([l, v]) => <div key={l}><span>{l}</span><b>{v || "-"}</b></div>)}</div>
      <Table head={["Child", "Class", "Fee paid", "Remaining"]} rows={open.kids.map((s) => [<button className="link" onClick={() => go("Students", { key: s.key })}>{s.name}</button>, s.cls, rs(fees(s).paid), rs(fees(s).left)])} />
      <div className="row"><button className="btn sm" onClick={() => setEdit(Object.fromEntries(FIELDS.map(([k]) => [k, open.info[k] || ""])))}>Edit</button><PrintButton /></div>
    </>}
  </Card>;
  return <Card title={`Parents (${list.length})`}>
    <p className="notice">Children {list.reduce((a, p) => a + p.kids.length, 0)}, fee paid {rs(list.reduce((a, p) => a + p.paid, 0))}, remaining {rs(list.reduce((a, p) => a + p.left, 0))}</p>
    <label>Search father, mother, CNIC or phone<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
    <PrintButton label="Print parent list" />
    <Table head={["Father", "Mother", "CNIC", "Email", "Phone", "Children", "Fee paid", "Remaining"]} rows={list.map((p) => [
      <button className="link" onClick={() => setSel(p.kids[0].key)}>{p.info.father}</button>, p.info.mother, p.info.cnic, p.info.parentEmail, p.info.phone, p.kids.length, rs(p.paid), rs(p.left)])} />
  </Card>;
}

export const lastSeen = (at) => (at ? new Date(at).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }) : "Never");

export function Online({ go }) {
  const [seen, setSeen] = useState({});
  const [note, setNote] = useState("Please wait...");
  useEffect(() => {
    const load = () => call("online-teachers").then(
      (rows) => { setSeen(Object.fromEntries(rows.map((r) => [r.id, r]))); setNote(""); },
      (e) => setNote(`Could not load: ${e.message}`));
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, []);
  return <Card title="Teachers online">
    {note && <p className="notice" role="status">{note}</p>}
    <Table head={["TID", "Teacher", "Status", "Last seen"]} rows={TEACHERS.filter((t) => !t.deleted).map((t) => [t.id,
      <button className="link" onClick={() => go("Teachers", { id: t.id })}>{t.name}</button>,
      <span className={seen[t.id]?.online ? "tag ok" : "tag"}>{seen[t.id]?.online ? "Online" : "Offline"}</span>, lastSeen(seen[t.id]?.seenAt)])} />
  </Card>;
}

export function AllMessages() {
  const [messages] = useStored("messages", MESSAGES);
  const [sent] = useStored("sent", []);
  const [who, setWho] = useState("All");
  const toParents = sent.map((c) => ({ id: c.id, from: TEACHERS.find((t) => t.id === c.by)?.name || c.by, to: `Parent of ${studentByKey(c.studentKey)?.name}`, subject: c.cat, body: c.text, date: c.date }));
  const list = [...messages, ...toParents].filter((m) => who === "All" || m.from === who || m.to === who).sort((a, b) => b.id - a.id);
  return <Card title="All messages">
    <Tabs items={["All", "Reception", "Manager", ...TEACHERS.filter((t) => !t.deleted).map((t) => t.name)]} value={who} onChange={setWho} />
    <Table head={["Date", "From", "To", "Subject", "Message"]} rows={list.map((m) => [m.date, m.from, m.to, m.subject, m.body])} />
  </Card>;
}

export function EditTeacherAttendance() {
  const [all, setAll] = useStored("teacherAttendance", {});
  const [date, setDate] = useState(today());
  const [draft, setDraft] = useState({});
  const [note, setNote] = useState("");
  return <Card title="Edit teacher attendance">
    <label>Date<input type="date" max={today()} value={date} onChange={(e) => { setDate(e.target.value); setDraft({}); setNote(""); }} /></label>
    <Table head={["Teacher", "Status"]} rows={TEACHERS.filter((t) => !t.deleted).map((t) => [`${t.id} ${t.name}`,
      <div className="seg" style={{ margin: 0 }}>{["P", "A", "L"].map((v) => <button key={v} aria-pressed={(draft[t.id] || all[date]?.[t.id]?.[0]) === v} onClick={() => setDraft({ ...draft, [t.id]: v })}>{v}</button>)}</div>])} />
    <button className="btn" disabled={!date} onClick={() => { setAll({ ...all, [date]: { ...all[date], ...draft } }); setDraft({}); setNote("Saved."); }}>Submit</button>
    {note && <p className="notice">{note}</p>}
  </Card>;
}
