import ExamLive from "./ExamLive";
import { useEffect, useState } from "react";
import Card from "../../teacher/components/Card";
import { TEACHERS, subjectsOfClass } from "../../teacher/data/demo";
import { today, nowHM, fmt, teachesOf } from "../../teacher/components/utils";
import { classList, Table } from "../../Reception/components/shared";
import { useExams, STATUS, endHM, notifyTeacher } from "../../Exam/examStore";
import { Summary,  Submissions } from "../../Exam/OnlineParts";

const staff = () => TEACHERS.filter((t) => !t.deleted && !t.blocked);
const chip = (s) => <span className={s === "live" ? "tag ok" : "tag"}>{STATUS[s]}</span>;

let lastOpen = null;

// Sirf band (off) exam ki date aur time badal sakte hain
function Schedule({ e, onSave }) {
  const [t, setT] = useState({ date: e.date, start: e.start, minutes: e.minutes });
  const [note, setNote] = useState("");
  const set = (x) => { setT({ ...t, [x.target.name]: x.target.value }); setNote(""); };
  const save = (x) => {
    x.preventDefault();
    if (t.date < today()) return setNote("The date cannot be in the past.");
    if (!(Number(t.minutes) >= 5)) return setNote("Minutes must be 5 or more.");
    onSave({ ...t, minutes: Math.floor(Number(t.minutes)) });
    setNote("Saved. Turn the exam on again, and print new admit cards if the date changed.");
  };
  return <form onSubmit={save}>
    <div className="row">
      <label className="grow">Date<input name="date" type="date" min={today()} required value={t.date} onChange={set} /></label>
      <label className="grow">Start time<input name="start" type="time" required value={t.start} onChange={set} /></label>
      <label className="grow">Minutes<input name="minutes" type="number" min="5" required value={t.minutes} onChange={set} /></label>
    </div>
    <button className="btn">Save new time</button>
    {note && <p className="notice" role="status">{note}</p>}
  </form>;
}

