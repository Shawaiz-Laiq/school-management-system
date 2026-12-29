import { useState } from "react";
// Sirf DEMO server ke IDs yahan likhein (nakli data). Asli school ke password ya key kabhi nahi.
const SHOW_DEMO = true; // false karne se box aur button chhup jate hain
const ADMIN_KEY = "change-this-secret"; // sirf demo server wali key

export function GetKey() {
  const [show, setShow] = useState(false);
  if (!SHOW_DEMO) return null;
  return (
    <div style={{ margin: "8px 0" }}>
      <button type="button" className="btn outline sm" onClick={() => setShow(!show)}>Get key</button>
      {show && <span style={{ marginLeft: 8 }}>Admin key: <code>{ADMIN_KEY}</code></span>}
    </div>
  );
}

const DEMO = {
  manager: { ID: "M-001", Password: "manager123" },
  reception: { ID: "R-001", Password: "reception123" },
  teacher: { ID: "T-101", Password: "teacher123" },
};

export default function DemoBox({ role }) {
  const rows = Object.entries(DEMO[role] || {}).filter(([, v]) => v);
  if (!SHOW_DEMO || !rows.length) return null;
  return (
    <div className="muted" style={{ marginTop: 12 }}>
      <b>Demo login</b>
      {rows.map(([k, v]) => <div key={k}>{k}: <code>{v}</code></div>)}
    </div>
  );
}
