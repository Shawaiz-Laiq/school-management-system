import { PatternBox, SectionList, sectionsReady, withMarks } from "./Sections";
import { loadPattern, maxOf } from "../teacher/components/paper";
import { useState } from "react";
import Card from "../teacher/components/Card";
import { SCHOOL, TEACHERS, DAYS, PAPERS, subjectsOfClass, putSaved } from "../teacher/data/demo";
import { allStudents, today, fmt, dayName, teachesOf, classesOf } from "../teacher/components/utils";
import { classList, Table } from "../Reception/components/shared";
import { SeatUse, RoomPicker, allocate } from "./ExamMore";
import { BankPanel, BulkBox } from "./BankParts";
import { useShared } from "./examStore";

// Paper (kagaz wala) exam: period time table se bilkul alag
const usePlan = () => useShared("school_examdesk", []);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const STATUS = { waiting: "Teacher is making it", sent: "Sent to manager", ok: "Approved" };
const tag = (s) => <span className={s === "ok" ? "tag ok" : "tag"}>{STATUS[s]}</span>;
const nextDay = (iso, i) => { const d = new Date(iso + "T12:00:00"); let n = -1; for (;;) { const x = d.toLocaleDateString("en-CA"); if (DAYS.includes(dayName(x)) && ++n === i) return x; d.setDate(d.getDate() + 1); } };

// Purane papers aur pichle exam ke sawal
function Bank({ subject, onPick }) {
  const all = read("teacher2_papers", PAPERS).filter((p) => p.subject === subject).flatMap((p) => p.questions.map((q) => ({ ...q, year: p.date.slice(0, 4), type: p.type || "Monthly Test" })));
  const list = [...new Map(all.map((q) => [q.text, q])).values()];
  return <details className="item"><summary>Previous {subject} questions ({list.length})</summary>
    {list.map((q) => <p key={q.text}>{q.text} ({q.marks}) <span className="muted">given in {q.year}, {q.type}</span> <button className="btn outline sm" onClick={() => onPick({ text: q.text, marks: q.marks })}>Add</button></p>)}
  </details>;
}


function Editor({ paper, onSave, sendLabel, canPattern }) {
  const [sections, setSections] = useState(paper.sections);
  const [qs, setQs] = useState(paper.questions || []);
  const edit = (i, k, v) => setQs(qs.map((q, n) => (n === i ? { ...q, [k]: v } : q)));
  const valid = sections ? sectionsReady(sections, qs) && qs.length === sections.reduce((a, x) => a + x.give, 0) : qs.length > 0 && qs.every((q) => q.text.trim() && q.marks > 0);
  return <>
    <Bank subject={paper.subject} onPick={(q) => setQs([...qs, q])} />
    <BankPanel cls={paper.cls} subject={paper.subject} kind="written" onAdd={(q) => { setQs((l) => [...l, { text: q.text, marks: q.marks }]); return `Added as Question ${qs.length + 1}.`; }} />
    <BulkBox kind="written" onAdd={(items) => { setQs((l) => [...l, ...items.map(({ text, marks }) => ({ text, marks }))]); return `${items.length} questions added as Question ${qs.length + 1} to ${qs.length + items.length}.`; }} />
    {canPattern && sections && <PatternBox value={sections} onChange={setSections} />}
    {sections ? <SectionList sections={sections} qs={qs} setQs={setQs} /> : <>
    {qs.map((q, i) => <div className="row" key={i}>
      <label className="grow">Question {i + 1}<input dir="auto" value={q.text} onChange={(e) => edit(i, "text", e.target.value)} /></label>
      <label>Marks<input className="mark" type="number" min="1" value={q.marks} onChange={(e) => edit(i, "marks", Number(e.target.value))} /></label>
      <button className="btn outline sm" onClick={() => setQs(qs.filter((_, n) => n !== i))}>Remove</button>
    </div>)}
    </>}
    <p className="notice">Total marks: {maxOf({ sections, questions: qs })}</p>
    <div className="row">
      {!sections && <button className="btn outline" onClick={() => setQs([...qs, { text: "", marks: 5 }])}>Add question</button>}
      <button className="btn" disabled={!valid} onClick={() => onSave(sections ? withMarks(sections, qs) : qs, sections)}>{sendLabel}</button>
    </div>
  </>;
}

