
import { useState, useEffect, useRef, Fragment } from "react";
import Card from "../components/Card";
import { studentsOf, today } from "../components/utils";
import { openTypes, Closed } from "../components/ExamControl";

export default function CheckPaper({ ctx }) {
  const { teacher, papers, marks, setMarks, params, go, setPapers } = ctx;

  const mine = papers.filter((p) => p.teacherId === teacher.id);

  const [open_, setOpen_] = useState(openTypes);
  const [type, setType] = useState(() => {
    const available = openTypes();
    const requested = mine.find(
      (p) => String(p.id) === String(params.paperId)
    );
    return available.includes(requested?.type || "Monthly Test")
      ? requested?.type || "Monthly Test"
      : available[0] || "";
  });

  const pending = mine.filter(
    (p) =>
      !p.submitted &&
      open_.includes(p.type || "Monthly Test") &&
      (p.type || "Monthly Test") === type
  );

  const [pid, setPid] = useState(
    String(params.paperId || "")
  );

  const [sel, setSel] = useState(null);
  const [draft, setDraft] = useState([]);
  const [err, setErr] = useState("");
  const [ask, setAsk] = useState(false);
  const [doneMsg, setDoneMsg] = useState("");

  const ref = useRef(null);

  // Manager ki latest settings
  useEffect(() => {
    const check = () => {
      const latest = openTypes();

      setOpen_(latest);
      setType((old) =>
        latest.includes(old) ? old : latest[0] || ""
      );
    };

    check();
    window.addEventListener("focus", check);

    return () => window.removeEventListener("focus", check);
  }, []);

// Selected type change hone par first paper select
const openKey = open_.join(",");
const pendingIds = pending.map((p) => String(p.id)).join(",");
const selectedPaperExists = pending.some(
  (p) => String(p.id) === pid
);

useEffect(() => {
  if (!selectedPaperExists) {
    setPid(pendingIds.split(",")[0] || "");
    setSel(null);
  }
}, [type, openKey, pendingIds, pid, selectedPaperExists]);

  useEffect(() => {
    ref.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  }, [sel]);

  const paper =
    pending.find((p) => String(p.id) === pid) || pending[0];

  if (!open_.length) {
    return <Closed title="Check Paper" />;
  }

  if (!paper) {
    return (
      <Card title="Check Paper">

        {doneMsg && <p className="notice">{doneMsg}</p>}

        <p>
          {mine.length
            ? `No ${type} papers are waiting to be checked.`
            : "Create a paper first, then come back here."}
        </p>

        <button
          className="btn"
          onClick={() => go("Create Paper")}
        >
          Create paper
        </button>

      </Card>
    );
  }

  const students = studentsOf(paper.cls);

  const sum = paper.questions.reduce(
    (a, q) => a + q.marks,
    0
  );

  const rec = (s) => marks[`${paper.id}|${s.key}`];

  const total = (r) =>
    r ? r.m.reduce((a, v) => a + v, 0) : 0;

  const openStudent = (s) => {
    setSel(s);
    setErr("");

    setDraft(
      rec(s)?.m.map(String) ||
      paper.questions.map(() => "")
    );
  };

  const submit = (next) => {
    if (
      draft.some(
        (v, i) =>
          v === "" ||
          Number(v) < 0 ||
          Number(v) > paper.questions[i].marks
      )
    ) {
      return setErr(
        "Enter a number for every question. It cannot be above the question marks."
      );
    }

    setMarks({
      ...marks,
      [`${paper.id}|${sel.key}`]: {
        m: draft.map(Number),
        done: true
      }
    });

    const n =
      students[students.findIndex((s) => s.key === sel.key) + 1];

    next && n ? openStudent(n) : setSel(null);
  };

  const left = students.filter((s) => !rec(s)).length;

  const finish = () => {
    setPapers(
      papers.map((p) =>
        p.id === paper.id
          ? {
              ...p,
              submitted: true,
              submittedAt: today()
            }
          : p
      )
    );

    setDoneMsg(
      `"${paper.title}" (class ${paper.cls}) is submitted.`
    );

    setAsk(false);
    setSel(null);
    setPid("");
  };

  const last =
    sel &&
    students[students.length - 1]?.key === sel.key;

  return (
    <>

      <Card title="Check Paper">

        {/* TOP: Manager Open Test / Exam */}
        <div className="item">
          <b>Manager has opened:</b>

          <div className="seg">
            {open_.map((t) => (
              <button
                type="button"
                key={t}
                aria-pressed={type === t}
                onClick={() => {
                  setType(t);
                  setSel(null);
                  setErr("");
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <p className="muted">
            Selected: <b>{type}</b>
          </p>
        </div>

        <label>
          Select {type} paper

          <select
            value={paper.id}
            onChange={(e) => {
              setPid(e.target.value);
              setSel(null);
              setErr("");
            }}
          >
            {pending.map((p) => (
              <option key={p.id} value={p.id}>
                {p.cls}, {p.subject}, {p.title}
              </option>
            ))}
          </select>
        </label>

        {doneMsg && (
          <p className="notice" role="status">{doneMsg}</p>
        )}

        <p className="notice">
          {students.filter((s) => rec(s)).length} of{" "}
          {students.length} students checked. Out of {sum} marks.
        </p>

      </Card>

      <Card title={`Class ${paper.cls} students`}>

        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Roll</th>
                <th>Name</th>
                <th>Marks</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>

            <tbody>
              {students.map((s) => {
                const r = rec(s);
                const on = sel?.key === s.key;

                return (
                  <Fragment key={s.key}>

                    <tr className={on ? "sel" : ""}>
                      <td>{s.roll}</td>
                      <td>{s.name}</td>

                      <td>
                        {r
                          ? `${total(r)} / ${sum} (${Math.round(
                              (total(r) / sum) * 100
                            )}%)`
                          : "-"}
                      </td>

                      <td>
                        <span className={r ? "tag ok" : "tag"}>
                          {r ? "Submitted" : "Not checked"}
                        </span>
                      </td>

                      <td>
                        <button
                          className="btn outline sm"
                          onClick={() =>
                            on ? setSel(null) : openStudent(s)
                          }
                        >
                          {on
                            ? "Close"
                            : r
                              ? "Edit marks"
                              : "Enter marks"}
                        </button>
                      </td>
                    </tr>

                    {on && (
                      <tr ref={ref} className="sel">
                        <td colSpan="5">

                          <div className="editor">

                            {paper.questions.map((q, i) => (
                              <label key={i}>
                                {q.text} (out of {q.marks})

                                <input
                                  className="mark"
                                  type="number"
                                  min="0"
                                  max={q.marks}
                                  autoFocus={i === 0}
                                  value={draft[i]}
                                  onChange={(e) =>
                                    setDraft(
                                      draft.map((v, n) =>
                                        n === i
                                          ? e.target.value
                                          : v
                                      )
                                    )
                                  }
                                />
                              </label>
                            ))}

                            <p className="notice">
                              Total:{" "}
                              {draft.reduce(
                                (a, v) => a + Number(v || 0),
                                0
                              )} / {sum}
                            </p>

                            {err && (
                              <p className="error" role="alert">
                                {err}
                              </p>
                            )}

                            <div className="row">

                              <button
                                className="btn sm"
                                onClick={() => submit(true)}
                              >
                                {last
                                  ? "Submit"
                                  : "Submit and next student"}
                              </button>

                              {!last && (
                                <button
                                  className="btn outline sm"
                                  onClick={() => submit(false)}
                                >
                                  Submit only
                                </button>
                              )}

                              <button
                                className="btn outline sm"
                                onClick={() => setSel(null)}
                              >
                                Cancel
                              </button>

                            </div>
                          </div>

                        </td>
                      </tr>
                    )}

                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

      </Card>

      <Card title="Finish">

        <p className="muted">
          When every student is checked, submit the paper.
          It will leave your list.
        </p>

        {left > 0 && (
          <p className="muted">
            {left} student(s) are not checked yet.
          </p>
        )}

        <button
          className="btn"
          disabled={left > 0}
          onClick={() => setAsk(true)}
        >
          Submit paper
        </button>

        {ask && (
          <div className="warn" role="alertdialog">

            Submit "{paper.title}" for class {paper.cls}?
            After this you cannot edit marks. To change anything
            later, contact Reception or the Manager.

            <div className="row">
              <button className="btn sm" onClick={finish}>
                Yes, submit
              </button>

              <button
                className="btn outline sm"
                onClick={() => setAsk(false)}
              >
                No
              </button>
            </div>

          </div>
        )}

      </Card>

    </>
  );
}
