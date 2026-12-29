import Card from "../components/Card";
import { DAYS, CONTACTS } from "../data/demo";
import { fmt, classesOf, teachesOf, studentsOf } from "../components/utils";

export default function YourDetails({ ctx }) {
  const { teacher: t, go } = ctx;
  const rows = [["Name", t.name], ["Teacher ID", t.id], ["Phone", t.phone], ["Email", t.email], ["Qualification", t.qualification], ["Joined", fmt(t.joined)], ["Class teacher of", t.classTeacher || "Not a class teacher"], ["Periods per week", DAYS.reduce((n, d) => n + (t.tt?.[d] || []).filter(Boolean).length, 0)]];
  return (
    <>
      <Card title={t.name}>
        <div className="kv">{rows.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
        <p className="muted" style={{ marginTop: 12 }}>To change your phone or email, call {CONTACTS[0].role}: {CONTACTS[0].phone}.</p>
      </Card>
      <Card title="Classes and subjects">
        <div className="scroll"><table>
          <thead><tr><th>Class</th><th>Subjects</th><th>Students</th></tr></thead>
          <tbody>{classesOf(t).map((c) => <tr key={c}><td><button className="link" onClick={() => go("Students", { cls: c })}>{c}</button></td><td>{teachesOf(t, c).join(", ")}</td><td>{studentsOf(c).length}</td></tr>)}</tbody>
        </table></div>
      </Card>
    </>
  );
}
