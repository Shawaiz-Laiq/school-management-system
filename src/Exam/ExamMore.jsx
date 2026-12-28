import { PaperView } from "./Sections";
import { maxOf } from "../teacher/components/paper";
import { passMark } from "../manager/pages/Grading";
import { useState } from "react";
import Card from "../teacher/components/Card";
import { DB, persist, TEACHERS, PAPERS, CLASSES, subjectsOfClass, putSaved } from "../teacher/data/demo";
import { allStudents, today, fmt, dayName } from "../teacher/components/utils";
import { Tabs, Table, classList } from "../Reception/components/shared";

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const roomList = () => (localStorage.getItem("school_rooms") ?? "1 | 20\n2 | 20\n3 | 30").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((r) => r[0] && +r[1] > 0).map(([no, seats]) => ({ no, seats: +seats }));

const strength = (c) => allStudents().filter((s) => !s.deleted && s.cls === c).length;

// Ek waqt ke papers: har class apne rooms ki sirf khali desks leti hai, bachi desks agli class ko
export function allocate(papers) {
  const used = {}, out = {};
  [...new Map(papers.map((p) => [p.cls, p])).values()]
    .sort((a, b) => a.cls.localeCompare(b.cls, undefined, { numeric: true }))
    .forEach((p) => {
      let left = strength(p.cls);
      const parts = [];
      roomList().filter((r) => (p.rooms || []).includes(r.no)).forEach((r) => {
        const taken = used[r.no] || 0, count = Math.min(left, r.seats - taken);
        if (count > 0) { parts.push({ no: r.no, from: taken + 1, count }); used[r.no] = taken + count; left -= count; }
      });
      out[p.cls] = { parts, left };
    });
  return { used, out };
}

export function RoomPlan() {
  const papers = JSON.parse(localStorage.getItem("school_examdesk") || "[]");
  const slots = [...new Set(papers.map((p) => `${p.date} ${p.start}`))].sort();
  const [slot, setSlot] = useState(slots[0]);
  if (!slots.length) return <Card title="Who sits where"><p className="muted">No exam time table yet.</p></Card>;
  const { used, out } = allocate(papers.filter((p) => `${p.date} ${p.start}` === slot));
  const short = Object.entries(out).filter(([, v]) => v.left > 0);
  return <Card title="Who sits where">
    <label>Paper date and time<select value={slot} onChange={(e) => setSlot(e.target.value)}>{slots.map((x) => <option key={x}>{x}</option>)}</select></label>
    <Table head={["Room", "Seats", "Classes and desk numbers", "Used", "Free"]} rows={roomList().map((r) => [r.no, r.seats,
      Object.entries(out).flatMap(([c, v]) => v.parts.filter((x) => x.no === r.no).map((x) => `${c}: desk ${x.from} to ${x.from + x.count - 1}`)).join(", ") || "Empty",
      used[r.no] || 0, r.seats - (used[r.no] || 0)])} />
    {short.map(([c, v]) => <p key={c} className="error">Class {c}: {v.left} student(s) have no desk. Give it one more room in Exam Setup.</p>)}
  </Card>;
}

export function Rooms() {
  const [rooms, setRooms] = useState(roomList);
  const [note, setNote] = useState("");
  const edit = (i, k, v) => { setRooms(rooms.map((r, n) => (n === i ? { ...r, [k]: v } : r))); setNote("Not saved yet."); };
  return <Card title="Rooms and seats">
    <Table head={["Room", "Seats", ""]} rows={rooms.map((r, i) => [<input value={r.no} onChange={(e) => edit(i, "no", e.target.value)} />, <input type="number" min="1" value={r.seats} onChange={(e) => edit(i, "seats", e.target.value)} />, <button className="btn outline sm" onClick={() => { setRooms(rooms.filter((_, n) => n !== i)); setNote("Not saved yet."); }}>Delete</button>])} />
    <p className="notice">Total seats: {rooms.reduce((a, r) => a + Number(r.seats || 0), 0)}</p>
    <div className="row"><button className="btn outline" onClick={() => setRooms([...rooms, { no: "", seats: 20 }])}>Add room</button>
      <button className="btn" onClick={() => { localStorage.setItem("school_rooms", rooms.map((r) => `${r.no} | ${r.seats}`).join("\n")); setNote("Saved."); }}>Save</button></div>
    {note && <p className="notice">{note}</p>}
  </Card>;
}

