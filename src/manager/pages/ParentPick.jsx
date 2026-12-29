import { useState } from "react";
import { allStudents } from "../../teacher/components/utils";

const FIELDS = [["father", "Father name"], ["mother", "Mother name"], ["cnic", "Father CNIC (12345-1234567-1)"], ["phone", "Phone"], ["job", "Father occupation (optional)"], ["parentEmail", "Email"], ["address", "Address"]];
const read = () => { try { return JSON.parse(localStorage.getItem("school_parents")) || []; } catch { return []; } };
const keyOf = (p) => p.cnic || `${p.father}|${p.phone}`;

// Student banane se pehle parent: purana chuno ya naya banao
export default function ParentPick({ onPick, onCancel }) {
  const all = [...new Map([...read(), ...allStudents().filter((s) => !s.deleted)].map((p) => [keyOf(p), p])).values()];
  const [mode, setMode] = useState("old");
  const [q, setQ] = useState("");
  const [f, setF] = useState({});
  const [error, setError] = useState("");
  // parentId/password bhi saath jaye, taake behan bhai ek hi account me rahen
  const pick = (p) => onPick({
    ...Object.fromEntries(FIELDS.map(([k]) => [k, p[k] || ""])),
    parentEmail: p.parentEmail || (p.parentId ? p.email || "" : ""),
    ...(p.parentId && { parentId: p.parentId, password: p.password }),
  });
  const kids = (p) => allStudents().filter((x) => !x.deleted && keyOf(x) === keyOf(p));
  const [, redraw] = useState(0);
  // sirf wo parent delete hota hai jis ka koi student na ho
  const remove = (p) => {
    if (!window.confirm(`Delete parent ${p.father}?`)) return;
    localStorage.setItem("school_parents", JSON.stringify(read().filter((x) => keyOf(x) !== keyOf(p))));
    redraw((n) => n + 1);
  };
  const create = (e) => {
    e.preventDefault();
    if (!/^\d{5}-\d{7}-\d$/.test(f.cnic)) return setError("CNIC format is 12345-1234567-1.");
    if (all.some((p) => p.cnic === f.cnic)) return setError("This parent already exists. Choose it from Existing parent.");
    localStorage.setItem("school_parents", JSON.stringify([...read(), f]));
    pick(f);
  };
  const found = all.filter((p) => `${p.father} ${p.cnic} ${p.phone}`.toLowerCase().includes(q.toLowerCase())).slice(0, 15);
  return <>
    <p className="notice">Step 1: parent. Step 2: student.</p>
    <div className="seg">{[["old", "Existing parent"], ["new", "New parent"]].map(([v, l]) => <button key={v} type="button" aria-pressed={mode === v} onClick={() => { setMode(v); setError(""); }}>{l}</button>)}</div>
    {mode === "old" ? <>
      <label>Search father name, CNIC or phone<input value={q} onChange={(e) => setQ(e.target.value)} /></label>
      {found.map((p) => {
        const list = kids(p);
        return <div key={keyOf(p)}>
          <button type="button" className="period" onClick={() => pick(p)}><b>{p.father}</b><span className="muted">{p.cnic}, {p.phone}</span></button>
          {list.length
            ? <p className="muted">Students: {list.map((x) => `${x.name} (${x.cls})`).join(", ")}</p>
            : <button type="button" className="btn outline sm" onClick={() => remove(p)}>Delete parent</button>}
        </div>;
      })}
      {!found.length && <p className="muted">No parent found. Press New parent.</p>}
    </> : <form onSubmit={create}>
      {FIELDS.map(([k, l]) => <label key={k}>{l}<input required={k !== "parentEmail" && k !== "job"} type={k === "parentEmail" ? "email" : "text"} value={f[k] || ""} onChange={(e) => { setF({ ...f, [k]: e.target.value.trim() === "" ? "" : e.target.value }); setError(""); }} /></label>)}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn">Save parent and continue</button>
    </form>}
    {onCancel && <button type="button" className="btn outline" onClick={onCancel}>Cancel</button>}
  </>;
}