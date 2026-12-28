
import { useState, useEffect } from "react";
import Card from "../components/Card";
import { fmt, today, classesOf, teachesOf } from "../components/utils";
import { openTypes, Closed } from "../components/ExamControl";
import { BankPanel, BulkBox } from "../../Exam/BankParts";

export default function CreatePaper({ ctx }) {
  const { teacher, papers, setPapers, go } = ctx;

  const classes = classesOf(teacher);
  const blank = { text: "", marks: 5 };

  const [open, setOpen] = useState(openTypes);
  const [cls, setCls] = useState(classes[0] || "");
  const [subject, setSubject] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState(openTypes()[0] || "");
  const [date, setDate] = useState(today());
  const [qs, setQs] = useState([blank]);
  const [notice, setNotice] = useState("");
  const [err, setErr] = useState("");

  // Manager ki latest ON/OFF settings check
  useEffect(() => {
    const check = () => {
      const latest = openTypes();
      setOpen(latest);
      setType((old) => latest.includes(old) ? old : latest[0] || "");
    };

    check();
    window.addEventListener("focus", check);
    return () => window.removeEventListener("focus", check);
  }, []);

  const subjects = teachesOf(teacher, cls);
  const sub = subjects.includes(subject) ? subject : subjects[0];

  const edit = (i, k, v) => {
    setQs((old) =>
      old.map((q, n) => n === i ? { ...q, [k]: v } : q)
    );
  };

  const total = qs.reduce((a, q) => a + Number(q.marks || 0), 0);

  const submit = (e) => {
    e.preventDefault();

    const latest = openTypes();

    if (!latest.includes(type)) {
      setOpen(latest);
      setErr("Manager has closed this test or exam.");
      return;
    }

    if (date < today()) {
      setErr("Paper date cannot be in the past. Choose today or a later date.");
      return;
    }

    if (!sub) {
      setErr("No subject is available for this class.");
      return;
    }

    setErr("");

    setPapers([
      ...papers,
      {
        id: Date.now(),
        teacherId: teacher.id,
        cls,
        subject: sub,
        type,
        title,
        date,
        questions: qs.map((q) => ({
          ...q,
          marks: Number(q.marks)
        }))
      }
    ]);

    setTitle("");
    setQs([blank]);
    setNotice(`${type} paper saved for class ${cls}, ${sub}.`);
  };

  const mine = papers.filter((p) => p.teacherId === teacher.id);

  if (!open.length) return <Closed title="Create Paper" />;

  return (
    <div className="grid">

      <Card title="Create Paper">

        {/* TOP: Manager Open Test / Exam */}
        <div className="item">
          <b>Manager has opened:</b>

          <div className="seg">
            {open.map((t) => (
              <button
                type="button"
                key={t}
                aria-pressed={type === t}
                onClick={() => {
                  setType(t);
                  setNotice("");
                  setErr("");
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <p className="muted">
            Selected: <b>{type}</b>
          </p>
        </div>

        <form onSubmit={submit}>

          <div className="row">
            <label className="grow">
              Class
              <select
                value={cls}
                onChange={(e) => {
                  setCls(e.target.value);
                  setSubject("");
                }}
              >
                {classes.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>

            <label className="grow">
              Subject
              <select
                value={sub || ""}
                onChange={(e) => setSubject(e.target.value)}
              >
                {subjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="row">
            <label className="grow">
              Title
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <label>
              Date
              <input
                type="date"
                required
                min={today()}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErr("");
                }}
              />
            </label>
          </div>

          <p className="notice">
            Paper type: <b>{type}</b>
          </p>

          {sub && <BankPanel cls={cls} subject={sub} kind="written" onAdd={(q) => { setQs((l) => [...l.filter((x) => x.text.trim()), { text: q.text, marks: q.marks }]); return "Added below."; }} />}
          <BulkBox kind="written" onAdd={(items) => { setQs((l) => [...l.filter((x) => x.text.trim()), ...items.map(({ text, marks }) => ({ text, marks }))]); return `${items.length} questions added and numbered below.`; }} />
          {qs.map((q, i) => (
            <div className="row" key={i}>
              <label className="grow">
                Question {i + 1}
                <input
                  required
                  value={q.text}
                  onChange={(e) => edit(i, "text", e.target.value)}
                />
              </label>

              <label>
                Marks
                <input
                  className="mark"
                  type="number"
                  min="1"
                  required
                  value={q.marks}
                  onChange={(e) => edit(i, "marks", e.target.value)}
                />
              </label>

              {qs.length > 1 && (
                <button
                  type="button"
                  className="btn outline"
                  onClick={() =>
                    setQs(qs.filter((_, n) => n !== i))
                  }
                >
                  Remove
                </button>
              )}
            </div>
          ))}

          <p className="notice">Total marks: {total}</p>

          <div className="row">
            <button
              type="button"
              className="btn outline"
              onClick={() => setQs([...qs, blank])}
            >
              Add question
            </button>

            <button className="btn">Save paper</button>
          </div>

          {err && <p className="error" role="alert">{err}</p>}
          {notice && <p className="notice" role="status">{notice}</p>}

        </form>
      </Card>

      <Card title="Your papers">

        {mine.length === 0 && (
          <p className="muted">No papers yet.</p>
        )}

        {mine.map((p) => (
          <article className="item" key={p.id}>

            <div className="between">
              <b>{p.title}</b>
              <span className="tag ok">
                {p.type || "Monthly Test"}
              </span>
            </div>

            <p className="muted">
              {p.cls}, {p.subject}
            </p>

            <p className="muted">
              {fmt(p.date)}, {p.questions.length} questions,{" "}
              {p.questions.reduce((a, q) => a + q.marks, 0)} marks
            </p>

            {p.submitted ? (
              <p className="notice">
                Submitted on {fmt(p.submittedAt)}
              </p>
            ) : (
              <div className="row">

                {open.includes(p.type || "Monthly Test") ? (
                  <button
                    className="btn sm"
                    onClick={() =>
                      go("Check Paper", { paperId: p.id })
                    }
                  >
                    Check
                  </button>
                ) : (
                  <span className="tag">Closed</span>
                )}

                <button
                  className="btn outline sm"
                  onClick={() =>
                    setPapers(papers.filter((x) => x.id !== p.id))
                  }
                >
                  Delete
                </button>

              </div>
            )}

          </article>
        ))}

      </Card>
    </div>
  );
}
