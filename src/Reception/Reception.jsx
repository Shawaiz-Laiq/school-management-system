import DemoBox from "../DemoBox";
import { useRefresh, endSync } from "../schoolSync";
import staffLogin from "../staffLogin";
import { useState } from "react";
import "./Reception.css";
import "../teacher/teacher-extra.css";
import Admission from "./pages/Admission";
import Students from "./pages/Students";
import Teachers from "./pages/Teachers";
import Messages from "./pages/Messages";
import { SubmitFee, FeeRecords } from "./pages/Fees";
import { StudentAttendance, TeacherAttendance } from "./pages/Attendance";
import { Dashboard, Information, YourDetails } from "./pages/Info";
import About from "../manager/pages/About";
import HelpBot from "../manager/HelpBot";
import Help from "../manager/pages/Help";
import { AllTimeTables } from "../Exam/TimeTableView";
import { Complaints } from "./components/shared";

import ResultCards from "./pages/ResultCards";
import { ExamAdmit } from "../Exam/ExamDesk";
import AdmitCards from "../Exam/AdmitCards";

// page: [component, help text]
const PAGES = {
  "Dashboard": [Dashboard, "Click a box to open that page."],
  "New Admission": [Admission, "First choose or create the parent, then add the student. Class and section are chosen automatically."],
  "Students": [Students, "Pick a class or search. Click a name for attendance, periods, fees and complaints."],
  "Teachers": [Teachers, "Click a teacher for periods and attendance."],
  "Student Attendance": [StudentAttendance, "Pick class and date, then press P, A or L. Only that date changes."],
  "Teacher Attendance": [TeacherAttendance, "Mark today. See a month or the full year below."],
  "Submit Fee": [SubmitFee, "Pick class and student, submit, then print the receipt."],
  "Fee Records": [FeeRecords, "Pick class, fee and month. Filter Paid, Not paid or Online."],
  "Results": [ResultCards, "Pick class and exam type, then open a certificate."],
  "Exam Admit Cards": [ExamAdmit, "Pick a class and download the admit cards."],
  "Admit Cards": [AdmitCards, "Pick a live online exam, then print the admit card of one student or the whole class."],
  "Complaints": [Complaints, "View only. Click a name to open the student."],
  "Messages": [Messages, "Open a teacher message and reply."],
  "Time Tables": [AllTimeTables, "Exam and monthly test dates. Pick one class or All classes. View only."],
  "Your Details": [YourDetails, "Your profile."],
  "Information": [Information, "Timings, notices, rules and phone numbers."],
  "Help": [Help, "User manual of the whole app."],
  "About": [About, "What this app can do."],
};

export default function Reception() {
  const [user, setUser] = useState(false);
  const [error, setError] = useState("");
  const [nav, setNav] = useState({ page: "Dashboard", params: {} });
  const fresh = useRefresh(); // database se naya data aaye to page dobara banao
  const [open, setOpen] = useState(false);
  const [help, setHelp] = useState(false);
  const go = (page, params = {}) => { setNav({ page, params }); setOpen(false); setHelp(false); window.scrollTo(0, 0); };
  const login = (e) => {
    e.preventDefault();
    const { id, password } = e.target.elements;
    setError("Please wait...");
    staffLogin("reception", id.value, password.value).then(() => { setError(""); setUser(true); }, (err) => setError(err.message));
  };
  if (!user) return (
    <div className="app login-wrap"><form className="card login" onSubmit={login}>
      <h1>Reception Login</h1>
      <label>ID<input name="id" required /></label>
      <label>Password<input name="password" type="password" required /></label>
      {error && <p className="error" role="alert">{error}</p>}
      <DemoBox role="reception" /><button className="btn">Log in</button>
    </form></div>
  );
  const [Page, helpText] = PAGES[nav.page];
  return (
    <div className="app">
      <div className="topbar"><button className="menu" aria-label="Open menu" onClick={() => setOpen(true)}>&#9776;</button><b>{nav.page}</b></div>
      <div className={`scrim ${open ? "open" : ""}`} onClick={() => setOpen(false)} />
      <aside className={`side ${open ? "open" : ""}`}>
        <div className="who"><b>Reception</b></div>
        <nav className="nav">{Object.keys(PAGES).map((n) => <button key={n} aria-current={nav.page === n ? "page" : undefined} onClick={() => go(n)}>{n}</button>)}</nav>
        <button className="btn outline logout" onClick={endSync}>Log out</button>
      </aside>
      <main className="content"><div className="page">
        <header className="card head"><div className="title"><h1>{nav.page}</h1>
          <div className="help"><button className="help-btn" aria-label="Help" aria-expanded={help} onClick={() => setHelp(!help)}>?</button>
            {help && <div className="help-pop">{helpText}</div>}</div>
        </div></header>
        <div className="stack" key={nav.page + JSON.stringify(nav.params) + fresh}><Page params={nav.params} key={fresh} go={go} /></div>
        {nav.page === "Dashboard" && <HelpBot menu={{ Reception: PAGES }} go={go} />}
      </div></main>
    </div>
  );
}