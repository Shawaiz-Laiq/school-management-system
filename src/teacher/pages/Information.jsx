import Card from "../components/Card";
import { SCHOOL, INFO, CONTACTS, HOLIDAYS } from "../data/demo";
import { fmt } from "../components/utils";

export default function Information() {
  return (
    <div className="grid">
      <Card title={`${SCHOOL} timings`}><ul>{INFO.timings.map(([a, b]) => <li key={a}><b>{a}:</b> {b}</li>)}</ul></Card>
      <Card title="Notices"><ul>{INFO.notices.map((n) => <li key={n}>{n}</li>)}</ul></Card>
      <Card title="School rules"><ul>{INFO.rules.map((n) => <li key={n}>{n}</li>)}</ul></Card>
      <Card title="Holidays 2026"><ul>{HOLIDAYS.map((h) => <li key={h}>{fmt(h)}</li>)}</ul></Card>
      <Card title="Contacts">{CONTACTS.map((c) => <p key={c.role} style={{ marginBottom: 8 }}><b>{c.role}</b>, {c.name}: <a href={`tel:${c.phone.replace(/-/g, "")}`}>{c.phone}</a></p>)}</Card>
    </div>
  );
}
