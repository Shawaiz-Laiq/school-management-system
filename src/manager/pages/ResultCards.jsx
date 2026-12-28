import { gradeOf, passMark } from "./Grading";
import { useState, useRef } from "react";
import Card from "../../teacher/components/Card";
import { PAPERS, SCHOOL, subjectsOfClass } from "../../teacher/data/demo";
import { useStored, studentsOf, today } from "../../teacher/components/utils";
import { Tabs, Table, PrintButton, classList } from "../components/shared";

const TYPES = ["Monthly Test", "Exam"];
const CSS = `
.cert{max-width:760px;margin:0 auto;padding:28px;border:6px double #1d6f6b;font-family:Georgia,serif;color:#1b2a41;background:#fff;text-align:center}
.cert h1{margin:0;font-size:30px;color:#1d6f6b}.cert h2{margin:8px 0 18px;font-size:18px}
.cert .info{display:grid;grid-template-columns:1fr 1fr;gap:8px 24px;text-align:left;font-size:14px}
.cert .info div{border-bottom:1px dotted #888;padding:4px 0}
.cert table{width:100%;border-collapse:collapse;margin:20px 0;font-size:14px}
.cert th,.cert td{border:1px solid #777;padding:8px;font-size:13px;text-align:center}.cert th{background:#eef4f3;color:#1b2a41}
.cert .sign{display:flex;justify-content:space-between;margin-top:56px;font-size:13px}
.cert .sign span{border-top:1px solid #333;padding-top:4px;min-width:150px}`;
const remark = (p) => (p >= 80 ? "Excellent work" : p >= 60 ? "Good work" : p >= 33 ? "Needs more practice" : "Needs extra help");

export default function ResultCards({ classes }) {
  const all = classes || classList();
  const [papers] = useStored("papers", PAPERS);
  const [marks] = useStored("marks", {});
  const [cls, setCls] = useState(all[0]);
  const [type, setType] = useState(TYPES[0]);
  const [key, setKey] = useState("");
  const ref = useRef(null);
  const students = studentsOf(cls);
  const list = papers.filter((p) => p.cls === cls && (p.type || TYPES[0]) === type);
  const result = (s) => {
    const rows = list.map((p) => ({ p, got: marks[`${p.id}|${s.key}`]?.m.reduce((a, v) => a + v, 0), max: p.questions.reduce((a, q) => a + q.marks, 0) }));
    const done = rows.filter((r) => r.got !== undefined);
    const got = done.reduce((a, r) => a + r.got, 0), max = done.reduce((a, r) => a + r.max, 0);
    return { rows, got, max, percent: max ? Math.round((got / max) * 100) : null, pending: rows.length - done.length };
  };
  const s = students.find((x) => x.key === key);
  const r = s && result(s);
  const missing = subjectsOfClass(cls).filter((x) => !list.some((p) => p.subject === x));
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`<!doctype html><meta charset="utf-8"><title>Result</title>${ref.current.innerHTML}`], { type: "text/html" }));
    a.download = `${s.name}-${cls}-${type}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return <>
    <Card title="Results">
      <Tabs items={all} value={cls} onChange={(c) => { setCls(c); setKey(""); }} />
      <Tabs items={TYPES} value={type} onChange={setType} />
      <Table head={["Roll", "Student", "Marks", "Percent", "Grade", ""]} rows={students.map((x) => {
        const v = result(x);
        return [x.roll, x.name, v.max ? `${v.got} / ${v.max}` : "Not checked", v.percent === null ? "-" : `${v.percent}%`, v.percent === null ? "-" : gradeOf(type, v.percent),
          <button className="btn outline sm" disabled={!v.max} onClick={() => setKey(x.key)}>Certificate</button>];
      })} />
    </Card>
    {r && r.max > 0 && <Card>
      <div ref={ref}>
        <style>{CSS}</style>
        <div className="cert">
          <h1>{SCHOOL}</h1>
          <h2>{type} Result Certificate, Session {today().slice(0, 4)}{r.pending || missing.length ? " (Provisional)" : ""}</h2>
          <div className="info">{[["Student name", s.name], ["Father name", s.father], ["Mother name", s.mother || "-"], ["Class", cls], ["Roll number", s.roll], ["GR number", s.gr || "-"]].map(([k, v]) => <div key={k}>{k}: <b>{v}</b></div>)}</div>
          <table>
            <thead><tr>{["Subject", "Paper", "Total marks", "Obtained", "Percent", "Grade"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {r.rows.map((x) => { const pc = x.got === undefined ? null : Math.round((x.got / x.max) * 100); return <tr key={x.p.id}><td>{x.p.subject}</td><td>{x.p.title}</td><td>{x.max}</td><td>{x.got ?? "Not checked"}</td><td>{pc === null ? "-" : `${pc}%`}</td><td>{pc === null ? "-" : gradeOf(type, pc)}</td></tr>; })}
              {missing.map((m) => <tr key={m}><td>{m}</td><td>No paper yet</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>)}
              <tr><th colSpan="2">Grand total</th><th>{r.max}</th><th>{r.got}</th><th>{r.percent}%</th><th>{gradeOf(type, r.percent)}</th></tr>
            </tbody>
          </table>
          <p><b>Result: {r.pending || missing.length ? "Incomplete" : r.percent >= passMark(type) ? "Pass" : "Fail"}</b></p>
          {!r.pending && !missing.length && <p>Remarks: {remark(r.percent)}</p>}
          <div className="sign"><span>Class Teacher</span><span>Manager</span><span>Principal</span></div>
          <p>Issue date: {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
      </div>
      <div className="row"><button className="btn" onClick={download}>Download certificate</button><PrintButton label="Print / Save PDF" /></div>
    </Card>}
  </>;
}
