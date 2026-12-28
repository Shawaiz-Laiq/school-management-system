import { useState } from "react";
import Card from "../components/Card";
import { fmt } from "../components/utils";
import { useExams, STATUS, endHM } from "../../Exam/examStore";
import { Summary, Preview, Submissions } from "../../Exam/OnlineParts";
import { BankPanel, BulkBox } from "../../Exam/BankParts";

const TABS = ["To make", "Sent to manager", "Live exams", "Answers"];
const blank = (e, i) => (i < e.mcqCount ? { type: "mcq", text: "", options: ["", "", "", ""], answer: 0, marks: e.mcqMarks } : { type: "written", text: "", marks: e.qMarks });
const init = (e) => Array.from({ length: e.mcqCount + e.qCount }, (_, i) => e.questions[i] || blank(e, i));

export default function OnlineExam({ ctx }) {
  const { teacher } = ctx;
  const [exams, setExams] = useExams();
  const [tab, setTab] = useState(TABS[0]);
  const [editId, setEditId] = useState(null);
  const [view, setView] = useState(null);
  const [qs, setQs] = useState([]);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const mine = exams.filter((e) => e.teacherId === teacher.id);
  const lists = { "To make": mine.filter((e) => e.status === "waiting"), "Sent to manager": mine.filter((e) => e.status === "review"), "Live exams": mine.filter((e) => e.status === "live") };
  const edit = mine.find((e) => e.id === editId);
  const open = (e) => { setEditId(e.id); setQs(init(e)); setErr(""); setNote(""); };
  const setQ = (i, patch) => setQs(qs.map((q, n) => (n === i ? { ...q, ...patch } : q)));
  const setOpt = (i, k, v) => setQ(i, { options: qs[i].options.map((o, n) => (n === k ? v : o)) });
  // bank ya bulk se aaye hue questions khali jagah par number ke hisab se lagte hain
  const fill = (type, items) => {
    let used = 0;
    setQs(qs.map((q) => {
      if (q.type !== type || q.text.trim() || used >= items.length) return q;
      const it = items[used++];
      return { ...q, text: it.text, ...(type === "mcq" ? { options: it.options, answer: it.answer } : {}) };
    }));
    const left = items.length - used;
    return `${used} added.${left ? ` ${left} did not fit: no empty ${type === "mcq" ? "MCQ" : "question"} place left.` : ""}`;
  };
  const save = (send) => {
    if (send) {
      const bad = qs.findIndex((q) => !q.text.trim() || !(Number(q.marks) > 0) || (q.type === "mcq" && (q.options.some((o) => !o.trim()) || new Set(q.options.map((o) => o.trim().toLowerCase())).size < 4)));
      if (bad >= 0) return setErr(`Question ${bad + 1} is not complete. Fill the question, marks and 4 different options.`);
    }
    setExams((l) => l.map((x) => (x.id === edit.id ? { ...x, questions: qs.map((q) => ({ ...q, marks: Number(q.marks) })), status: send ? "review" : "waiting", note: send ? "" : x.note } : x)));
    setErr("");
    if (send) { setEditId(null); setTab("Sent to manager"); } else setNote("Draft saved.");
  };

  if (edit) {
    return (
      <>
        <div className="row" style={{ margin: 0 }}><button className="btn outline sm" onClick={() => setEditId(null)}>Back</button></div>
        <Card title={`Make the paper: class ${edit.cls}, ${edit.subject}`}>
          <Summary e={edit} />
          {edit.note && <p className="warn">Manager's note: {edit.note}</p>}
        </Card>
        <Card title="Question bank and bulk add">
          <p className="muted">Questions go into the empty places below, one after the other.</p>
          <BankPanel cls={edit.cls} subject={edit.subject} kind="mcq" marks={edit.mcqMarks} onAdd={(q) => fill("mcq", [q])} />
          <BulkBox kind="mcq" marks={edit.mcqMarks} onAdd={(items) => fill("mcq", items)} />
          <BankPanel cls={edit.cls} subject={edit.subject} kind="written" marks={edit.qMarks} onAdd={(q) => fill("written", [q])} />
          <BulkBox kind="written" marks={edit.qMarks} onAdd={(items) => fill("written", items)} />
        </Card>
        {qs.map((q, i) => (
          <Card key={i} title={q.type === "mcq" ? `MCQ ${i + 1} of ${edit.mcqCount}` : `Question ${i + 1 - edit.mcqCount} of ${edit.qCount}`}>
            <label>Question<textarea rows="2" value={q.text} onChange={(e) => setQ(i, { text: e.target.value })} /></label>
            {q.type === "mcq" && ["A", "B", "C", "D"].map((L, k) => (
              <div className="row" key={L} style={{ alignItems: "center", flexWrap: "nowrap" }}>
                <input type="radio" name={`ans${i}`} aria-label={`Option ${L} is correct`} style={{ width: 20, margin: 0 }} checked={q.answer === k} onChange={() => setQ(i, { answer: k })} />
                <label className="grow" style={{ margin: 0 }}>Option {L}<input value={q.options[k]} onChange={(e) => setOpt(i, k, e.target.value)} /></label>
              </div>
            ))}
            {q.type === "mcq" && <p className="muted">Select the round button of the correct option.</p>}
            <label>Marks<input className="mark" type="number" min="1" value={q.marks} onChange={(e) => setQ(i, { marks: e.target.value })} /></label>
          </Card>
        ))}
        {err && <p className="error" role="alert">{err}</p>}
        {note && <p className="notice" role="status">{note}</p>}
        <div className="row"><button className="btn outline" onClick={() => save(false)}>Save draft</button><button className="btn" onClick={() => save(true)}>Send to manager</button></div>
      </>
    );
  }
  return (
    <>
      <div className="seg">{TABS.map((t) => <button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setView(null); }}>{t}{lists[t] ? ` (${lists[t].length})` : ""}</button>)}</div>
      {tab === "Answers" ? <Submissions exams={lists["Live exams"]} canMark /> : (
        <Card title={tab}>
          {lists[tab].length === 0 && <p className="muted">Nothing here.</p>}
          {lists[tab].map((e) => (
            <article className="item" key={e.id}>
              <div className="between"><b>Class {e.cls}, {e.subject}</b><span className={e.status === "live" ? "tag ok" : "tag"}>{STATUS[e.status]}</span></div>
              <p className="muted">{fmt(e.date)}, {e.start} to {endHM(e)}. {e.mcqCount} MCQs and {e.qCount} written questions.</p>
              {e.note && <p className="warn">Manager's note: {e.note}</p>}
              <div className="row">
                {e.status === "waiting" && <button className="btn sm" onClick={() => open(e)}>{e.questions.length ? "Edit questions" : "Make questions"}</button>}
                {e.status !== "waiting" && <button className="btn outline sm" onClick={() => setView(view === e.id ? null : e.id)}>{view === e.id ? "Hide questions" : "See questions"}</button>}
              </div>
              {view === e.id && <Preview e={e} />}
            </article>
          ))}
        </Card>
      )}
    </>
  );
}
