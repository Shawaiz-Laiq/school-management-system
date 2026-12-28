import Card from "../../teacher/components/Card";
import { MANUAL } from "../manual";

export default function Help() {
  const sections = [...new Set(MANUAL.map((m) => m.section))];
  return <>
    <Card title="User manual">
      <p>Every task is explained step by step. Contents:</p>
      <ol>{MANUAL.map((m) => <li key={m.title}>{m.title}</li>)}</ol>
    </Card>
    {sections.map((s) => <Card key={s} title={s}>
      {MANUAL.filter((m) => m.section === s).map((m) => <div key={m.title}>
        <h3>{m.title}</h3>
        {m.steps.map((line) => <p key={line}>{line}</p>)}
      </div>)}
    </Card>)}
  </>;
}
