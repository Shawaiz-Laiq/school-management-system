// // DEMO DATA: backend aane par sirf is file ki jagah API calls aa jayen gi.
// export const SCHOOL = "City Grammar School";
// export const CONTACTS = [
//   { role: "Reception", name: "Mr. Kamran", phone: "021-111-000-101" },
//   { role: "Manager", name: "Mr. Farhan Ali", phone: "021-111-000-100" },
// ];
// // enforce: true karo to attendance sirf open se close ke waqt me lagay gi
// export const ATTENDANCE_TIME = { open: "08:00", close: "08:30", enforce: false };
// export const SLOTS = [
//   { n: 1, start: "08:30", end: "09:10" }, { n: 2, start: "09:10", end: "09:50" }, { n: 3, start: "09:50", end: "10:30" },
//   { n: 4, start: "11:00", end: "11:40" }, { n: 5, start: "11:40", end: "12:20" }, { n: 6, start: "12:20", end: "13:00" },
// ];
// export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
// export const CLASSES = ["3-A", "4-A", "5-A", "5-B"];
// export const HOLIDAYS = ["2026-02-05", "2026-03-23", "2026-05-01", "2026-08-14", "2026-12-25"];
// // In classes ki aaj ki attendance un ke class teacher laga chuke hain (demo)
// export const DONE_TODAY = ["4-A", "5-B"];

// const T = (s) => s.split("|").map((c) => { if (!c) return null; const [cls, subject] = c.split(":"); return { cls, subject }; });
// // c = 4 entries "class:Subject"; har din ke 6 periods banata hai
// const week = (c) => ({
//   Mon: T([c[0], c[1], "", c[2], c[3], ""].join("|")),
//   Tue: T(["", c[1], c[0], "", c[3], c[2]].join("|")),
//   Wed: T([c[2], "", c[0], c[1], c[3], ""].join("|")),
//   Thu: T([c[3], c[2], c[1], "", c[0], ""].join("|")),
//   Fri: T([c[0], "", c[3], c[2], c[1], c[0]].join("|")),
// });

// export const TEACHERS = [
//   { id: "T-101", password: "ayesha123", name: "Ms. Ayesha", phone: "0300-1112233", email: "ayesha@citygrammar.edu", joined: "2021-08-01", qualification: "M.Sc Mathematics", classTeacher: "5-A",
//     tt: week(["5-A:Mathematics", "4-A:Mathematics", "3-A:Mathematics", "5-B:Computer"]) },
//   { id: "T-102", password: "bilal123", name: "Mr. Bilal", phone: "0301-2223344", email: "bilal@citygrammar.edu", joined: "2019-04-15", qualification: "B.Sc Physics, B.Ed", classTeacher: "4-A",
//     tt: week(["4-A:Science", "5-A:Science", "3-A:Science", "5-B:Science"]) },
//   { id: "T-103", password: "sana123", name: "Ms. Sana", phone: "0302-3334455", email: "sana@citygrammar.edu", joined: "2022-01-10", qualification: "M.A English", classTeacher: "3-A",
//     tt: week(["3-A:English", "4-A:English", "5-A:English", "5-B:Urdu"]) },
// ];

