import { sessionMonths } from "../../teacher/components/utils";
import { maxOf } from "../../teacher/components/paper";
import { useState } from "react";
import Card, { St } from "../../teacher/components/Card";
import { today, monthDays, monthName, statusOf, demoStatus, useStored, allStudents, fmt, dayName, classesOf } from "../../teacher/components/utils";
import { DAYS, SLOTS, TEACHERS, PAYMENTS, PARENT_COMPLAINTS, HOLIDAYS, PAPERS, CLASSES } from "../../teacher/data/demo";

export const YEAR = today().slice(0, 4);
export const MONTHS = Array.from({ length: 12 }, (_, i) => `${YEAR}-${String(i + 1).padStart(2, "0")}`);
export const classList = () => [...new Set([...CLASSES, ...allStudents().filter((s) => !s.deleted).map((s) => s.cls)])].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

export const Tabs = ({ items, value, onChange }) => (
  <div className="seg">{items.map((i) => <button key={i} aria-pressed={value === i} onClick={() => onChange(i)}>{i}</button>)}</div>
);
export const Table = ({ head, rows }) => (
  <div className="scroll"><table className="matrix"><thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
);
export const usePayments = () => {
  const [added, setAdded] = useStored("payments", []);
  return [[...added, ...PAYMENTS], (p) => setAdded([{ ...p, by: p.method === "Online" ? "Online" : localStorage.getItem("school_role") }, ...added])];
};
export function useTeacherStatus() {
  const [all, setAll] = useStored("teacherAttendance", {});
  const get = (id, iso) => {
    const v = all[iso]?.[id]?.[0];
    return v === "-" ? "" : v || (iso < today() ? demoStatus(id, iso) : ""); // "-" = mark hata diya
  };
  return [get, (id, v, date = today()) => setAll((a) => ({ ...a, [date]: { ...a[date], [id]: v } }))];
}
export const useStudentStatus = () => {
  const [att] = useStored("attendance", {});
  return (s, iso) => statusOf(att, s, iso);
};

// Teacher ke All Attendance page jaisa. rows = [{ id, name, get(iso), open }]
export function AttendanceView({ rows }) {
  const [mode, setMode] = useState("Month");
  const [month, setMonth] = useState(today().slice(0, 7));
  const list = sessionMonths();
  const days = monthDays(month), i = list.indexOf(month);
  const off = (d) => ["Sat", "Sun"].includes(dayName(d)) || HOLIDAYS.includes(d);
  const name = (r) => r.open ? <button className="link" onClick={r.open}>{r.name}</button> : r.name;
  const totals = (r, list) => { const v = list.map(r.get); return ["P", "A", "L"].map((x) => v.filter((y) => y === x).length); };
  return (
    <Card title={`Attendance, ${mode === "Month" ? monthName(month) : "all months"}`}>
      <Tabs items={["Month", "Full year"]} value={mode} onChange={setMode} />
      <PrintButton label="Print attendance" />
      {mode === "Month" ? <>
        <Table head={["Name", ...days.map((d) => <span className={off(d) ? "muted" : ""}>{fmt(d)}<br />{dayName(d)}</span>), "P", "A", "L"]}
          rows={rows.map((r) => [name(r), ...days.map((d) => <St v={r.get(d)} />), ...totals(r, days)])} />
        <div className="row">
          <button className="btn outline" disabled={i <= 0} onClick={() => setMonth(list[i - 1])}>Previous month</button>
          <button className="btn outline" disabled={i >= list.length - 1} onClick={() => setMonth(list[i + 1])}>Next month</button>
        </div>
      </> : <>
        <p className="muted">Present / Absent / Leave</p>
        <Table head={["Name", ...list.map((m) => `${monthName(m).slice(0, 3)} ${m.slice(2, 4)}`)]} rows={rows.map((r) => [name(r), ...list.map((m) => totals(r, monthDays(m)).join(" / "))])} />
      </>}
    </Card>
  );
}

