import { useEffect, useState } from "react";
import Card from "../../teacher/components/Card";
import { Table } from "../../Reception/components/shared";

// Har parent ke paas parent app me abhi kya ON hai, aur band karne ka button
export default function SharedNow({ api, adminKey, students, items, refresh }) {
  const [list, setList] = useState(null);
  const [q, setQ] = useState("");
  const [note, setNote] = useState("");
  const call = async (method, body) => {
    const res = await fetch(`${api}/admin/share`, { method, headers: { "Content-Type": "application/json", "x-admin-key": adminKey }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
    return data;
  };
  const load = async () => {
    if (!adminKey) return setNote("Type the admin key above first.");
    setNote("Please wait...");
    try {
      const data = await call("GET");
      if (!Array.isArray(data)) throw new Error("Update and redeploy the backend first.");
      setList(data); setNote("");
    } catch (e) { setNote(e instanceof TypeError ? "Could not reach the parent server." : e.message); }
  };
  useEffect(() => { if (list) load(); }, [refresh]); // eslint-disable-line react-hooks/exhaustive-deps
  const turnOff = async (s, label) => {
    if (!window.confirm(`Turn off ${label} for ${s.name}?`)) return;
    try { await call("PUT", { students: [{ schoolKey: s.key, name: s.name, className: s.cls, [items[label]]: null }] }); await load(); }
    catch (e) { setNote(e.message); }
  };
  const onFor = (s) => list.find((x) => (x.schoolKey ? x.schoolKey === s.key : x.name === s.name && x.className === s.cls))?.on || [];
  const shown = students.filter((s) => `${s.father} ${s.name}`.toLowerCase().includes(q.toLowerCase()));
  return <Card title="What is on for each parent">
    <button type="button" className="btn" onClick={load}>{list ? "Refresh" : "Show"}</button>
    {note && <p className="notice" role="status">{note}</p>}
    {list && <>
      <label>Search parent or student<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <p className="muted">Click an item to turn it off.</p>
      <Table head={["Parent", "Student", "Class", "On now"]} rows={shown.map((s) => {
        const on = Object.keys(items).filter((label) => onFor(s).includes(items[label]));
        return [s.father, s.name, s.cls, on.length
          ? <div className="row">{on.map((label) => <button type="button" key={label} className="btn outline sm" onClick={() => turnOff(s, label)}>{label} ✕</button>)}</div>
          : <span className="muted">Nothing</span>];
      })} />
    </>}
  </Card>;
}
