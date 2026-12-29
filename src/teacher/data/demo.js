// DEMO DATA: backend aane par sirf is file ki jagah API calls aa jayen gi.
export const SCHOOL = "City Grammar School";
export const CONTACTS = [
  { role: "Reception", name: "Mr. Kamran", phone: "021-111-000-101" },
  { role: "Manager", name: "Mr. Farhan Ali", phone: "021-111-000-100" },
];
// enforce: true karo to attendance sirf open se close ke waqt me lagay gi
export const ATTENDANCE_TIME = { open: "08:00", close: "08:30", enforce: false };
export const SLOTS = [
  { n: 1, start: "08:30", end: "09:10" }, { n: 2, start: "09:10", end: "09:50" }, { n: 3, start: "09:50", end: "10:30" },
  { n: 4, start: "11:00", end: "11:40" }, { n: 5, start: "11:40", end: "12:20" }, { n: 6, start: "12:20", end: "13:00" },
];
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
export const CLASSES = ["3-A", "4-A", "5-A", "5-B"];
export const HOLIDAYS = ["2026-02-05", "2026-03-23", "2026-05-01", "2026-08-14", "2026-12-25", "2027-02-05", "2027-03-23", "2027-05-01", "2027-08-14", "2027-12-25"];
// In classes ki aaj ki attendance un ke class teacher laga chuke hain (demo)
export const DONE_TODAY = [];

export const TEACHERS = []; // Manager, Manage Teachers se banata hai
export const STUDENTS = []; // New Admission se bante hain
export const PARENT_COMPLAINTS = [];
export const PAPERS = [];

export const INFO = {
  timings: [["Assembly", "08:15"], ["Classes", "08:30 to 13:00 (6 periods)"], ["Break", "10:30 to 11:00"], ["Attendance", "08:00 to 08:30, class teacher only"]],
  notices: [],
  rules: ["Attendance is submitted once a day by the class teacher.", "A submitted attendance can only be changed by Reception or the Manager.", "Papers are checked in numbers only. Marks go to parents automatically."],
};

// Har page ke help icon ka text: pehli line title, baqi steps
export const HELP = {
  "Dashboard": ["Dashboard", "Top boxes are shortcuts. Click one to open that page.", "Today's periods show each class and whether its attendance is done.", "Click a period to see that class's students."],
  "Periods": ["Periods", "This is your weekly timetable. Today's day is highlighted.", "Click any period to open that class's students."],
  "Attendance": ["Attendance", "Only your own class teacher class is shown here.", "Mark every student, then press Submit.", "After submit you cannot edit. Use Change attendance to see who to contact."],
  "All Attendance": ["All Attendance", "Pick a class and a month. Each row is a student.", "P is present, A is absent, L is leave, H is holiday.", "Use Previous and Next month under the table. Click a name for details."],
  "Students": ["Students", "Pick one of your classes and search by name.", "Click a student's name to open the full details."],
  "Student Detail": ["Student details", "See father name, phone, address and attendance of this month.", "Use the buttons to complain to the parent or see the full year."],
  "Create Paper": ["Create Paper", "Choose the class, then the subject you teach in that class.", "Add questions with marks, then save.", "Saved papers appear below. Press Check to enter marks."],
  "Check Paper": ["Check Paper", "Choose a paper. All students of that class are listed.", "Press Enter marks, type numbers only for each question and submit.", "Submitted marks can be edited again."],
  "Complain to Parent": ["Complain to Parent", "Choose a class and student, write the message and save.", "Parents see it in their dashboard. Your sent complaints are listed below."],
  "Parent Complaints": ["Parent Complaints", "Complaints from parents of your classes are listed here.", "Write an answer and press Send reply. The parent sees it.", "Use the filters to see only pending ones."],
  "Your Details": ["Your Details", "Your profile, class and the subjects you teach in each class.", "To change phone or email, contact Reception."],
  "Information": ["Information", "School timings, notices, rules and phone numbers."],
  "Help": ["Help", "User manual of the whole app."],
  "About": ["About", "What this app is and how the project files are arranged."],
};

