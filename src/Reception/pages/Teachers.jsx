
import Card from "../../teacher/components/Card";
import { TEACHERS } from "../../teacher/data/demo";
import { AttendanceView, Periods, useTeacherStatus, Results, Complaints } from "../components/shared";

export default function Teachers({ params, go }) {
  const [get] = useTeacherStatus();
  const t = TEACHERS.find((x) => x.id === params.id);
  if (!t) return <Card title="Teachers">{TEACHERS.filter((t) => !t.deleted).map((x) => <button className="period" key={x.id} onClick={() => go("Teachers", { id: x.id })}><b>{x.name}</b><span>{x.classTeacher ? `Class teacher of ${x.classTeacher}` : "Period teacher"}</span></button>)}</Card>;
  return <>
    <Card title={t.name}><div className="kv">{[["ID", t.id], ["Phone", t.phone], ["Email", t.email], ["Joined", t.joined], ["Qualification", t.qualification], ["Class teacher", t.classTeacher || "Not a class teacher"]].map(([k, v]) => <div key={k}><span>{k}</span>{v}</div>)}</div></Card>
    <Periods teacher={t} go={go} />
    <AttendanceView rows={[{ id: t.id, name: t.name, get: (d) => get(t.id, d) }]} />
    <Results teacherId={t.id} />
    <Complaints teacherId={t.id} go={go} />
  </>;
}
