import { useState } from "react";
import Card from "../../teacher/components/Card";
import { DB, persist, CLASSES, DAYS, TEACHERS, subjectsOfClass } from "../../teacher/data/demo";
import { allStudents, today } from "../../teacher/components/utils";
import ParentPick from "./ParentPick";
import { Table } from "../../Reception/components/shared";

function Form({ fields, value, onSave, onCancel }) {
  const [f, setF] = useState(value);
  return <form onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
    {fields.map((k) => <label key={k}>{k === "classTeacher" ? "classTeacher (leave empty for a period teacher)" : k}<input required={k !== "classTeacher" && !(k === "password" && value.id)} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>)}
    <div className="row"><button className="btn">Save</button><button type="button" className="btn outline" onClick={onCancel}>Cancel</button></div>
  </form>;
}
const Act = ({ children, onClick }) => <button className="btn outline sm" onClick={onClick}>{children}</button>;

const Popup = ({ children }) => <div style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(10,12,30,.65)", display: "grid", placeItems: "center", padding: 12 }}>
  <div style={{ width: "min(1100px, 100%)", maxHeight: "92vh", overflow: "auto" }}>{children}</div>
</div>;

// Is period me jo class free hai wohi chuni ja sakti hai
const periodSelect = (t, d, i, onPick) => {
  const now = t.tt[d][i];
  const value = now ? `${now.cls}:${now.subject}` : "";
  const owner = (c) => TEACHERS.find((x) => x !== t && !x.deleted && x.tt[d][i]?.cls === c);
  return <select aria-label={`${d} period ${i + 1}`} value={value} onChange={(e) => onPick(e.target.value)}>
    <option value="">Free period</option>
    {CLASSES.map((c) => {
      const busy = owner(c);
      const subjects = [...new Set([...subjectsOfClass(c), ...(now?.cls === c ? [now.subject] : [])])];
      return <optgroup key={c} label={busy ? `${c}: busy with ${busy.name}` : `${c}: available`}>
        {subjects.map((x) => <option key={x} value={`${c}:${x}`} disabled={!!busy && value !== `${c}:${x}`}>{c} {x}</option>)}
      </optgroup>;
    })}
  </select>;
};

export function ManageTeachers() {
  const [, setN] = useState(0);
  const [edit, setEdit] = useState(null);
  const [tt, setTt] = useState(null);
  const [q, setQ] = useState("");
  const done = () => { persist("teachers"); setN((n) => n + 1); };
  const flag = (t, k, v) => { t[k] = v; done(); };
  const save = (input) => {
    // class teacher zaroori nahi; likha ho to asli class honi chahiye
    const typed = String(input.classTeacher || "").trim();
    const none = ["", "null", "none", "no", "-"].includes(typed.toLowerCase());
    const found = CLASSES.find((c) => c.toLowerCase() === typed.toLowerCase());
    if (!none && !found) return window.alert(`Class must be one of ${CLASSES.join(", ")}, or leave it empty.`);
    const f = { ...input, classTeacher: none ? "" : found };
    if (edit.old) Object.assign(edit.old, f);
    else {
      if (TEACHERS.some((t) => t.id === f.id)) return window.alert("This ID already exists.");
      TEACHERS.push({ ...f, joined: today(), tt: Object.fromEntries(DAYS.map((d) => [d, Array(6).fill(null)])) });
    }
    setEdit(null); done();
  };
  const period = (d, i, text) => { const [cls, subject = ""] = text.split(":"); tt.tt[d][i] = text ? { cls, subject } : null; done(); };
  if (edit) return <Popup><Card title="Teacher"><Form fields={["id", "name", "password", "phone", "email", "qualification", "classTeacher"].filter((k) => !(edit.old && k === "id"))} value={edit.old || {}} onSave={save} onCancel={() => setEdit(null)} /></Card></Popup>;
  return <>
    <Card title="Teachers">
      <button className="btn" onClick={() => setEdit({})}>Add teacher</button>
      <label>Search by teacher ID (TID) or name<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <Table head={["Name", "ID", "Class", "Actions"]} rows={TEACHERS.filter((t) => !t.deleted && `${t.id} ${t.name}`.toLowerCase().includes(q.toLowerCase())).map((t) => [<button className="link" onClick={() => setTt(t)}>{t.name}</button>, t.id, t.classTeacher,
        <div className="row">
          <Act onClick={() => setEdit({ old: t })}>Edit</Act>
          <Act onClick={() => setTt(t)}>Periods</Act>
          <Act onClick={() => flag(t, "blocked", !t.blocked)}>{t.blocked ? "Unblock account" : "Block account"}</Act>
          <Act onClick={() => flag(t, "attBlocked", !t.attBlocked)}>{t.attBlocked ? "Allow attendance" : "Block attendance"}</Act>
          {t.reopen === today()
            ? <Act onClick={() => { t.reopen = ""; flag(t, "closed", today()); }}>Close reopened attendance</Act>
            : <Act onClick={() => { t.closed = ""; flag(t, "reopen", today()); }}>Reopen attendance</Act>}
          {t.reopen !== today() && <Act onClick={() => flag(t, "closed", t.closed === today() ? "" : today())}>{t.closed === today() ? "Closed today (undo)" : "Close attendance"}</Act>}
          <Act onClick={() => window.confirm(`Delete ${t.name}?`) && flag(t, "deleted", true)}>Delete</Act>
        </div>])} />
    </Card>
    {tt && <Popup><Card title={`Periods of ${tt.name}`}>
      <button className="btn" onClick={() => { done(); window.alert("Periods saved."); }}>Submit periods</button>
      <p className="muted">Changes are saved as soon as you pick.</p>
      <button className="btn" onClick={() => setTt(null)}>Close</button>
      <Table head={["Period", ...DAYS]} rows={[0, 1, 2, 3, 4, 5].map((i) => [i + 1, ...DAYS.map((d) => periodSelect(tt, d, i, (v) => period(d, i, v)))])} />
    </Card></Popup>}
  </>;
}

