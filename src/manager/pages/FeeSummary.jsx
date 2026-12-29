import { useState } from "react";
import Card from "../../teacher/components/Card";
import { FEE, CLASSES } from "../../teacher/data/demo";
import { allStudents, useStored, today } from "../../teacher/components/utils";
import { Table, usePayments, YEAR } from "../../Reception/components/shared";
import { getFeeAmount } from "../../Reception/components/feeUtils";

const rs = (n) => `Rs. ${n.toLocaleString()}`;
// Fee ka hisaab is mahine se; saal badalne par baqi fee ghayab nahi hoti
const FEE_START = "2026-01";
const feeMonths = (until) => {
  const out = [];
  let [y, m] = FEE_START.split("-").map(Number);
  for (let ym = FEE_START; ym <= until; ym = `${y}-${String(m).padStart(2, "0")}`) {
    out.push(ym);
    if (m === 12) { y += 1; m = 1; } else m += 1;
  }
  return out;
};
// Discount sirf Tuition fee par, un mahino par jo abhi jama nahi hue
const off = (d) => (!d ? 0 : d.kind === "percent" ? Math.round((FEE.Tuition * d.value) / 100) : Math.min(FEE.Tuition, Number(d.value)));
export const discountText = (d) => (d.kind === "percent" ? `${d.value}% (${rs(off(d))} per month)` : `${rs(off(d))} per month`);

// Ek student ki fee: jama, baqi (Tuition + Lab, is mahine tak) aur discount
export const studentFee = (payments, discounts, s) => {
  const month = today().slice(0, 7);
  const mine = payments.filter((p) => p.key === s.key && p.month >= FEE_START);
  const d0 = discounts[s.key], tuition = getFeeAmount(s, "Tuition");
  const cut = !d0 ? 0 : Math.min(tuition, d0.kind === "percent" ? Math.round((tuition * d0.value) / 100) : Number(d0.value));
  let left = 0, disc = 0;
  const due = [];
  feeMonths(month).filter((m) => m >= (s.admitted || "").slice(0, 7)).forEach((m) => ["Tuition", "Lab"].forEach((t) => {
    if (mine.some((p) => p.month === m && p.type === t)) return;
    const d = t === "Tuition" ? cut : 0;
    const amount = getFeeAmount(s, t) - d;
    left += amount; disc += d;
    due.push({ month: m, type: t, amount });
  }));
  return { paid: mine.filter((p) => p.month.startsWith(YEAR)).reduce((a, p) => a + p.amount, 0), left, disc, due };
};

function useFees() {
  const [payments] = usePayments();
  const [discounts, setDiscounts] = useStored("discounts", {});
  const students = allStudents().filter((s) => !s.deleted);
  const rows = students.map((s) => ({ s, ...studentFee(payments, discounts, s) }));
  return { rows, students, discounts, setDiscounts };
}
const sum = (list, k) => list.reduce((a, r) => a + r[k], 0);

function Totals({ rows, onClick }) {
  const Tag = onClick ? "button" : "div";
  const items = [["Fee collected", rs(sum(rows, "paid"))], ["Fee remaining", rs(sum(rows, "left"))], ["Discount given", rs(sum(rows, "disc"))], ["Students with dues", `${rows.filter((r) => r.left > 0).length} of ${rows.length}`]];
  return <div className="sum">{items.map(([k, v]) => <Tag key={k} className="stat" style={{ cursor: onClick ? "pointer" : "default" }} onClick={onClick}><span>{k}</span><b>{v}</b></Tag>)}</div>;
}

// Dashboard: sirf chhote totals
export function FeeTotals({ go }) {
  const { rows } = useFees();
  return <Card title={`Fees ${YEAR}`}><Totals rows={rows} onClick={() => go("Fee Summary")} /><p className="muted" style={{ marginTop: 8 }}>Click a box to open Fee Summary.</p></Card>;
}

// Class wise chart: jama (hara) aur baqi (orange)
function ClassBars({ rows }) {
  const parts = CLASSES.map((c) => { const r = rows.filter((x) => x.s.cls === c); return { c, p: sum(r, "paid"), l: sum(r, "left") }; });
  const max = Math.max(1, ...parts.map((x) => x.p + x.l));
  return <>
    <div className="legend"><span><i style={{ background: "#12b76a" }} />Collected</span><span><i style={{ background: "#ff6a1a" }} />Remaining</span></div>
    <div className="bars">{parts.map((x) => <div className="bcol" key={x.c}>
      <div className="bstack" title={`${x.c}: collected ${rs(x.p)}, remaining ${rs(x.l)}`}>
        <i style={{ height: `${(x.l / max) * 100}%`, background: "linear-gradient(#ff6a1a,#ff3d71)" }} />
        <i style={{ height: `${(x.p / max) * 100}%`, background: "linear-gradient(#0ea5e9,#12b76a)" }} />
      </div><span>{x.c}</span></div>)}</div>
  </>;
}