// Manager
export function ExamSetup() {
  const [papers, setPapers] = usePlan();
  const [on, setOn] = useState(false);
  const [rows, setRows] = useState([]);
  const [pickCls, setCls] = useState("");
  const [date, setDate] = useState(today());
  // jis class ka exam lag chuka wo list me dobara nahi aati
  const free = classList().filter((c) => !rows.some((r) => r.cls === c) && !papers.some((p) => p.cls === c));
  const cls = free.includes(pickCls) ? pickCls : free[0];
  const [open, setOpen] = useState(null);
  const addClass = () => {
    const mine = subjectsOfClass(cls).map((subject, i) => ({
      id: Date.now() + i, cls, subject, date: nextDay(date, i), start: "09:00", end: "11:00", status: "waiting", questions: [],
      teacherId: TEACHERS.find((t) => !t.deleted && teachesOf(t, cls).includes(subject))?.id || TEACHERS[0]?.id,
    }));
    if (cls) setRows([...rows, ...mine]);
  };
  const edit = (id, k, v) => setRows(rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)));
  const input = (r, k, type) => <input type={type} value={r[k]} onChange={(e) => edit(r.id, k, e.target.value)} />;
  const submit = () => {
    const list = [...papers.filter((p) => !rows.some((r) => r.cls === p.cls)), ...rows.map((r) => ({ ...r, sections: loadPattern() }))];
    setPapers(list);
    [...new Set(rows.map((r) => r.cls))].forEach((c) => putSaved("plans", `${c}|Exam`, rows.filter((r) => r.cls === c).map((r) => ({ date: r.date, subject: r.subject, time: `${r.start} to ${r.end}` }))));
    localStorage.setItem("school_examopen", JSON.stringify({ ...read("school_examopen", {}), Exam: today() }));
    setRows([]); setOn(false);
  };
  const approve = (p, questions) => {
    setPapers((l) => l.map((x) => (x.id === p.id ? { ...x, questions, status: "ok" } : x)));
    // Check Paper aur Results mein bhi aa jaye
    localStorage.setItem("teacher2_papers", JSON.stringify([...read("teacher2_papers", PAPERS).filter((x) => x.id !== p.id), { id: p.id, sections: p.sections, teacherId: p.teacherId, cls: p.cls, subject: p.subject, type: "Exam", title: "Exam", date: p.date, questions }]));
    setOpen(null);
  };
  const cur = papers.find((p) => p.id === open);
  const short = [...new Set(rows.map((r) => r.cls))].filter((c) => rows.filter((r) => r.cls === c).some((r) =>
    allocate([...papers.filter((p) => !rows.some((x) => x.cls === p.cls)), ...rows].filter((p) => p.date === r.date && p.start === r.start)).out[c].left > 0));
  return <>
    <Card title="Exam">
      {!on ? <button className="btn" onClick={() => setOn(true)}>Turn on exam</button> : <>
        <div className="row">
          <label className="grow">Step 1: class<select value={cls} onChange={(e) => setCls(e.target.value)}>{free.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="grow">First paper date<input type="date" min={today()} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} /></label>
          <button className="btn" disabled={!cls} onClick={addClass}>Add class</button>
        </div>
        {rows.length > 0 && <>
          <p className="notice">Step 2: check each paper. Change date or time, or remove a subject.</p>
          {[...new Set(rows.map((r) => r.cls))].map((c) => <div className="item" key={c}>
            <div className="between"><b>Class {c}</b><button className="btn outline sm" onClick={() => setRows(rows.filter((x) => x.cls !== c))}>Remove class</button></div>
            <Table head={["Subject", "Date", "Day", "Start", "End", "Teacher", ""]} rows={rows.filter((r) => r.cls === c).map((r) => [r.subject, input(r, "date", "date"), r.date && dayName(r.date), input(r, "start", "time"), input(r, "end", "time"),
              <select value={r.teacherId} onChange={(e) => edit(r.id, "teacherId", e.target.value)}>{TEACHERS.filter((t) => !t.deleted).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>,
              <button className="btn outline sm" onClick={() => setRows(rows.filter((x) => x.id !== r.id))}>Remove</button>])} />
            <RoomPicker cls={c} rows={rows} papers={papers} onChange={(v) => setRows(rows.map((r) => (r.cls === c ? { ...r, rooms: v } : r)))} />
          </div>)}
          <SeatUse papers={[...papers, ...rows]} />
          {short.length > 0 && <p className="error" role="alert">Give enough rooms to class {short.join(", ")}: click the rooms above.</p>}
          <PatternBox />
          <button className="btn" disabled={short.length > 0} onClick={submit}>Submit to teachers</button>
        </>}
      </>}
    </Card>
    {!papers.length && <Card title="Exam time table and papers"><p className="muted">No exam yet.</p></Card>}
    {[...new Set(papers.map((p) => p.cls))].map((c) => <Card key={c} title={`Class ${c} exam`}>
      <Table head={["Subject", "Date", "Day", "Time", "Teacher", "Paper", ""]} rows={papers.filter((p) => p.cls === c).sort((a, b) => a.date.localeCompare(b.date)).map((p) => [p.subject, fmt(p.date), dayName(p.date), `${p.start} to ${p.end}`, TEACHERS.find((t) => t.id === p.teacherId)?.name, tag(p.status),
        <button className="btn outline sm" onClick={() => setOpen(p.id)}>Open paper</button>])} />
      <button className="btn outline sm" onClick={() => window.confirm(`Remove the exam of class ${c}?`) && setPapers((l) => l.filter((p) => p.cls !== c))}>Remove this exam</button>
    </Card>)}
    {cur && <Card key={cur.id} title={`Paper: ${cur.cls}, ${cur.subject}`}><Editor paper={cur} canPattern sendLabel="OK, approve and submit paper" onSave={(q, sections) => approve({ ...cur, sections }, q)} /></Card>}
  </>;
}

