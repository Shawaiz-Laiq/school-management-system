import DemoBox, { GetKey } from "../DemoBox";
import { useRefresh, endSync } from "../schoolSync";
import staffLogin from "../staffLogin";
import { useState } from "react";
import "../Reception/Reception.css";
import "../teacher/teacher-extra.css";
import "../teacher/components/ThemeToggle"; // theme pehle se lagane ke liye
import Help from "./pages/Help";
import HelpBot from "./HelpBot";
import About from "./pages/About";
import AppSettings from "./pages/AppSettings";
import { SCHOOL } from "../teacher/data/demo";
import ResultCards from "../Reception/pages/ResultCards";
import Admission from "../Reception/pages/Admission";
import Students from "../Reception/pages/Students";
import Teachers from "../Reception/pages/Teachers";
import { SubmitFee, FeeRecords } from "../Reception/pages/Fees";
import { StudentAttendance, TeacherAttendance } from "../Reception/pages/Attendance";
import { Information } from "../Reception/pages/Info";
import { ManageTeachers, ManageStudents } from "./pages/Manage";
import { Dashboard, Approvals, Broadcast, Settings } from "./pages/Office";

import { Subjects, ClassPeriods } from "./pages/Plan";
import { Parents, Online, AllMessages, EditTeacherAttendance } from "./pages/People";
import {
  FeeSummary,
  Discounts,
  FeeStructure
} from "./pages/FeeSummary";

import { ExamSwitch } from "../teacher/components/ExamControl";

import OverallProgressReports from "./pages/OverallProgressReports";
import { OnlineExams, OnlineResults } from "./pages/OnlineExams";
import { ExamSetup, ExamAdmit } from "../Exam/ExamDesk";
import { Rooms, MonthlyTest, PaperHistory, Promote, RoomPlan } from "../Exam/ExamMore";
import Grading from "./pages/Grading";
import ParentIds from "./pages/ParentIds";
import { ClassLive, RoomStatus } from "./pages/Live";
import ParentLogins from "./pages/ParentLogins";
import OnlineParents from "./pages/OnlineParents";
import Leaves from "./pages/Leaves";
import ParentInbox from "./pages/ParentInbox";
import AccountRequests from "./pages/AccountRequests";
import Session from "./pages/Session";
import Classes from "./pages/Classes";
import SendParent from "./pages/SendParent";
import AdmitCards from "../Exam/AdmitCards";
import { OnlineReport } from "../Exam/ManagerExtras";
import { ExamTimeTable, TestTimeTable } from "../Exam/TimeTableView";
import { ManagerBank } from "../Exam/BankParts";

const HELP = {
  Settings: "Choose light or dark mode.",
  Rooms: "Add rooms and desks, then see which class sits at which desk.",
  "Time Tables": "Period Time Table: choose a class, then the subject and teacher of every period, and press Submit. Exam and Monthly Test time tables show every class (class wise or all classes). To change them use Exam Setup and Monthly Test.",
  Exam: "Set up exams and monthly tests, manage rooms and see old papers.",
  "Admit Cards": "Pick a class and download the cards.",
  "Online Exam": "Online Exams: choose class, subject, time and how many MCQs and questions. The teacher makes the questions and sends them back. Open it, check it and press OK to make it live. Admit Cards gives each student an ID and password. Online Results shows the answers.",
  Home: "Click any bar to open its attendance.",
  Teachers: "Search by TID. Periods are in Time Tables.",
  Students: "Add, edit or search students and parents. For old attendance, change the date.",
  Results: "Turn a test or exam on so teachers can make and check papers. Result Cards shows certificates.",
  Parents: "Click a father name for all details, children and fees.",
  Fees: "Submit a fee or filter records by class and month. Fee Summary shows totals and dues. Discounts is for giving a discount.",
  Messages: "Send messages, approve, resolve, and see who sent what to whom.",
  School: "Edit, then press Submit. Time tables and subjects are set class by class.",
  Overall_Progress_Reports:
  "View class-wise, student-wise and teacher-wise progress reports. Open a report to notify its teacher.",
};

