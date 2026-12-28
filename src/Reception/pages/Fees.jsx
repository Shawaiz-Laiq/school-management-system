
import { useState } from "react";
import Card from "../../teacher/components/Card";
import { today, fmt, allStudents, studentByKey } from "../../teacher/components/utils";
import { FEE, SCHOOL } from "../../teacher/data/demo";
import { Tabs, Table, PrintButton, classList, usePayments } from "../components/shared";
import { getFeeAmount } from "../components/feeUtils";

function Receipt({ p }) {
  const s = studentByKey(p.key) || {};

  return (
    <Card title={`${SCHOOL}: Fee receipt`}>
      <Table
        head={["Item", "Detail"]}
        rows={[
          ["Receipt no.", p.id],
          ["Student", s.name],
          ["Class", s.cls],
          ["Father", s.father],
          ["Fee", p.type],
          ["For month", p.month],
          ["Original fee", `Rs. ${(p.baseAmount ?? p.amount).toLocaleString()}`],
          ["Discount", `Rs. ${(p.discount || 0).toLocaleString()}`],
          ["Amount paid", `Rs. ${p.amount.toLocaleString()}`],
          ["Method", p.method],
          ["Collected by", p.by || "-"],
          ["Paid on", fmt(p.date)],
        ]}
      />
      <PrintButton label="Print receipt" />
    </Card>
  );
}

export function SubmitFee({ params = {}, canDiscount }) {
  const [discount, setDiscount] = useState("");
  const [payments, add] = usePayments();

  const first = studentByKey(params.key);
  const [cls, setCls] = useState(first?.cls || classList()[0]);

  const [f, setF] = useState({
    key: params.key || "",
    type: params.type || "Tuition",
    month: params.month || today().slice(0, 7),
    method: "Cash",
  });

  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");

  const selectedStudent = studentByKey(f.key);
  const baseFee = getFeeAmount(selectedStudent, f.type);

  const set = (e) => {
    setF({ ...f, [e.target.name]: e.target.value });
    setError("");
    setReceipt(null);
  };

  const select = (name, label, options) => (
    <label>
      {label}
      <select
        name={name}
        required
        value={f[name]}
        onChange={set}
      >
        {options.map(([v, t]) => (
          <option key={v} value={v}>{t}</option>
        ))}
      </select>
    </label>
  );

  const submit = (e) => {
    e.preventDefault();

    if (!f.key) {
      return setError("Please select a student.");
    }

    const old = payments.find(
      (p) =>
        p.key === f.key &&
        p.type === f.type &&
        p.month === f.month
    );

    if (old) {
      setReceipt(old);
      return setError("Already paid. The old receipt is shown.");
    }

    const discountAmount = canDiscount
      ? Number(discount || 0)
      : 0;

    if (
      !Number.isFinite(discountAmount) ||
      discountAmount < 0 ||
      discountAmount > baseFee
    ) {
      return setError(`Discount must be from 0 to ${baseFee}.`);
    }

    const p = {
      ...f,
      id: Date.now(),
      baseAmount: baseFee,
      amount: baseFee - discountAmount,
      discount: discountAmount,
      date: today(),
    };

    add(p);
    setReceipt(p);
    setF({ ...f, key: "" });
    setDiscount("");
    setError("");
  };

  return (
    <>
      <Card title="Submit fee">
        <Tabs
          items={classList()}
          value={cls}
          onChange={(c) => {
            setCls(c);
            setF({ ...f, key: "" });
            setReceipt(null);
            setError("");
          }}
        />

        <form onSubmit={submit}>
          {select(
            "key",
            "Student",
            [
              ["", "Select student (fee pending)"],
              ...allStudents()
                .filter((s) => s.cls === cls && !s.deleted && !payments.some((p) => p.key === s.key && p.type === f.type && p.month === f.month))
                .map((s) => [s.key, `${s.roll}. ${s.name}`]),
            ]
          )}

          {select(
            "type",
            "Fee",
            Object.keys(FEE).map((k) => [
              k,
              `${k}, Rs. ${getFeeAmount(selectedStudent, k).toLocaleString()}`,
            ])
          )}

          <label>
            For month
            <input
              type="month"
              name="month"
              required
              value={f.month}
              onChange={set}
            />
          </label>

          {select(
            "method",
            "Method",
            ["Cash", "Bank", "Online"].map((m) => [m, m])
          )}

          {canDiscount && (
            <label>
              Discount in Rs. (Manager only)
              <input
                type="number"
                min="0"
                max={baseFee}
                value={discount}
                onChange={(e) => {
                  setDiscount(e.target.value);
                  setError("");
                }}
              />
            </label>
          )}

          <p className="notice">
            Original fee: Rs. {baseFee.toLocaleString()}
            <br />
            Discount: Rs. {(canDiscount ? Number(discount || 0) : 0).toLocaleString()}
            <br />
            To pay: Rs. {Math.max(
              0,
              baseFee - (canDiscount ? Number(discount || 0) : 0)
            ).toLocaleString()}
          </p>

          <button className="btn">Submit fee</button>

          {error && (
            <p className="error" role="alert">{error}</p>
          )}
        </form>
      </Card>

      {receipt && <Receipt key={receipt.id} p={receipt} />}
    </>
  );
}

