import { useState } from "react";
import Card, { St } from "../../teacher/components/Card";
import { today, dayName, studentsOf, useStored, statusOf, nowHM, fmt } from "../../teacher/components/utils";
import { HOLIDAYS, TEACHERS } from "../../teacher/data/demo";
import { Tabs, Table, classList, AttendanceView, useTeacherStatus } from "../components/shared";

export function StudentAttendance({ go }) {
  const [att, setAtt] = useStored("attendance", {});
  const [cls, setCls] = useState(classList()[0]);
  const [date, setDate] = useState(today());
  const [draft, setDraft] = useState({});
  const [msg, setMsg] = useState("");
  const list = studentsOf(cls), id = `${cls}|${date}`;
  const closed = date > today() || HOLIDAYS.includes(date) || ["Sat", "Sun"].includes(dayName(date));
  const value = (s) => draft[s.key] ?? statusOf(att, s, date);
  const change = (fn, v) => { fn(v); setDraft({}); setMsg(""); };
  const save = () => {
    const left = list.filter((s) => !value(s)).length;
    if (left) return setMsg(`${left} student(s) are not marked yet.`);
    const marks = Object.fromEntries(list.map((s) => [s.key, value(s)]));
    setAtt({ ...att, [id]: { at: nowHM(), ...att[id], marks } });
    setDraft({}); setMsg("Attendance saved.");
  };
  return <>
    <Card title={`Class ${cls}, ${fmt(date)}`}>
      <Tabs items={classList()} value={cls} onChange={(v) => change(setCls, v)} />
      <label>Date<input type="date" max={today()} value={date} onChange={(e) => e.target.value && change(setDate, e.target.value)} /></label>
      {closed ? <p className="notice">School is closed or the date is in the future.</p> : <>
        <button className="btn outline" onClick={() => setDraft(Object.fromEntries(list.map((s) => [s.key, "P"])))}>Mark all present</button>
        <Table head={["Roll", "Student", "Status"]} rows={list.map((s) => [s.roll,
          <button className="link" onClick={() => go("Students", { key: s.key })}>{s.name}</button>,
          <div className="seg" style={{ margin: 0 }}>{[["P", "Present"], ["A", "Absent"], ["L", "Leave"]].map(([v, l]) => <button key={v} aria-pressed={value(s) === v} onClick={() => { setDraft({ ...draft, [s.key]: v }); setMsg(""); }}>{l}</button>)}</div>])} />
        <button className="btn" onClick={save}>Save attendance</button>
        {msg && <p className="notice" role="status">{msg}</p>}
      </>}
    </Card>
    <AttendanceView rows={list.map((s) => ({ id: s.key, name: s.name, get: (d) => statusOf(att, s, d), open: () => go("Students", { key: s.key }) }))} />
  </>;
}

export function TeacherAttendance({ go }) {
  const [get, mark] = useTeacherStatus();
  const [date, setDate] = useState(today()); // aaj ya koi purani date
  const off = HOLIDAYS.includes(date) || ["Sat", "Sun"].includes(dayName(date));
  return <>
    <Card title={date === today() ? `Today, ${fmt(date)}` : `Old attendance, ${fmt(date)}`}>
      <label>Date<input type="date" max={today()} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>
      {off && <p className="notice">This date is a weekend or holiday.</p>}
      <p className="muted">Press P, A or L. Press - to remove the mark. It is saved at once.</p>
      {TEACHERS.filter((t) => !t.deleted).map((t) => (
      <div className="item between" key={t.id}><b>{t.name}</b>
        <div className="seg" style={{ margin: 0 }}>{["P", "A", "L", "-"].map((v) => <button key={v} aria-pressed={(get(t.id, date) || "-") === v} onClick={() => mark(t.id, v, date)}>{v}</button>)}</div>
      </div>))}</Card>
    <AttendanceView rows={TEACHERS.filter((t) => !t.deleted).map((t) => ({ id: t.id, name: t.name, get: (d) => get(t.id, d), open: () => go("Teachers", { id: t.id }) }))} />
  </>;
}
