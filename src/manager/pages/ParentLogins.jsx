import { useState } from "react";
import Card from "../../teacher/components/Card";
import { Table } from "../../Reception/components/shared";

// Parent app ka alag backend. Admin key code me nahi likhi jati, manager khud type karta hai.
const API = "https://schoolsyetem.vercel.app/api";

export default function ParentLogins() {
  const [key, setKey] = useState("");
  const [list, setList] = useState(null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);
  const [password, setPassword] = useState("");
  const [note, setNote] = useState("");
  const call = async (path, options = {}) => {
    const res = await fetch(`${API}/admin/${path}`, { ...options, headers: { "Content-Type": "application/json", "x-admin-key": key } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `Server error ${res.status}`);
    return body;
  };
  const run = async (job) => {
    setNote("Please wait...");
    try { await job(); } catch (e) { setNote(e instanceof TypeError ? "Could not reach the parent server." : e.message); }
  };
  const load = (e) => { e.preventDefault(); run(async () => { setList(await call("parent-logins")); setNote(""); }); };
  const change = (e) => {
    e.preventDefault();
    run(async () => {
      await call(`parent-logins/${sel._id}/password`, { method: "PATCH", body: JSON.stringify({ password }) });
      setNote(`Password changed for ${sel.loginId}.`); setSel(null); setPassword("");
    });
  };
  const remove = (p) => {
    if (!window.confirm(`Delete parent ${p.loginId} (${p.name})? Their parent app login and its data will be removed. This cannot be undone.`)) return;
    run(async () => {
      await call(`parent-logins/${p._id}`, { method: "DELETE" });
      setList((l) => l.filter((x) => x._id !== p._id));
      setSel(null); setNote(`${p.loginId} deleted.`);
    });
  };
  const shown = (list || []).filter((p) => `${p.loginId} ${p.name} ${p.phone || ""}`.toLowerCase().includes(q.toLowerCase()));
  return <>
    <Card title="Parent logins">
      <form onSubmit={load}>
        <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
        <button className="btn">Show parent IDs</button>
      </form>
      {note && <p className="notice" role="status">{note}</p>}
      {list && <>
        <label>Search PID, name or phone<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <Table head={["PID (login ID)", "Name", "Phone", "", ""]} rows={shown.map((p) => [p.loginId, p.name, p.phone || "-", <button className="btn outline sm" onClick={() => { setSel(p); setPassword(""); }}>Change password</button>, <button type="button" className="btn outline sm" onClick={() => remove(p)}>Delete</button>])} />
      </>}
    </Card>
    {sel && <Card title={`New password for ${sel.loginId}`}>
      <form onSubmit={change}>
        <label>New password (at least 8 characters)<input type="password" minLength="8" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <div className="row"><button className="btn">Save password</button><button type="button" className="btn outline" onClick={() => setSel(null)}>Cancel</button></div>
      </form>
    </Card>}
  </>;
}
