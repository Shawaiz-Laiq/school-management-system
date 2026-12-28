import { maxOf } from "../components/paper";

import { useMemo, useState } from "react";
import Card from "../components/Card";
import {
  useStored,
  classesOf,
  teachesOf,
  studentsOf,
  statusOf,
  today,
  nowHM,
} from "../components/utils";
import { loadOpen, canReport } from "../components/progressOpen";

const currentYear = () => today().slice(0, 4);

export const emptyRatings = {
  uniform: "Good",
  behaviour: "Good",
  study: "Good",
  homework: "Good",
  participation: "Good",
  discipline: "Good",
};

export const ratingOptions = ["Excellent", "Very Good", "Good", "Fair", "Poor"];

const fieldStyle = {
  width: "100%",
  padding: "10px",
  border: "1px solid var(--line, #ddd)",
  borderRadius: "8px",
  background: "var(--panel, white)",
  color: "inherit",
  marginTop: "6px",
};

const labelStyle = {
  display: "block",
  fontWeight: 600,
  marginBottom: "14px",
};

export function attendanceSummary(att, student, year) {
  const result = { P: 0, A: 0, L: 0 };

  const start = new Date(Number(year), 0, 1);
  const end = new Date(Number(year), 11, 31);
  const currentDate = today();

  for (
    let date = new Date(start);
    date <= end;
    date.setDate(date.getDate() + 1)
  ) {
    const iso = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    if (iso > currentDate) break;

    const status = statusOf(att, student, iso);

    if (status && result[status] !== undefined) {
      result[status]++;
    }
  }

  const total = result.P + result.A + result.L;

  return {
    ...result,
    total,
    percentage: total
      ? Math.round((result.P / total) * 100)
      : 0,
  };
}

