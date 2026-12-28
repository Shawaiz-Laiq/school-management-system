import StudentPhoto from "../../teacher/components/StudentPhoto";
import { useState } from "react";
import Card, { St } from "../../teacher/components/Card";
import { allStudents } from "../../teacher/components/utils";
import { Tabs, Table, classList, AttendanceView, Periods, FeeHistory, Complaints, useStudentStatus, Results, PrintButton } from "../components/shared";

export default function Students({ params, go }) {
  const status = useStudentStatus();
  const [cls, setCls] = useState(params.cls || classList()[0]);
  const [q, setQ] = useState("");
  const s = allStudents().find((x) => x.key === params.key);
  if (s) return <>
    <Card title="Photo"><StudentPhoto key={s.key} student={s} editable /></Card>
    {[[`Student: ${s.name}, class ${s.cls}`, [["Roll", s.roll], ["Name", s.name], ["Class", s.cls], ["Date of birth", s.dob], ["B-Form", s.bform], ["Address", s.address]]],
      [`Parents of ${s.name}, class ${s.cls}`, [["Father", s.father], ["Mother", s.mother], ["Father CNIC", s.cnic], ["Phone", s.phone], ["Email", s.email], ["Parent ID", s.parentId], ["Address", s.address]]]].map(([title, rows]) => (
      <Card key={title} title={title}>
        <div className="kv">{rows.filter((x) => x[1]).map(([k, v]) => <div key={k}><span>{k}</span>{v}</div>)}</div>
        <PrintButton />
      </Card>))}
    <AttendanceView rows={[{ id: s.key, name: s.name, get: (d) => status(s, d) }]} />
    <Periods cls={s.cls} go={go} />
    <FeeHistory student={s} />
    <Results student={s} />
    <Complaints studentKey={s.key} go={go} />
  </>;
  const list = allStudents().filter((x) => q ? `${x.name} ${x.father} ${x.parentId} ${x.cnic}`.toLowerCase().includes(q.toLowerCase()) : x.cls === cls);
  return <Card title="Students and parents">
    <Tabs items={classList()} value={cls} onChange={setCls} />
    <PrintButton label="Print student and parent list" />
    <label>Search all classes<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
    <Table head={["Name", "Class", "Father", "Phone", "Address"]} rows={list.map((x) => [<button className="link" onClick={() => go("Students", { key: x.key })}>{x.name}</button>, x.cls, x.father, x.phone, x.address])} />
  </Card>;
}
