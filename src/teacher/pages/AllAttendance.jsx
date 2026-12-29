import { useState } from "react";
import Card, { St } from "../components/Card";
import { HOLIDAYS } from "../data/demo";
import { today, fmt, dayName, monthDays, monthName, classesOf, studentsOf, statusOf } from "../components/utils";

export default function AllAttendance({ ctx }) {
  const { teacher, att, go, params } = ctx;
  const classes = classesOf(teacher);
  const [cls, setCls] = useState(params.cls || teacher.classTeacher || classes[0] || "");
  const [ym, setYm] = useState(today().slice(0, 7));
  const isos = monthDays(ym);
  const move = (n) => { const [y, m] = ym.split("-").map(Number); const d = new Date(y, m - 1 + n, 1); setYm(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`); };
  const isOff = (iso) => ["Sat", "Sun"].includes(dayName(iso)) || HOLIDAYS.includes(iso);
  return (
    <Card title={`Class ${cls}, ${monthName(ym)}`}>
      <label>Class<select value={cls} onChange={(e) => setCls(e.target.value)}>{classes.map((c) => <option key={c}>{c}</option>)}</select></label>
      <p className="muted" style={{ marginTop: 10 }}>P present, A absent, L leave, H holiday. Click a name for details.</p>
      <div className="scroll"><table className="matrix">
        <thead><tr>
          <th>Student<br /><span className="muted">Father</span></th>
          {isos.map((i) => <th key={i} className={isOff(i) ? "off" : ""}>{fmt(i)}<br /><span className="muted">{dayName(i)}</span></th>)}
          <th>P</th><th>A</th><th>L</th>
        </tr></thead>
        <tbody>{studentsOf(cls).map((s) => {
          const v = isos.map((i) => statusOf(att, s, i));
          return (
            <tr key={s.key}>
              <td><button className="link" onClick={() => go("Student Detail", { key: s.key })}>{s.name}</button><br /><span className="muted">{s.father}</span></td>
              {isos.map((i, k) => <td key={i} className={isOff(i) ? "off" : ""}>{v[k] && <St v={v[k]} />}</td>)}
              {["P", "A", "L"].map((x) => <td key={x}><b>{v.filter((y) => y === x).length}</b></td>)}
            </tr>
          );
        })}</tbody>
      </table></div>
      <div className="row">
        <button className="btn outline" disabled={ym <= "2026-01"} onClick={() => move(-1)}>Previous month</button>
        <button className="btn outline" disabled={ym >= today().slice(0, 7)} onClick={() => move(1)}>Next month</button>
      </div>
    </Card>
  );
}