export function subjectResults(papers, marks, teacher, student, subject, year) {
  return (papers || [])
    .filter((paper) => {
      return (
        paper.teacherId === teacher.id &&
        paper.cls === student.cls &&
        paper.subject === subject &&
        String(paper.date || "").startsWith(`${year}-`)
      );
    })
    .map((paper) => {
      const record = marks?.[`${paper.id}|${student.key}`];
      if (!record?.done) return null;

      const obtained = (record.m || []).reduce(
        (sum, value) => sum + Number(value || 0),
        0
      );

      const maximum = maxOf(paper);

      return {
        id: paper.id,
        title: paper.title,
        date: paper.date,
        type: paper.type || "Monthly Test",
        obtained,
        maximum,
        percentage: maximum
          ? Math.round((obtained / maximum) * 100)
          : 0,
      };
    })
    .filter(Boolean)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

export default function OverallProgressReport({ ctx }) {
  const { teacher, att, papers, marks } = ctx;

  const [reports, setReports] = useStored("progressReports", []);

  const open = loadOpen();
  const allowedIn = (c) => studentsOf(c).filter((s) => canReport(open, teacher.id, s.key));
  // Sirf wo classes jin me kam az kam ek student ON hai
  const assignedClasses = classesOf(teacher).filter((c) => c && allowedIn(c).length);

  const [pickedCls, setCls] = useState(teacher.classTeacher || "");
  const cls = assignedClasses.includes(pickedCls) ? pickedCls : assignedClasses[0] || "";

 const subjects = useMemo(() => {
  const assigned = teachesOf(teacher, cls);

  if (assigned.length > 0) return assigned;

  if (teacher.classTeacher === cls) {
    return ["Class Teacher Overall"];
  }

  return [];
}, [teacher, cls]);

  const [pickedSubject, setSubject] = useState("");
  const subject = subjects.includes(pickedSubject) ? pickedSubject : subjects[0] || "";

  const students = allowedIn(cls);

  const [pickedKey, setStudentKey] = useState("");
  const studentKey = students.some((s) => s.key === pickedKey) ? pickedKey : students[0]?.key || "";

  const [year, setYear] = useState(currentYear());
  const [ratings, setRatings] = useState(emptyRatings);
  const [grade, setGrade] = useState("Good");
  const [comments, setComments] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [classTeacherComment, setClassTeacherComment] = useState("");
  const [notice, setNotice] = useState("");

  const student = students.find((s) => s.key === studentKey);

  const attendance = student
    ? attendanceSummary(att, student, year)
    : { P: 0, A: 0, L: 0, total: 0, percentage: 0 };

  const results = student
    ? subjectResults(papers, marks, teacher, student, subject, year)
    : [];

  const isClassTeacher = teacher.classTeacher === cls;

  const finalExams = results.filter((r) =>
    String(r.type).toLowerCase().includes("exam")
  );

  const saveReport = (e) => {
    e.preventDefault();

    if (!student || !subject) {
      setNotice("Please select a student and your subject.");
      return;
    }

    if (!canReport(loadOpen(), teacher.id, student.key)) {
      setNotice("The Manager has turned this report off.");
      return;
    }

    const existing = reports.find(
      (r) =>
        r.teacherId === teacher.id &&
        r.studentKey === student.key &&
        r.subject === subject &&
        String(r.year) === String(year)
    );

    const report = {
      id: existing?.id || Date.now(),
      teacherId: teacher.id,
      teacherName: teacher.name,
      class: cls,
      studentKey: student.key,
      studentName: student.name,
      roll: student.roll,
      subject,
      year,
      attendance,
      results,
      ratings,
      grade,
      comments,
      recommendations,
      classTeacherComment: isClassTeacher
        ? classTeacherComment
        : "",
      updatedAt: `${today()} ${nowHM()}`,
      createdAt: existing?.createdAt || `${today()} ${nowHM()}`,
      managerViewedAt: existing?.managerViewedAt || "",
    };

    if (existing) {
      setReports(
        reports.map((r) => (r.id === existing.id ? report : r))
      );
    } else {
      setReports([...reports, report]);
    }

    setNotice("Progress report saved successfully.");
  };

  const loadExisting = () => {
    if (!student || !subject) return;

    const existing = reports.find(
      (r) =>
        r.teacherId === teacher.id &&
        r.studentKey === student.key &&
        r.subject === subject &&
        String(r.year) === String(year)
    );

    if (!existing) {
      setRatings(emptyRatings);
      setGrade("Good");
      setComments("");
      setRecommendations("");
      setClassTeacherComment("");
      setNotice("No saved report found. You can create a new report.");
      return;
    }

    setRatings(existing.ratings || emptyRatings);
    setGrade(existing.grade || "Good");
    setComments(existing.comments || "");
    setRecommendations(existing.recommendations || "");
    setClassTeacherComment(existing.classTeacherComment || "");
    setNotice("Your saved report has been loaded.");
  };

  const myReports = reports.filter(
    (r) => r.teacherId === teacher.id
  );

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {!assignedClasses.length ? (
        <Card title="Create Student Progress Report">
          <p className="error">Closed. The Manager has not opened this yet.</p>
        </Card>
      ) : (
      <Card>
        <h2 style={{ marginTop: 0 }}>Create Student Progress Report</h2>
        <p className="muted">
          Create a separate report for each student and your assigned subject.
          Your reports will not overwrite another teacher's reports.
        </p>

        <form onSubmit={saveReport}>
          <div className="grid grid-2" style={{ gap: 14 }}>
            <label style={labelStyle}>
              Class
              <select
                style={fieldStyle}
                value={cls}
                onChange={(e) => {
                  const nextClass = e.target.value;
                  setCls(nextClass);
                  const nextSubjects = teachesOf(teacher, nextClass);
                  setSubject(nextSubjects[0] || "");
                  setStudentKey("");
                  setNotice("");
                }}
              >
                {assignedClasses.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>

            <label style={labelStyle}>
              Your Subject
              <select
                style={fieldStyle}
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setNotice("");
                }}
              >
                {subjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label style={labelStyle}>
              Student
              <select
                style={fieldStyle}
                value={studentKey}
                onChange={(e) => {
                  setStudentKey(e.target.value);
                  setNotice("");
                }}
              >
                {students.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.roll} - {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label style={labelStyle}>
              Academic Year
              <input
                style={fieldStyle}
                type="number"
                min="2000"
                max="2100"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </label>
          </div>

          {student && (
            <>
              <hr />
              <h3>Annual Attendance</h3>
              <p>
                Present: <b>{attendance.P}</b> &nbsp; | &nbsp;
                Absent: <b>{attendance.A}</b> &nbsp; | &nbsp;
                Leave: <b>{attendance.L}</b> &nbsp; | &nbsp;
                Marked days: <b>{attendance.total}</b>
              </p>
              <p>
                Attendance percentage: <b>{attendance.percentage}%</b>
              </p>

              <hr />
              <h3>Subject Test & Exam Results</h3>

              {results.length === 0 ? (
                <p className="muted">
                  No checked marks found for this subject and year.
                </p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr>
                        {["Test / Exam", "Type", "Date", "Obtained", "Total", "%"].map((x) => (
                          <th key={x} style={{ textAlign: "left", padding: 9, borderBottom: "1px solid var(--line, #ddd)" }}>{x}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((r) => (
                        <tr key={r.id}>
                          <td style={{ padding: 9 }}>{r.title}</td>
                          <td style={{ padding: 9 }}>{r.type}</td>
                          <td style={{ padding: 9 }}>{r.date}</td>
                          <td style={{ padding: 9 }}>{r.obtained}</td>
                          <td style={{ padding: 9 }}>{r.maximum}</td>
                          <td style={{ padding: 9 }}>{r.percentage}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {finalExams.length > 0 && (
                <p>
                  Final/Exam marks:{" "}
                  <b>
                    {finalExams.map((r) => `${r.obtained}/${r.maximum}`).join(", ")}
                  </b>
                </p>
              )}

              <hr />
              <h3>Student Assessment</h3>

              <div className="grid grid-2" style={{ gap: 14 }}>
                {[
                  ["uniform", "Uniform"],
                  ["behaviour", "Behaviour"],
                  ["study", "Study habits"],
                  ["homework", "Homework"],
                  ["participation", "Class participation"],
                  ["discipline", "Discipline"],
                ].map(([key, title]) => (
                  <label key={key} style={labelStyle}>
                    {title}
                    <select
                      style={fieldStyle}
                      value={ratings[key]}
                      onChange={(e) =>
                        setRatings({ ...ratings, [key]: e.target.value })
                      }
                    >
                      {ratingOptions.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>

              <label style={labelStyle}>
                Overall Subject Grade
                <select
                  style={fieldStyle}
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                >
                  {ratingOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>

              <label style={labelStyle}>
                Teacher Comments
                <textarea
                  style={{ ...fieldStyle, minHeight: 95 }}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Write about the student's performance in your subject..."
                />
              </label>

              <label style={labelStyle}>
                Recommendations
                <textarea
                  style={{ ...fieldStyle, minHeight: 85 }}
                  value={recommendations}
                  onChange={(e) => setRecommendations(e.target.value)}
                  placeholder="What should the student improve?"
                />
              </label>

              {isClassTeacher && (
                <>
                  <hr />
                  <h3>Class Teacher's Overall Comment</h3>
                  <p className="muted">
                    This separate comment is available only to the class teacher
                    of {cls}.
                  </p>
                  <textarea
                    style={{ ...fieldStyle, minHeight: 100 }}
                    value={classTeacherComment}
                    onChange={(e) => setClassTeacherComment(e.target.value)}
                    placeholder="Write your overall recommendation for this student..."
                  />
                </>
              )}

              {notice && (
                <p role="status" style={{ marginTop: 12 }}>
                  {notice}
                </p>
              )}

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button className="btn" type="submit">
                  Save Progress Report
                </button>
                <button
                  className="btn outline"
                  type="button"
                  onClick={loadExisting}
                >
                  Load My Saved Report
                </button>
              </div>
            </>
          )}
        </form>
      </Card>
      )}

      <Card>
        <h3 style={{ marginTop: 0 }}>My Submitted Reports</h3>
        <p className="muted">
          Reports created by {teacher.name} only.
        </p>
        {myReports.length === 0 ? (
          <p>No reports created yet.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Student", "Class", "Subject", "Year", "Grade", "Updated"].map((x) => (
                    <th key={x} style={{ textAlign: "left", padding: 9, borderBottom: "1px solid var(--line, #ddd)" }}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myReports.map((r) => (
                  <tr key={r.id}>
                    <td style={{ padding: 9 }}>{r.studentName}</td>
                    <td style={{ padding: 9 }}>{r.class}</td>
                    <td style={{ padding: 9 }}>{r.subject}</td>
                    <td style={{ padding: 9 }}>{r.year}</td>
                    <td style={{ padding: 9 }}>{r.grade}</td>
                    <td style={{ padding: 9 }}>{r.updatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
