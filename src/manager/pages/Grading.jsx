import { useState } from "react";
import Card from "../../teacher/components/Card";

const TYPES = ["Monthly Test", "Exam", "Online Exam"];
const DEF = { "A+": 80, A: 70, B: 60, C: 50, D: 33 };
const all = () => { try { return JSON.parse(localStorage.getItem("school_grading")) || {}; } catch { return {}; } };
const bands = (t) => ({ ...DEF, ...all()[t] });
// D ki percentage hi pass marks hai, is se kam Fail
export const passMark = (t) => bands(t).D;
export const gradeOf = (t, p) => Object.entries(bands(t)).find(([, min]) => p >= min)?.[0] || "F";

export default function Grading() {
  const [data, setData] = useState(() => Object.fromEntries(TYPES.map((t) => [t, bands(t)])));
  const [note, setNote] = useState("");
  const save = () => {
    const bad = TYPES.find((t) => Object.values(data[t]).some((v, i, a) => v < 0 || v > 100 || (i && v >= a[i - 1])));
    if (bad) return setNote(`${bad}: each grade must be lower than the one above it (0 to 100).`);
    localStorage.setItem("school_grading", JSON.stringify(data)); setNote("Saved.");
  };
  return <>
    {TYPES.map((t) => <Card key={t} title={`${t} grades`}>
      <div className="row">{Object.entries(data[t]).map(([g, v]) => <label key={g}>{g === "D" ? "D (pass marks) %" : `${g} from %`}<input className="mark" type="number" value={v} onChange={(e) => { setData({ ...data, [t]: { ...data[t], [g]: Number(e.target.value) } }); setNote("Not saved yet."); }} /></label>)}</div>
      <p className="muted">Below {data[t].D}% is Fail.</p>
    </Card>)}
    <button className="btn" onClick={save}>Save grades</button>
    {note && <p className="notice">{note}</p>}
  </>;
}
