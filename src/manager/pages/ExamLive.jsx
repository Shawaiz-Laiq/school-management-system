import { useEffect, useState } from "react";
import { call } from "../../schoolSync";
import Card from "../../teacher/components/Card";
import { studentsOf } from "../../teacher/components/utils";
import { Table } from "../../Reception/components/shared";

export default function ExamLive({ exam }) {
  const [rows, setRows] = useState({});
  const [minutes, setMinutes] = useState(15);
  const [note, setNote] = useState("");
  const load = () => call(`exam-live/${exam.id}`).then(setRows, (e) => setNote(e.message));
  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [exam.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (s, stop) => {
    if (stop && !window.confirm(`Stop the paper of ${s.name}?`)) return;
    try {
      await call("exam-live", "POST", { examId: exam.id, studentKey: s.key, stop, minutes });
      setNote(stop ? `${s.name}: stopped.` : `${s.name}: on for ${minutes} minutes. The student must log in.`);
      load();
    } catch (e) { setNote(e.message); }
  };
  const state = (r) => (r.submitted ? "Submitted" : r.blocked ? "Stopped" : r.online && exam.status === "live" ? "Giving exam now" : r.started ? "Left" : "Not started");

  return <Card title="Students in this exam">
    <label>Minutes to give when turning a paper on<input type="number" min="1" max="300" value={minutes} onChange={(e) => setMinutes(e.target.value)} /></label>
    {note && <p className="notice" role="status">{note}</p>}
    <Table head={["Roll", "Student", "Status", "Saved", ""]} rows={studentsOf(exam.cls).map((s) => {
      const r = rows[s.key] || {};
      return [s.roll, s.name, <span className={r.online && !r.blocked ? "tag ok" : "tag"}>{state(r)}</span>, r.attempted || 0,
        r.submitted ? "-" : exam.status !== "live" ? "Exam is off" : <div className="row">
          <button className="btn sm" onClick={() => act(s, false)}>Turn on</button>
          {!r.blocked && <button className="btn outline sm" onClick={() => act(s, true)}>Stop</button>}
        </div>];
    })} />
  </Card>;
}