// Fees > Fee Summary: totals, class wise table, sab se zyada baqi
export function FeeSummary({ go }) {
  const { rows } = useFees();
  const owing = rows.filter((r) => r.left > 0).sort((a, b) => b.left - a.left);
  return <>
    <Card title={`Fees ${YEAR}`}>
      <Totals rows={rows} />
      <p className="muted" style={{ marginTop: 8 }}>Remaining means unpaid Tuition and Lab fee up to this month, after discount.</p>
      <ClassBars rows={rows} />
      <Table head={["Class", "Students", "Collected", "Remaining", "Discount"]} rows={[...CLASSES.map((c) => {
        const r = rows.filter((x) => x.s.cls === c);
        return [c, r.length, rs(sum(r, "paid")), rs(sum(r, "left")), rs(sum(r, "disc"))];
      }), [<b>Total</b>, rows.length, <b>{rs(sum(rows, "paid"))}</b>, <b>{rs(sum(rows, "left"))}</b>, <b>{rs(sum(rows, "disc"))}</b>]]} />
    </Card>
    <Card title="Highest remaining fee">
      {owing.length === 0 ? <p className="muted">Nobody has dues.</p> : <Table head={["Student", "Class", "Remaining", ""]} rows={owing.slice(0, 10).map((r) => [
        <button className="link" onClick={() => go("Students", { key: r.s.key })}>{r.s.name}</button>, r.s.cls, rs(r.left),
        <button className="btn outline sm" onClick={() => go("Discounts", { key: r.s.key })}>Give discount</button>])} />}
    </Card>
  </>;
}

// Fees > Discounts: discount dena aur list
export function Discounts({ go, params }) {
  const { rows, students, discounts, setDiscounts } = useFees();
  const [f, setF] = useState({ key: params?.key || "", kind: "percent", value: "", reason: "" });
  const [note, setNote] = useState("");
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  const save = (e) => {
    e.preventDefault();
    const v = Number(f.value), max = f.kind === "percent" ? 100 : FEE.Tuition;
    if (v < 1 || v > max) return setNote(`Value must be between 1 and ${max}.`);
    setDiscounts({ ...discounts, [f.key]: { kind: f.kind, value: v, reason: f.reason.trim(), date: today() } });
    setF({ ...f, value: "", reason: "" }); setNote("Discount saved.");
  };
  const remove = (k) => { const rest = { ...discounts }; delete rest[k]; setDiscounts(rest); };
  return <>
    <Card title="Give discount">
      <form onSubmit={save}>
        <label>Student<select name="key" required value={f.key} onChange={set}><option value="">Select student</option>{students.map((s) => <option key={s.key} value={s.key}>{s.name} ({s.cls})</option>)}</select></label>
        <div className="row">
          <label className="grow">Type<select name="kind" value={f.kind} onChange={set}><option value="percent">Percent of tuition</option><option value="amount">Rupees per month</option></select></label>
          <label className="grow">{f.kind === "percent" ? "Percent (1 to 100)" : "Rupees per month"}<input name="value" type="number" required value={f.value} onChange={set} /></label>
        </div>
        <label>Reason<input name="reason" required value={f.reason} onChange={set} /></label>
        <button className="btn">Save discount</button>
        {note && <p className="notice" role="status">{note}</p>}
      </form>
    </Card>
    <Card title={`Discounts given (${Object.keys(discounts).length})`}>
      <p className="notice">Discount in unpaid months: {rs(sum(rows, "disc"))}</p>
      {Object.keys(discounts).length === 0 ? <p className="muted">No discounts yet.</p> : <Table head={["Student", "Class", "Discount", "Reason", "Date", ""]} rows={Object.entries(discounts).map(([k, d]) => {
        const s = students.find((x) => x.key === k);
        return [s ? <button className="link" onClick={() => go("Students", { key: k })}>{s.name}</button> : k, s?.cls, discountText(d), d.reason, d.date,
          <button className="btn outline sm" onClick={() => window.confirm("Remove this discount?") && remove(k)}>Remove</button>];
      })} />}
    </Card>
  </>;
}

