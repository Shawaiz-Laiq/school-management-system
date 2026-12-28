import { useState } from "react";
import Card from "../../teacher/components/Card";
import { MESSAGES, TEACHERS, CONTACTS } from "../../teacher/data/demo";
import { today, nowHM, fmt, useStored } from "../../teacher/components/utils";
import { Tabs } from "../components/shared";

export default function Messages() {
  const [messages, setMessages] = useStored("messages", MESSAGES);
  const [tab, setTab] = useState("Inbox");
  const [form, setForm] = useState({ to: "Manager", subject: "", body: "" });
  const [notice, setNotice] = useState("");
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const list = messages.filter((m) => (tab === "Inbox" ? m.folder === "sent" && m.to === "Reception" : m.from === "Reception")).sort((a, b) => b.id - a.id);
  const send = (e) => {
    e.preventDefault();
    const base = { from: "Reception", subject: form.subject, body: form.body, date: today(), time: nowHM() };
    const teachers = TEACHERS.filter((t) => form.to === "all" || form.to === t.id);
    const added = form.to === "Manager"
      ? [{ ...base, id: Date.now(), t: "reception", folder: "sent", to: "Manager", read: true }]
      : teachers.map((t, i) => ({ ...base, id: Date.now() + i, t: t.id, folder: "inbox", to: t.name, read: false }));
    setMessages([...messages, ...added]);
    setForm({ ...form, subject: "", body: "" }); setTab("Sent"); setNotice("Message sent.");
  };
  const manager = CONTACTS.find((c) => c.role === "Manager");
  return (
    <Card title="Messages">
      <Tabs items={["Inbox", "Sent", "New message"]} value={tab} onChange={(t) => { setTab(t); setNotice(""); }} />
      {notice && <p className="notice" role="status">{notice}</p>}
      {tab === "New message" ? (
        <form onSubmit={send}>
          <label>To<select name="to" value={form.to} onChange={set}>
            <option value="Manager">Manager ({manager.name})</option><option value="all">All teachers</option>
            {TEACHERS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select></label>
          <label>Subject<input name="subject" required value={form.subject} onChange={set} /></label>
          <label>Message<textarea name="body" rows="6" required value={form.body} onChange={set} /></label>
          <button className="btn">Send message</button>
        </form>
      ) : <>
        {!list.length && <p className="muted">No messages here.</p>}
        {list.map((m) => (
          <details className="item" key={m.id}>
            <summary><b>{tab === "Inbox" ? m.from : `To: ${m.to}`}</b>: {m.subject} <span className="muted">{fmt(m.date)} {m.time}</span></summary>
            <p style={{ whiteSpace: "pre-wrap" }}>{m.body}</p>
            {tab === "Inbox" && <button className="btn sm" onClick={() => { setForm({ to: m.t, subject: `Re: ${m.subject}`, body: "" }); setTab("New message"); }}>Reply</button>}
          </details>
        ))}
      </>}
    </Card>
  );
}
