import StudentPhoto from "../components/StudentPhoto";
import Card, { St } from "../components/Card";
import { today, fmt, monthDays, studentByKey, statusOf } from "../components/utils";

export default function StudentDetail({ ctx }) {
  const { att, go, params, complaints } = ctx;
  const s = studentByKey(params.key);
  if (!s) return <Card title="Student">Student not found.</Card>;
  const days = monthDays(today().slice(0, 7)).filter((i) => i <= today());
  const v = days.map((i) => statusOf(att, s, i));
  const mine = complaints.filter((c) => c.studentKey === s.key);
  const rows = [["Class", s.cls], ["Roll number", s.roll], ["Father name", s.father], ["Parent phone", s.phone], ["Address", s.address], ["Today", <St v={statusOf(att, s, today())} />]];
  return (
    <>
      <div className="row" style={{ margin: 0 }}>
        <button className="btn outline sm" onClick={() => go("Students", { cls: s.cls })}>Back to students</button>
      </div>
      <Card title={s.name}>
        <StudentPhoto key={s.key} student={s} />
        <div className="kv">{rows.map(([k, x]) => <div key={k}><span>{k}</span><b>{x}</b></div>)}</div>
        <p className="notice">This month: {v.filter((x) => x === "P").length} present, {v.filter((x) => x === "A").length} absent, {v.filter((x) => x === "L").length} leave.</p>
        <div className="row">
          <button className="btn" onClick={() => go("Complain to Parent", { key: s.key })}>Complain to parent</button>
          <button className="btn outline" onClick={() => go("All Attendance", { cls: s.cls })}>Full attendance</button>
        </div>
      </Card>
      <Card title="Parent complaints about this student">
        {mine.length === 0 && <p className="muted">No complaints.</p>}
        {mine.map((c) => <article className="item" key={c.id}><b>{c.parent}</b> <span className="muted">{fmt(c.date)}</span><p>{c.text}</p>{c.reply && <p className="muted">Your reply: {c.reply}</p>}</article>)}
        {mine.length > 0 && <button className="btn outline" onClick={() => go("Parent Complaints")}>Open complaints</button>}
      </Card>
    </>
  );
}
