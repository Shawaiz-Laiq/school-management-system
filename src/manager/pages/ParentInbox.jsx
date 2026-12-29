import { useState } from "react";
import Card from "../../teacher/components/Card";
import { Table } from "../../Reception/components/shared";
import { feeList } from "./SendParent";
import { studentFee } from "./FeeSummary";
import { allStudents, today } from "../../teacher/components/utils";

const API = "https://schoolsyetem.vercel.app/api";
const TYPES = {
  payclaims: ["Fee payments", ["Verified", "Rejected"]],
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
  // Meeting aur recheck teacher ke page par
  const requestToTeacher = (r, status, kind) => {
    const s = allStudents().find((x) => !x.deleted && (r.student?.schoolKey ? x.key === r.student.schoolKey : x.name === r.student?.name && x.cls === r.student?.className));
    if (!s) { setNote("This student was not found in the school list, so it was not sent to the teacher."); return false; }
    const all = JSON.parse(localStorage.getItem("teacher2_requests") || "[]");
    const item = { id: r._id, kind, studentKey: s.key, name: s.name, cls: s.cls, teacher: String(r.teacher || "").replace(/\s*\(.*\)\s*$/, ""), subject: r.subject || "", date: r.date || "", time: r.time || "", text: r.reason || "", status };
    localStorage.setItem("teacher2_requests", JSON.stringify([item, ...all.filter((x) => x.id !== r._id)]));
    return true;
  };
  const forward = (r, status) => (type.startsWith("complaints") ? toTeacher(r, status) : requestToTeacher(r, status, type));
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  // Verify: fee record me Paid likho aur parent app ki fee taza karo
  const verifyFee = async (row) => {
    const s = allStudents().find((x) => !x.deleted && x.key === row.student?.schoolKey);
    if (!s) throw new Error("This student was not found in the school list.");
    const payments = read("teacher2_payments", []), discounts = read("teacher2_discounts", {});
    const due = studentFee(payments, discounts, s).due.filter((d) => row.items.includes(`${d.type}-${d.month}`));
    const total = due.reduce((a, d) => a + d.amount, 0);
    if (total > row.amount) throw new Error(`The fee is now Rs. ${total}, more than the Rs. ${row.amount} sent. Reject it or collect the rest at Reception.`);
    if (total < row.amount) {
      const done = payments.some((p) => p.txn === row.txn);
      if (!done) throw new Error("Part of this fee is already paid. Check Fee Records, then Reject or refund the extra.");
    }
    const added = due.map((d, i) => ({ id: Date.now() + i, key: s.key, type: d.type, month: d.month, method: "Online", txn: row.txn, baseAmount: d.amount, amount: d.amount, discount: 0, date: today(), by: "Online" }));
    const all = [...added, ...payments];
    localStorage.setItem("teacher2_payments", JSON.stringify(all));
    const res = await fetch(`${API}/admin/share`, { method: "PUT", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify({ students: [{ schoolKey: s.key, name: s.name, className: s.cls, fees: feeList(s, all, discounts) }] }) });
    if (!res.ok) throw new Error("Saved in school fees, but the parent app was not updated. Press Verified again.");
  };
  const mark = async (row, status) => {
    try {
      if (type === "payclaims" && status === "Verified") {
        if (!window.confirm(`Is Rs. ${row.amount} (${row.txn}) in the school account?`)) return;
        await verifyFee(row);
      }
      await call(`${type.split("?")[0]}/${row._id}`, { status });
      await load(type);
      if (type !== "payclaims") forward(row, status);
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
      [r.name || r.teacher || r.subject || r.method, r.txn, r.amount && `Rs. ${r.amount}`, r.items?.join(", "), r.date && String(r.date).slice(0, 10), r.time, r.text || r.reason].filter(Boolean).join(" · "),
      r.status,
      <div className="row">{type !== "payclaims" && <button className="btn outline sm" onClick={() => forward(r, r.status) && setNote("Sent to the teacher.")}>Send to teacher</button>}{(type !== "payclaims" || r.status === "Pending") && TYPES[type][1].map((s) => <button key={s} className="btn sm" onClick={() => mark(r, s)}>{s}</button>)}</div>,
    ])} />}
  </Card>;
}
