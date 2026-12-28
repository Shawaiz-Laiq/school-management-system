import { useState } from "react";
import Card from "../../teacher/components/Card";
import { useStored, today } from "../../teacher/components/utils";
import { STUDENTS } from "../../teacher/data/demo";
import ParentPick from "../../manager/pages/ParentPick";

const SECTIONS = ["A", "B", "C"];
const CAPACITY = 30;
// [name, label, type, optional]
const GROUPS = {
  Student: [["student", "Student name"], ["dob", "Date of birth", "date"], ["bform", "Birth certificate / B-Form number"], ["disability", "Disability (if any)", "text", true]],
  "Last school (leave empty for first admission)": [["school", "School name", "text", true], ["lastClass", "Last class (1 to 9)", "number", true], ["obtained", "Marks obtained", "number", true], ["total", "Total marks", "number", true], ["subjects", "Subjects", "text", true], ["reason", "Reason for leaving", "text", true]],
};
const BLANK = { guardianType: "Father", guardian: "", relation: "", fatherDead: false, fatherCert: "", motherDead: false, motherCert: "" };
Object.values(GROUPS).flat().forEach(([n]) => (BLANK[n] = ""));

// Class: last class + 1, warna umar se. Section: jis mein sab se kam bachay hon.
function assign(form, students) {
  if (!form.dob) return null;
  const age = Math.floor((Date.now() - new Date(form.dob)) / 31557600000);
  const cls = form.lastClass ? Number(form.lastClass) + 1 : Math.max(1, age - 5);
  if (cls > 10 || age < 4) return null;
  const size = (s) => [...STUDENTS, ...students].filter((x) => x.cls === `${cls}-${s}`).length;
  const section = [...SECTIONS].sort((a, b) => size(a) - size(b))[0];
  return size(section) < CAPACITY ? `${cls}-${section}` : null;
}


export default function Admission() {
  const [students, setStudents] = useStored("students", []);
  const [f, setF] = useState(BLANK);
  const [parent, setParent] = useState(null);
  const [done, setDone] = useState(null);
  const [error, setError] = useState("");
  const set = (e) => setF({ ...f, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const cls = assign(f, students);
  const input = ([name, label, type = "text", optional]) => (
    <label key={name}>{label}<input name={name} type={type} required={!optional} value={f[name]} onChange={set} /></label>
  );
  const submit = (e) => {
    e.preventDefault();
    if (students.some((s) => s.bform === f.bform)) return setError("Is B-Form number ka student pehle se mojood hai.");
    if (!cls) return setError("Class nahi mil saki. Date of birth, last class aur seats check karein.");
    if (Number(f.obtained) > Number(f.total)) return setError("Obtained marks total se zyada hain.");
    const record = { ...f, ...parent, email: parent.parentEmail, cls, admitted: today() };
    setStudents([...students, record]);
    window.dispatchEvent(new CustomEvent("student-added", { detail: record })); // school database
    setDone(record);
    setF(BLANK);
    setParent(null);
    setError("");
  };
  const added = done && (
    <Card title="Student added">
      <p>{done.student}, parent: {done.father}, Class: <b>{done.cls}</b></p>
      <p className="notice">The Manager now opens Create Parent IDs, chooses class {done.cls} and creates the parent app login.</p>
    </Card>
  );
  // Pehle parent: jab tak parent na ho, student ka form nahi khulta
  if (!parent) return <div className="stack">
    {added}
    <Card title="Step 1: Choose or create the parent"><ParentPick onPick={(p) => { setParent(p); setDone(null); setError(""); }} /></Card>
  </div>;
  return (
    <form onSubmit={submit} className="stack">
      <Card title="Step 2: Add the student">
        <p className="notice">Parent: <b>{parent.father}</b>, {parent.cnic || parent.phone}</p>
        <button type="button" className="btn outline sm" onClick={() => setParent(null)}>Change parent</button>
      </Card>
      {Object.entries(GROUPS).map(([title, fields]) => <Card title={title} key={title}><div className="grid">{fields.map(input)}</div></Card>)}
      <Card title="Guardian and family">
        <label>Guardian<select name="guardianType" value={f.guardianType} onChange={set}>{["Father", "Mother", "Other"].map((o) => <option key={o}>{o}</option>)}</select></label>
        {f.guardianType === "Other" && <>{input(["guardian", "Guardian name"])}{input(["relation", "Relation with student"])}</>}
        {[["fatherDead", "fatherCert", "Father"], ["motherDead", "motherCert", "Mother"]].map(([flag, cert, who]) => (
          <div key={flag}>
            <label><input type="checkbox" name={flag} checked={f[flag]} onChange={set} style={{ display: "inline", width: "auto", marginRight: 8 }} />{who} has passed away</label>
            {f[flag] && input([cert, `${who} death certificate number`])}
          </div>
        ))}
        <p className="notice">Class and section: {cls || "enter date of birth"}</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn">Add student</button>
      </Card>
    </form>
  );
}