// Manager: class-wise aur individual student fee settings
export function FeeStructure() {
  const [classFees, setClassFees] = useStored("feeStructure", {});
  const [studentFees, setStudentFees] = useStored("studentFeeSettings", {});

  const [selectedClass, setSelectedClass] = useState(CLASSES[0] || "");
  const [selectedStudent, setSelectedStudent] = useState("");

  const [classDraft, setClassDraft] = useState(() => ({
    ...FEE,
    ...(classFees[CLASSES[0]] || {}),
  }));

  const [studentDraft, setStudentDraft] = useState({});
  const [message, setMessage] = useState("");

  const students = allStudents().filter(
    (s) => !s.deleted && s.cls === selectedClass
  );

  const feeTypes = ["Tuition", "Admission", "Lab", "Exam"];

  const changeClass = (value) => {
    setSelectedClass(value);
    setSelectedStudent("");
    setClassDraft({
      ...FEE,
      ...(classFees[value] || {}),
    });
    setStudentDraft({});
    setMessage("");
  };

  const changeStudent = (key) => {
    setSelectedStudent(key);
    setStudentDraft(studentFees[key] || {});
    setMessage("");
  };

  const updateClassFee = (type, value) => {
    setClassDraft((old) => ({ ...old, [type]: value }));
  };

  const updateStudentFee = (type, value) => {
    setStudentDraft((old) => ({ ...old, [type]: value }));
  };

  const saveClassFees = (e) => {
    e.preventDefault();

    const updated = {};
    for (const type of feeTypes) {
      const amount = Number(classDraft[type]);
      if (!Number.isFinite(amount) || amount < 0) {
        setMessage(`${type} fee must be zero or greater.`);
        return;
      }
      updated[type] = amount;
    }

    setClassFees({
      ...classFees,
      [selectedClass]: updated,
    });

    setMessage(`Class ${selectedClass} fee structure saved.`);
  };

  const saveStudentFees = (e) => {
    e.preventDefault();

    if (!selectedStudent) {
      setMessage("Please select a student.");
      return;
    }

    const updated = { ...studentDraft };

    for (const type of feeTypes) {
      const value = updated[type];

      if (value === "" || value === undefined) {
        delete updated[type];
        continue;
      }

      const amount = Number(value);
      if (!Number.isFinite(amount) || amount < 0) {
        setMessage(`${type} fee must be zero or greater.`);
        return;
      }

      updated[type] = amount;
    }

    setStudentFees({
      ...studentFees,
      [selectedStudent]: updated,
    });

    setMessage("Individual student fee saved.");
  };

  const selected = allStudents().find(
    (s) => s.key === selectedStudent
  );

  const inputFields = (values, update, individual = false) =>
    feeTypes.map((type) => (
      <label key={type}>
        {type} fee (Rs.)
        <input
          type="number"
          min="0"
          step="1"
          value={values[type] ?? ""}
          placeholder={individual ? "Use class fee" : ""}
          onChange={(e) => update(type, e.target.value)}
        />
      </label>
    ));

  return (
    <>
      <Card title="Class-wise fee structure">
        <p className="muted">
          Set default fees for each class. Individual student settings can
          override these amounts.
        </p>

        <label>
          Select class
          <select
            value={selectedClass}
            onChange={(e) => changeClass(e.target.value)}
          >
            {CLASSES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>

        <form onSubmit={saveClassFees}>
          {inputFields(classDraft, updateClassFee)}
          <button className="btn">Save class fees</button>
        </form>
      </Card>

      <Card title="Individual student fee">
        <p className="muted">
          Set a different fee for one student. Leave a field empty to use
          the selected class fee.
        </p>

        <label>
          Select student
          <select
            value={selectedStudent}
            onChange={(e) => changeStudent(e.target.value)}
          >
            <option value="">Select student</option>
            {students.map((s) => (
              <option key={s.key} value={s.key}>
                {s.name} ({s.roll})
              </option>
            ))}
          </select>
        </label>

        {selected && (
          <>
            <p className="notice">
              {selected.name} — Class {selected.cls}
            </p>

            <form onSubmit={saveStudentFees}>
              {inputFields(studentDraft, updateStudentFee, true)}
              <button className="btn">Save individual fee</button>
            </form>
          </>
        )}

        {!students.length && (
          <p className="muted">No students in this class.</p>
        )}
      </Card>

      {message && <p className="notice" role="status">{message}</p>}
    </>
  );
}
