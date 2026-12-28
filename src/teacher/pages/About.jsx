import Card from "../components/Card";
import { SCHOOL } from "../data/demo";

const FILES = [
  ["data/demo.js", "All demo data: teachers, timetable, students, papers, help text, school info."],
  ["components/utils.js", "Shared helpers: dates, attendance lookup, saved data hook."],
  ["components/HelpIcon.jsx", "The small ? icon shown on every page."],
  ["pages/*.jsx", "One file per page. Change a page by editing only its file."],
  ["TeacherDashboard.jsx", "Login, side menu and page switching."],
];

export default function About() {
  return (
    <>
      <Card title={`${SCHOOL} Teacher App`}>
        <p>Version 2.0 (demo). Teachers mark class attendance, make and check papers, answer parents and see their periods.</p>
        <p className="muted" style={{ marginTop: 8 }}>Data is demo data saved in this browser. When the backend is ready, replace data/demo.js with API calls.</p>
      </Card>
      <Card title="Project files"><ul>{FILES.map(([f, d]) => <li key={f}><b>{f}</b>: {d}</li>)}</ul></Card>
    </>
  );
}
