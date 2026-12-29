import { useState } from "react";
import Card, { St } from "../components/Card";
import { today, classesOf, studentsOf, statusOf, dayCounts } from "../components/utils";

export default function Students({ ctx }) {
  const { teacher, att, go, params } = ctx;
  const [cls, setCls] = useState(params.cls || teacher.classTeacher || classesOf(teacher)[0] || "");
  const [q, setQ] = useState("");
  const c = dayCounts(att, cls);
  const list = studentsOf(cls).filter((s) => s.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Card title={`Class ${cls}`}>
      <div className="row">
        <label className="grow">Class<select value={cls} onChange={(e) => setCls(e.target.value)}>{classesOf(teacher).map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="grow">Search<input value={q} placeholder="Student name" onChange={(e) => setQ(e.target.value)} /></label>
      </div>
      <p className="notice">{c.done ? `Today: ${c.P} present, ${c.A} absent, ${c.L} leave of ${c.total}.` : `Today's attendance of this class is not marked yet. ${c.total} students.`}</p>
      <div className="scroll"><table>
        <thead><tr><th>Roll</th><th>Name</th><th>Father</th><th>Today</th></tr></thead>
        <tbody>{list.map((s) => (
          <tr key={s.key}><td>{s.roll}</td><td><button className="link" onClick={() => go("Student Detail", { key: s.key })}>{s.name}</button></td><td>{s.father}</td><td><St v={statusOf(att, s, today())} /></td></tr>
        ))}</tbody>
      </table></div>
      <div className="row"><button className="btn outline" onClick={() => go("All Attendance", { cls })}>Full attendance of this class</button></div>
    </Card>
  );
}
