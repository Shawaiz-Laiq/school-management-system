import { useState } from "react";
import { MANUAL, search } from "./manual";

// wohi kaam Reception/Teacher me doosre naam se
const ALIAS = { "Student Attendance": "Attendance", "Result Cards": "Results", "Send Message": "Messages" };

export default function HelpBot({ menu, go, bottom = 16 }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [chat, setChat] = useState([["bot", "Hello! Type your question, for example: teacher attendance"]]);
  const [boxes, setBoxes] = useState([]); // ye box tab tak rehte hain jab tak naya sahi sawal na aaye
  const [topic, setTopic] = useState(null);
  const pages = Object.values(menu).flatMap((g) => Object.keys(g));
  const target = topic && [topic.page, ALIAS[topic.page]].find((p) => pages.includes(p));
  const send = (e) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    const found = search(q, pages);
    if (found.length) { setBoxes(found); setTopic(null); }
    setChat([...chat, ["you", q], ["bot", found.length ? "Found it. Click a box below." : "Sorry, I did not understand. Ask about teachers, students, parents, fees, exams, attendance or how the app works."]].slice(-8));
    setText("");
  };
  const box = (m) => <button key={m.title} type="button" className="btn outline sm" style={{ textAlign: "left" }} onClick={() => setTopic(m)}>📘 {m.title}</button>;
  if (!open) return <button type="button" aria-label="Open help bot" onClick={() => setOpen(true)}
    style={{ position: "fixed", right: 16, bottom, zIndex: 60, width: 56, height: 56, borderRadius: "50%", border: 0, fontSize: 26, cursor: "pointer", background: "linear-gradient(135deg,#7c4dff,#3b82f6)" }}>🤖</button>;
  return <div className="card" role="dialog" aria-label="Help bot"
    style={{ position: "fixed", right: 16, bottom, zIndex: 60, width: "min(380px, calc(100vw - 32px))", maxHeight: "75vh", overflowY: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
    <div className="between"><h2>🤖 Help assistant</h2><button type="button" className="btn outline sm" onClick={() => setOpen(false)}>Close</button></div>
    {topic ? <>
      <h3>{topic.title}</h3>
      {topic.steps.map((s) => <p key={s}>{s}</p>)}
      {target
        ? <button type="button" className="btn" onClick={() => { setOpen(false); go(target); }}>Click here to open: {target}</button>
        : topic.page && <p className="muted">This page ({topic.page}) is not available in your login.</p>}
      <button type="button" className="btn outline sm" onClick={() => setTopic(null)}>Back</button>
    </> : <>
      {chat.map(([who, m], i) => <p key={i} className={who === "bot" ? "notice" : ""} style={{ textAlign: who === "you" ? "right" : "left" }}>{m}</p>)}
      {(boxes.length ? boxes : [MANUAL.find((m) => m.title === "How the whole app works"), ...MANUAL.filter((m) => pages.includes(m.page)).slice(0, 3)]).map(box)}
    </>}
    <form onSubmit={(e) => { send(e); setTopic(null); }} className="row">
      <input aria-label="Your question" placeholder="Type your question..." value={text} onChange={(e) => setText(e.target.value)} style={{ flex: 1 }} />
      <button className="btn sm">Send</button>
    </form>
  </div>;
}
