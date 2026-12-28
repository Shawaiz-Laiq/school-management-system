import { useState } from "react";
import Card, { St } from "../../teacher/components/Card";
import { fmt, dayName, allStudents } from "../../teacher/components/utils";
import { TIMETABLES, INFO, CONTACTS, SCHOOL, TEACHERS, HOLIDAYS, getPlan, getSaved } from "../../teacher/data/demo";
import { Tabs, Table, classList } from "../components/shared";

export function Dashboard({ go }) {
  return <Card title={SCHOOL}><div className="chips">{[["Students", allStudents().length, "Students"], ["Teachers", TEACHERS.length, "Teachers"], ["Classes", classList().length, "Student Attendance"]].map(([l, n, p]) => <button className="stat" key={l} onClick={() => go(p)}><span>{l}</span><b>{n}</b></button>)}</div></Card>;
}
export function TimeTables() {
  const [cls, setCls] = useState(classList()[0]);
  return <><Tabs items={classList()} value={cls} onChange={setCls} />
    {Object.keys(TIMETABLES).map((title) => <Card key={title} title={`${title}, class ${cls}`}><Table head={["Date", "Day", "Subject", "Time"]} rows={getPlan(cls, title).map((r) => [fmt(r.date), dayName(r.date), r.subject, r.time])} /></Card>)}</>;
}
export function Information() {
  return <><Card title="Timings"><Table head={["What", "When"]} rows={INFO.timings} /></Card>
    {[["Notices", INFO.notices], ["Rules", INFO.rules], ["Holidays 2026", HOLIDAYS.map(fmt)], ["Phone numbers", CONTACTS.map((c) => `${c.role}: ${c.name}, ${c.phone}`)]].map(([t, l]) => <Card key={t} title={t}><ul>{l.map((x) => <li key={x}>{x}</li>)}</ul></Card>)}
    {Object.entries(getSaved("extra")).filter(([, v]) => v !== null).map(([t, v]) => <Card key={t} title={t}><p style={{ whiteSpace: "pre-wrap" }}>{v}</p></Card>)}</>;
}
export function YourDetails() {
  const me = CONTACTS[0];
  return <Card title="Your details"><div className="kv">{Object.entries(me).map(([k, v]) => <div key={k}><span>{k}</span>{v}</div>)}</div></Card>;
}
