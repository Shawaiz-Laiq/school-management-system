import { useState } from "react";
import Card from "../../teacher/components/Card";

const API = "https://schoolsyetem.vercel.app/api";
const LABELS = { parentName: "Parent name", motherName: "Mother name", studentName: "Student name", address: "Address", phone: "Phone", email: "Email", other: "Other" };

const mail = (r, pid) => {
  const text = r.type === "password"
    ? `Your password has been changed. Your Parent ID is ${pid.toUpperCase()}. Please log in with the new password you chose.`
    : "Your details change request has been completed.";
  return `mailto:${r.email}?subject=${encodeURIComponent("School parent account")}&body=${encodeURIComponent(`Dear ${r.parentName},\n\n${text}\n\nSchool Manager`)}`;
};

export default function AccountRequests() {
  const [key, setKey] = useState("");
  const [list, setList] = useState([]);
  const [parents, setParents] = useState([]);
  const [pids, setPids] = useState({});
  const [note, setNote] = useState("");

  const call = async (path, body) => {
    const res = await fetch(`${API}/admin/${path}`, { method: body ? "PATCH" : "GET", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
    return data;
  };
  const load = async () => {
    const [rows, logins] = await Promise.all([call("account-requests"), call("parent-logins")]);
    setList(rows);
    setParents(logins);
    setNote(rows.length ? "" : "No requests.");
  };
  const show = (e) => { e.preventDefault(); load().catch((err) => setNote(err.message)); };
  const close = async (r, status, pid) => {
    if (status === "Done" && r.type === "password" && !window.confirm(`Have you confirmed by phone that this is really the parent? Change password of ${pid.toUpperCase()}?`)) return;
    try { await call(`account-requests/${r._id}`, { status, pid }); await load(); }
    catch (err) { setNote(err.message); }
  };

  return (
    <Card title="Password and details requests">
      <form onSubmit={show}>
        <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
        <button className="btn">Show</button>
      </form>
      {note && <p className="notice" role="status">{note}</p>}
      {list.map((r) => {
        const sameName = parents.find((p) => p.name?.trim().toLowerCase() === r.parentName?.trim().toLowerCase());
        const pid = pids[r._id] ?? (r.pid || sameName?.loginId || "");
        const record = parents.find((p) => p.loginId === pid.trim().toLowerCase());
        return (
          <div key={r._id} style={{ borderTop: "1px solid #8884", padding: "12px 0", overflowWrap: "anywhere" }}>
            <b>{r.type === "password" ? "Password reset" : "Change details"}: {r.parentName}</b> ({r.status})
            <p>Students: {r.students}<br />Email: {r.email || "-"}<br />Parent ID: {r.pid || "not given"}</p>
            {Object.entries(r.changes || {}).map(([k, v]) => <div key={k}>{LABELS[k] || k}: <b>{v}</b></div>)}
            {r.type === "password" && r.status === "Pending" && <>
              <label>Parent ID to change<input value={pid} onChange={(e) => setPids({ ...pids, [r._id]: e.target.value })} /></label>
              <p className="muted">{record ? `Record: ${record.name}, phone ${record.phone || "-"}` : "No parent with this ID. Search in Parent Logins."}</p>
            </>}
            {r.type === "details" && r.status === "Pending" && <p className="muted">First change student name, mother name and address in Students &gt; Manage Students, then press Done.</p>}
            <div className="row">
              {r.status === "Pending" && <>
                <button className="btn sm" disabled={r.type === "password" && !record} onClick={() => close(r, "Done", pid.trim())}>{r.type === "password" ? "Change password" : "Done"}</button>
                <button className="btn outline sm" onClick={() => close(r, "Rejected", pid)}>Reject</button>
              </>}
              {r.status === "Done" && r.email && <a className="btn outline sm" href={mail(r, r.pid || "")}>Send email</a>}
            </div>
          </div>
        );
      })}
    </Card>
  );
}