// const RAW = {
//   "3-A": ["Hamza Ali|Ali Raza", "Inaya Khan|Imran Khan", "Zayan Malik|Danish Malik", "Areesha Noor|Noor Ahmed", "Rohan Sheikh|Asif Sheikh", "Minahil Javed|Javed Iqbal", "Ayaan Qureshi|Tariq Qureshi", "Hoorain Siddiqui|Adnan Siddiqui"],
//   "4-A": ["Ali Hassan|Hassan Raza", "Hira Ahmed|Ahmed Ali", "Usman Tariq|Tariq Mehmood", "Zainab Fatima|Fahad Hussain", "Saad Iqbal|Iqbal Hussain", "Maryam Noor|Noor Muhammad", "Daniyal Shah|Shahid Shah", "Iqra Javed|Javed Akhtar"],
//   "5-A": ["Ayesha Imran|Imran Yousuf", "Omar Farooq|Farooq Ahmed", "Fatima Zahra|Zahid Hussain", "Bilawal Shah|Mubarak Shah", "Eman Fatima|Fahim Khan", "Faizan Qureshi|Nadeem Qureshi", "Mahnoor Aslam|Aslam Pervez", "Rayyan Hassan|Kashif Hassan"],
//   "5-B": ["Sara Imran|Imran Aziz", "Taha Yousuf|Yousuf Ali", "Anaya Rizvi|Sajid Rizvi", "Moiz Ansari|Waseem Ansari", "Hania Butt|Naveed Butt", "Zohaib Khan|Rashid Khan", "Laiba Memon|Arif Memon", "Shayan Baig|Irfan Baig"],
// };
// let n = 0;
// export const STUDENTS = Object.entries(RAW).flatMap(([cls, list]) => list.map((row, i) => {
//   const [name, father] = row.split("|"); n++;
//   return { key: `${cls}-${i + 1}`, cls, roll: i + 1, name, father, phone: `0300-${1234000 + n * 137}`, address: `House ${n * 3 + 4}, Block ${"ABCD"[n % 4]}, Karachi` };
// }));

// export const PARENT_COMPLAINTS = [
//   { id: 1, cls: "5-A", studentKey: "5-A-1", parent: "Mr. Imran Yousuf", text: "Homework is not being checked on time.", date: "2026-12-21", reply: "", replyDate: "" },
//   { id: 2, cls: "5-A", studentKey: "5-A-2", parent: "Mr. Farooq Ahmed", text: "Please move my son to a front seat.", date: "2026-12-18", reply: "", replyDate: "" },
//   { id: 3, cls: "4-A", studentKey: "4-A-3", parent: "Mr. Tariq Mehmood", text: "Extra help is needed before exams.", date: "2026-12-15", reply: "We will arrange extra classes this week.", replyDate: "2026-12-16" },
//   { id: 4, cls: "3-A", studentKey: "3-A-2", parent: "Mr. Imran Khan", text: "Test marks were not shared with us.", date: "2026-12-12", reply: "", replyDate: "" },
//   { id: 5, cls: "5-B", studentKey: "5-B-1", parent: "Mr. Imran Aziz", text: "My daughter feels the lessons are too fast.", date: "2026-12-10", reply: "", replyDate: "" },
// ];

// export const PAPERS = [
//   { id: 1, teacherId: "T-101", cls: "5-A", subject: "Mathematics", title: "Maths Monthly Test", date: "2026-12-15", questions: [
//     { text: "Solve: 3x + 7 = 25", marks: 5 }, { text: "Find the area of a circle with radius 7 cm.", marks: 5 }, { text: "Simplify: 2(a + 4) - 3a", marks: 5 }] },
//   { id: 2, teacherId: "T-102", cls: "4-A", subject: "Science", title: "Science Quiz", date: "2026-12-14", questions: [
//     { text: "What is photosynthesis?", marks: 5 }, { text: "Name three states of matter.", marks: 3 }] },
// ];

// export const INFO = {
//   timings: [["Assembly", "08:15"], ["Classes", "08:30 to 13:00 (6 periods)"], ["Break", "10:30 to 11:00"], ["Attendance", "08:00 to 08:30, class teacher only"]],
//   notices: ["Winter break starts on 26 Dec.", "Parent-teacher meeting on 28 and 29 Dec.", "Result cards will be ready on 5 Jan."],
//   rules: ["Attendance is submitted once a day by the class teacher.", "A submitted attendance can only be changed by Reception or the Manager.", "Papers are checked in numbers only. Marks go to parents automatically."],
// };

