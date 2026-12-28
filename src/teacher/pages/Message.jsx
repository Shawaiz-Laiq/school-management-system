import { useState } from "react";
import Card from "../components/Card";
import { CONTACTS } from "../data/demo";
import { today, nowHM, fmt } from "../components/utils";

export default function Messages({ ctx }) {
  const { teacher, messages, setMessages } = ctx;
  const [tab, setTab] = useState("inbox");
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState({ to: CONTACTS[0].role, subject: "", body: "" });
  const [notice, setNotice] = useState("");
  const mine = messages.filter((m) => m.t === teacher.id);
  const unread = mine.filter((m) => m.folder === "inbox" && !m.read).length;
  const list = mine.filter((m) => m.folder === tab).sort((a, b) => b.id - a.id);
  const msg = mine.find((m) => m.id === openId);
  const show = (t) => { setTab(t); setOpenId(null); setNotice(""); };
  const read = (m) => { setOpenId(m.id); if (!m.read) setMessages(messages.map((x) => (x.id === m.id ? { ...x, read: true } : x))); };
  const reply = (m) => { setForm({ to: m.from, subject: m.subject.startsWith("Re: ") ? m.subject : `Re: ${m.subject}`, body: "" }); show("new"); };
  const send = (e) => {
    e.preventDefault();
    setMessages([...messages, { id: Date.now(), t: teacher.id, folder: "sent", from: teacher.name, to: form.to, subject: form.subject, body: form.body, date: today(), time: nowHM(), read: true }]);
    setForm({ ...form, subject: "", body: "" }); show("sent"); setNotice(`Message sent to ${form.to}.`);
  };
  return (
    <Card>
      <div className="seg">
        <button aria-pressed={tab === "inbox"} onClick={() => show("inbox")}>Inbox{unread ? ` (${unread})` : ""}</button>
        <button aria-pressed={tab === "sent"} onClick={() => show("sent")}>Sent</button>
        <button aria-pressed={tab === "new"} onClick={() => show("new")}>New message</button>
      </div>
      {notice && <p className="notice" role="status">{notice}</p>}
      {tab === "new" && (
        <form onSubmit={send}>
          <label>To<select value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })}>{CONTACTS.map((c) => <option key={c.role} value={c.role}>{c.role} ({c.name})</option>)}</select></label>
          <label>Subject<input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
          <label>Message<textarea rows="7" required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></label>
          <button className="btn">Send message</button>
        </form>
      )}
      {tab !== "new" && msg && (
        <article className="item">
          <b>{msg.subject}</b>
          <p className="muted">{msg.folder === "inbox" ? `From: ${msg.from}` : `To: ${msg.to}`}, {fmt(msg.date)} {msg.time}</p>
          <p style={{ whiteSpace: "pre-wrap", marginTop: 12 }}>{msg.body}</p>
          <div className="row">
            {msg.folder === "inbox" && <button className="btn sm" onClick={() => reply(msg)}>Reply</button>}
            <button className="btn outline sm" onClick={() => setOpenId(null)}>Back</button>
            <button className="btn outline sm" onClick={() => { setMessages(messages.filter((x) => x.id !== msg.id)); setOpenId(null); }}>Delete</button>
          </div>
        </article>
      )}
      {tab !== "new" && !msg && (list.length === 0 ? <p className="muted">No messages here.</p> : list.map((m) => (
        <button key={m.id} className={`period mail ${m.folder === "inbox" && !m.read ? "unread" : ""}`} onClick={() => read(m)}>
          <span><b>{m.folder === "inbox" ? m.from : `To: ${m.to}`}</b><br />{m.subject}</span>
          <span className="muted">{fmt(m.date)} {m.time}</span>
        </button>
      )))}
    </Card>
  );
}