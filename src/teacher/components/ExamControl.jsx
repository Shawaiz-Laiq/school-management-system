import { useState } from "react";
import Card from "./Card";
import { getPlan } from "../data/demo";
import { today, fmt, dayName, classesOf, teachesOf, studentsOf } from "./utils";

export const TYPES = ["Monthly Test", "Exam"];
// Manager ne jo on kiya: { "Exam": "2026-12-24" } (on karne ki tareekh)
const load = () => { try { return JSON.parse(localStorage.getItem("school_examopen")) || {}; } catch { return {}; } };
export const openTypes = () => TYPES.filter((t) => load()[t]);

export const Closed = ({ title }) => <Card title={title}><p className="error">Closed. The Manager has not opened this yet.</p></Card>;

// Manager page
export function ExamSwitch({ go }) {
  const [state, setState] = useState(load);
  const toggle = (t) => {
    const next = { ...state, [t]: state[t] ? "" : today() };
    localStorage.setItem("school_examopen", JSON.stringify(next));
    setState(next);
  };
  return <Card title="Monthly test and exam: on / off">
    {TYPES.map((t) => <div className="item between" key={t}>
      <div><b>{t}</b> <span className={state[t] ? "tag ok" : "tag"}>{state[t] ? `On since ${fmt(state[t])}` : "Closed"}</span></div>
      <button className="btn sm" onClick={() => toggle(t)}>{state[t] ? "Turn off" : "Turn on"}</button>
    </div>)}
    <button className="btn outline" onClick={() => go("Exam Time Table")}>Edit time tables</button>
  </Card>;
}

// Teacher: sirf on wale time table
export function ExamSchedule({ teacher }) {
  const open = openTypes();
  if (!open.length) return <Card title="Test and exam time table"><p className="muted">Closed.</p></Card>;
  return open.map((type) => <Card key={type} title={`${type} time table`}>
    {classesOf(teacher).filter(Boolean).map((cls) => <div key={cls}>
      <p className="notice">Class {cls}</p>
      <div className="scroll"><table>
        <thead><tr><th>Date</th><th>Day</th><th>Subject</th><th>Time</th></tr></thead>
        <tbody>{getPlan(cls, type).map((r, i) => <tr key={i}><td>{r.date ? fmt(r.date) : "-"}</td><td>{r.date ? dayName(r.date) : "-"}</td><td>{r.subject}</td><td>{r.time}</td></tr>)}</tbody>
      </table></div>
    </div>)}
  </Card>);
}

// Login par message: paper banana ya check karna baqi ho to
export function ExamReminder({ teacher, papers, marks, go }) {
  const [show, setShow] = useState(true);
  const state = load();
  const jobs = openTypes().flatMap((type) => classesOf(teacher).filter(Boolean).flatMap((cls) => teachesOf(teacher, cls).map((subject) => {
    const made = papers.filter((p) => p.teacherId === teacher.id && p.cls === cls && p.subject === subject && (p.type || TYPES[0]) === type && p.date >= state[type]);
    const text = `${type}: class ${cls}, ${subject}`;
    if (!made.length) return { text, action: "Make paper", page: "Create Paper", params: {} };
    const p = made.find((x) => !x.submitted && studentsOf(cls).some((s) => !marks[`${x.id}|${s.key}`]));
    return p ? { text, action: "Check paper", page: "Check Paper", params: { paperId: p.id } } : null;
  }))).filter(Boolean);
  if (!show || !jobs.length) return null;
  return <div style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(10,12,30,0.6)", display: "grid", placeItems: "center", padding: 16 }}>
    <div className="card" role="dialog" aria-label="Paper reminder" style={{ width: "min(460px, 100%)", maxHeight: "80vh", overflowY: "auto" }}>
      <h2>Please make or check your papers</h2>
      {jobs.map((j) => <div className="item between" key={j.text}><span>{j.text}</span><button className="btn sm" onClick={() => { setShow(false); go(j.page, j.params); }}>{j.action}</button></div>)}
      <button className="btn outline" onClick={() => setShow(false)}>Later</button>
    </div>
  </div>;
}