// Messages (email jaisa). Recipients CONTACTS ke role se aate hain: Reception, Manager
export const MESSAGES = [];
HELP["Messages"] = ["Messages", "Inbox shows messages from Reception and the Manager.", "Press New message, choose Reception or Manager, write and send.", "Open a message to read it. Use Reply to answer."];
// 1 se 10 classes, har class me 16-18 bache, 15 teachers
CLASSES.splice(0, CLASSES.length, ...Array.from({ length: 10 }, (_, i) => `${i + 1}-A`), "5-B");

// Fees, exam aur test (Reception ke liye)
export const FEE = { Tuition: 5000, Lab: 500, Exam: 1000, Admission: 3000 };
export const PAYMENTS = [];
const SUBJECTS = ["English", "Mathematics", "Science", "Urdu", "Computer"];
const sheet = (dates, time) => dates.map((date, i) => ({ date, subject: SUBJECTS[i], time }));
export const TIMETABLES = {
  "Exam time table": sheet(["2027-03-08", "2027-03-09", "2027-03-10", "2027-03-11", "2027-03-12"], "09:00 to 11:00"),
  "Monthly test time table": sheet(["2027-01-18", "2027-01-19", "2027-01-20", "2027-01-21", "2027-01-22"], "08:30 to 09:10"),
};

export const INVENTORY = [["Desks", "220"], ["Chairs", "240"], ["Dusters", "25"], ["Chalk boxes", "60"], ["Lab computers", "30"]];
// Manager ke badlao save hote hain aur teacher, reception dono ko milte hain
export const DB = { teachers: TEACHERS, students: STUDENTS, notices: INFO.notices, rules: INFO.rules, timings: INFO.timings, holidays: HOLIDAYS, contacts: CONTACTS, exams: TIMETABLES["Exam time table"], tests: TIMETABLES["Monthly test time table"], inventory: INVENTORY };
DB.classes = CLASSES; // manager classes add ya remove karta hai
Object.entries(DB).forEach(([k, list]) => {
  try { const v = JSON.parse(localStorage.getItem("school_" + k)); if (v) list.splice(0, list.length, ...v); } catch { /* purana data nahi */ }
});
// Purana demo data browser ya database me bacha ho to yahan nikal diya jata hai
export const isDemoStudent = (s) => /^s\d{4}@citygrammar\.edu$/.test(s.email || "");
export const isDemoTeacher = (t) => "ayesha bilal sana kiran asad nida faisal rabia kamal sadia junaid uzma waqar shazia adeel".split(" ").some((n) => t.email === `${n}@citygrammar.edu`);
export const dropDemo = () => [["students", isDemoStudent], ["teachers", isDemoTeacher]].forEach(([k, demo]) => {
  const keep = DB[k].filter((x) => !demo(x));
  if (keep.length === DB[k].length) return;
  DB[k].splice(0, DB[k].length, ...keep);
  localStorage.setItem("school_" + k, JSON.stringify(keep));
});
dropDemo();

export const persist = (k) => {
  localStorage.setItem("school_" + k, JSON.stringify(DB[k]));
  if (k === "teachers") window.dispatchEvent(new Event("teachers-saved")); // school database
};

export const getSaved = (k) => { try { return JSON.parse(localStorage.getItem("school_" + k)) || {}; } catch { return {}; } };
export const putSaved = (k, key, value) => localStorage.setItem("school_" + k, JSON.stringify({ ...getSaved(k), [key]: value }));
export const allSubjects = getSaved("subjectlist").list || SUBJECTS;
export const subjectsOfClass = (cls) => getSaved("subjects")[cls] || SUBJECTS;
export const getPlan = (cls, type) => {
  const saved = getSaved("plans")[`${cls}|${type}`];

  if (Array.isArray(saved)) return saved;

  const timetable = TIMETABLES[type] || [];

  return subjectsOfClass(cls).map((subject, i) => ({
    ...(timetable[i % timetable.length] || {}),
    subject
  }));
};