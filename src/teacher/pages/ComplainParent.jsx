import { useState } from "react";
import Card from "../components/Card";
import { today, fmt, classesOf, studentsOf, studentByKey } from "../components/utils";

const CATS = ["Homework", "Behaviour", "Attendance", "Marks", "Other"];

export default function ComplainParent({ ctx }) {
  const { teacher, sent, setSent, go, params } = ctx;
  const pre = studentByKey(params.key);
  const [cls, setCls] = useState(pre?.cls || classesOf(teacher).find((x) => studentsOf(x).length) || classesOf(teacher)[0] || "");
  const [key, setKey] = useState(pre?.key || "");
  const [cat, setCat] = useState(CATS[0]);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const list = studentsOf(cls);
  const sk = list.some((s) => s.key === key) ? key : list[0]?.key || "";
  const submit = (e) => {
    e.preventDefault();
    if (!sk) return;
    setSent([{ id: Date.now(), by: teacher.id, studentKey: sk, cat, text, date: today() }, ...sent]);
    setText(""); setNotice("Complaint saved. The parent will see it after the Manager approves it.");
  };
  return (
    <div className="grid">
      <Card title="New complaint">
        <form onSubmit={submit}>
          <div className="row">
            <label className="grow">Class<select value={cls} onChange={(e) => setCls(e.target.value)}>{classesOf(teacher).map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="grow">Student<select value={sk} onChange={(e) => setKey(e.target.value)}>{list.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}</select></label>
          </div>
          <label>Type<select value={cat} onChange={(e) => setCat(e.target.value)}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Message<textarea rows="4" required value={text} onChange={(e) => setText(e.target.value)} /></label>
          {!list.length && <p className="notice" role="status">There are no students in this class yet. Ask Reception or the Manager to add students.</p>}
          <button className="btn" disabled={!sk}>Save complaint</button>
          {notice && <p className="notice" role="status">{notice}</p>}
        </form>
      </Card>
      <Card title="Your sent complaints">
        {sent.filter((c) => c.by === teacher.id).length === 0 && <p className="muted">Nothing sent yet.</p>}
        {sent.filter((c) => c.by === teacher.id).map((c) => { const s = studentByKey(c.studentKey); if (!s) return null; return (
          <article className="item" key={c.id}>
            <div className="between"><button className="link" onClick={() => go("Student Detail", { key: s.key })}>{s.name} ({s.cls})</button><span className="tag">{c.cat}</span></div>
            <p className="muted">{fmt(c.date)}: {c.text}</p>
          </article>
        ); })}
      </Card>
    </div>
  );
}