const ManagerFee = (props) => <SubmitFee {...props} canDiscount />;
// side bar item: upper bar ke options
const MENU = {
  Home: { Dashboard },
  Teachers: { "Manage Teachers": ManageTeachers, Teachers, "Teacher Attendance": TeacherAttendance, "Edit Old Attendance": EditTeacherAttendance, "Online Teachers": Online },
 Students: {
  Classes,
  "Manage Students": ManageStudents,
  Students,
  "New Admission": Admission,
  "Student Attendance": StudentAttendance,
  "Overall Progress Reports": OverallProgressReports
},
  Parents: { Parents, "Send to Parents": SendParent, "Leave Requests": Leaves, "Parent Requests": ParentInbox, "Parent Logins": ParentLogins, "Account Requests": AccountRequests, "Online Parents": OnlineParents, "Create Parent IDs": ParentIds },
  "Time Tables": { "Period Time Table": ClassPeriods, "Exam Time Table": ExamTimeTable, "Monthly Test Time Table": TestTimeTable },
  Rooms: { "Add Rooms": Rooms, "Who Sits Where": RoomPlan },
  Exam: { "Exam Setup": ExamSetup, "Monthly Test": MonthlyTest, "Paper History": PaperHistory, "Question Bank": ManagerBank, "Test and Exam On/Off": ExamSwitch },
  "Online Exam": { "Online Exams": OnlineExams, "Online Results": OnlineResults, "Online Admit Cards": AdmitCards, "Online Report Cards": OnlineReport },
  Results: { "Result Cards": ResultCards, "Promote Students": Promote, "Grades and Pass Marks": Grading },
  "Admit Cards": { "Exam Admit Cards": ExamAdmit },
  Fees: {
  "Submit Fee": ManagerFee,
  "Fee Records": FeeRecords,
  "Fee Structure": FeeStructure,
  "Fee Summary": FeeSummary,
  Discounts
},
  Messages: { "Send Message": Broadcast, "Approvals and complaints": Approvals, "All Messages": AllMessages },
  School: { "Class Live": ClassLive, "Room Status": RoomStatus, "Edit Information": Settings, "New Session": Session, Subjects, Information },
  Settings: { "App Settings": AppSettings, Help, About },
};

const ICON = { Settings: "⚙️", Rooms: "🚪", "Time Tables": "🗓️", Exam: "📝", "Admit Cards": "🎫", "Online Exam": "🖥️", Home: "🏠", Teachers: "👩‍🏫", Students: "🎓", Parents: "👪", Results: "🏆", Fees: "💰", Messages: "💬", School: "🏫" };
const SECTIONS = [["Overview", ["Home"]], ["People", ["Teachers", "Students", "Parents"]], ["Academics", ["Time Tables", "Rooms", "Exam", "Online Exam", "Results", "Admit Cards", "School"]], ["Office", ["Fees", "Messages", "Settings"]]];

export default function Manager() {
  return <ManagerApp />;
}

function ManagerApp() {
  const [user, setUser] = useState(false);
  const [nav, setNav] = useState({ tab: "Dashboard", params: {} });
  const fresh = useRefresh(); // database se naya data aaye to page dobara banao
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [help, setHelp] = useState(false);
  const group = Object.keys(MENU).find((g) => nav.tab in MENU[g]);
  const go = (name, params = {}) => { const tab = name === "Admit Cards" ? "Online Admit Cards" : name; setNav({ tab, params }); setOpen(false); setHelp(false); };
  const login = (e) => {
    e.preventDefault();
    const { id, password } = e.target.elements;
    setError("Please wait...");
    staffLogin("manager", id.value, password.value).then(() => { setError(""); setUser(true); }, (err) => setError(err.message));
  };
  if (!user) return <div className="app login-wrap"><form className="card login" onSubmit={login}>
    <h1>Manager Login</h1><label>ID<input name="id" required /></label><label>Password<input name="password" type="password" required /></label>
    {error && <p className="error">{error}</p>}<DemoBox role="manager" /><button className="btn">Log in</button>
  </form></div>;
  const Page = MENU[group][nav.tab];
  return <div className="app">
    <div className="topbar"><button className="menu" aria-label="Open menu" onClick={() => setOpen(true)}>&#9776;</button><b>{nav.tab}</b></div>
    <div className={`scrim ${open ? "open" : ""}`} onClick={() => setOpen(false)} />
    <aside className={`side ${open ? "open" : ""}`}>
      <div className="brand"><span className="logo">{SCHOOL.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span><div><b>{SCHOOL}</b><span>Manager panel</span></div></div>
      <div className="who"><p className="muted">Logged in</p><b>Manager</b></div>
      <nav className="nav">{SECTIONS.map(([label, groups]) => <div key={label}><p className="nav-label">{label}</p>{groups.map((g) => <button key={g} aria-current={g === group ? "page" : undefined} onClick={() => go(Object.keys(MENU[g])[0])}><span className="ico">{ICON[g]}</span>{g}</button>)}</div>)}</nav>
      <button className="btn outline logout" onClick={endSync}>Log out</button>
    </aside>
    <main className="content"><div className="page">
      <div className="seg">{Object.keys(MENU[group]).map((t) => <button key={t} aria-pressed={t === nav.tab} onClick={() => go(t)}>{t}</button>)}</div>
      <header className="card head"><div className="title"><h1>{nav.tab}</h1>
        <div className="help"><button className="help-btn" aria-label="Help" aria-expanded={help} onClick={() => setHelp(!help)}>?</button>{help && <div className="help-pop">{HELP[group]}</div>}</div>
      </div></header>
      {group === "Parents" && <GetKey />}
      <div className="stack" key={nav.tab + JSON.stringify(nav.params)}><Page params={nav.params} key={fresh} go={go} /></div>
      {group === "Home" && <HelpBot menu={MENU} go={go} />}
    </div></main>
  </div>;
}