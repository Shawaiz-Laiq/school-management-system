import { useState } from "react";
import Card from "../components/Card";
import { today, fmt, classesOf, studentByKey } from "../components/utils";

export default function ParentComplaints({ ctx }) {
  const { teacher, complaints, setComplaints, go } = ctx;
  const [f, setF] = useState("All");
  const [draft, setDraft] = useState({});
  const [edit, setEdit] = useState(null);
  const mine = complaints.filter((c) => (c.to ? c.to.toLowerCase() === teacher.name.trim().toLowerCase() : classesOf(teacher).includes(c.cls)));
  const shown = mine.filter((c) => f === "All" || (f === "Pending") === !c.reply);
  const send = (c) => {
    if (!draft[c.id]?.trim()) return;
    setComplaints(complaints.map((x) => (x.id === c.id ? { ...x, reply: draft[c.id].trim(), replyDate: today() } : x)));
    setEdit(null);
  };
  return (
    <Card title="Complaints from parents">
      <div className="seg">{["All", "Pending", "Replied"].map((x) => <button key={x} aria-pressed={f === x} onClick={() => setF(x)}>{x}</button>)}</div>
      {shown.length === 0 && <p className="muted">Nothing here.</p>}
      {shown.map((c) => (
        <article className="item" key={c.id}>
          <div className="between"><b>{c.parent}</b><span className={c.reply ? "tag ok" : "tag"}>{c.reply ? "Replied" : "Pending"}</span></div>
          <p><button className="link" onClick={() => go("Student Detail", { key: c.studentKey })}>{studentByKey(c.studentKey).name} ({c.cls})</button> <span className="muted">{fmt(c.date)}</span></p>
          <p>{c.text}</p>
          {c.status === "Resolved" && <p><span className="tag ok">Resolved by Manager</span></p>}
          {c.reply && edit !== c.id && <p className="muted">Your reply ({fmt(c.replyDate)}): {c.reply}</p>}
          {(!c.reply || edit === c.id) ? (
            <>
              <label>Your reply<textarea rows="3" value={draft[c.id] ?? c.reply} onChange={(e) => setDraft({ ...draft, [c.id]: e.target.value })} /></label>
              <button className="btn sm" onClick={() => send(c)}>Send reply</button>
            </>
          ) : <button className="btn outline sm" onClick={() => { setEdit(c.id); setDraft({ ...draft, [c.id]: c.reply }); }}>Edit reply</button>}
        </article>
      ))}
    </Card>
  );
}