// Har din aur time par har room ki kitni seats bhari aur kitni khali hain
// Room par click karo: class ke bache un rooms ki desks par baithte hain. Jo room usi waqt kisi aur class ko mila ho woh band dikhta hai.
export function RoomPicker({ cls, rows, papers, onChange }) {
  const all = roomList();
  const mine = rows.filter((r) => r.cls === cls);
  const chosen = mine[0]?.rooms || [];
  const slots = new Set(mine.map((r) => `${r.date} ${r.start}`));
  const others = [...papers.filter((p) => !rows.some((r) => r.cls === p.cls)), ...rows].filter((p) => p.cls !== cls && slots.has(`${p.date} ${p.start}`));
  const seatsIn = (no) => all.find((r) => r.no === no)?.seats || 0;
  const taken = {};
  slots.forEach((slot) => Object.entries(allocate(others.filter((p) => `${p.date} ${p.start}` === slot)).used).forEach(([no, n]) => { taken[no] = Math.max(taken[no] || 0, n); }));
  const free = (no) => seatsIn(no) - (taken[no] || 0);
  const busy = (no) => free(no) <= 0 && !chosen.includes(no);
  const students = allStudents().filter((s) => !s.deleted && s.cls === cls).length;
  const seats = chosen.reduce((a, no) => a + Math.max(0, free(no)), 0);
  const toggle = (no) => onChange(chosen.includes(no) ? chosen.filter((x) => x !== no) : [...chosen, no]);
  const auto = () => {
    const pick = []; let sum = 0;
    for (const r of all) { if (sum >= students) break; if (free(r.no) > 0) { pick.push(r.no); sum += free(r.no); } }
    onChange(pick);
  };
  return (
    <div style={{ marginTop: 10 }}>
      <p className="notice">Rooms for class {cls}: click a room to give it or take it back</p>
      <div className="seg">{all.map((r) => (
        <button key={r.no} type="button" aria-pressed={chosen.includes(r.no)} disabled={!!busy(r.no)} onClick={() => toggle(r.no)}>
          Room {r.no} ({Math.max(0, free(r.no))} of {r.seats} desks free)
        </button>))}</div>
      <p className="muted">{students} students, {seats} desks in the chosen rooms. {students <= seats && seats > 0 ? <span className="tag ok">Enough desks</span> : <span className="tag">{seats ? `${students - seats} more desks needed` : "No room chosen yet"}</span>}
        {" "}<button type="button" className="btn outline sm" onClick={auto}>Pick rooms automatically</button></p>
    </div>
  );
}

// Har din aur time par har room ki kitni desks bhari aur kitni khali hain
export function SeatUse({ papers }) {
  const slots = [...new Set(papers.map((p) => `${p.date} ${p.start}`))].sort();
  const rooms = roomList();
  return <>
    <p className="notice">Rooms and desks (used / free) for each paper day</p>
    <Table head={["Date and time", "Students", ...rooms.map((r) => `Room ${r.no} (${r.seats})`), "No room"]} rows={slots.map((slot) => {
      const classes = [...new Set(papers.filter((p) => `${p.date} ${p.start}` === slot).map((p) => p.cls))];
      const { used, out } = allocate(papers.filter((p) => `${p.date} ${p.start}` === slot));
      const none = Object.values(out).reduce((a, v) => a + v.left, 0);
      const total = classes.reduce((a, c) => a + strength(c), 0);
      return [slot, total, ...rooms.map((r) => `${used[r.no] || 0} used, ${r.seats - (used[r.no] || 0)} free`), none ? <span className="tag">{none}</span> : 0];
    })} />
  </>;
}

export function MonthlyTest() {
  const subjects = [...new Set(classList().flatMap(subjectsOfClass))];
  const [subject, setSubject] = useState(subjects[0]);
  const [classes, setClasses] = useState([]);
  const [date, setDate] = useState(today());
  const [time, setTime] = useState("09:00 to 10:00");
  const [, setN] = useState(0);
  const having = classList().filter((c) => subjectsOfClass(c).includes(subject));
  const picked = classes.filter((c) => having.includes(c));
  const save = () => {
    picked.forEach((c) => putSaved("plans", `${c}|Monthly Test`, [...(read("school_plans", {})[`${c}|Monthly Test`] || []).filter((r) => r.subject !== subject), { date, subject, time }]));
    localStorage.setItem("school_examopen", JSON.stringify({ ...read("school_examopen", {}), "Monthly Test": today() }));
    setClasses([]); setN((n) => n + 1);
  };
  const saved = having.flatMap((c) => (read("school_plans", {})[`${c}|Monthly Test`] || []).filter((r) => r.subject === subject).map((r) => [c, subject, fmt(r.date), dayName(r.date), r.time]));
  return <Card title="Monthly test by subject">
    <Tabs items={subjects} value={subject} onChange={setSubject} />
    <p className="notice">Classes</p>
    <Tabs items={["All", "None"]} value="" onChange={(v) => setClasses(v === "All" ? having : [])} />
    <div className="seg">{having.map((c) => <button key={c} aria-pressed={picked.includes(c)} onClick={() => setClasses(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c])}>{c}</button>)}</div>
    <label>Date<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
    <label>Time<input value={time} onChange={(e) => setTime(e.target.value)} /></label>
    <button className="btn" disabled={!picked.length || !date} onClick={save}>Save {subject} test</button>
    <Table head={["Class", "Subject", "Date", "Day", "Time"]} rows={saved} />
  </Card>;
}

