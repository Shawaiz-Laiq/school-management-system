import { useState } from "react";
import Card from "../../teacher/components/Card";
import { allStudents } from "../../teacher/components/utils";
import { Table } from "../../Reception/components/shared";

const API = "https://schoolsyetem.vercel.app/api";
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const days = (from, to) => {
  const out = [], d = new Date(from), end = new Date(to);
  while (d <= end && out.length < 60) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); }
  return out;
};

// Manzoor leave teacher ki attendance me bhi save hoti hai
function saveForTeacher(leave, approved) {
  const s = allStudents().find((x) => !x.deleted && (leave.student?.schoolKey ? x.key === leave.student.schoolKey : x.name === leave.student?.name && x.cls === leave.student?.className));
  if (!s) return false;
  const leaves = read("school_leaves"), att = read("teacher2_attendance");
  days(leave.from, leave.to).forEach((date) => {
    const k = `${s.cls}|${date}`;
    const list = { ...leaves[k] };
    if (approved) list[s.key] = true; else delete list[s.key];
    leaves[k] = list;
    if (approved && att[k]) att[k].marks[s.key] = "L"; // pehle se submit ho chuki ho to
  });
  localStorage.setItem("school_leaves", JSON.stringify(leaves));
  localStorage.setItem("teacher2_attendance", JSON.stringify(att));
  return true;
}

export default function Leaves() {
  const [key, setKey] = useState("");
  const [list, setList] = useState(null);
  const [note, setNote] = useState("");
  const [day, setDay] = useState("");
  const [q, setQ] = useState("");
  const call = async (path, body) => {
    const res = await fetch(`${API}/admin/${path}`, { method: body ? "PATCH" : "GET", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
    return data;
  };
  const run = async (job) => {
    setNote("Please wait...");
    try { await job(); } catch (e) { setNote(e instanceof TypeError ? "Could not reach the parent server." : e.message); }
  };
  const load = async () => setList(await call("leaves"));
  const decide = (leave, status) => run(async () => {
    await call(`leaves/${leave._id}`, { status });
    const found = saveForTeacher(leave, status === "Approved");
    await load();
    setNote(`${status}.${found ? "" : " This student was not found in the school list, so attendance was not changed."}`);
  });
  const date = (v) => String(v || "").slice(0, 10);
  const shown = (list || []).filter((l) => (!day || (date(l.from) <= day && day <= date(l.to))) && `${l.student?.name} ${l.student?.className}`.toLowerCase().includes(q.toLowerCase()));
  return <Card title="Leave requests from parents">
    <form onSubmit={(e) => { e.preventDefault(); run(async () => { await load(); setNote(""); }); }}>
      <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
      <button className="btn">Show requests</button>
    </form>
    {note && <p className="notice" role="status">{note}</p>}
    {list && <div className="row">
      <label className="grow">Search by date<input type="date" value={day} onChange={(e) => setDay(e.target.value)} /></label>
      <label className="grow">Name or class<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <button type="button" className="btn outline" onClick={() => { setDay(""); setQ(""); }}>Show all</button>
    </div>}
    {list && !shown.length && <p className="muted">No leave requests found.</p>}
    {!!shown.length && <Table head={["Student", "Class", "From", "To", "Reason", "Status", ""]} rows={shown.map((l) => [l.student?.name, l.student?.className, date(l.from), date(l.to), l.reason,
      <span className={l.status === "Approved" ? "tag ok" : "tag"}>{l.status}</span>,
      <div className="row"><button className="btn sm" onClick={() => decide(l, "Approved")}>Approve</button><button className="btn outline sm" onClick={() => decide(l, "Rejected")}>Reject</button></div>])} />}
  </Card>;
}
