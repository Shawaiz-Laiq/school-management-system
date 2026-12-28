// The whole user manual. The Help page and the bot both read from here.
// t(section, title, menu page, keywords, lines)
import { BUTTONS } from "./buttons";

const t = (section, title, page, keys, steps) => ({ section, title, page, keys, steps });

export const MANUAL = [
  t("Getting started", "How to log in", null, "login password uid id open", [
    "On the first screen choose your side: Teacher, Reception, Manager or Student Exam.",
    "Manager and Reception type their ID and Password, then press Log in.",
    "A teacher uses the Teacher ID and Password that the Manager entered while creating the account.",
    "Student Exam uses the ID and password printed on the admit card.",
    "Press Log out to leave.",
  ]),
  t("Getting started", "Order to set up the school", null, "start setup order first begin", [
    "1. The Manager creates classes.",
    "2. The Manager creates teacher accounts.",
    "3. Set subjects and teachers in Period Time Table.",
    "4. Create the parent, then add the student under that parent.",
    "5. After that, use daily attendance and fees, and later exams.",
  ]),
  t("Teachers", "How to create a teacher", "Manage Teachers", "teacher add new create account uid password", [
    "Log in as Manager. In the side bar open Teachers, then Manage Teachers.",
    "Press Add teacher and fill in the form:",
    "1. id: the teacher's UID, for example T-104. Each teacher needs a different one.",
    "2. name: full name.",
    "3. password: the teacher's password.",
    "4. phone: phone number.",
    "5. email: email address.",
    "6. qualification: for example M.Sc Maths.",
    "7. classTeacher: the class this teacher is in charge of, for example 5-A.",
    "Press Save. Give the id and password to the teacher to log in.",
    "Note: the id and password are not created automatically. The Manager types them in this form.",
    "Use Edit to change, Block account to stop access, or Delete to remove.",
  ]),
  t("Teachers", "Teacher attendance", "Teacher Attendance", "teacher attendance present absent leave", [
    "Log in as Manager or Reception and open Teacher Attendance.",
    "Today's date is at the top with the name of every teacher.",
    "Press P (present), A (absent) or L (leave) next to each name.",
    "Below you can see the month or full year record. Click a name for details.",
    "To correct an old date, the Manager opens Edit Old Attendance, picks the date, sets P, A or L and presses Submit.",
  ]),
  t("Teachers", "Teacher periods", "Period Time Table", "period timetable time table subject class teacher", [
    "The Manager opens Time Tables, then Period Time Table.",
    "Choose the class.",
    "Choose the subject and teacher for each period.",
    "Press Submit.",
  ]),
  t("Parents", "How to create a parent", "New Admission", "parent father mother add new create", [
    "Open New Admission. Step 1 is the parent.",
    "First search in Existing parent by father name, CNIC or phone. If you find it, click it.",
    "If not, press New parent and fill in:",
    "1. Father name",
    "2. Mother name",
    "3. Father CNIC, like this: 12345-1234567-1",
    "4. Phone",
    "5. Father occupation (optional)",
    "6. Email (optional)",
    "7. Address",
    "Press Save parent and continue. The student form opens next.",
    "The parent app login is made by the Manager in Create Parent IDs after the student is added.",
  ]),
  t("Students", "How to create a student", "New Admission", "student add new admission create child", [
    "First choose or create the parent (see How to create a parent). A student cannot be added without a parent.",
    "Then fill in the student form:",
    "1. Student name",
    "2. Date of birth",
    "3. Birth certificate / B-Form number (different for each student)",
    "4. Disability, if any",
    "Last school (leave empty for first admission):",
    "5. School name",
    "6. Last class",
    "7. Marks obtained",
    "8. Total marks",
    "9. Subjects",
    "10. Reason for leaving",
    "Guardian and family:",
    "11. Guardian: Father, Mother or Other. For Other, enter the name and relation.",
    "12. If the father or mother has passed away, tick the box and enter the death certificate number.",
    "Class and section are chosen automatically from the date of birth or last class.",
    "Press Add student. The class appears on screen. Then the Manager uses Create Parent IDs for that class.",
    "For brothers and sisters, choose the same parent again.",
  ]),
  t("Students", "Student attendance", "Student Attendance", "student attendance present absent leave class", [
    "Open Student Attendance.",
    "Choose the class and date.",
    "Press Present, Absent or Leave for each student, or Mark all present.",
    "Press Save attendance. Every student must be marked.",
    "A teacher marks their own class on the Attendance page and presses Submit attendance.",
  ]),
  t("Students", "View a student and add a photo", "Students", "student detail photo picture search view", [
    "Open Students, then choose a class or search.",
    "Click the name.",
    "The photo box is at the top. Below it are student, parent, attendance, fee and result details.",
  ]),
  t("Students", "Create a class and promote", "Classes", "class section new promote pass fail move", [
    "The Manager opens Classes, types a name like 1-B in New class and presses Add class.",
    "Tick students and use Move to send them to another class.",
    "At the end of the year open Promote Students, set Pass or Fail and press Promote.",
  ]),
  t("Fees", "Submit a fee", "Submit Fee", "fee submit receipt payment money", [
    "Open Submit Fee.",
    "Choose the class and student.",
    "Press Submit fee and print the receipt.",
    "If the fee is already paid, the old receipt is shown.",
  ]),
  t("Fees", "Fee records, discounts and totals", "Fee Records", "fee record paid unpaid discount summary remaining", [
    "In Fee Records choose the class and month, then view Paid or Not paid.",
    "The Manager sees totals in Fee Summary and gives discounts in Discounts.",
  ]),
  t("Exams", "How to set up an exam", "Exam Setup", "exam paper setup date room", [
    "The Manager opens Exam Setup.",
    "Press Turn on exam.",
    "Add classes, then set the first paper date and rooms.",
    "Press Submit.",
  ]),
  t("Exams", "Admit cards", "Exam Admit Cards", "admit card roll slip download print", [
    "Open Exam Admit Cards.",
    "Choose a class or student.",
    "Press Download admit cards.",
  ]),
  t("Exams", "Online exam", "Online Exams", "online exam mcq test question", [
    "In Online Exams the Manager chooses the class, subject, time and number of questions.",
    "The teacher writes the questions and sends them back.",
    "The Manager checks them and presses OK to make the exam live.",
    "The student logs in to Student Exam with the ID and password on the admit card.",
  ]),
  t("Exams", "Make a paper and enter marks", "Create Paper", "paper marks check number teacher question result", [
    "In Create Paper the teacher chooses the class and subject, adds questions with marks and saves.",
    "In Check Paper choose the paper, press Enter marks and submit.",
  ]),
  t("Exams", "Result cards and grades", "Result Cards", "result certificate grade pass marks", [
    "Open Result Cards (Results in Reception).",
    "Choose the class and exam type, then open the Certificate.",
    "The Manager sets pass marks and grades in Grades and Pass Marks.",
  ]),
  t("Messages", "Send a message", "Send Message", "message send complaint reply", [
    "The Manager opens Send Message, chooses who it is for, writes and presses Send.",
    "Reception opens a teacher message in Messages and replies.",
    "A teacher writes to a parent in Complain to Parent and answers in Parent Complaints.",
  ]),
  t("Parent app", "Parent app and leave", "Send to Parents", "parent app send leave login admin key", [
    "Create Parent IDs: enter the admin key, choose a class and create the IDs. Keep the downloaded file safe.",
    "Parent Logins: view IDs and set a new password.",
    "Send to Parents: enter the admin key, choose the class, student and one item, then send.",
    "Leave Requests: press Show requests, then Approve or Reject.",
  ]),
  t("School", "Rooms and school information", "Add Rooms", "room desk seat notice rule holiday information", [
    "In Add Rooms enter the room number and desks, then save.",
    "Who Sits Where shows seats and Room Status shows free rooms.",
    "The Manager changes notices and rules in Edit Information.",
  ]),
];

