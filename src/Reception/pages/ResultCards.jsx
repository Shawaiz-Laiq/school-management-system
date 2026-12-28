import { maxOf } from "../../teacher/components/paper";
import { gradeOf, passMark } from "../../manager/pages/Grading";
import { useState, useRef } from "react";
import Card from "../../teacher/components/Card";
import { PAPERS, SCHOOL, subjectsOfClass } from "../../teacher/data/demo";
import { useStored, studentsOf, today } from "../../teacher/components/utils";
import { Tabs, Table, PrintButton, classList } from "../components/shared";

const TYPES = ["Monthly Test", "Exam"];
const gcls = (g) => ({ "A+": "g1", A: "g1", B: "g2", C: "g3", D: "g4", F: "g5" }[g]);
const remark = (p) => (p >= 80 ? "An outstanding performance. Keep shining!" : p >= 60 ? "Good work. Keep it up." : p >= 33 ? "Satisfactory. More practice will help." : "Needs extra help and regular practice.");

// Certificate hamesha safaid kagaz jaisa rehta hai (dark mode mein bhi), isi liye rang seedhe likhe hain
const CSS = `
.cert{max-width:780px;margin:0 auto;padding:10px;border-radius:10px;background:linear-gradient(135deg,#f5b301,#ff6a1a,#7c4dff,#0ea5e9);font-family:Georgia,'Times New Roman',serif;color:#1b2a41;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.cert .inner{position:relative;overflow:hidden;background:#fffdf6;border:2px solid #c9a227;outline:1px solid #e9d487;outline-offset:-8px;padding:30px 34px;text-align:center}
.cert .inner:before{content:attr(data-school);position:absolute;inset:0;display:grid;place-items:center;padding:30px;font-size:60px;font-weight:700;line-height:1.1;color:rgba(124,77,255,.06);transform:rotate(-22deg);pointer-events:none}
.cert .inner>*{position:relative}
.cert .top{display:flex;align-items:center;justify-content:space-between;gap:12px}
.cert .seal{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font:700 22px Arial,sans-serif;color:#fff;background:linear-gradient(135deg,#ff6a1a,#ff3d71);border:3px solid #fff;box-shadow:0 0 0 2px #c9a227}
.cert .seal.alt{background:linear-gradient(135deg,#7c4dff,#3b82f6)}
.cert .inner h1{margin:0;font-size:30px;letter-spacing:.5px;color:#7c4dff}
.cert .sub{margin:6px 0 0;font:700 12px Arial,sans-serif;letter-spacing:.35em;color:#c27a00}
.cert .session{margin:14px 0 18px;font-size:15px;color:#4a5568}
.cert .session b{display:inline-block;padding:3px 14px;border-radius:99px;background:#fff1d6;color:#8a5a00;font:700 12px Arial,sans-serif;margin-left:8px}
.cert .info{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;text-align:left;font:14px Arial,sans-serif}
.cert .info div{padding:8px 12px;border-radius:10px;background:#f1f4ff;border:1px solid #dfe5fb}
.cert .info span{display:block;font-size:11px;color:#6b7799;text-transform:uppercase;letter-spacing:.06em}
.cert table{width:100%;border-collapse:collapse;margin:20px 0 14px;font:13px Arial,sans-serif;border-radius:10px;overflow:hidden}
.cert table th{background:linear-gradient(90deg,#7c4dff,#3b82f6);color:#fff;border:0;padding:9px 8px;font-size:12px;text-align:center}
.cert table td{border:0;border-bottom:1px solid #e8ebf5;padding:9px 8px;text-align:center;color:#1b2a41}
.cert table tbody tr:nth-child(even) td{background:#f7f8fd}
.cert .g{display:inline-block;min-width:30px;padding:2px 8px;border-radius:99px;font-weight:700;font-size:12px}
.cert .g1{background:#d1fae5;color:#065f46}.cert .g2{background:#dbeafe;color:#1e40af}.cert .g3{background:#fef3c7;color:#92400e}.cert .g4{background:#ffedd5;color:#9a3412}.cert .g5{background:#fee2e2;color:#991b1b}
.cert .totals{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;font-family:Arial,sans-serif}
.cert .totals div{border-radius:12px;padding:12px 6px;color:#fff}
.cert .totals div:nth-child(1){background:linear-gradient(135deg,#7c4dff,#3b82f6)}.cert .totals div:nth-child(2){background:linear-gradient(135deg,#12b76a,#0ea5e9)}.cert .totals div:nth-child(3){background:linear-gradient(135deg,#ff6a1a,#ff3d71)}
.cert .totals small{display:block;font-size:11px;opacity:.9;letter-spacing:.05em;text-transform:uppercase}.cert .totals b{font-size:24px}
.cert .totals .st{background:#fff;border:2px solid currentColor;display:grid;place-items:center;font-weight:800;font-size:18px;letter-spacing:.08em}
.cert .totals .st.pass{color:#0a8a50}.cert .totals .st.fail{color:#d92d20}.cert .totals .st.inc{color:#c27a00}
.cert .remark{margin:18px 0 0;font-style:italic;font-size:16px;color:#4a5568}
.cert .sign{display:flex;justify-content:space-between;align-items:flex-end;margin-top:48px;font:13px Arial,sans-serif}
.cert .sign span{border-top:1.5px solid #1b2a41;padding-top:5px;min-width:150px}
.cert .stamp{width:74px;height:74px;border-radius:50%;border:2px dashed #c9a227;display:grid;place-items:center;color:#c9a227;font:700 10px Arial,sans-serif;letter-spacing:.12em;transform:rotate(-12deg);text-align:center;line-height:1.3}
.cert .issued{margin:16px 0 0;font:12px Arial,sans-serif;color:#6b7799}
@media (max-width:560px){.cert .inner{padding:20px 14px}.cert .info{grid-template-columns:1fr}.cert .totals{grid-template-columns:1fr 1fr}.cert .seal{width:48px;height:48px;font-size:16px}.cert .inner h1{font-size:22px}}
@media print{body *{visibility:hidden}.cert,.cert *{visibility:visible}.cert{position:absolute;left:0;top:0;width:100%;max-width:none}}`;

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
    const rows = list.map((p) => ({ p, got: marks[`${p.id}|${s.key}`]?.m.reduce((a, v) => a + v, 0), max: maxOf(p) }));
    const done = rows.filter((r) => r.got !== undefined);
    const got = done.reduce((a, r) => a + r.got, 0), max = done.reduce((a, r) => a + r.max, 0);
    return { rows, got, max, percent: max ? Math.round((got / max) * 100) : null, pending: rows.length - done.length };
  };
  const s = students.find((x) => x.key === key);
  const r = s && result(s);
  const missing = subjectsOfClass(cls).filter((x) => !list.some((p) => p.subject === x));
  const complete = r && !r.pending && !missing.length;
  const status = !complete ? ["INCOMPLETE", "inc"] : r.percent >= passMark(type) ? ["PASS", "pass"] : ["FAIL", "fail"];
  const initials = SCHOOL.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Result</title><body style="margin:0;padding:20px;background:#eceff7">${ref.current.innerHTML}`], { type: "text/html" }));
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
    {r && r.max > 0 && <Card title="Certificate">
      <div ref={ref}>
        <style>{CSS}</style>
        <div className="cert"><div className="inner" data-school={SCHOOL}>
          <div className="top">
            <span className="seal">{initials}</span>
            <div><h1>{SCHOOL}</h1><p className="sub">RESULT CERTIFICATE</p></div>
            <span className="seal alt">{gradeOf(type, r.percent)}</span>
          </div>
          <p className="session">{type}, Session {today().slice(0, 4)}{complete ? "" : <b>Provisional</b>}</p>
          <div className="info">{[["Student name", s.name], ["Father name", s.father], ["Mother name", s.mother || "-"], ["Class", cls], ["Roll number", s.roll], ["GR number", s.gr || "-"]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
          <table>
            <thead><tr>{["Subject", "Paper", "Total", "Obtained", "Percent", "Grade"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {r.rows.map((x) => { const pc = x.got === undefined ? null : Math.round((x.got / x.max) * 100); return <tr key={x.p.id}><td><b>{x.p.subject}</b></td><td>{x.p.title}</td><td>{x.max}</td><td>{x.got ?? "Not checked"}</td><td>{pc === null ? "-" : `${pc}%`}</td><td>{pc === null ? "-" : <span className={`g ${gcls(gradeOf(type, pc))}`}>{gradeOf(type, pc)}</span>}</td></tr>; })}
              {missing.map((m) => <tr key={m}><td><b>{m}</b></td><td>No paper yet</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>)}
            </tbody>
          </table>
          <div className="totals">
            <div><small>Total marks</small><b>{r.max}</b></div>
            <div><small>Obtained</small><b>{r.got}</b></div>
            <div><small>Percentage</small><b>{r.percent}%</b></div>
            <div className={`st ${status[1]}`}>{status[0]}</div>
          </div>
          {complete && <p className="remark">“{remark(r.percent)}”</p>}
          <div className="sign"><span>Class Teacher</span><div className="stamp">OFFICIAL<br />SEAL</div><span>Manager</span><span>Principal</span></div>
          <p className="issued">Issued on {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
        </div></div>
      </div>
      <div className="row"><button className="btn" onClick={download}>Download certificate</button><PrintButton label="Print / Save PDF" /></div>
    </Card>}
  </>;
}