export function OnlineExams({ go, params }) {
  const [exams, setExams] = useExams();
  const classes = classList();
  const [f, setF] = useState({ cls: classes[0], subject: "", teacherId: "", date: today(), start: nowHM(), minutes: 30, mcqCount: 10, qCount: 3, mcqMarks: 1, qMarks: 5 });
  const [err, setErr] = useState("");
  const [more, setMore] = useState([]);
  const [note, setNote] = useState("");
  const [back, setBack] = useState("");
  const [openId, setOpenId] = useState(params?.examId || lastOpen);
  useEffect(() => { lastOpen = openId; }, [openId]); // auto refresh par yehi exam khula rahe
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const subjects = subjectsOfClass(f.cls);
  const subject = subjects.includes(f.subject) ? f.subject : subjects[0];
  const able = staff().filter((t) => teachesOf(t, f.cls).includes(subject));
  const teachers = able.length ? able : staff();
  const teacherId = teachers.some((t) => t.id === f.teacherId) ? f.teacherId : teachers[0]?.id;
  const name = (id) => TEACHERS.find((t) => t.id === id)?.name || "-";

  const create = (ev) => {
    ev.preventDefault();
    const n = (k) => Math.floor(Number(f[k]));
    if (n("mcqCount") + n("qCount") < 1) return setErr("Add at least one MCQ or one written question.");
    if (n("mcqCount") < 0 || n("qCount") < 0 || n("mcqCount") > 60 || n("qCount") > 20) return setErr("Up to 60 MCQs and 20 written questions.");
    if (n("minutes") < 5 || n("mcqMarks") < 1 || n("qMarks") < 1) return setErr("Minutes must be 5 or more and marks must be 1 or more.");
    if (f.date < today()) return setErr("The date cannot be in the past.");
    if (exams.some((x) => x.cls === f.cls && x.subject === subject && x.date === f.date)) return setErr(`Class ${f.cls} already has a ${subject} online exam on that day.`);
    // chune hue har subject ka alag exam, agle school din par
    const list = [subject, ...more.filter((x) => x !== subject && subjects.includes(x))];
    const day = new Date(f.date + "T12:00:00");
    const made = list.map((sub, i) => {
      if (i) do { day.setDate(day.getDate() + 1); } while (day.getDay() % 6 === 0);
      const tid = sub === subject ? teacherId : (staff().find((t) => teachesOf(t, f.cls).includes(sub))?.id || teacherId);
      return { id: Date.now() + i, salt: crypto.randomUUID(), cls: f.cls, subject: sub, teacherId: tid, date: day.toLocaleDateString("en-CA"), start: f.start, minutes: n("minutes"), mcqCount: n("mcqCount"), qCount: n("qCount"), mcqMarks: n("mcqMarks"), qMarks: n("qMarks"), status: "waiting", questions: [], note: "", created: today() };
    });
    setExams((l) => [...l, ...made]);
    made.forEach((exam) => notifyTeacher(exam.teacherId, `Online exam: class ${exam.cls}, ${exam.subject}`, `Please make the paper: ${exam.mcqCount} MCQs and ${exam.qCount} written questions.\n${fmt(exam.date)} at ${exam.start}, ${exam.minutes} minutes.\nOpen Online Exam in your menu.`));
    setErr(""); setNote(`${made.length} exam(s) created. The teachers have been told.`);
  };

  const e = exams.find((x) => x.id === openId);
  if (e) {
    const update = (patch) => setExams((l) => l.map((x) => (x.id === e.id ? { ...x, ...patch } : x)));
    return (
      <>
        <div className="row" style={{ margin: 0 }}><button className="btn outline sm" onClick={() => setOpenId(null)}>Back to exams</button></div>
        <Card title={`Class ${e.cls}, ${e.subject}`}>
          <Summary e={e} />
          <p style={{ marginTop: 10 }}>{chip(e.status)} <span className="muted">Created {fmt(e.created)}</span></p>
          {e.note && <p className="warn">Your note to the teacher: {e.note}</p>}
          {e.status === "waiting" && <p className="muted" style={{ marginTop: 8 }}>{name(e.teacherId)} has not sent the questions yet.</p>}
          {e.status === "review" && <>
            <p className="notice">Check the questions below. Press OK to add this exam to the online exams.</p>
            <div className="row">
              <button className="btn" onClick={() => { update({ status: "live", approved: today(), note: "" }); notifyTeacher(e.teacherId, `Online exam is live: ${e.cls}, ${e.subject}`, `Your ${e.subject} paper for class ${e.cls} was approved. It will open on ${fmt(e.date)} at ${e.start}.`); }}>{e.approved ? "Turn exam on again" : "OK, add to online exams"}</button>
            </div>
            <label>Or send it back with a note<textarea rows="2" value={back} onChange={(x) => setBack(x.target.value)} /></label>
            <button className="btn outline" disabled={!back.trim()} onClick={() => { update({ status: "waiting", note: back.trim() }); notifyTeacher(e.teacherId, `Please correct: ${e.cls}, ${e.subject}`, back.trim()); setBack(""); }}>Send back to teacher</button>
          </>}
          {e.status === "live" && <div className="row">
            <button className="btn" onClick={() => go("Admit Cards", { examId: e.id })}>Admit cards</button>
            <button className="btn outline" onClick={() => go("Online Results", { examId: e.id })}>Student answers</button>
            <button className="btn outline" onClick={() => window.confirm("Turn this exam off? Students giving it now will be stopped.") && update({ status: "review" })}>Take offline</button>
          </div>}
          {e.status === "live" && <p className="muted">To change the date or time, press Take offline first.</p>}
          {e.status !== "live" && <Schedule key={e.id} e={e} onSave={update} />}
          {e.status !== "live" && <button className="btn outline" onClick={() => { if (window.confirm("Delete this exam?")) { setExams((l) => l.filter((x) => x.id !== e.id)); setOpenId(null); } }}>Delete exam</button>}
        </Card>
        {e.approved && <ExamLive key={e.id} exam={e} />}
        {e.questions.length > 0 && <Card key={e.id} title="Edit questions"><EditQs e={e} onSave={(questions) => setExams((l) => l.map((x) => (x.id === e.id ? { ...x, questions } : x)))} /></Card>}
      </>
    );
  }
  const sel = (label, key, options) => <label className="grow">{label}<select name={key} value={f[key]} onChange={set}>{options}</select></label>;
  const num = (label, key, min) => <label className="grow">{label}<input name={key} type="number" min={min} required value={f[key]} onChange={set} /></label>;
  return (
    <>
      <Card title="New online exam">
        <form onSubmit={create}>
          <div className="row">
            {sel("Class", "cls", classes.map((c) => <option key={c}>{c}</option>))}
            <label className="grow">Subject<select value={subject} onChange={(x) => setF({ ...f, subject: x.target.value })}>{subjects.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="grow">Teacher<select value={teacherId} onChange={(x) => setF({ ...f, teacherId: x.target.value })}>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
          </div>
          <p className="muted">Add more subjects: {subjects.filter((s) => s !== subject).map((s) => <label key={s} style={{ display: "inline-block", marginRight: 12 }}><input type="checkbox" style={{ display: "inline", width: "auto", marginRight: 4 }} checked={more.includes(s)} onChange={() => setMore(more.includes(s) ? more.filter((x) => x !== s) : [...more, s])} />{s}</label>)}</p>
          <div className="row">
            <label className="grow">Date<input name="date" type="date" min={today()} required value={f.date} onChange={set} /></label>
            <label className="grow">Start time<input name="start" type="time" required value={f.start} onChange={set} /></label>
            {num("Minutes", "minutes", 5)}
          </div>
          <div className="row">{num("Number of MCQs", "mcqCount", 0)}{num("Marks per MCQ", "mcqMarks", 1)}{num("Number of written questions", "qCount", 0)}{num("Marks per question", "qMarks", 1)}</div>
          {err && <p className="error" role="alert">{err}</p>}
          {note && <p className="notice" role="status">{note}</p>}
          <button className="btn">Create exam</button>
        </form>
      </Card>
      <Card title={`Online exams (${exams.length})`}>
        {exams.length === 0 ? <p className="muted">No online exam yet.</p> : <Table head={["Class", "Subject", "When", "Paper", "Teacher", "Status", ""]} rows={[...exams].sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start)).map((x) => [
          x.cls, x.subject, `${fmt(x.date)} ${x.start} to ${endHM(x)}`, `${x.mcqCount} MCQs, ${x.qCount} questions`, name(x.teacherId), chip(x.status),
          <button className="btn outline sm" onClick={() => setOpenId(x.id)}>Open</button>])} />}
      </Card>
    </>
  );
}

