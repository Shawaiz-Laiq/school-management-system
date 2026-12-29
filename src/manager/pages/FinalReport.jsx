import { useState } from "react";
import { allStudents, studentsOf, today, sessionStart } from "../../teacher/components/utils";
import { emptyRatings, ratingOptions } from "../../teacher/pages/OverallProgressReport";
import { pack } from "./SendParent";

const API = "https://schoolsyetem.vercel.app/api";
const KEY = "teacher2_finalReports";
const FIELDS = [["uniform", "Uniform"], ["behaviour", "Behaviour"], ["study", "Study habits"], ["homework", "Homework"], ["participation", "Class participation"], ["discipline", "Discipline"]];
const loadFinals = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

// Sab teachers ka average: ratingOptions me 0 = Excellent ... 4 = Poor
const average = (values) => {
  const n = values.map((v) => ratingOptions.indexOf(v)).filter((i) => i >= 0);
  return n.length ? ratingOptions[Math.round(n.reduce((a, v) => a + v, 0) / n.length)] : "Good";
};

// Ratings ke hisab se comment khud banta hai, Manager badal sakta hai
function autoComment(name, ratings, grade) {
  const opening = {
    Excellent: `${name} has done excellent work this year. We are very proud.`,
    "Very Good": `${name} has done very well this year.`,
    Good: `${name} is doing well and can do even better.`,
    Fair: `${name} needs more effort and regular practice.`,
    Poor: `${name} needs serious attention. Please meet the class teacher.`,
  }[grade];
  const names = (test) => FIELDS.filter(([k]) => test(ratingOptions.indexOf(ratings[k]))).map(([, label]) => label.toLowerCase()).join(", ");
  const strong = names((i) => i <= 1), weak = names((i) => i >= 3);
  return [opening, strong && `Strong in: ${strong}.`, weak && `Please help to improve: ${weak}.`].filter(Boolean).join(" ");
}

function Form({ student, list }) {
  const year = sessionStart().slice(0, 4);
  const id = `${student.key}|${year}`;
  const saved = loadFinals()[id];
  const [ratings, setRatings] = useState(() => saved?.ratings || Object.fromEntries(Object.keys(emptyRatings).map((k) => [k, average(list.map((r) => r.ratings?.[k]))])));
  const [grade, setGrade] = useState(() => saved?.grade || average(list.map((r) => r.grade)));
  const [typed, setTyped] = useState(() => (saved?.typed ?? null)); // null = automatic comment
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const comment = typed ?? autoComment(student.name, ratings, grade);
  const select = (value, onChange, label) => <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>{ratingOptions.map((o) => <option key={o}>{o}</option>)}</select>;

  const send = async (e) => {
    e.preventDefault();
    setBusy(true); setNote("Sending...");
    localStorage.setItem(KEY, JSON.stringify({ ...loadFinals(), [id]: { ratings, grade, typed, comment, date: today() } }));
    try {
      const res = await fetch(`${API}/admin/share`, { method: "PUT", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify({ students: [pack(student, "Overall progress", false)] }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
      setNote(data.sent ? "Saved and sent to the parent." : "Saved here, but not sent: create this parent ID first.");
    } catch (err) {
      setNote(`Saved here, but not sent: ${err instanceof TypeError ? "could not reach the parent server." : err.message}`);
    }
    setBusy(false);
  };

  return <form onSubmit={send}>
    {!list.length && <p className="notice">No teacher has submitted a report yet. You can still fill the final report yourself.</p>}
    <div className="scroll"><table>
      <thead><tr><th></th>{list.map((r) => <th key={r.id}>{r.subject}<br /><small>{r.teacherName}</small></th>)}<th>Final (parent)</th></tr></thead>
      <tbody>
        {FIELDS.map(([k, label]) => <tr key={k}><td><b>{label}</b></td>{list.map((r) => <td key={r.id}>{r.ratings?.[k] || "-"}</td>)}<td>{select(ratings[k], (v) => setRatings({ ...ratings, [k]: v }), label)}</td></tr>)}
        <tr><td><b>Grade</b></td>{list.map((r) => <td key={r.id}>{r.grade}</td>)}<td>{select(grade, setGrade, "Grade")}</td></tr>
      </tbody>
    </table></div>
    {list.filter((r) => r.comments || r.recommendations || r.classTeacherComment).map((r) => <p key={r.id} className="muted"><b>{r.teacherName}:</b> {[r.comments, r.recommendations, r.classTeacherComment].filter(Boolean).join(" · ")}</p>)}
    <label>Final comment for parent<textarea rows="4" required value={comment} onChange={(e) => setTyped(e.target.value)} /></label>
    {typed !== null && <button type="button" className="btn outline sm" onClick={() => setTyped(null)}>Use automatic comment</button>}
    <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
    <button className="btn" disabled={busy}>Save and send to parent</button>
    {note && <p className="notice" role="status">{note}</p>}
  </form>;
}

export default function FinalReport({ reports }) {
  const classes = [...new Set(allStudents().filter((s) => !s.deleted).map((s) => s.cls))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const [cls, setCls] = useState(classes[0] || "");
  const [studentKey, setStudentKey] = useState("");
  const students = studentsOf(cls);
  const student = students.find((s) => s.key === studentKey) || students[0];
  const list = reports.filter((r) => r.studentKey === student?.key && String(r.year) >= sessionStart().slice(0, 4));
  return <section className="card" style={{ padding: 16 }}>
    <h2 style={{ marginTop: 0 }}>Final report for parent</h2>
    <label>Class<select value={cls} onChange={(e) => { setCls(e.target.value); setStudentKey(""); }}>{classes.map((c) => <option key={c}>{c}</option>)}</select></label>
    <label>Student<select value={student?.key || ""} onChange={(e) => setStudentKey(e.target.value)}>{students.map((s) => <option key={s.key} value={s.key}>{s.roll} - {s.name}</option>)}</select></label>
    {student && <Form key={student.key + list.length} student={student} list={list} />}
  </section>;
}