export function FeeRecords({ go }) {
  const [payments] = usePayments();

  const [cls, setCls] = useState("All");
  const [type, setType] = useState("Tuition");
  const [month, setMonth] = useState(today().slice(0, 7));
  const [show, setShow] = useState("All");
  const [receipt, setReceipt] = useState(null);

  const rows = allStudents()
    .filter((s) => cls === "All" || s.cls === cls)
    .map((s) => ({
      s,
      p: payments.find(
        (p) =>
          p.key === s.key &&
          p.type === type &&
          p.month === month
      ),
    }));

  const paid = rows.filter((r) => r.p);

  const lists = {
    All: rows,
    Paid: paid,
    "Not paid": rows.filter((r) => !r.p),
    Online: paid.filter((r) => r.p.method === "Online"),
  };

  return (
    <>
      <Card title={`${type} fee, ${month}, ${cls === "All" ? "all classes" : `class ${cls}`} (${show})`}>
        <Tabs
          items={["All", ...classList()]}
          value={cls}
          onChange={setCls}
        />

        <Tabs
          items={Object.keys(FEE)}
          value={type}
          onChange={setType}
        />

        <label>
          Month
          <input
            type="month"
            value={month}
            onChange={(e) => e.target.value && setMonth(e.target.value)}
          />
        </label>

        <p className="notice">
          Paid {paid.length},
          Not paid {lists["Not paid"].length},
          Online {lists.Online.length},
          Received Rs. {paid.reduce((a, r) => a + r.p.amount, 0).toLocaleString()}
        </p>

        <Tabs
          items={Object.keys(lists)}
          value={show}
          onChange={setShow}
        />

        <PrintButton label="Print list" />

        <Table
          head={[
            "Student",
            "Class",
            "Father",
            "Phone",
            "Status",
            "Method",
            "Paid on",
            "By",
            "",
          ]}
          rows={lists[show].map(({ s, p }) => [
            <button
              className="link"
              onClick={() => go("Students", { key: s.key })}
            >
              {s.name}
            </button>,
            s.cls,
            s.father,
            s.phone,
            <span className={p ? "tag ok" : "tag"}>
              {p ? "Paid" : "Not paid"}
            </span>,
            p?.method || "-",
            p ? fmt(p.date) : "-",
            p?.by || "-",
            p ? (
              <button
                className="btn outline sm"
                onClick={() => setReceipt(p)}
              >
                Receipt
              </button>
            ) : (
              <button
                className="btn sm"
                onClick={() => go("Submit Fee", { key: s.key, type, month })}
              >
                Submit fee
              </button>
            ),
          ])}
        />
      </Card>

      {receipt && <Receipt key={receipt.id} p={receipt} />}
    </>
  );
}
