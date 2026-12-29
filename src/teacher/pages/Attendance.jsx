import { useState } from "react";
import Card, { St } from "../components/Card";
import { CONTACTS, HOLIDAYS, DONE_TODAY, ATTENDANCE_TIME } from "../data/demo";
import { today, dayName, fmt, nowHM, studentsOf, demoStatus, attendanceOpen } from "../components/utils";

export default function Attendance({ ctx }) {
  const { teacher, att, setAtt } = ctx;
  const cls = teacher.classTeacher, date = today(), key = `${cls}|${date}`, students = studentsOf(cls);
  const off = ["Sat", "Sun"].includes(dayName(date)) || HOLIDAYS.includes(date);
  const saved = att[key] || (DONE_TODAY.includes(cls) ? { at: "08:12", marks: Object.fromEntries(students.map((s) => [s.key, demoStatus(s.key, date)])) } : null);
  // Manager ki manzoor ki hui leave pehle se lagi hoti hai
  const [approved] = useState(() => {
    try { return Object.fromEntries(Object.keys((JSON.parse(localStorage.getItem("school_leaves")) || {})[key] || {}).map((k) => [k, "L"])); } catch { return {}; }
  });
  const [draft, setDraft] = useState(() => saved?.marks || approved);
  const [ask, setAsk] = useState(false);
  const [err, setErr] = useState("");
  const open = !teacher.attBlocked && teacher.closed !== date && (teacher.reopen === date || attendanceOpen());
  // Manager ne reopen kiya ho to submit ki hui attendance bhi badal sakte hain
  const locked = Boolean(saved) && !(open && teacher.reopen === date);
  const marks = locked ? saved.marks : draft;
  const count = (v) => students.filter((s) => marks[s.key] === v).length;
  const submit = () => {
    const left = students.filter((s) => !draft[s.key]).length;
    if (left) return setErr(`${left} student(s) are not marked yet.`);
    setErr(""); setAtt({ ...att, [key]: { marks: draft, at: nowHM() } });
  };
  if (!cls) return <Card title="Attendance">You are not a class teacher, so you do not mark attendance.</Card>;
  if (off) return <Card title="Attendance">Today is a holiday. No attendance is needed.</Card>;
  return (
    <Card title={`Class ${cls}, ${fmt(date)}`}>
      {saved ? <p className="notice">Submitted at {saved.at}. Present {count("P")}, Absent {count("A")}, Leave {count("L")}.</p>
        : <p className={open ? "muted" : "error"} role="status">{open ? "Mark every student, then press Submit. You cannot edit after submit." : `Attendance is closed. You can mark it from ${ATTENDANCE_TIME.open} to ${ATTENDANCE_TIME.close}.`}</p>}
      {Object.keys(approved).length > 0 && <p className="notice">{students.filter((s) => approved[s.key]).map((s) => s.name).join(", ")}: leave approved by the Manager.</p>}
      {!locked && <button className="btn outline" disabled={!open} onClick={() => setDraft({ ...Object.fromEntries(students.map((s) => [s.key, "P"])), ...approved })}>Mark all present</button>}
      <div className="scroll"><table>
        <thead><tr><th>Roll</th><th>Student</th><th>Status</th></tr></thead>
        <tbody>{students.map((s) => (
          <tr key={s.key}><td>{s.roll}</td><td><button className="link" onClick={() => ctx.go("Student Detail", { key: s.key })}>{s.name}</button></td><td>
            {locked ? <St v={marks[s.key]} /> : (
              <div className="seg" style={{ margin: 0 }}>{[["P", "Present"], ["A", "Absent"], ["L", "Leave"]].map(([v, label]) => (
                <button key={v} disabled={!open} aria-pressed={draft[s.key] === v} onClick={() => setDraft({ ...draft, [s.key]: v })}>{label}</button>
              ))}</div>
            )}
          </td></tr>
        ))}</tbody>
      </table></div>
      {err && <p className="error" role="alert">{err}</p>}
      {!locked && <button className="btn" disabled={!open} onClick={submit}>{saved ? "Save changes" : "Submit attendance"}</button>}
      {locked && <button className="btn outline" onClick={() => setAsk(!ask)}>Change attendance</button>}
      {ask && (
        <div className="warn" role="status">
          Submitted attendance cannot be changed from here. Please contact:
          {CONTACTS.map((c) => <p key={c.role}><b>{c.role}</b>, {c.name}: <a href={`tel:${c.phone.replace(/-/g, "")}`}>{c.phone}</a></p>)}
        </div>
      )}
    </Card>
  );
}
