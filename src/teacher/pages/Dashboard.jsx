import { SLOTS } from "../data/demo";
import Card from "../components/Card";
import { today, nowHM, dayName, fmt, studentsOf, dayCounts, classesOf } from "../components/utils";

export default function Dashboard({ ctx }) {
  const { teacher, att, go, complaints, papers } = ctx;
  const date = today(), d = dayName(date), list = teacher.tt[d], now = nowHM();
  const mine = classesOf(teacher);
  const own = dayCounts(att, teacher.classTeacher);
  const stats = [
    ["Students", mine.reduce((n, c) => n + studentsOf(c).length, 0), "Students"],
    ...(teacher.classTeacher ? [["My class today", own.done ? `${own.P} of ${own.total} present` : "Not marked", "Attendance"]] : []),
    ["Pending parent complaints", complaints.filter((c) => mine.includes(c.cls) && !c.reply).length, "Parent Complaints"],
    ["Papers to check", papers.filter((p) => p.teacherId === teacher.id && !p.submitted).length, "Check Paper"],
  ];
  return (
    <>
      <div className="sum">{stats.map(([l, v, to]) => <button key={l} className="stat" onClick={() => go(to)}><span>{l}</span><b>{v}</b></button>)}</div>
      {teacher.classTeacher && !own.done && <div className="warn">Attendance of your class {teacher.classTeacher} is not submitted yet. <button className="link" onClick={() => go("Attendance")}>Mark it now</button></div>}
      <Card title={`Today's periods (${d}, ${fmt(date)})`}>
        {!list ? <p className="muted">No classes today.</p> : list.map((p, i) => {
          const s = SLOTS[i], run = now >= s.start && now < s.end;
          if (!p) return <div key={i} className="period free"><span>Period {s.n}, {s.start} to {s.end}</span><span>Free period</span></div>;
          const c = dayCounts(att, p.cls);
          return (
            <button key={i} className={`period ${run ? "now" : ""}`} onClick={() => go("Students", { cls: p.cls })}>
              <span><b>{p.subject}</b>, Class {p.cls}<br /><span className="muted">Period {s.n}, {s.start} to {s.end}{run ? " (running now)" : ""}</span></span>
              <span>{c.done
                ? <><span className="tag ok">Attendance done</span> <span className="muted">{c.P} present, {c.A} absent, {c.L} leave of {c.total}</span></>
                : <span className="tag">Attendance not marked yet</span>}</span>
            </button>
          );
        })}
      </Card>
    </>
  );
}