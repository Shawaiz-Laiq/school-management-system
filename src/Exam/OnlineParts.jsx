import { useState } from "react";
import Card from "../teacher/components/Card";
import { TEACHERS } from "../teacher/data/demo";
import { fmt, dayName, studentsOf } from "../teacher/components/utils";
import { useSubs, endHM, totalMarks, clean } from "./examStore";

export const Summary = ({ e }) => (
  <div className="kv">{[["Class", e.cls], ["Subject", e.subject], ["Date", `${fmt(e.date)} ${dayName(e.date)}`], ["Time", `${e.start} to ${endHM(e)}`], ["MCQs", e.mcqCount], ["Written questions", e.qCount], ["Total marks", totalMarks(e)], ["Teacher", TEACHERS.find((t) => t.id === e.teacherId)?.name || "-"]]
    .map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
);

export const Preview = ({ e }) => (e.questions || []).map((q, i) => (
  <article className="item" key={i}>
    <b>{i + 1}. {q.text}</b> <span className="muted">({q.marks} marks)</span>
    {q.type === "mcq" && <ol type="A" style={{ margin: "6px 0 0" }}>{q.options.map((o, k) => <li key={k} style={k === q.answer ? { fontWeight: 700, color: "var(--ok)" } : undefined}>{o}</li>)}</ol>}
  </article>
));

// Students ke answers. canMark = teacher (written answers par number deta hai). Manager sirf dekhta hai.
export function Submissions({ exams, canMark, startId }) {
  const [subs, setSubs] = useSubs();
  const [id, setId] = useState(String(startId || exams[0]?.id || ""));
  const [sel, setSel] = useState(null);
  const [marks, setMarks] = useState({});
  const [err, setErr] = useState("");
  const exam = exams.find((e) => String(e.id) === id) || exams[0];
  if (!exam) return <Card title="Answers"><p className="muted">No live online exam yet.</p></Card>;
  const sub = (s) => subs.find((x) => x.examId === exam.id && x.studentKey === s.key);
  const wIdx = exam.questions.map((q, i) => (q.type === "written" ? i : -1)).filter((i) => i >= 0);
  const wSum = (x) => Object.values(x.written || {}).reduce((a, v) => a + Number(v || 0), 0);
  const open = (s) => { setSel(s); setErr(""); setMarks({ ...(sub(s).written || {}) }); };
  const save = () => {
    if (wIdx.some((i) => marks[i] === undefined || marks[i] === "" || Number(marks[i]) < 0 || Number(marks[i]) > exam.questions[i].marks)) return setErr("Enter a number for every written question. It cannot be above that question's marks.");
    const x = sub(sel);
    setSubs((l) => l.map((y) => (y.id === x.id ? { ...y, written: Object.fromEntries(wIdx.map((i) => [i, Number(marks[i])])), checked: true } : y)));
    setSel(null);
  };
  if (sel) {
    const x = sub(sel);
    return (
      <Card title={`${sel.name} (roll ${sel.roll}), ${exam.subject}`}>
        <button className="btn outline sm" onClick={() => setSel(null)}>Back to list</button>
        <p className="notice">MCQ: {x.mcq.got} / {x.mcq.max}</p>
        {exam.questions.map((q, i) => (
          <article className="item" key={i}>
            <b>{i + 1}. {q.text}</b> <span className="muted">({q.marks} marks)</span>
            {q.type === "mcq" ? (() => { const right = x.answers[i] === q.options[q.answer]; return (
              <p>Answer: <b>{x.answers[i] || "Not answered"}</b> <span className={right ? "tag ok" : "tag"}>{right ? "Correct" : `Correct: ${q.options[q.answer]}`}</span></p>); })()
              : <>
                <div className="item answer-view" dir="auto" style={{ background: "var(--panel)" }} dangerouslySetInnerHTML={{ __html: clean(x.answers[i]) || "<i>No answer</i>" }} />
                {canMark ? <label>Marks (out of {q.marks})<input className="mark" type="number" min="0" max={q.marks} value={marks[i] ?? ""} onChange={(e) => setMarks({ ...marks, [i]: e.target.value })} /></label>
                  : <p className="notice">{x.checked ? `Marks: ${x.written?.[i] ?? 0} / ${q.marks}` : "Not checked yet"}</p>}
              </>}
          </article>
        ))}
        {err && <p className="error" role="alert">{err}</p>}
        {canMark && wIdx.length > 0 && <button className="btn" onClick={save}>Submit marks</button>}
      </Card>
    );
  }
  const total = totalMarks(exam);
  return (
    <Card title="Student answers">
      <label>Exam<select value={exam.id} onChange={(e) => setId(e.target.value)}>{exams.map((e) => <option key={e.id} value={e.id}>{e.cls}, {e.subject}, {fmt(e.date)}</option>)}</select></label>
      <p className="notice">{studentsOf(exam.cls).filter((s) => sub(s)).length} of {studentsOf(exam.cls).length} students submitted. Total marks {total}.</p>
      <div className="scroll"><table>
        <thead><tr><th>Roll</th><th>Name</th><th>Status</th><th>MCQ</th><th>Written</th><th>Total</th><th /></tr></thead>
        <tbody>{studentsOf(exam.cls).map((s) => { const x = sub(s); return (
          <tr key={s.key}><td>{s.roll}</td><td>{s.name}</td>
            <td><span className={x ? (x.checked ? "tag ok" : "tag") : "tag"}>{!x ? "Not attended" : x.checked ? "Checked" : "Submitted"}</span></td>
            <td>{x ? `${x.mcq.got} / ${x.mcq.max}` : "-"}</td><td>{x ? (x.checked ? wSum(x) : "Pending") : "-"}</td><td>{x?.checked ? `${x.mcq.got + wSum(x)} / ${total}` : "-"}</td>
            <td>{x && <button className="btn outline sm" onClick={() => open(s)}>{canMark ? (x.checked ? "Edit marks" : "Check") : "View"}</button>}</td></tr>); })}</tbody>
      </table></div>
    </Card>
  );
}
