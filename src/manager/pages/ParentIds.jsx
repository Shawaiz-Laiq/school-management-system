import { useState } from "react";
import Card from "../../teacher/components/Card";
import { CLASSES } from "../../teacher/data/demo";
import { allStudents } from "../../teacher/components/utils";

const API = "https://schoolsyetem.vercel.app/api";
const family = (s) => s.cnic || `${s.father}|${s.phone}`;
const password = () => Array.from(crypto.getRandomValues(new Uint32Array(8)), (n) => "abcdefghjkmnpqrstuvwxyz23456789"[n % 31]).join("");

export default function ParentIds() {
  const [key, setKey] = useState("");
  const [cls, setCls] = useState(CLASSES[0]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const call = async (path, body) => {
    const res = await fetch(`${API}/admin/${path}`, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
    return data;
  };
  const create = async (e) => {
    e.preventDefault(); setBusy(true);
    const slips = [];
    try {
      const students = allStudents().filter((s) => !s.deleted);
      const parents = await call("parent-logins"); // server hi asli record hai
      let last = Math.max(0, ...parents.map((p) => Number(p.loginId.replace(/\D/g, "")) || 0)); // number kabhi dobara use nahi hota
      let added = 0, moved = 0;
      const query = (o) => call(`students?${new URLSearchParams(o)}`);
      // Parent pehle se server par hai? Naam aur phone se, warna us ke kisi bache se
      const findParent = async (kids) => {
        const same = parents.find((p) => p.phone === kids[0].phone && p.name === kids[0].father);
        if (same) return same._id;
        for (const k of kids) {
          const [linked] = await query({ schoolKey: k.key });
          if (linked) return linked.parent;
          // Purana record: naam, class aur parent ka phone teeno milne chahiye
          const old = await query({ name: k.name, className: k.cls });
          const match = old.find((x) => !x.schoolKey && parents.some((p) => p._id === x.parent && p.phone === k.phone));
          if (match) return match.parent;
        }
        return null;
      };
      const createOne = async (f) => {
        const kids = students.filter((s) => family(s) === f);
        let id = await findParent(kids);
        if (!id) {
          const loginId = `p-${String(++last).padStart(3, "0")}`, pass = password();
          setNote(`Creating ${loginId.toUpperCase()}...`);
          id = (await call("parents", { name: kids[0].father, phone: kids[0].phone, loginId, password: pass }))._id;
          slips.push(`${loginId.toUpperCase()}\t${pass}\t${kids[0].father}\t${kids.map((k) => `${k.name} (${k.cls})`).join(", ")}`);
        }
        const onServer = await query({ parent: id });
        const fresh = [];
        for (const k of kids) {
          const old = onServer.find((x) => x.schoolKey === k.key) || onServer.find((x) => !x.schoolKey && x.name === k.name);
          if (!old) fresh.push({ schoolKey: k.key, name: k.name, className: k.cls, parent: id });
          else if (old.schoolKey !== k.key || old.className !== k.cls || old.name !== k.name) { // link, promote ya naam badla
            const res = await fetch(`${API}/admin/students/${old._id}`, { method: "PATCH", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify({ schoolKey: k.key, name: k.name, className: k.cls }) });
            if (!res.ok) throw new Error(`Could not update ${k.name}.`);
            old.schoolKey = k.key;
            moved++;
          }
        }
        if (fresh.length) { await call("students", fresh); added += fresh.length; }
      };
      const todo = [...new Set(students.filter((s) => s.cls === cls).map(family))];
      for (let i = 0; i < todo.length; i += 5) { // 5 parents ek saath
        const results = await Promise.allSettled(todo.slice(i, i + 5).map(createOne));
        const failed = results.find((r) => r.status === "rejected");
        if (failed) throw failed.reason;
      }
      setNote(`${slips.length} new parent ID(s), ${added} student(s) added, ${moved} record(s) updated.${slips.length ? " Keep the downloaded file safe." : ""}`);
    } catch (err) {
      setNote(err instanceof TypeError ? "Could not reach the parent server." : err.message);
    }
    if (slips.length) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([["PID\tPassword\tParent\tChildren", ...slips].join("\n")], { type: "text/plain" }));
      a.download = `parent-logins-${cls}.txt`;
      document.body.appendChild(a); a.click(); a.remove();
    }
    setBusy(false);
  };
  return <Card title="Create parent IDs">
    <form onSubmit={create}>
      <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
      <label>Class<select value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <button className="btn" disabled={busy}>{busy ? "Working..." : "Create IDs and update students"}</button>
      {note && <p className="notice" role="status">{note}</p>}
    </form>
  </Card>;
}