export function OnlineResults({ params }) {
  const [exams] = useExams();
  return <Submissions exams={exams.filter((x) => x.status === "live")} startId={params?.examId} />;
}

function EditQs({ e, onSave }) {
  const [qs, setQs] = useState(e.questions);
  const [note, setNote] = useState("");
  const edit = (i, v) => { setQs(qs.map((q, n) => (n === i ? { ...q, ...v } : q))); setNote("Not saved yet."); };
  return <>
    {qs.map((q, i) => <div className="item" key={i}>
      {Object.keys(q).filter((k) => typeof q[k] === "string" && !["type", "id"].includes(k)).map((k) => <label key={k}>Question {i + 1}<input dir="auto" value={q[k]} onChange={(ev) => edit(i, { [k]: ev.target.value })} /></label>)}
      {q.options?.map((o, k) => <div className="row" key={k}><input type="radio" style={{ width: "auto" }} aria-label="Correct answer" checked={q.answer === k} onChange={() => edit(i, { answer: k })} /><input className="grow" dir="auto" value={o} onChange={(ev) => edit(i, { options: q.options.map((x, n) => (n === k ? ev.target.value : x)) })} /></div>)}
    </div>)}
    <button className="btn" onClick={() => { onSave(qs); setNote("Saved."); }}>Save changes</button>
    {note && <p className="notice">{note}</p>}
  </>;
}
