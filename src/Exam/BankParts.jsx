import { useState } from "react";
import Card from "../teacher/components/Card";
import { HELP, subjectsOfClass } from "../teacher/data/demo";
import { classesOf, teachesOf } from "../teacher/components/utils";
import { classList } from "../Reception/components/shared";
import { bank, addCustom, removeCustom, parseMcq, parseWritten, SRC } from "./questionBank";

HELP["Question Bank"] = ["Question Bank", "Pick a class and subject. MCQs and written questions from last year's exam and the last monthly test are ready.", "Use Add many to type one question on every line. The system splits them and numbers them.", "The same questions appear when you make a paper."];

// Har line ek question: system khud alag alag question bana kar number laga deta hai
export function BulkBox({ kind, marks: m0, onAdd }) {
  const mcq = kind === "mcq";
  const [text, setText] = useState("");
  const [marks, setMarks] = useState(m0 ?? (mcq ? 1 : 5));
  const [msg, setMsg] = useState("");
  const [errs, setErrs] = useState([]);
  const run = () => {
    const r = (mcq ? parseMcq : parseWritten)(text, Number(marks) || 1);
    setErrs(r.errors);
    setMsg(r.items.length ? onAdd(r.items) || `${r.items.length} questions added.` : "");
    setText(r.bad.join("\n"));
  };
  return (
    <details className="item">
      <summary><b>Add many {mcq ? "MCQs" : "questions"} at once</b> (one on every line)</summary>
      <p className="muted" style={{ margin: "6px 0" }}>{mcq
        ? "Write one MCQ on each line: Question | option 1 | option 2 | option 3 | option 4. Put * before the correct option, or write A, B, C or D at the end."
        : "Write one question on each line. Numbers like 1. or Q2) are removed. Put the marks at the end like [5]."}</p>
      <textarea dir="auto" rows="6" value={text} onChange={(e) => setText(e.target.value)} placeholder={mcq ? "What is 5 + 3? | 6 | *8 | 9 | 7" : "Define a noun. [3]\nWrite a short note on your school."} />
      {m0 === undefined && <label>Marks for each question<input className="mark" type="number" min="1" value={marks} onChange={(e) => setMarks(e.target.value)} /></label>}
      <button type="button" className="btn sm" style={{ marginTop: 10 }} disabled={!text.trim()} onClick={run}>Split into questions</button>
      {msg && <p className="notice" role="status">{msg}</p>}
      {errs.map((e) => <p className="error" key={e}>{e}</p>)}
    </details>
  );
}

// Paper banate waqt bank se click kar ke question lena
export function BankPanel({ cls, subject, kind, marks, onAdd }) {
  const [src, setSrc] = useState("all");
  const [q, setQ] = useState("");
  const [done, setDone] = useState([]);
  const [msg, setMsg] = useState("");
  const list = bank(cls, subject)[kind];
  const shown = list.filter((x) => (src === "all" || x.srcKey === src) && x.text.toLowerCase().includes(q.toLowerCase())).slice(0, 60);
  const add = (x) => {
    const r = onAdd({ ...x, marks: marks ?? x.marks });
    setMsg(typeof r === "string" ? r : "");
    if (!/not fit/.test(r || "")) setDone([...done, x.id]);
  };
  return (
    <details className="item">
      <summary><b>Question bank: {subject}, class {cls}, {kind === "mcq" ? "MCQs" : "written questions"}</b> ({list.length})</summary>
      <div className="row">
        <label className="grow">Taken from<select value={src} onChange={(e) => setSrc(e.target.value)}><option value="all">All</option>{Object.entries(SRC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="grow">Search<input dir="auto" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>
      {msg && <p className="notice" role="status">{msg}</p>}
      {list.length === 0 && <p className="muted">No questions yet for this subject.</p>}
      {shown.map((x) => (
        <div className="between item" key={x.id} style={{ alignItems: "center" }}>
          <div dir="auto" style={{ flex: 1 }}>{x.text}
            {kind === "mcq" && <div className="muted">{x.options.map((o, i) => `${"ABCD"[i]}) ${o}${i === x.answer ? " ✓" : ""}`).join("   ")}</div>}
            <span className="tag">{x.src}</span></div>
          <button type="button" className="btn outline sm" disabled={done.includes(x.id)} onClick={() => add(x)}>{done.includes(x.id) ? "Added" : "Add"}</button>
        </div>
      ))}
    </details>
  );
}

// Manager aur teacher ka Question Bank page
export function QuestionBankPage({ classes, subjectsFor }) {
  const [cls, setCls] = useState(classes[0] || "");
  const [sub, setSub] = useState("");
  const [kind, setKind] = useState("mcq");
  const [src, setSrc] = useState("all");
  const [q, setQ] = useState("");
  const [, tick] = useState(0);
  if (!classes.length) return <Card title="Question bank"><p className="muted">No class yet.</p></Card>;
  const subs = subjectsFor(cls);
  const subject = subs.includes(sub) ? sub : subs[0];
  if (!subject) return <Card title="Question bank"><p className="muted">No subject for this class.</p></Card>;
  const all = bank(cls, subject);
  const list = all[kind].filter((x) => (src === "all" || x.srcKey === src) && x.text.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Card title="Question bank">
        <div className="seg">{classes.map((c) => <button key={c} aria-pressed={c === cls} onClick={() => setCls(c)}>{c}</button>)}</div>
        <div className="row">
          <label className="grow">Subject<select value={subject} onChange={(e) => setSub(e.target.value)}>{subs.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label className="grow">Taken from<select value={src} onChange={(e) => setSrc(e.target.value)}><option value="all">All</option>{Object.entries(SRC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="grow">Search<input dir="auto" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        </div>
        <div className="seg" style={{ marginTop: 12 }}>
          <button aria-pressed={kind === "mcq"} onClick={() => setKind("mcq")}>MCQs ({all.mcq.length})</button>
          <button aria-pressed={kind === "written"} onClick={() => setKind("written")}>Written questions ({all.written.length})</button>
        </div>
        <BulkBox key={cls + subject + kind} kind={kind} onAdd={(items) => { addCustom(cls, subject, kind, items); tick((n) => n + 1); return `${items.length} questions added as Question ${all[kind].length + 1} to ${all[kind].length + items.length}.`; }} />
      </Card>
      <Card title={`${subject}, class ${cls}: ${kind === "mcq" ? "MCQs" : "written questions"} (${list.length})`}>
        {list.length === 0 && <p className="muted">Nothing found.</p>}
        {list.map((x, i) => (
          <article className="item" key={x.id}>
            <div className="between"><b dir="auto">{i + 1}. {x.text}</b><span className={x.srcKey === "added" ? "tag ok" : "tag"}>{x.src}</span></div>
            {kind === "mcq" && <ol type="A" style={{ margin: "6px 0 0" }}>{x.options.map((o, k) => <li key={k} dir="auto" style={k === x.answer ? { fontWeight: 700, color: "var(--ok)" } : undefined}>{o}</li>)}</ol>}
            <div className="between"><span className="muted">{x.marks} marks</span>
              {x.srcKey === "added" && <button className="btn outline sm" onClick={() => { removeCustom(cls, subject, kind, x.id); tick((n) => n + 1); }}>Delete</button>}</div>
          </article>
        ))}
      </Card>
    </>
  );
}

export const ManagerBank = () => <QuestionBankPage classes={classList()} subjectsFor={subjectsOfClass} />;
export const TeacherBank = ({ ctx }) => <QuestionBankPage classes={classesOf(ctx.teacher).filter(Boolean)} subjectsFor={(c) => teachesOf(ctx.teacher, c)} />;
