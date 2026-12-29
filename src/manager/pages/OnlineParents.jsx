import { useEffect, useState } from "react";
import Card from "../../teacher/components/Card";
import { Table } from "../../Reception/components/shared";
import { lastSeen } from "./People";

const API = "https://schoolsyetem.vercel.app/api";

export default function OnlineParents() {
  const [key, setKey] = useState("");
  const [used, setUsed] = useState(""); // Show dabane ke baad wali key
  const [list, setList] = useState(null);
  const [q, setQ] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!used) return;
    const load = async () => {
      try {
        const res = await fetch(`${API}/admin/parent-online`, { headers: { "x-admin-key": used } });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
        if (!Array.isArray(data)) throw new Error("Update and redeploy the backend first.");
        setList(data); setNote("");
      } catch (e) { setNote(e instanceof TypeError ? "Could not reach the parent server." : e.message); }
    };
    setNote("Please wait...");
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, [used]);

  const shown = (list || []).filter((p) => `${p.loginId} ${p.name} ${p.phone || ""}`.toLowerCase().includes(q.toLowerCase()));
  return <Card title="Parents online">
    <form onSubmit={(e) => { e.preventDefault(); setUsed(key); }}>
      <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
      <button className="btn">Show</button>
    </form>
    {note && <p className="notice" role="status">{note}</p>}
    {list && <>
      <p className="muted">Online now: {list.filter((p) => p.online).length} of {list.length}</p>
      <label>Search PID, name or phone<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <Table head={["PID", "Parent", "Phone", "Status", "Last seen"]} rows={shown.map((p) => [p.loginId, p.name, p.phone || "-",
        <span className={p.online ? "tag ok" : "tag"}>{p.online ? "Online" : "Offline"}</span>, lastSeen(p.seenAt)])} />
    </>}
  </Card>;
}