// // Har page ke help icon ka text: pehli line title, baqi steps
// export const HELP = {
//   "Dashboard": ["Dashboard", "Top boxes are shortcuts. Click one to open that page.", "Today's periods show each class and whether its attendance is done.", "Click a period to see that class's students."],
//   "Periods": ["Periods", "This is your weekly timetable. Today's day is highlighted.", "Click any period to open that class's students."],
//   "Attendance": ["Attendance", "Only your own class teacher class is shown here.", "Mark every student, then press Submit.", "After submit you cannot edit. Use Change attendance to see who to contact."],
//   "All Attendance": ["All Attendance", "Pick a class and a month. Each row is a student.", "P is present, A is absent, L is leave, H is holiday.", "Use Previous and Next month under the table. Click a name for details."],
//   "Students": ["Students", "Pick one of your classes and search by name.", "Click a student's name to open the full details."],
//   "Student Detail": ["Student details", "See father name, phone, address and attendance of this month.", "Use the buttons to complain to the parent or see the full year."],
//   "Create Paper": ["Create Paper", "Choose the class, then the subject you teach in that class.", "Add questions with marks, then save.", "Saved papers appear below. Press Check to enter marks."],
//   "Check Paper": ["Check Paper", "Choose a paper. All students of that class are listed.", "Press Enter marks, type numbers only for each question and submit.", "Submitted marks can be edited again."],
//   "Complain to Parent": ["Complain to Parent", "Choose a class and student, write the message and save.", "Parents see it in their dashboard. Your sent complaints are listed below."],
//   "Parent Complaints": ["Parent Complaints", "Complaints from parents of your classes are listed here.", "Write an answer and press Send reply. The parent sees it.", "Use the filters to see only pending ones."],
//   "Your Details": ["Your Details", "Your profile, class and the subjects you teach in each class.", "To change phone or email, contact Reception."],
//   "Information": ["Information", "School timings, notices, rules and phone numbers."],
//   "Help": ["Help", "User manual of the whole app."],
//   "About": ["About", "What this app is and how the project files are arranged."],
// };

// // Messages (email jaisa). Recipients CONTACTS ke role se aate hain: Reception, Manager
// export const MESSAGES = TEACHERS.map((t, i) => ({
//   id: i + 1, t: t.id, folder: "inbox", from: "Manager", to: t.name, date: "2026-12-22", time: "10:15", read: false,
//   subject: "Winter break schedule", body: `Dear ${t.name},\n\nPlease submit all pending papers and marks before 26 Dec.\n\nRegards,\nManager`,
// }));
// HELP["Messages"] = ["Messages", "Inbox shows messages from Reception and the Manager.", "Press New message, choose Reception or Manager, write and send.", "Open a message to read it. Use Reply to answer."];
// // 1 se 10 classes, har class me 16-18 bache, 15 teachers
// const FIRST = "Ahmed Sara Bilal Hina Usman Noor Hamza Iqra Zain Maha Saad Anum Fahad Laiba Talha Amna Danish Rida".split(" ");
// CLASSES.splice(0, CLASSES.length, ...Array.from({ length: 10 }, (_, i) => `${i + 1}-A`), "5-B");
// CLASSES.forEach((cls, c) => {
//   for (let r = STUDENTS.filter((s) => s.cls === cls).length + 1; r <= 16 + (c % 3); r++) {
//     const name = `${FIRST[(r + c) % 18]} ${["Khan", "Ali", "Shah", "Sheikh"][(r * 3 + c) % 4]}`;
//     STUDENTS.push({ key: `${cls}-${r}`, cls, roll: r, name, father: `${FIRST[(r * 7) % 18]} ${name.split(" ")[1]}`, phone: `0300-${2000000 + c * 100 + r}`, address: "Karachi" });
//   }
// });
// STUDENTS.forEach((s, i) => Object.assign(s, { gr: `GR-${1001 + i}`, email: `s${1001 + i}@citygrammar.edu` }));
// ["Kiran", "Asad", "Nida", "Faisal", "Rabia", "Kamal", "Sadia", "Junaid", "Uzma", "Waqar", "Shazia", "Adeel"].forEach((n, i) => {
//   const c = (k) => `${CLASSES[(i + k) % 10]}:${["English", "Mathematics", "Science", "Urdu", "Computer"][(i + k) % 5]}`;
//   TEACHERS.push({ id: `T-${104 + i}`, password: `${n.toLowerCase()}123`, name: n, phone: `0302-${4000000 + i}`, email: `${n.toLowerCase()}@citygrammar.edu`, joined: "2023-01-01", qualification: "B.Ed", classTeacher: CLASSES[i % 10], tt: week([c(0), c(1), c(2), c(3)]) });
// });

