import { useState } from "react";
import Card from "../../teacher/components/Card";
import { Table } from "../../Reception/components/shared";
import { allStudents, today } from "../../teacher/components/utils";

const API = "https://schoolsyetem.vercel.app/api";
const TYPES = {
  "complaints?by=you": ["Complaints", ["Resolved"]],
  meetings: ["Meeting requests", ["Confirmed", "Rejected"]],
  rechecks: ["Paper rechecks", ["Done", "Rejected"]],
};

export default function ParentInbox() {
  const [key, setKey] = useState("");
  const [type, setType] = useState("complaints?by=you");
  const [list, setList] = useState([]);
  const [note, setNote] = useState("");
  const call = async (path, body) => {
    const res = await fetch(`${API}/admin/${path}`, { method: body ? "PATCH" : "GET", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
    return data;
  };
  const load = async (t) => {
    setType(t); setList([]); setNote("Please wait...");
    try { const rows = await call(t); setList(rows); setNote(rows.length ? "" : "Nothing here."); } catch (e) { setNote(e.message); }
  };
  // Complaint teacher ke page par bhejo (teacher ka reply mehfooz rehta hai)
  const toTeacher = (r, status) => {
    const same = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
    const s = allStudents().find((x) => !x.deleted && (r.student?.schoolKey ? x.key === r.student.schoolKey : same(x.name, r.student?.name) && same(x.cls, r.student?.className)));
    if (!s) { setNote("This student was not found in the school list, so it was not sent to the teacher."); return false; }
    const list = JSON.parse(localStorage.getItem("teacher2_pcomplaints") || "[]");
    const old = list.find((c) => c.id === r._id);
    const item = { reply: "", ...old, id: r._id, parent: `Parent of ${s.name}`, studentKey: s.key, cls: s.cls, to: String(r.name || "").replace(/\s*\(.*\)\s*$/, ""), date: String(r.date || r.createdAt || today()).slice(0, 10), text: r.text, status };
    localStorage.setItem("teacher2_pcomplaints", JSON.stringify(old ? list.map((c) => (c.id === r._id ? item : c)) : [item, ...list]));
    return true;
  };
  const mark = async (row, status) => {
    try {
      await call(`${type.split("?")[0]}/${row._id}`, { status });
      await load(type);
      if (type.startsWith("complaints")) toTeacher(row, status);
    } catch (e) { setNote(e.message); }
  };
  return <Card title="Requests from parents">
    <form onSubmit={(e) => { e.preventDefault(); load(type); }}>
      <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
      <div className="seg">{Object.entries(TYPES).map(([t, [label]]) => <button type="button" key={t} aria-pressed={type === t} onClick={() => (key ? load(t) : setType(t))}>{label}</button>)}</div>
      <button className="btn">Show</button>
    </form>
    {note && <p className="notice" role="status">{note}</p>}
    {!!list.length && <Table head={["Student", "Details", "Status", ""]} rows={list.map((r) => [
      `${r.student?.name || "-"} (${r.student?.className || "-"})`,
      [r.name || r.teacher || r.subject, r.date && String(r.date).slice(0, 10), r.time, r.text || r.reason].filter(Boolean).join(" · "),
      r.status,
      <div className="row">{type.startsWith("complaints") && <button className="btn outline sm" onClick={() => toTeacher(r, r.status) && setNote("Sent to the teacher.")}>Send to teacher</button>}{TYPES[type][1].map((s) => <button key={s} className="btn sm" onClick={() => mark(r, s)}>{s}</button>)}</div>,
    ])} />}
  </Card>;
}
