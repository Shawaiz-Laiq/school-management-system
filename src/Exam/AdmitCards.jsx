import { useState } from "react";
import Card from "../teacher/components/Card";
import { SCHOOL } from "../teacher/data/demo";
import { studentsOf, fmt, dayName } from "../teacher/components/utils";
import { useExams, examPassword, studentExamId, endHM } from "./examStore";
import { seat } from "./ManagerExtras";

// Admit card hamesha safaid kagaz jaisa (dark mode mein bhi)
const CSS = `
.admit{max-width:720px;margin:0 auto 18px;padding:8px;border-radius:14px;background:linear-gradient(135deg,#ff6a1a,#ff3d71,#7c4dff);color:#1b2a41;font-family:Arial,sans-serif;break-inside:avoid;page-break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.admit .in{background:#fff;border-radius:8px;overflow:hidden}
.admit .ah{display:flex;align-items:center;gap:12px;padding:12px 16px;color:#fff;background:linear-gradient(120deg,#7c4dff,#3b82f6)}
.admit .seal{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:#fff;color:#ff3d71;flex-shrink:0}
.admit .ah div{flex:1}.admit .ah b{display:block;font-size:17px}.admit .ah small{letter-spacing:.2em;font-size:10px;opacity:.9}
.admit .subj{padding:6px 14px;border-radius:99px;background:rgba(255,255,255,.22);font-weight:700;font-size:14px}
.admit .ab{padding:14px 16px}
.admit .grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.admit .grid2 div{padding:7px 10px;border-radius:9px;background:#f1f4ff;border:1px solid #dfe5fb;font-size:13px}
.admit .grid2 span{display:block;font-size:10px;color:#6b7799;text-transform:uppercase;letter-spacing:.06em}
.admit .when{margin:10px 0;padding:9px 12px;border-radius:9px;background:#fff1d6;color:#8a5a00;font-size:13px;font-weight:700;text-align:center}
.admit .cred{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
.admit .cred div{padding:10px;border-radius:12px;text-align:center;color:#fff}
.admit .cred div:first-child{background:linear-gradient(135deg,#12b76a,#0ea5e9)}.admit .cred div:last-child{background:linear-gradient(135deg,#ff6a1a,#ff3d71)}
.admit .cred span{display:block;font-size:10px;letter-spacing:.12em;text-transform:uppercase;opacity:.9}
.admit .cred b{font:700 22px 'Courier New',monospace;letter-spacing:.12em}
.admit ul{margin:6px 0 0;padding-left:18px;font-size:12px;color:#4a5568;line-height:1.55}
.admit .sg{display:flex;justify-content:space-between;margin-top:26px;font-size:12px}
.admit .sg span{border-top:1.5px solid #1b2a41;padding-top:4px;min-width:130px;text-align:center}
@media print{.app .side,.app .topbar,.app .head,.app .seg,.noprint,.theme-fab{display:none!important}.app{display:block!important;background:#fff!important}.app .content,.app .page{padding:0!important;max-width:none!important}.app .card{border:0!important;box-shadow:none!important;padding:0!important;background:transparent!important}}`;

export default function AdmitCards({ params = {} }) {
  const [exams] = useExams();
  const live = exams.filter((e) => e.status === "live");
  const [id, setId] = useState(String(params.examId || ""));
  const [who, setWho] = useState("all");
  const exam = live.find((e) => String(e.id) === id) || live[0];
  if (!exam) return <Card title="Admit cards"><p className="muted">No live online exam yet. The Manager must approve an exam first.</p></Card>;
  const students = studentsOf(exam.cls);
  const list = who === "all" ? students : students.filter((s) => s.key === who);
  const ini = SCHOOL.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <>
      <Card title="Generate admit cards">
        <div className="row noprint">
          <label className="grow">Online exam<select value={exam.id} onChange={(e) => { setId(e.target.value); setWho("all"); }}>{live.map((e) => <option key={e.id} value={e.id}>{e.cls}, {e.subject}, {fmt(e.date)} {e.start}</option>)}</select></label>
          <label className="grow">Student<select value={who} onChange={(e) => setWho(e.target.value)}><option value="all">Whole class ({students.length} cards)</option>{students.map((s) => <option key={s.key} value={s.key}>{s.roll}. {s.name}</option>)}</select></label>
        </div>
        <p className="muted noprint" style={{ marginTop: 8 }}>The ID and password on each card open only the {exam.subject} paper of class {exam.cls}, on {fmt(exam.date)} from {exam.start}.</p>
        <button className="btn noprint" onClick={() => window.print()}>Print / Save PDF ({list.length})</button>
      </Card>
      <style>{CSS}</style>
      <div>{list.map((s) => (
        <div className="admit" key={s.key}><div className="in">
          <div className="ah"><span className="seal">{ini}</span><div><b>{SCHOOL}</b><small>ONLINE EXAM ADMIT CARD</small></div><span className="subj">{exam.subject}</span></div>
          <div className="ab">
            <div className="grid2">{[["Student", s.name], ["Father", s.father], ["Class", exam.cls], ["Roll number", s.roll], ["Admit card no.", seat(exam, s).no], ["Room / desk", `${seat(exam, s).room} / ${seat(exam, s).desk}`]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
            <div className="when">{exam.subject}, {fmt(exam.date)} ({dayName(exam.date)}), {exam.start} to {endHM(exam)} ({exam.minutes} minutes)</div>
            <div className="cred"><div><span>Login ID</span><b>{studentExamId(s)}</b></div><div><span>Password</span><b>{examPassword(exam.id, s.key, exam.salt)}</b></div></div>
            <ul><li>Login on the Student Exam page on the exam day, at the start time.</li><li>This password opens only the {exam.subject} paper. It will not open any other paper.</li><li>Do not share your password with anyone.</li></ul>
            <div className="sg"><span>Student</span><span>Exam Controller</span></div>
          </div>
        </div></div>
      ))}</div>
    </>
  );
}