// Teacher
export function ExamPapers({ ctx }) {
  const [papers, setPapers] = usePlan();
  const mine = papers.filter((p) => p.teacherId === ctx.teacher.id);
  if (!mine.length) return <Card title="Exam papers"><p className="muted">The Manager has not given you a paper yet.</p></Card>;
  return mine.map((p) => <Card key={p.id} title={`Class ${p.cls}, ${p.subject}: ${fmt(p.date)} at ${p.start}`}>
    {tag(p.status)}
    {p.status !== "ok" && <Editor paper={p} sendLabel="Submit to manager" onSave={(questions, sections) => setPapers((l) => l.map((x) => (x.id === p.id ? { ...x, questions, sections, status: "sent" } : x)))} />}
  </Card>);
}

// Admit card: Manager, Reception, Teacher
export function ExamAdmit({ ctx }) {
  const [papers] = usePlan();
  const own = ctx ? classesOf(ctx.teacher) : null;
  const classes = [...new Set(papers.map((p) => p.cls))].filter((c) => !own || own.includes(c));
  const [pick, setPick] = useState("");
  const [who, setWho] = useState("all");
  const cls = classes.includes(pick) ? pick : classes[0];
  if (!cls) return <Card title="Admit cards"><p className="muted">No exam time table yet.</p></Card>;
  const students = allStudents().filter((s) => !s.deleted && s.cls === cls);
  const seat = (p, s) => {
    let n = students.findIndex((x) => x.key === s.key);
    const mine = allocate(papers.filter((x) => x.date === p.date && x.start === p.start)).out[p.cls];
    for (const part of mine.parts) { if (n < part.count) return `Room ${part.no}, desk ${part.from + n}`; n -= part.count; }
    return p.rooms?.length ? "No free desk" : "Room not given";
  };
  const download = () => {
    const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const mine = papers.filter((p) => p.cls === cls).sort((a, b) => a.date.localeCompare(b.date));
    const list = who === "all" ? students : students.filter((s) => s.key === who);
    const html = `<!doctype html><meta charset="utf-8"><style>body{font-family:Arial}section{border:6px double #1d6f6b;padding:20px;margin:0 auto 20px;max-width:700px;break-inside:avoid}h2{text-align:center;margin:0}table{width:100%;border-collapse:collapse}td,th{border:1px solid #555;padding:6px}</style>` + list.map((s) => `<section><h2>${esc(SCHOOL)}</h2><h3>Exam Admit Card No. ${today().slice(0, 4)}-${esc(s.gr || s.key)}</h3><p><b>${esc(s.name)}</b>, father ${esc(s.father)}, class ${esc(cls)}, roll ${esc(s.roll)}</p><table><tr><th>Subject</th><th>Date</th><th>Day</th><th>Time</th><th>Seat</th></tr>${mine.map((p) => `<tr><td>${esc(p.subject)}</td><td>${fmt(p.date)}</td><td>${dayName(p.date)}</td><td>${p.start} to ${p.end}</td><td>${esc(seat(p, s))}</td></tr>`).join("")}</table><p style="margin-top:36px">Student ________ &nbsp; Controller ________</p></section>`).join("");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = `admit-cards-${cls}.html`;
    document.body.appendChild(a); a.click(); a.remove();
  };
  return <Card title="Exam admit cards">
    <label>Class<select value={cls} onChange={(e) => { setPick(e.target.value); setWho("all"); }}>{classes.map((c) => <option key={c}>{c}</option>)}</select></label>
    <label>Student<select value={who} onChange={(e) => setWho(e.target.value)}><option value="all">Whole class ({students.length})</option>{students.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}</select></label>
    <button className="btn" onClick={download}>Download admit cards</button>
  </Card>;
}