export function ManageStudents() {
  const [, setN] = useState(0);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState("");
  const change = (s, f) => {
    const real = DB.students.find((x) => x.key === s.key);
    if (real) { Object.assign(real, f); persist("students"); }
    else {
      const added = JSON.parse(localStorage.getItem("teacher2_students")) || [];
      localStorage.setItem("teacher2_students", JSON.stringify(added.map((a) => (a.bform === s.key ? { ...a, ...f, student: f.name || a.student } : a))));
    }
    setEdit(null); setN((n) => n + 1);
  };
  const add = (f) => { DB.students.push({ ...f, key: `S-${Date.now()}` }); persist("students"); setEdit(null); };
  // naye student se pehle parent zaroori hai
  if (edit && !edit.key && !edit.father) return <Card title="Step 1: Choose or create the parent"><ParentPick onPick={(parent) => setEdit(parent)} onCancel={() => setEdit(null)} /></Card>;
  if (edit) return <Popup><Card title={edit.key ? "Student" : `New student of ${edit.father}`}><Form fields={edit.key ? ["name", "father", "cls", "roll", "gr", "email", "phone", "address"] : ["name", "cls", "roll", "gr", "email"]} value={edit} onSave={(f) => (CLASSES.includes(f.cls) ? (edit.key ? change(edit, f) : add(f)) : window.alert(`Class must be one of ${CLASSES.join(", ")}`))} onCancel={() => setEdit(null)} /></Card></Popup>;
  const list = allStudents().filter((s) => !s.deleted && `${s.name} ${s.roll} ${s.gr} ${s.email} ${s.cls}`.toLowerCase().includes(q.toLowerCase()));
  return <Card title={`Students (${list.length})`}>
    <button className="btn" onClick={() => setEdit({})}>Add student</button>
    <label>Search name, roll, GR number, email or class<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
    <Table head={["GR", "Roll", "Name", "Class", "Email", ""]} rows={list.map((s) => [s.gr, s.roll, s.name, s.cls, s.email,
      <div className="row"><Act onClick={() => setEdit(s)}>Edit</Act><Act onClick={() => window.confirm(`Delete ${s.name}?`) && change(s, { deleted: true })}>Delete</Act></div>])} />
  </Card>;
}
