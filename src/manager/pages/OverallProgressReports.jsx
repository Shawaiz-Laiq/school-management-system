import { useState } from "react";
import {
  useStored,
  allStudents,
  today,
  nowHM,
} from "../../teacher/components/utils";
import {
  TEACHERS,
  MESSAGES,
} from "../../teacher/data/demo";
import { ProgressSwitch, ManagerSubmit } from "./ProgressControl";
import FinalReport from "./FinalReport";
import { Tabs } from "../../Reception/components/shared";

const selectStyle = {
  width: "100%",
  padding: 10,
  border: "1px solid var(--line, #ddd)",
  borderRadius: 8,
  background: "var(--panel, white)",
  color: "inherit",
  marginTop: 6,
};

const labelStyle = {
  display: "block",
  fontWeight: 600,
  marginBottom: 14,
};

const panelStyle = {
  padding: 16,
  border: "1px solid var(--line, #ddd)",
  borderRadius: 12,
  marginBottom: 14,
  background: "var(--panel, white)",
};

function ReportDetails({ report }) {
  return (
    <div style={panelStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: "0 0 6px" }}>{report.studentName}</h3>
          <p className="muted" style={{ margin: 0 }}>
            Class {report.class} · Roll {report.roll} · {report.year}
          </p>
        </div>
        <div>
          <b>{report.subject}</b>
          <p className="muted" style={{ margin: "4px 0" }}>
            Teacher: {report.teacherName}
            {report.submittedBy === "Manager" && " · Submitted by Manager"}
          </p>
          <b>Grade: {report.grade}</b>
        </div>
      </div>

      <hr />

      <h4>Annual Attendance</h4>
      <p>
        Present: {report.attendance?.P || 0} ·
        Absent: {report.attendance?.A || 0} ·
        Leave: {report.attendance?.L || 0} ·
        Attendance: {report.attendance?.percentage || 0}%
      </p>

      <h4>Tests and Exams</h4>
      {!report.results?.length ? (
        <p className="muted">No checked test or exam marks in this report.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Assessment", "Type", "Date", "Marks", "Percentage"].map((x) => (
                  <th key={x} style={{ textAlign: "left", padding: 8, borderBottom: "1px solid var(--line, #ddd)" }}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.results.map((r) => (
                <tr key={r.id}>
                  <td style={{ padding: 8 }}>{r.title}</td>
                  <td style={{ padding: 8 }}>{r.type}</td>
                  <td style={{ padding: 8 }}>{r.date}</td>
                  <td style={{ padding: 8 }}>{r.obtained}/{r.maximum}</td>
                  <td style={{ padding: 8 }}>{r.percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h4>Teacher Assessment</h4>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
        {Object.entries(report.ratings || {}).map(([key, value]) => (
          <div key={key} style={{ padding: 10, borderRadius: 8, background: "var(--soft, #f5f5f5)" }}>
            <small style={{ textTransform: "capitalize" }}>
              {key.replace(/([A-Z])/g, " $1")}
            </small>
            <div><b>{value}</b></div>
          </div>
        ))}
      </div>

      <h4>Teacher Comments</h4>
      <p>{report.comments || "No comments added."}</p>

      <h4>Recommendations</h4>
      <p>{report.recommendations || "No recommendations added."}</p>

      {report.classTeacherComment && (
        <>
          <hr />
          <h4>Class Teacher's Overall Comment</h4>
          <p>{report.classTeacherComment}</p>
          <p className="muted">
            Class Teacher: {report.teacherName}
          </p>
        </>
      )}

      <p className="muted" style={{ marginBottom: 0 }}>
        Last updated: {report.updatedAt || report.createdAt}
        {report.managerViewedAt
          ? ` · Viewed by Manager: ${report.managerViewedAt}`
          : ""}
      </p>
    </div>
  );
}

export default function OverallProgressReports() {
  const [reports, setReports] = useStored("progressReports", []);
  const [messages, setMessages] = useStored("messages", MESSAGES);

  const students = allStudents().filter((s) => !s.deleted); // delete kiye hue nahi
  const [tab, setTab] = useState("View reports");
  const classes = [...new Set(students.map((s) => s.cls))].sort();

  const [view, setView] = useState("class");
  const [selectedClass, setSelectedClass] = useState(classes[0] || "");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");

  const classStudents = students.filter(
    (s) => s.cls === selectedClass
  );

  const classTeacher = TEACHERS.find(
    (t) => t.classTeacher === selectedClass
  );

  const visibleReports = reports.filter((r) => {
    if (view === "class") return r.class === selectedClass;

    if (view === "student") {
      return (
        r.class === selectedClass &&
        r.studentKey === selectedStudent
      );
    }

    if (view === "teacher") {
      return r.teacherId === selectedTeacher;
    }

    return false;
  }).sort((a, b) =>
    String(a.studentName).localeCompare(String(b.studentName))
  );

  const openReport = (report) => {
    if (report.managerViewedAt) return;

    const viewedAt = `${today()} ${nowHM()}`;

    setReports(
      reports.map((r) =>
        r.id === report.id
          ? { ...r, managerViewedAt: viewedAt }
          : r
      )
    );

    if (report.submittedBy === "Manager") return;

    const teacher = TEACHERS.find(
      (t) => t.id === report.teacherId
    );

    setMessages([
      ...messages,
      {
        id: Date.now(),
        t: report.teacherId,
        folder: "inbox",
        from: "Manager",
        to: teacher?.name || report.teacherName,
        date: today(),
        time: nowHM(),
        read: false,
        subject: "Your Progress Report Was Viewed",
        body: `Manager opened your ${report.subject} progress report for ${report.studentName} (${report.class}).`,
      },
    ]);
  };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: "var(--bg, #fff)", padding: "8px 0" }}>
        <Tabs items={["View reports", "On / Off", "Submit report", "Final report"]} value={tab} onChange={setTab} />
      </div>
      {tab === "On / Off" && <ProgressSwitch />}
      {tab === "Submit report" && <ManagerSubmit reports={reports} setReports={setReports} />}
      {tab === "Final report" && <FinalReport reports={reports} />}
      {tab === "View reports" && <>

      <section className="card" style={{ padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>Overall Student Progress Reports</h2>
        <p className="muted">
          View all subject teachers' reports, student performance,
          attendance and class teacher recommendations.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
          {[
            ["class", "Class-wise"],
            ["student", "Student-wise"],
            ["teacher", "Teacher-wise"],
          ].map(([key, title]) => (
            <button
              key={key}
              className={view === key ? "btn" : "btn outline"}
              type="button"
              onClick={() => setView(key)}
            >
              {title}
            </button>
          ))}
        </div>

        {view !== "teacher" && (
          <label style={labelStyle}>
            Select Class
            <select
              style={selectStyle}
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setSelectedStudent("");
              }}
            >
              {classes.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        )}

        {view === "student" && (
          <label style={labelStyle}>
            Select Student
            <select
              style={selectStyle}
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
            >
              <option value="">Select a student</option>
              {classStudents.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.roll} - {s.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {view === "teacher" && (
          <label style={labelStyle}>
            Select Teacher
            <select
              style={selectStyle}
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
            >
              <option value="">Select a teacher</option>
              {TEACHERS.filter((t) => !t.deleted && !t.blocked).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.id})
                </option>
              ))}
            </select>
          </label>
        )}
      </section>

      {view === "class" && selectedClass && (
        <section className="card" style={{ padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>Class {selectedClass} Overview</h3>
          <p>
            <b>Class Teacher:</b>{" "}
            {classTeacher?.name || "Not assigned"}
          </p>
          <p>
            <b>Total Students:</b> {classStudents.length}
          </p>
          <p>
            <b>Reports Submitted:</b> {visibleReports.length}
          </p>
          <p>
            <b>Teachers' Feedback:</b> All reports below are submitted by
            their respective subject teachers.
          </p>
        </section>
      )}

      {view === "teacher" && selectedTeacher && (
        <section className="card" style={{ padding: 16 }}>
          <h3 style={{ marginTop: 0 }}>
            {TEACHERS.find((t) => t.id === selectedTeacher)?.name}
          </h3>
          <p>
            <b>Class Teacher Of:</b>{" "}
            {TEACHERS.find((t) => t.id === selectedTeacher)?.classTeacher || "Not assigned"}
          </p>
          <p><b>Total Reports:</b> {visibleReports.length}</p>
        </section>
      )}

      {view === "student" && !selectedStudent && (
        <section className="card" style={{ padding: 16 }}>
          Select a student to see all of their teachers' reports.
        </section>
      )}

      {view === "teacher" && !selectedTeacher && (
        <section className="card" style={{ padding: 16 }}>
          Select a teacher to see their submitted reports.
        </section>
      )}

      {visibleReports.length > 0 && (
        <section>
          <h3>
            {view === "class"
              ? `Class ${selectedClass} - All Teachers' Reports`
              : view === "student"
                ? "Selected Student - All Subject Reports"
                : "Selected Teacher - Submitted Reports"}
          </h3>

          {visibleReports.map((report) => (
            <div key={report.id}>
              <div style={panelStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <div>
                    <b>{report.studentName}</b>
                    <p className="muted" style={{ margin: "4px 0" }}>
                      {report.class} · {report.subject} · {report.year}
                    </p>
                    <p style={{ margin: "4px 0" }}>
                      Teacher: <b>{report.teacherName}</b>
                    </p>
                    <p style={{ margin: "4px 0" }}>
                      Grade: <b>{report.grade}</b>
                    </p>
                  </div>

                  <div>
                    {report.managerViewedAt ? (
                      <span className="muted">Already viewed</span>
                    ) : (
                      <span className="muted">Not viewed yet</span>
                    )}
                    <div style={{ marginTop: 10 }}>
                      <button
                        className="btn"
                        type="button"
                        onClick={() => openReport(report)}
                      >
                        Open Report
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {report.managerViewedAt && (
                <ReportDetails report={report} />
              )}
            </div>
          ))}
        </section>
      )}

      {view !== "student" || selectedStudent ? (
        visibleReports.length === 0 && (view !== "teacher" || selectedTeacher) ? (
          <section className="card" style={{ padding: 16 }}>
            No progress reports have been submitted for this selection yet.
          </section>
        ) : null
      ) : null}
      </>}
    </div>
  );
}