import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import TeacherDashboard from "./teacher/TeacherDashboard";
import Reception from "./Reception/Reception";
import Manager from "./manager/Manager";
import Exam from "./Exam/Exam";

// Har role ka apna address: /teacher  /reception  /manager  /exam
const ROLES = [
  { path: "/teacher", name: "Teacher", View: TeacherDashboard, text: "Attendance, papers, online exams and results" },
  { path: "/reception", name: "Reception", View: Reception, text: "Admissions, fees, admit cards and time tables" },
  { path: "/manager", name: "Manager", View: Manager, text: "Teachers, students, exams, fees and reports" },
  { path: "/exam", name: "Student Exam", View: Exam, text: "Login with the ID and password on the admit card", noSwitch: true },
];

function Role({ role }) {
  useEffect(() => { localStorage.setItem("school_role", role.name); }, [role.name]);
  const { View } = role;
  return <>
    <View />
    {!role.noSwitch && <Link to="/" style={{ position: "fixed", left: 8, bottom: 8, zIndex: 60, fontSize: 12, padding: "4px 10px", borderRadius: 99, background: "#fff", border: "1px solid #dde3ea", color: "#1d6f6b", textDecoration: "none" }}>Switch app</Link>}
  </>;
}

function Home() {
  return (
    <div className="app login-wrap">
      <section className="card" style={{ width: "min(520px, 100%)" }}>
        <h1>School Portal</h1>
        <p className="muted">Choose where you want to go.</p>
        <div className="stack" style={{ marginTop: 16, gap: 12 }}>
          {ROLES.map((r) => (
            <Link key={r.path} to={r.path} className="period" style={{ textDecoration: "none" }}>
              <span><b>{r.name}</b><br /><span className="muted">{r.text}</span></span>
              <span className="tag ok">{r.path}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        {ROLES.map((r) => <Route key={r.path} path={r.path} element={<Role role={r} />} />)}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
