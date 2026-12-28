import { useState } from "react";
import Card from "../teacher/components/Card";
import { HELP, getPlan } from "../teacher/data/demo";
import { fmt, dayName } from "../teacher/components/utils";
import { classList } from "../Reception/components/shared";

HELP["Time Tables"] = ["Time Tables", "Pick Exam or Monthly Test.", "Pick one class, or All classes to see every class together.", "This page is view only."];

// Exam aur Monthly Test ka time table: class wise ya sab classes ek sath (sirf dekhne ke liye)
export default function TimeTableView({ classes, types = ["Exam", "Monthly Test"], go, edit = {} }) {
  const [type, setType] = useState(types[0]);
  const [cls, setCls] = useState("All");
  const rows = (cls === "All" ? classes : [cls]).flatMap((c) => getPlan(c, type).map((r) => ({ ...r, cls: c })))
    .sort((a, b) => (a.date || "9").localeCompare(b.date || "9") || a.cls.localeCompare(b.cls, undefined, { numeric: true }));
  return (
    <Card title={`${type} time table`}>
      {types.length > 1 && <div className="seg">{types.map((t) => <button key={t} aria-pressed={t === type} onClick={() => setType(t)}>{t}</button>)}</div>}
      <div className="seg">{["All", ...classes].map((c) => <button key={c} aria-pressed={c === cls} onClick={() => setCls(c)}>{c === "All" ? "All classes" : `Class ${c}`}</button>)}</div>
      {rows.length === 0 ? <p className="muted">The {type} time table is not made yet.</p> : (
        <div className="scroll"><table>
          <thead><tr><th>Date</th><th>Day</th><th>Time</th>{cls === "All" && <th>Class</th>}<th>Subject</th></tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}><td>{r.date ? fmt(r.date) : "-"}</td><td>{r.date ? dayName(r.date) : "-"}</td><td>{r.time}</td>{cls === "All" && <td><b>{r.cls}</b></td>}<td>{r.subject}</td></tr>)}</tbody>
        </table></div>
      )}
      {go && edit[type] && <button className="btn outline" onClick={() => go(edit[type])}>Change this time table</button>}
    </Card>
  );
}

export const AllTimeTables = () => <TimeTableView classes={classList()} />;
export const ExamTimeTable = ({ go }) => <TimeTableView classes={classList()} types={["Exam"]} go={go} edit={{ Exam: "Exam Setup" }} />;
export const TestTimeTable = ({ go }) => <TimeTableView classes={classList()} types={["Monthly Test"]} go={go} edit={{ "Monthly Test": "Monthly Test" }} />;