// // kuch behan bhai (ek parent ke do bache)
// for (let i = 20; i < STUDENTS.length; i += 17) { const { father, phone, address } = STUDENTS[i - 19]; Object.assign(STUDENTS[i], { father, phone, address }); }

// // Fees, exam aur test (Reception ke liye)
// export const FEE = { Tuition: 5000, Lab: 500, Exam: 1000, Admission: 3000 };
// export const PAYMENTS = STUDENTS.flatMap((s, i) => Array.from({ length: 12 - (i % 4) }, (_, m) => ["Tuition", "Lab"].map((type) => {
//   const month = `2026-${String(m + 1).padStart(2, "0")}`;
//   return { id: `${s.key}-${month}-${type}`, key: s.key, type, month, amount: FEE[type], method: ["Cash", "Bank", "Online"][i % 3], date: `${month}-${String(3 + (i % 9)).padStart(2, "0")}` };
// })).flat());
// const SUBJECTS = ["English", "Mathematics", "Science", "Urdu", "Computer"];
// const sheet = (dates, time) => dates.map((date, i) => ({ date, subject: SUBJECTS[i], time }));
// export const TIMETABLES = {
//   "Exam time table": sheet(["2027-03-08", "2027-03-09", "2027-03-10", "2027-03-11", "2027-03-12"], "09:00 to 11:00"),
//   "Monthly test time table": sheet(["2027-01-18", "2027-01-19", "2027-01-20", "2027-01-21", "2027-01-22"], "08:30 to 09:10"),
// };

// export const INVENTORY = [["Desks", "220"], ["Chairs", "240"], ["Dusters", "25"], ["Chalk boxes", "60"], ["Lab computers", "30"]];
// // Manager ke badlao save hote hain aur teacher, reception dono ko milte hain
// export const DB = { teachers: TEACHERS, students: STUDENTS, notices: INFO.notices, rules: INFO.rules, timings: INFO.timings, holidays: HOLIDAYS, contacts: CONTACTS, exams: TIMETABLES["Exam time table"], tests: TIMETABLES["Monthly test time table"], inventory: INVENTORY };
// DB.classes = CLASSES; // manager classes add ya remove karta hai
// Object.entries(DB).forEach(([k, list]) => {
//   try { const v = JSON.parse(localStorage.getItem("school_" + k)); if (v) list.splice(0, list.length, ...v); } catch { /* purana data nahi */ }
// });
// export const persist = (k) => {
//   localStorage.setItem("school_" + k, JSON.stringify(DB[k]));
//   if (k === "teachers") window.dispatchEvent(new Event("teachers-saved")); // school database
// };

// export const getSaved = (k) => { try { return JSON.parse(localStorage.getItem("school_" + k)) || {}; } catch { return {}; } };
// export const putSaved = (k, key, value) => localStorage.setItem("school_" + k, JSON.stringify({ ...getSaved(k), [key]: value }));
// export const allSubjects = getSaved("subjectlist").list || SUBJECTS;
// export const subjectsOfClass = (cls) => getSaved("subjects")[cls] || SUBJECTS;
// export const getPlan = (cls, type) => {
//   const saved = getSaved("plans")[`${cls}|${type}`];

//   if (Array.isArray(saved)) return saved;

//   const timetable = TIMETABLES[type] || [];

//   return subjectsOfClass(cls).map((subject, i) => ({
//     ...(timetable[i % timetable.length] || {}),
//     subject
//   }));
// };

// // Demo parent details (jin me pehle se nahi hain). Behan bhai ki details ek jaisi rehti hain.
// const MOTHERS = ["Saima", "Nadia", "Farah", "Shabana", "Rubina", "Samina"];
// const families = new Map();
// STUDENTS.forEach((s) => {
//   const k = `${s.father}|${s.phone}`;
//   if (!families.has(k)) families.set(k, families.size);
//   const n = families.get(k);
//   s.mother ||= `${MOTHERS[n % 6]} ${s.father.split(" ").pop()}`;
//   s.cnic ||= `42101-${String(1000000 + n)}-${(n % 9) + 1}`;
//   s.parentEmail ||= `parent${n + 1}@example.com`;
// });
