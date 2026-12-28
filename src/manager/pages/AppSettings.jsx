import { useState } from "react";
import Card from "../../teacher/components/Card";

export default function AppSettings() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "light");
  const pick = (t) => {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch { /* ignore */ }
    setTheme(t);
  };
  return <Card title="Theme">
    <div className="row">{[["light", "☀️ Light mode"], ["dark", "🌙 Dark mode"]].map(([v, label]) => (
      <button key={v} className={theme === v ? "btn" : "btn outline"} aria-pressed={theme === v} onClick={() => pick(v)}>{label}</button>
    ))}</div>
  </Card>;
}
