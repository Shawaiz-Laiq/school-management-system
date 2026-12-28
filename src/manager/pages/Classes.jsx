import { useState } from "react";
import Card from "../../teacher/components/Card";
import { DB, persist, CLASSES, TEACHERS, DAYS } from "../../teacher/data/demo";
import { allStudents, studentsOf } from "../../teacher/components/utils";
import { Tabs, Table } from "../../Reception/components/shared";

const byName = (a, b) => a.localeCompare(b, undefined, { numeric: true });

export default function Classes() {
  const [cls, setCls] = useState(CLASSES[0]);
  const [name, setName] = useState("");
  const [picked, setPicked] = useState([]);
  const [target, setTarget] = useState("");
  const [note, setNote] = useState("");
  const [, setN] = useState(0);
  const students = studentsOf(cls);
  const others = CLASSES.filter((c) => c !== cls);
  const to = others.includes(target) ? target : others[0];
  const open = (c) => { setCls(c); setPicked([]); setNote(""); };
  const save = () => { CLASSES.sort(byName); persist("classes"); setN((n) => n + 1); };

  const add = (e) => {
    e.preventDefault();
    const c = name.trim().toUpperCase().replace(/\s+/g, "");
    if (!/^\d{1,2}-[A-Z]$/.test(c)) return setNote("Write the class like 1-B.");
    if (CLASSES.includes(c)) return setNote(`${c} already exists.`);
    CLASSES.push(c); save(); setName(""); open(c); setNote(`Class ${c} added.`);
  };
  const remove = () => {
    if (students.length) return setNote(`Move the ${students.length} student(s) to another class first.`);
    if (TEACHERS.some((t) => !t.deleted && DAYS.some((d) => t.tt[d]?.some((p) => p?.cls === cls)))) return setNote(`Remove the periods of ${cls} first (Class Periods).`);
    if (CLASSES.length < 2 || !window.confirm(`Remove class ${cls}?`)) return;
    CLASSES.splice(CLASSES.indexOf(cls), 1); save(); open(CLASSES[0]);
  };
  const move = () => {
    if (!to || !window.confirm(`Move ${picked.length} student(s) from ${cls} to ${to}?`)) return;
    let roll = Math.max(0, ...studentsOf(to).map((s) => Number(s.roll) || 0));
    const changes = Object.fromEntries(allStudents().filter((s) => picked.includes(s.key)).map((s) => [s.key, { cls: to, roll: ++roll }]));
    DB.students.forEach((s) => changes[s.key] && Object.assign(s, changes[s.key]));
    persist("students");
    const added = JSON.parse(localStorage.getItem("teacher2_students") || "[]");
    localStorage.setItem("teacher2_students", JSON.stringify(added.map((a) => ({ ...a, ...changes[a.bform] }))));
    setPicked([]); setNote(`${Object.keys(changes).length} student(s) moved to ${to}.`);
  };

  return <>
    <Card title="Classes">
      <Tabs items={CLASSES} value={cls} onChange={open} />
      <form onSubmit={add}>
        <label>New class (for example 1-B)<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <button className="btn">Add class</button>
      </form>
      {note && <p className="notice" role="status">{note}</p>}
    </Card>
    <Card title={`Class ${cls}: ${students.length} student(s)`}>
      <div className="row">
        <button className="btn outline sm" onClick={() => setPicked(students.map((s) => s.key))}>Select all</button>
        <button className="btn outline sm" onClick={() => setPicked([])}>Clear</button>
        <button className="btn outline sm" onClick={remove}>Remove class {cls}</button>
      </div>
      <Table head={["Select", "Roll", "Name", "Father"]} rows={students.map((s) => [
        <input type="checkbox" aria-label={s.name} style={{ width: "auto" }} checked={picked.includes(s.key)} onChange={() => setPicked(picked.includes(s.key) ? picked.filter((k) => k !== s.key) : [...picked, s.key])} />, s.roll, s.name, s.father])} />
      <label>Move selected students to<select value={to || ""} onChange={(e) => setTarget(e.target.value)}>{others.map((c) => <option key={c}>{c}</option>)}</select></label>
      <button className="btn" disabled={!picked.length || !to} onClick={move}>Move {picked.length} student(s)</button>
    </Card>
  </>;
}
