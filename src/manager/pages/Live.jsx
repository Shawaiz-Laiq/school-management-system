import { useState } from "react";
import Card from "../../teacher/components/Card";
import { TEACHERS, SLOTS, CLASSES } from "../../teacher/data/demo";
import { today, nowHM, dayName, studentsOf } from "../../teacher/components/utils";
import { Tabs, Table, usePayments } from "../../Reception/components/shared";
import { roomList } from "../../Exam/ExamMore";

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const useSaved = (k) => {
  const [v, setV] = useState(() => read(k));
  return [v, (key, value) => { const next = { ...v, [key]: value }; localStorage.setItem(k, JSON.stringify(next)); setV(next); }];
};
const periodAt = (cls, i) => {
  const d = dayName(today()), t = TEACHERS.find((x) => !x.deleted && x.tt[d]?.[i]?.cls === cls);
  return t ? `${t.tt[d][i].subject}, ${t.name}` : null;
};
const nowIndex = () => SLOTS.findIndex((s) => nowHM() >= s.start && nowHM() < s.end);
const nextIndex = () => SLOTS.findIndex((s) => s.start > nowHM());

export function ClassLive({ go }) {
  const [cls, setCls] = useState(CLASSES[0]);
  const [rooms, setRoom] = useSaved("school_classrooms");
  const [off] = useSaved("school_periodoff");
  const [payments] = usePayments();
  const month = today().slice(0, 7), students = studentsOf(cls);
  const paid = students.filter((s) => payments.some((p) => p.key === s.key && p.type === "Tuition" && p.month === month)).length;
  const i = nowIndex(), n = nextIndex(), isOff = off[cls] === today();
  const show = (k) => (isOff ? "Periods are off today" : k < 0 ? "No period" : periodAt(cls, k) || "Free period");
  return <Card title={`Class ${cls}`}>
    <Tabs items={CLASSES} value={cls} onChange={setCls} />
    <div className="kv">
      <div><span>Teacher now</span><b>{show(i)}</b></div>
      <div><span>Next period {n >= 0 && `at ${SLOTS[n].start}`}</span><b>{show(n)}</b></div>
      <div><span>Students</span><b>{students.length}</b></div>
      <div><span>Tuition paid this month</span><b>{paid} of {students.length}</b></div>
    </div>
    <label>Class room<select value={rooms[cls] || ""} onChange={(e) => setRoom(cls, e.target.value)}><option value="">Not set</option>{roomList().map((r) => <option key={r.no} value={r.no}>Room {r.no}</option>)}</select></label>
    <div className="row"><button className="btn outline" onClick={() => go("Fee Records")}>Fee records</button><button className="btn outline" onClick={() => go("Room Status")}>Room status</button></div>
  </Card>;
}

export function RoomStatus() {
  const [rooms] = useSaved("school_classrooms");
  const [off, setOff] = useSaved("school_periodoff");
  const i = nowIndex();
  return <Card title={i < 0 ? "Rooms (no period running now)" : `Rooms, period ${i + 1} (${SLOTS[i].start} to ${SLOTS[i].end})`}>
    <p className="muted">Set each class room in Class Live.</p>
    <Table head={["Room", "Seats", "Class", "Now", "Status", ""]} rows={roomList().flatMap((r) => {
      const classes = CLASSES.filter((c) => rooms[c] === r.no);
      return (classes.length ? classes : [null]).map((c) => {
        const isOff = c && off[c] === today(), now = c && !isOff && i >= 0 ? periodAt(c, i) : null;
        return [r.no, r.seats, c || "-", now || "-", <span className={now ? "tag" : "tag ok"}>{now ? "Busy" : "Free"}</span>,
          c ? <button className="btn outline sm" onClick={() => setOff(c, isOff ? "" : today())}>{isOff ? "Turn periods on" : "Periods off today"}</button> : ""];
      });
    })} />
  </Card>;
}
