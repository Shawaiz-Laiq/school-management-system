import { useState, useEffect } from "react";
import "../theme.css";

const get = () => {
  try { return localStorage.getItem("theme") || (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"); } catch { return "light"; }
};
const apply = (t) => { document.documentElement.dataset.theme = t; };
apply(get()); // page khulte hi theme lag jati hai

export default function ThemeToggle() {
  const [t, setT] = useState(get);
  useEffect(() => { apply(t); try { localStorage.setItem("theme", t); } catch { /* ignore */ } }, [t]);
  const next = t === "dark" ? "light" : "dark";
  return <button className="theme-fab" aria-label={`Switch to ${next} mode`} title={`${next} mode`} onClick={() => setT(next)}>{t === "dark" ? "☀️" : "🌙"}</button>;
}
