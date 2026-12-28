import { useState } from "react";
import Card from "../../teacher/components/Card";
import { DB, persist, CLASSES, DAYS, SLOTS, TEACHERS, TIMETABLES, getPlan, putSaved, allSubjects, subjectsOfClass } from "../../teacher/data/demo";
import { Tabs, Table } from "../../Reception/components/shared";

// class ya type badalne par form dobara bharta hai (key)
const ByClass = ({ children }) => {
  const [cls, setCls] = useState(CLASSES[0]);
  return <><Tabs items={CLASSES} value={cls} onChange={setCls} />{children(cls)}</>;
};

function Plan({ cls, type }) {
  const [rows, setRows] = useState(() => getPlan(cls, type));
  const [note, setNote] = useState("");
  const change = (next) => { setRows(next); setNote("Not saved yet."); };
  const input = (i, k, t) => <input type={t} value={rows[i][k]} onChange={(e) => change(rows.map((r, n) => (n === i ? { ...r, [k]: e.target.value } : r)))} />;
  return <Card title={`${type}, class ${cls}`}>
    <Table head={["Date", "Subject", "Time", ""]} rows={rows.map((r, i) => [input(i, "date", "date"), input(i, "subject", "text"), input(i, "time", "text"), <button className="btn outline sm" onClick={() => change(rows.filter((_, n) => n !== i))}>Delete</button>])} />
    <div className="row">
      <button className="btn outline" onClick={() => change([...rows, { date: "", subject: "", time: "" }])}>Add row</button>
      <button className="btn" onClick={() => { putSaved("plans", `${cls}|${type}`, rows); setNote("Saved."); }}>Submit</button>
    </div>
    {note && <p className="notice">{note}</p>}
  </Card>;
}
export const ClassTimeTables = () => <ByClass>{(cls) => Object.keys(TIMETABLES).map((t) => <Plan key={cls + t} cls={cls} type={t} />)}</ByClass>;

function SubjectForm({ cls }) {
  const [list, setList] = useState(allSubjects);
  const [on, setOn] = useState(() => subjectsOfClass(cls));
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  return <Card title={`Subjects of class ${cls}`}>
    {list.map((s) => <label key={s}><input type="checkbox" style={{ display: "inline", width: "auto", marginRight: 8 }} checked={on.includes(s)} onChange={() => { setOn(on.includes(s) ? on.filter((x) => x !== s) : [...on, s]); setNote("Not saved yet."); }} />{s}</label>)}
    <label>New subject<input value={name} onChange={(e) => setName(e.target.value)} /></label>
    <div className="row">
      <button className="btn outline" onClick={() => { const s = name.trim(); if (s && !list.includes(s)) { setList([...list, s]); setOn([...on, s]); setName(""); } }}>Add subject</button>
      <button className="btn" onClick={() => { putSaved("subjectlist", "list", list); putSaved("subjects", cls, on); setNote("Saved."); }}>Submit</button>
    </div>
    {note && <p className="notice">{note}</p>}
  </Card>;
}
export const Subjects = () => <ByClass>{(cls) => <SubjectForm key={cls} cls={cls} />}</ByClass>;

const live = () => TEACHERS.filter((t) => !t.deleted);
// Teacher kis subject ka hai (jo sab se zyada parhata hai wo pehle)
const subjectsOfTeacher = (t) => {
  const count = {};
  DAYS.forEach((d) => t.tt[d].filter(Boolean).forEach((p) => { count[p.subject] = (count[p.subject] || 0) + 1; }));
  return Object.keys(count).sort((a, b) => count[b] - count[a]).join(", ") || t.qualification || "No subject yet";
};
// Sirf wo teacher jo is din, is period me free hain (ya isi class me hain)
const freeTeachers = (d, i, cls, chosen) => live().filter((t) => t.id === chosen || (!t.blocked && (!t.tt[d][i] || t.tt[d][i].cls === cls)));

function PeriodForm({ cls }) {
  const [grid, setGrid] = useState(() => Object.fromEntries(DAYS.map((d) => [d, SLOTS.map((_, i) => {
    const t = live().find((x) => x.tt[d][i]?.cls === cls);
    return { subject: t?.tt[d][i].subject || "", id: t?.id || "" };
  })])));
  const [note, setNote] = useState("");
  const set = (d, i, k, v) => { setGrid({ ...grid, [d]: grid[d].map((c, n) => (n === i ? { ...c, [k]: v } : c)) }); setNote("Not saved yet."); };
  const select = (d, i, k, label, options) => <select aria-label={label} value={grid[d][i][k]} onChange={(e) => set(d, i, k, e.target.value)}><option value="">{label}</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>;
  const submit = () => {
    for (const d of DAYS) for (let i = 0; i < SLOTS.length; i++) {
      const c = grid[d][i], t = live().find((x) => x.id === c.id);
      if (!c.id !== !c.subject) return setNote(`${d}, period ${i + 1}: choose both subject and teacher.`);
      if (t?.tt[d][i] && t.tt[d][i].cls !== cls) return setNote(`${d}, period ${i + 1}: ${t.name} is already in class ${t.tt[d][i].cls}.`);
    }
    DAYS.forEach((d) => grid[d].forEach((c, i) => TEACHERS.forEach((t) => {
      if (t.tt[d][i]?.cls === cls) t.tt[d][i] = null;
      if (t.id === c.id) t.tt[d][i] = { cls, subject: c.subject };
    })));
    persist("teachers"); setNote("Periods saved.");
  };
  return <Card title={`Periods of class ${cls}`}>
    <Table head={["Period", ...DAYS]} rows={SLOTS.map((s, i) => [`${s.start} to ${s.end}`, ...DAYS.map((d) => <>
      {select(d, i, "subject", "Subject", [...new Set([...subjectsOfClass(cls), grid[d][i].subject].filter(Boolean))].map((x) => [x, x]))}
      {select(d, i, "id", "Teacher", freeTeachers(d, i, cls, grid[d][i].id).map((t) => [t.id, `${t.name} (${subjectsOfTeacher(t)})`]))}</>)])} />
    <button className="btn" onClick={submit}>Submit periods</button>
    {note && <p className="notice" role="status">{note}</p>}
  </Card>;
}
export const ClassPeriods = () => <ByClass>{(cls) => <PeriodForm key={cls} cls={cls} />}</ByClass>;
