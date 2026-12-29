import DemoBox from "../DemoBox";
import { useRefresh } from "../schoolSync";
import { teacherLogin, endSync } from "../schoolSync";
import { useState } from "react";
import "./TeacherDashboard.css";
import "./teacher-extra.css";
import ThemeToggle from "./components/ThemeToggle";
import { PARENT_COMPLAINTS, PAPERS, MESSAGES, SCHOOL } from "./data/demo";
import { useStored } from "./components/utils";
import HelpBot from "../manager/HelpBot";
import Help from "../manager/pages/Help";
import HelpIcon from "./components/HelpIcon";
import Dashboard from "./pages/Dashboard";
import Periods from "./pages/Periods";
import Attendance from "./pages/Attendance";
import AllAttendance from "./pages/AllAttendance";
import Students from "./pages/Students";
import StudentDetail from "./pages/StudentDetail";
import CreatePaper from "./pages/CreatePaper";
import CheckPaper from "./pages/CheckPaper";
import ComplainParent from "./pages/ComplainParent";
import ParentComplaints from "./pages/ParentComplaints";
import YourDetails from "./pages/YourDetails";
import Information from "./pages/Information";
import About from "./pages/About";
import { ExamSchedule, ExamReminder } from "./components/ExamControl";
import ResultCards from "../Reception/pages/ResultCards";
import { classesOf } from "./components/utils";
import Messages from "./pages/Message";
import OverallProgressReport from "./pages/OverallProgressReport";
import { ExamPapers, ExamAdmit } from "../Exam/ExamDesk";
import { AllTimeTables } from "../Exam/TimeTableView";
import { TeacherBank } from "../Exam/BankParts";
import OnlineExam from "./pages/OnlineExam";

const TeacherResults = ({ ctx }) => <ResultCards classes={classesOf(ctx.teacher)} />;
const ICON = { "Time Tables": "🗓️", "Question Bank": "📚", "Online Exam": "🖥️", "Results": "🏆", "Dashboard": "🏠", "Periods": "🕒", "Attendance": "✅", "All Attendance": "📅", "Students": "🎓", "Create Paper": "📝", "Check Paper": "🧮", "Complain to Parent": "📣", "Parent Complaints": "📥", "Messages": "💬", "Your Details": "👤", "Information": "ℹ️", "Help": "📘", "About": "✨" , "Overall Progress Report": "📊" };
const SECTIONS = [["Overview", ["Dashboard", "Periods"]], ["Exams", [
  "Create Paper",
  "Check Paper",
  "Online Exam",
  "Exam Papers",
  "Exam Admit Cards",
  "Question Bank",
  "Time Tables",
  "Results",
  "Overall Progress Report"
]], ["Students", ["Attendance", "All Attendance", "Students"]], ["Parents", ["Complain to Parent", "Parent Complaints", "Messages"]], ["Account", ["Your Details", "Information", "Help", "About"]]];
const PAGES = { "Time Tables": AllTimeTables, "Question Bank": TeacherBank, "Exam Papers": ExamPapers, "Exam Admit Cards": ExamAdmit, "Online Exam": OnlineExam, "Results": TeacherResults, "Overall Progress Report": OverallProgressReport, "Dashboard": Dashboard, "Periods": Periods, "Attendance": Attendance, "All Attendance": AllAttendance, "Students": Students, "Student Detail": StudentDetail, "Create Paper": CreatePaper, "Check Paper": CheckPaper, "Complain to Parent": ComplainParent, "Parent Complaints": ParentComplaints, "Messages": Messages, "Your Details": YourDetails, "Information": Information, "Help": Help, "About": About };

function Login({ onLogin }) {
  const [form, setForm] = useState({ id: "", password: "" });
  const [error, setError] = useState("");
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    setError("Please wait...");
    teacherLogin(form.id.trim(), form.password).then(onLogin, (err) => setError(err.message));
  };
  return (
    <div className="app login-wrap">
      <form className="card login" onSubmit={submit}>
        <h1>Teacher Login</h1>
        <label>Teacher ID<input name="id" required value={form.id} onChange={onChange} /></label>
        <label>Password<input name="password" type="password" required value={form.password} onChange={onChange} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <DemoBox role="teacher" /><button className="btn">Log in</button>
      </form>
    </div>
  );
}

function Shell({ teacher, logout }) {
  const [nav, setNav] = useState({ page: "Dashboard", params: {} });
  const fresh = useRefresh(); // database se naya data aaye to page dobara banao
  const [open, setOpen] = useState(false);
  const [att, setAtt] = useStored("attendance", {});
  const [complaints, setComplaints] = useStored("pcomplaints", PARENT_COMPLAINTS);
  const [papers, setPapers] = useStored("papers", PAPERS);
  const [marks, setMarks] = useStored("marks", {});
  const [sent, setSent] = useStored("sent", []);
  const [messages, setMessages] = useStored("messages", MESSAGES);
  const go = (page, params = {}) => { setNav({ page, params }); setOpen(false); window.scrollTo(0, 0); };
  const ctx = { teacher, go, params: nav.params, att, setAtt, complaints, setComplaints, papers, setPapers, marks, setMarks, sent, setSent, messages, setMessages };
  const Page = PAGES[nav.page];
  const botMenu = Object.fromEntries(SECTIONS.map(([label, items]) => [label, Object.fromEntries(items.filter((n) => n !== "Attendance" || teacher.classTeacher).map((n) => [n, true]))]));
  const active = nav.page === "Student Detail" ? "Students" : nav.page;
  return (
    <div className="app">
      <div className="topbar"><button className="menu" aria-label="Open menu" onClick={() => setOpen(true)}>&#9776;</button><b>{nav.page}</b></div>
      <div className={`scrim ${open ? "open" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`side ${open ? "open" : ""}`}>
        <div className="brand"><span className="logo">{SCHOOL.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span><div><b>{SCHOOL}</b><span>Teacher panel</span></div></div>
        <div className="who"><p className="muted">Teacher</p><b>{teacher.name}</b><p className="muted">{teacher.classTeacher ? `Class teacher of ${teacher.classTeacher}` : "Period teacher"}</p></div>
        <nav className="nav">{SECTIONS.map(([label, items]) => <div key={label}><p className="nav-label">{label}</p>{items.filter((n) => n !== "Attendance" || teacher.classTeacher).map((n) => <button key={n} aria-current={active === n ? "page" : undefined} onClick={() => go(n)}><span className="ico">{ICON[n]}</span>{n}</button>)}</div>)}</nav>
        <button className="btn outline logout" onClick={logout}>Log out</button>
      </aside>
      <main className="content"><div className="page">
        <header className="card head"><div className="title"><h1>{nav.page}</h1><HelpIcon key={nav.page} page={nav.page} /></div></header>
        <div className="stack" key={nav.page + JSON.stringify(nav.params) + fresh}><Page ctx={ctx} />{nav.page === "Dashboard" && <ExamSchedule teacher={teacher} />}</div>
        {nav.page === "Dashboard" && <HelpBot bottom={76} menu={botMenu} go={go} />}
      </div></main>
      <ExamReminder teacher={teacher} papers={papers} marks={marks} go={go} />
    </div>
  );
}

export default function TeacherDashboard() {
  const [teacher, setTeacher] = useState(null);
  return <>{teacher ? <Shell teacher={teacher} logout={endSync} /> : <Login onLogin={setTeacher} />}<ThemeToggle /></>;
}