import { useState } from "react";
import Card from "../../teacher/components/Card";
import { sessionStart } from "../../teacher/components/utils";

export default function Session() {
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const save = (e) => {
    e.preventDefault();
    if (!window.confirm(`Start the new session on ${date}?`)) return;
    localStorage.setItem("school_session", JSON.stringify({ start: date, prev: sessionStart() }));
    setNote(`Saved. New session starts on ${date}.`);
  };
  return <Card title="New session">
    <p className="muted">Current session started on {sessionStart()}.</p>
    <form onSubmit={save}>
      <label>New session start date<input type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <button className="btn">Save</button>
      {note && <p className="notice" role="status">{note}</p>}
    </form>
  </Card>;
}
