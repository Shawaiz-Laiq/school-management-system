import { SLOTS, DAYS } from "../data/demo";
import Card from "../components/Card";
import { today, dayName, nowHM } from "../components/utils";

export default function Periods({ ctx }) {
  const { teacher, go } = ctx, d = dayName(today()), now = nowHM();
  return (
    <Card title="Weekly timetable">
      <div className="scroll"><table className="matrix">
        <thead><tr><th>Period</th>{DAYS.map((x) => <th key={x} className={x === d ? "today" : ""}>{x}</th>)}</tr></thead>
        <tbody>{SLOTS.map((s, i) => (
          <tr key={s.n}>
            <td><b>{s.n}</b><br /><span className="muted">{s.start} to {s.end}</span></td>
            {DAYS.map((x) => {
              const p = teacher.tt[x][i];
              const run = x === d && now >= s.start && now < s.end;
              return <td key={x} className={x === d ? "today" : ""}>{p
                ? <button className={`link ${run ? "run" : ""}`} onClick={() => go("Students", { cls: p.cls })}>{p.subject}<br />{p.cls}</button>
                : <span className="muted">Free</span>}</td>;
            })}
          </tr>
        ))}</tbody>
      </table></div>
    </Card>
  );
}
