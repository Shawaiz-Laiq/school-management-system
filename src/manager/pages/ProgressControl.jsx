import { useState } from "react";
import { useStored, allStudents, studentsOf, teachesOf, today, nowHM } from "../../teacher/components/utils";
import { PAPERS } from "../../teacher/data/demo";
import { loadOpen, saveOpen, liveTeachers } from "../../teacher/components/progressOpen";
import { attendanceSummary, subjectResults, emptyRatings, ratingOptions } from "../../teacher/pages/OverallProgressReport";

const classNames = () => [...new Set(allStudents().filter((s) => !s.deleted).map((s) => s.cls))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const Pick = ({ label, value, onChange, options }) => (
  <label>{label}<select value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
);

// 1) Manager report ON / OFF karta hai: sab teachers, ek teacher, ya ek student
export function ProgressSwitch() {
  const [open, setOpen] = useState(loadOpen);
  const [teacherId, setTeacherId] = useState("");
  const [cls, setCls] = useState(classNames()[0] || "");
  const [studentKey, setStudentKey] = useState("");
  const save = (next) => { saveOpen(next); setOpen(next); };
  const flip = (group, id) => {
    const next = { ...open[group] };
    if (next[id]) delete next[id]; else next[id] = true;
    save({ ...open, [group]: next });
  };
  const teacherName = (id) => liveTeachers().find((t) => t.id === id)?.name || id;
  const studentName = (key) => { const s = allStudents().find((x) => x.key === key); return s ? `${s.name} (${s.cls})` : key; };
  const onList = [...Object.keys(open.teachers).map((id) => ["teachers", id, teacherName(id)]), ...Object.keys(open.students).map((k) => ["students", k, studentName(k)])];

  return <section className="card" style={{ padding: 16 }}>
    <h2 style={{ marginTop: 0 }}>Progress report: on / off</h2>
    <div className="item between">
      <div><b>All teachers</b> <span className={open.all ? "tag ok" : "tag"}>{open.all ? "On" : "Off"}</span></div>
      <button type="button" className="btn sm" onClick={() => save({ ...open, all: !open.all })}>{open.all ? "Turn off" : "Turn on"}</button>
    </div>
    <Pick label="One teacher" value={teacherId} onChange={setTeacherId} options={[["", "Select a teacher"], ...liveTeachers().map((t) => [t.id, `${t.name} (${t.id})`])]} />
    <button type="button" className="btn sm" disabled={!teacherId} onClick={() => flip("teachers", teacherId)}>{open.teachers[teacherId] ? "Turn off" : "Turn on"} for this teacher</button>
    <Pick label="Class" value={cls} onChange={(v) => { setCls(v); setStudentKey(""); }} options={classNames().map((c) => [c, c])} />
    <Pick label="One student" value={studentKey} onChange={setStudentKey} options={[["", "Select a student"], ...studentsOf(cls).map((s) => [s.key, `${s.roll} - ${s.name}`])]} />
    <button type="button" className="btn sm" disabled={!studentKey} onClick={() => flip("students", studentKey)}>{open.students[studentKey] ? "Turn off" : "Turn on"} for this student</button>
    {!!onList.length && <>
      <p className="muted">On now (click to turn off):</p>
      <div className="row">{onList.map(([group, id, name]) => <button type="button" key={group + id} className="btn outline sm" onClick={() => flip(group, id)}>{name} ✕</button>)}</div>
    </>}
    {open.all && !!onList.length && <p className="muted">"All teachers" is on, so everything is open.</p>}
  </section>;
}

// 2) Teacher ne submit nahi ki to Manager khud submit kare
export function ManagerSubmit({ reports, setReports }) {
  const [att] = useStored("attendance", {});
  const [papers] = useStored("papers", PAPERS);
  const [marks] = useStored("marks", {});
  const [cls, setCls] = useState(classNames()[0] || "");
  const [studentKey, setStudentKey] = useState("");
  const [pick, setPick] = useState(null);
  const [form, setForm] = useState({});
  const [note, setNote] = useState("");
  const year = today().slice(0, 4);
  const students = studentsOf(cls);
  const student = students.find((s) => s.key === studentKey) || students[0];
  const find = (t, subject) => reports.find((r) => r.teacherId === t.id && r.studentKey === student?.key && r.subject === subject && String(r.year) === year);
  const rows = liveTeachers().flatMap((t) => {
    const taught = teachesOf(t, cls);
    const list = taught.length ? taught : t.classTeacher === cls ? ["Class Teacher Overall"] : [];
    return list.map((subject) => ({ t, subject, done: find(t, subject) }));
  });
  const reset = () => { setPick(null); setNote(""); };
  const start = (row) => { setPick(row); setNote(""); setForm({ ratings: emptyRatings, grade: "Good", comments: "", recommendations: "", classTeacherComment: "" }); };
  const set = (key, value) => setForm({ ...form, [key]: value });

  const submit = (e) => {
    e.preventDefault();
    const { t, subject } = pick;
    if (find(t, subject)) { setPick(null); return setNote("This report is already submitted."); }
    const now = `${today()} ${nowHM()}`;
    setReports([...reports, {
      id: Date.now(), teacherId: t.id, teacherName: t.name, class: cls,
      studentKey: student.key, studentName: student.name, roll: student.roll, subject, year,
      attendance: attendanceSummary(att, student, year),
      results: subjectResults(papers, marks, t, student, subject, year),
      ...form, submittedBy: "Manager", createdAt: now, updatedAt: now, managerViewedAt: "",
    }]);
    setPick(null); setNote(`Submitted for ${student.name}: ${subject}.`);
  };

  const ratingSelect = (label, value, onChange) => <Pick key={label} label={label} value={value} onChange={onChange} options={ratingOptions.map((o) => [o, o])} />;

  return <section className="card" style={{ padding: 16 }}>
    <h2 style={{ marginTop: 0 }}>Submit a report yourself</h2>
    <p className="muted">Pending reports of {year}. Attendance and marks are filled in automatically.</p>
    <Pick label="Class" value={cls} onChange={(v) => { setCls(v); setStudentKey(""); reset(); }} options={classNames().map((c) => [c, c])} />
    <Pick label="Student" value={student?.key || ""} onChange={(v) => { setStudentKey(v); reset(); }} options={students.map((s) => [s.key, `${s.roll} - ${s.name}`])} />
    {student && rows.map((row) => <div className="item between" key={row.t.id + row.subject}>
      <span><b>{row.subject}</b> · {row.t.name}</span>
      {row.done
        ? <span className="tag ok">{row.done.submittedBy === "Manager" ? "Submitted by Manager" : "Submitted"}</span>
        : <button type="button" className="btn sm" onClick={() => start(row)}>Fill and submit</button>}
    </div>)}
    {pick && student && <form onSubmit={submit}>
      <h3>{student.name}: {pick.subject} ({pick.t.name})</h3>
      {[["uniform", "Uniform"], ["behaviour", "Behaviour"], ["study", "Study habits"], ["homework", "Homework"], ["participation", "Class participation"], ["discipline", "Discipline"]]
        .map(([key, label]) => ratingSelect(label, form.ratings[key], (v) => set("ratings", { ...form.ratings, [key]: v })))}
      {ratingSelect("Overall Subject Grade", form.grade, (v) => set("grade", v))}
      <label>Comments<textarea rows="3" value={form.comments} onChange={(e) => set("comments", e.target.value)} /></label>
      <label>Recommendations<textarea rows="3" value={form.recommendations} onChange={(e) => set("recommendations", e.target.value)} /></label>
      {pick.t.classTeacher === cls && <label>Class Teacher's Overall Comment<textarea rows="3" value={form.classTeacherComment} onChange={(e) => set("classTeacherComment", e.target.value)} /></label>}
      <div className="row">
        <button className="btn">Submit report</button>
        <button type="button" className="btn outline" onClick={reset}>Cancel</button>
      </div>
    </form>}
    {note && <p className="notice" role="status">{note}</p>}
  </section>;
}