// teacher diya ho to us ke periods, warna class (students) ke periods
export function Periods({ teacher, cls, go }) {
  const cell = (d, i) => {
    if (teacher) { const p = teacher.tt[d][i]; return p ? <button className="link" onClick={() => go("Students", { cls: p.cls })}>{p.cls} {p.subject}</button> : "Free"; }
    const t = TEACHERS.find((x) => x.tt[d][i]?.cls === cls);
    return t ? <button className="link" onClick={() => go("Teachers", { id: t.id })}>{t.tt[d][i].subject}, {t.name}</button> : "Free";
  };
  return <Card title="Periods"><Table head={["Time", ...DAYS]} rows={SLOTS.map((s, i) => [`${s.start} to ${s.end}`, ...DAYS.map((d) => cell(d, i))])} /></Card>;
}

export function FeeHistory({ student }) {
  const [payments] = usePayments();
  const mine = payments.filter((p) => p.key === student.key);
  return (
    <Card title={`Fee history, ${student.name} (${student.cls})`}>
      <PrintButton label="Print fee history" />
      <Table head={["Month", "Fee", "Amount", "Paid on", "Method"]} rows={Array.from({ length: Number(YEAR) - 2025 }, (_, i) => MONTHS.map((m) => `${2026 + i}${m.slice(4)}`)).flat().flatMap((m) => {
        const paid = mine.filter((p) => p.month === m);
        const due = ["Tuition", "Lab"].filter((t) => !paid.some((p) => p.type === t));
        return [...paid.map((p) => [m, p.type, `Rs. ${p.amount.toLocaleString()}`, fmt(p.date), p.method]), ...due.map((t) => [m, t, "-", <span className="tag">Not paid</span>, "-"])];
      })} />
    </Card>
  );
}

export function Complaints({ studentKey, teacherId, go }) {
  const [fromParents] = useStored("pcomplaints", PARENT_COMPLAINTS);
  const [fromTeachers] = useStored("sent", []);
  const [tab, setTab] = useState("From parents");
  const list = (tab === "From parents" ? fromParents : fromTeachers).filter((c) => (!studentKey || c.studentKey === studentKey) && (!teacherId || c.by === teacherId || classesOf(TEACHERS.find((t) => t.id === teacherId)).includes(c.cls)));
  return (
    <Card title="Complaints (view only)">
      <Tabs items={["From parents", "From teachers"]} value={tab} onChange={setTab} />
      {!list.length && <p className="muted">No complaints yet.</p>}
      {list.map((c, i) => {
        const s = allStudents().find((x) => x.key === c.studentKey);
        return <div className="item" key={c.id || i}>
          <button className="link" onClick={() => go("Students", { key: c.studentKey })}>{s?.name || c.studentKey} ({s?.cls || c.cls})</button>
          <p>{c.text}</p><p className="muted">{c.by ? `${TEACHERS.find((t) => t.id === c.by)?.name}, ${c.cat}, ` : `${c.parent}, `}{fmt(c.date)}{c.reply ? `, reply: ${c.reply}` : ""}</p>
        </div>;
      })}
    </Card>
  );
}

// Teacher ke banaye hue papers aur un ke marks
export function Results({ student, teacherId }) {
  const [papers] = useStored("papers", PAPERS);
  const [marks] = useStored("marks", {});
  const list = papers.filter((p) => student ? p.cls === student.cls : p.teacherId === teacherId);
  return (
    <Card title={student ? "Test results" : "Papers"}>
      <Table head={["Paper", "Class", "Subject", "Date", student ? "Marks" : "Status"]} rows={list.map((p) => {
        const m = student && marks[`${p.id}|${student.key}`]?.m, total = maxOf(p);
        return [p.title, p.cls, p.subject, fmt(p.date), student ? (m ? `${m.reduce((a, v) => a + v, 0)} / ${total}` : "Not checked") : p.submitted ? "Submitted" : "Pending"];
      })} />
    </Card>
  );
}

// Sirf wo card print hota hai jis me button ho
export const PrintButton = ({ label = "Print" }) => (
  <button type="button" className="btn outline sm" onClick={(e) => {
    const card = e.currentTarget.closest(".card");
    card.classList.add("print-me"); document.body.classList.add("printing");
    window.addEventListener("afterprint", () => { card.classList.remove("print-me"); document.body.classList.remove("printing"); }, { once: true });
    window.print();
  }}>{label}</button>
);