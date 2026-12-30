import { passMark } from "../manager/pages/Grading";
import { useState } from "react";
import Card from "../teacher/components/Card";
import { SCHOOL, subjectsOfClass, putSaved, DAYS } from "../teacher/data/demo";
import { allStudents, today, fmt, dayName } from "../teacher/components/utils";
import { classList, Table } from "../Reception/components/shared";
import { getExams, getSubs, studentExamId } from "./examStore";

const roomText = () => localStorage.getItem("school_rooms") ?? "1 | 20\n2 | 20\n3 | 30";
const rooms = () => roomText().split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((r) => r[0] && +r[1] > 0);

// Ek waqt ke sab exams ke bache desks ke hesab se rooms mein baithte hain
export function seat(exam, student) {
  const list = getExams().filter((e) => e.status === "live" && e.date === exam.date && e.start === exam.start)
    .sort((a, b) => a.cls.localeCompare(b.cls, undefined, { numeric: true }))
    .flatMap((e) => allStudents().filter((s) => !s.deleted && s.cls === e.cls).map((s) => s.key));
  let n = list.indexOf(student.key);
  const no = `${exam.date.replace(/-/g, "")}-${studentExamId(student)}`;
  for (const [room, desks] of rooms()) {
    if (n >= 0 && n < +desks) return { no, room, desk: n + 1 };
    n -= +desks;
  }
  return { no, room: "No free desk", desk: "-" };
}

const Check = ({ label, on, toggle }) => <label style={{ display: "inline-block", marginRight: 14 }}><input type="checkbox" style={{ display: "inline", width: "auto", marginRight: 6 }} checked={on} onChange={toggle} />{label}</label>;
const flip = (l, x) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const nextDays = (from, n) => {
  const out = [], d = new Date(from + "T12:00:00");
  while (out.length < n) { const iso = d.toLocaleDateString("en-CA"); if (DAYS.includes(dayName(iso))) out.push(iso); d.setDate(d.getDate() + 1); }
  return out;
};

function CreatePlan({ type }) {
  const [classes, setClasses] = useState([]);
  const [pick, setPick] = useState({});
  const [date, setDate] = useState(today());
  const [time, setTime] = useState("09:00 to 11:00");
  const [text, setText] = useState(roomText);
  const [note, setNote] = useState("");
  const all = classList();
  const chosen = (c) => pick[c] || subjectsOfClass(c);
  const save = () => {
    if (!classes.length || classes.some((c) => !chosen(c).length) || !date) return setNote("Choose classes, their subjects and a date.");
    classes.forEach((c) => { const d = nextDays(date, chosen(c).length); putSaved("plans", `${c}|${type}`, chosen(c).map((subject, i) => ({ date: d[i], subject, time }))); });
    localStorage.setItem("school_rooms", text);
    setNote(`${type} time table saved for ${classes.join(", ")}.`);
  };
  return <Card title={`Create ${type}`}>
    <p className="notice">1. Which classes?</p>
    <Check label="All classes" on={classes.length === all.length} toggle={() => setClasses(classes.length === all.length ? [] : all)} />
    {all.map((c) => <Check key={c} label={c} on={classes.includes(c)} toggle={() => setClasses(flip(classes, c))} />)}
    {classes.length > 0 && <p className="notice">2. Which subjects?</p>}
    {classes.map((c) => <div className="item" key={c}><b>Class {c}: </b>{subjectsOfClass(c).map((s) => <Check key={s} label={s} on={chosen(c).includes(s)} toggle={() => setPick({ ...pick, [c]: flip(chosen(c), s) })} />)}</div>)}
    <label>First paper date (one paper per school day)<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
    <label>Time<input value={time} onChange={(e) => setTime(e.target.value)} /></label>
    {type === "Exam" && <label>Rooms (room number | desks), one per line<textarea rows="4" value={text} onChange={(e) => setText(e.target.value)} /></label>}
    <button className="btn" onClick={save}>Save time table</button>
    {note && <p className="notice" role="status">{note}</p>}
  </Card>;
}
export const CreateExam = () => <CreatePlan type="Exam" />;
export const CreateTest = () => <CreatePlan type="Monthly Test" />;

const CSS = ".vip{max-width:700px;margin:auto;padding:30px;text-align:center;font-family:Georgia,serif;background:#fffdf6;color:#151a33;border:10px double #b8860b;-webkit-print-color-adjust:exact;print-color-adjust:exact}.vip h1{color:#8a6508;margin:0}.vip table{width:100%;border-collapse:collapse;margin:18px 0}.vip th,.vip td{border:1px solid #b8860b;padding:8px;color:#151a33;text-align:center}.vip th{background:#151a33;color:#f5d36b}.vip th:first-child,#vip .vip th:first-child{position:static;background:#151a33;color:#f5d36b;text-align:left}.vip td:first-child,#vip .vip td:first-child{position:static;background:#fffdf6;color:#151a33;text-align:left}";

export function OnlineReport() {
  const [key, setKey] = useState("");
  const exams = getExams(), subs = getSubs();
  const rows = (k) => subs.filter((x) => x.studentKey === k && x.checked).map((x) => {
    const e = exams.find((y) => y.id === x.examId);
    if (!e) return null;
    const got = x.mcq.got + Object.values(x.written || {}).reduce((a, v) => a + Number(v), 0);
    const max = e.questions.reduce((a, q) => a + Number(q.marks), 0);
    return [e.subject, fmt(e.date), max, got];
  }).filter(Boolean);
  const students = allStudents().filter((s) => rows(s.key).length);
  const s = students.find((x) => x.key === key);
  const list = s ? rows(s.key) : [];
  const max = list.reduce((a, r) => a + r[2], 0), got = list.reduce((a, r) => a + r[3], 0);
  const pc = max ? Math.round((got / max) * 100) : 0;
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`<!doctype html><meta charset="utf-8">${document.getElementById("vip").innerHTML}`], { type: "text/html" }));
    a.download = `${s.name}-online-report.html`;
    a.click();
  };
  return <Card title="Online report card">
    <label>Student (checked papers only)<select value={key} onChange={(e) => setKey(e.target.value)}><option value="">Select student</option>{students.map((x) => <option key={x.key} value={x.key}>{x.name} ({x.cls})</option>)}</select></label>
    {!students.length && <p className="muted">No checked online paper yet.</p>}
    {s && <>
      <div id="vip"><style>{CSS}</style><div className="vip">
        <h1>★ {SCHOOL} ★</h1><h3>Online Examination Report Card</h3>
        <p><b>{s.name}</b>, son/daughter of {s.father}, class {s.cls}, roll {s.roll}</p>
        <Table head={["Subject", "Date", "Total", "Obtained"]} rows={list} />
        <h3>{got} / {max}, {pc}%, {pc >= passMark("Online Exam") ? "PASS" : "FAIL"}</h3>
        <p style={{ marginTop: 40 }}>Class Teacher ________ &nbsp; Principal ________</p>
      </div></div>
      <button className="btn" onClick={download}>Download report card</button>
    </>}
  </Card>;
}