MANUAL.push(...BUTTONS.map(([group, page, lines]) => t(`Buttons: ${group}`, `${page} buttons`, page, `${group} ${page} button${page === "Dashboard" ? " home" : ""}`, lines)));

const SAME = { hazri: "attendance", haazri: "attendance", attendence: "attendance", atendance: "attendance", ustad: "teacher", tecaher: "teacher", techer: "teacher", bacha: "student", bachay: "student", studant: "student", walid: "parent", abu: "parent", parents: "parent", fees: "fee", chutti: "leave", imtihan: "exam", msg: "message" };
const SKIP = new Set("kaise kese kesy kesay hai hota hoti karein karen kare kar ka ki ke ko me main se aur kya how to the is a do i mujhe batao can you me my of create add new".split(" "));
const words = (text) => text.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 1 && !SKIP.has(w)).map((w) => SAME[w] || w);
// ek harf ki spelling ghalti maaf
const near = (a, b) => {
  if (a === b) return true;
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
};

export function search(text) {
  const q = [...new Set(words(text))];
  const scored = MANUAL.map((m) => {
    const title = words(m.title), all = [...title, ...words(m.keys)];
    return [q.reduce((n, w) => n + (title.some((x) => near(w, x)) ? 3 : all.some((x) => near(w, x)) ? 1 : 0), 0), m];
  }).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]);
  return scored.filter(([n]) => n >= scored[0][0] - 1).slice(0, 4).map(([, m]) => m);
}