// Purane papers: kis saal, kis exam me, kis teacher ne kya diya
export function PaperHistory() {
  const all = read("teacher2_papers", PAPERS);
  const years = [...new Set(all.map((p) => p.date.slice(0, 4)))].sort().reverse();
  const [year, setYear] = useState(years[0]);
  const [cls, setCls] = useState("All");
  const [subject, setSubject] = useState("All");
  const list = all.filter((p) => subject === "All" || p.subject === subject).filter((p) => p.date.startsWith(year) && (cls === "All" || p.cls === cls)).sort((a, b) => b.date.localeCompare(a.date));
  return <Card title="Paper history">
    <Tabs items={years} value={year} onChange={setYear} />
    <Tabs items={["All", ...classList()]} value={cls} onChange={setCls} />
    <Tabs items={["All", ...new Set(all.map((p) => p.subject))]} value={subject} onChange={setSubject} />
    {!list.length && <p className="muted">No papers.</p>}
    {list.map((p) => <details className="item" key={p.id}>
      <summary><b>{p.type || "Monthly Test"}</b>, class {p.cls}, {p.subject}, {fmt(p.date)}, by {TEACHERS.find((t) => t.id === p.teacherId)?.name}</summary>
      <PaperView p={p} />
    </details>)}
  </Card>;
}

const nextClass = (c) => { const n = parseInt(c, 10) + 1; return CLASSES.find((x) => x === `${n}${c.slice(c.indexOf("-"))}`) || CLASSES.find((x) => parseInt(x, 10) === n); };

export function Promote() {
  const [cls, setCls] = useState(classList()[0]);
  const [, setN] = useState(0);
  const year = today().slice(0, 4);
  const papers = read("teacher2_papers", PAPERS).filter((p) => p.cls === cls && p.type === "Exam" && p.date.startsWith(year));
  const marks = read("teacher2_marks", {});
  const rows = allStudents().filter((s) => !s.deleted && s.cls === cls).map((s) => {
    let got = 0, max = 0;
    papers.forEach((p) => { const m = marks[`${p.id}|${s.key}`]?.m; if (m) { got += m.reduce((a, v) => a + v, 0); max += maxOf(p); } });
    const pc = max ? Math.round((got / max) * 100) : null;
    return { s, pc, result: pc === null ? "No result" : pc >= passMark("Exam") ? "Pass" : "Fail", done: s.promoted === year };
  });
  const to = nextClass(cls);
  const move = (list) => {
    if (!list.length || !window.confirm(`Move ${list.length} student(s) from ${cls} to ${to || "Passed out"}?`)) return;
    const keys = list.map((r) => r.s.key);
    const change = to ? { cls: to, promoted: year } : { deleted: true, passedOut: year };
    DB.students.forEach((s) => keys.includes(s.key) && Object.assign(s, change));
    persist("students");
    localStorage.setItem("teacher2_students", JSON.stringify(read("teacher2_students", []).map((a) => (keys.includes(a.bform) ? { ...a, ...change } : a))));
    setN((n) => n + 1);
  };
  return <Card title={`Promote class ${cls} to ${to || "Passed out"}`}>
    <Tabs items={classList()} value={cls} onChange={setCls} />
    <div className="row">
      <button className="btn" onClick={() => move(rows.filter((r) => r.result === "Pass" && !r.done))}>Promote all passed</button>
      <button className="btn outline" onClick={() => move(rows.filter((r) => !r.done))}>Promote whole class</button>
    </div>
    <Table head={["Roll", "Student", "Percent", "Result", ""]} rows={rows.map((r) => [r.s.roll, r.s.name, r.pc === null ? "-" : `${r.pc}%`, <span className={r.result === "Pass" ? "tag ok" : "tag"}>{r.result}</span>,
      r.done ? "Promoted this year" : <button className="btn outline sm" onClick={() => move([r])}>Promote</button>])} />
  </Card>;
}
