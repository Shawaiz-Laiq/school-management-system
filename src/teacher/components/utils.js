import { useState, useEffect } from "react";
import { STUDENTS, DAYS, DONE_TODAY, HOLIDAYS, ATTENDANCE_TIME } from "../data/demo";

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem("teacher2_" + key)) ?? initial; } catch { return initial; }
  });
  useEffect(() => { localStorage.setItem("teacher2_" + key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}

export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
export const nowHM = () => new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit" });
export const fmt = (iso) => { if (!iso) return "-"; const [y, m, d] = iso.split("-"); return `${+d}-${+m}-${y.slice(2)}`; };
export const dayName = (iso) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(iso + "T00:00:00").getDay()];
export const monthDays = (ym) => { const [y, m] = ym.split("-").map(Number); return Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`); };
export const monthName = (ym) => new Date(ym + "-01T00:00:00").toLocaleString("en", { month: "long", year: "numeric" });

export const classesOf = (t) => [...new Set([t.classTeacher, ...DAYS.flatMap((d) => (t.tt?.[d] || []).filter(Boolean).map((p) => p.cls))])].filter(Boolean).sort();
export const teachesOf = (t, cls) => [...new Set(DAYS.flatMap((d) => t.tt?.[d] || []).filter((p) => p && p.cls === cls).map((p) => p.subject))];
// Reception ke naye admission bhi teacher ko nazar aate hain
export const allStudents = () => {
  let added = [];
  try { added = JSON.parse(localStorage.getItem("teacher2_students")) || []; } catch { /* empty */ }
  return [...STUDENTS, ...added.map((a, i) => ({ ...a, key: a.bform, name: a.student, roll: 100 + i }))];
};
export const studentsOf = (cls) => allStudents().filter((s) => s.cls === cls && !s.deleted);
export const studentByKey = (k) => allStudents().find((s) => s.key === k);

// Demo history: purani tareekhon ki attendance yahan se banti hai
// nakli history nahi: jo mark nahi hua wo khali rehta hai
export const demoStatus = (key, iso) => (HOLIDAYS.includes(iso) ? "H" : "");
export const statusOf = (att, s, iso) => {
  if (!isManager() && iso < sessionStart()) return "";
  const r = att[`${s.cls}|${iso}`];
  if (r) return r.marks[s.key] || "";
  if (iso > today() || iso < (s.admitted || "")) return "";
  if (iso === today()) return DONE_TODAY.includes(s.cls) ? demoStatus(s.key, iso) : "";
  return demoStatus(s.key, iso);
};
export const dayCounts = (att, cls, iso = today()) => {
  const list = studentsOf(cls), c = { P: 0, A: 0, L: 0 };
  list.forEach((s) => { const v = statusOf(att, s, iso); if (v in c) c[v]++; });
  return { ...c, total: list.length, done: !!att[`${cls}|${iso}`] || DONE_TODAY.includes(cls) };
};
export const attendanceOpen = () => !ATTENDANCE_TIME.enforce || (nowHM() >= ATTENDANCE_TIME.open && nowHM() < ATTENDANCE_TIME.close);
// Naya session: Manager date chunta hai. Us se pehle ka data sirf Manager ko.
export const sessionStart = () => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem("school_session")) || {}; } catch { /* default */ }
  return s.start && today() >= s.start ? s.start : s.prev || "2026-01-01";
};
export const isManager = () => localStorage.getItem("school_role") === "Manager";
export const sessionMonths = () => {
  const from = sessionStart(), out = [];
  let y = Number(from.slice(0, 4)) - (isManager() ? 1 : 0), m = Number(from.slice(5, 7));
  for (let ym = ""; ym < today().slice(0, 7); m === 12 ? (y++, m = 1) : m++) out.push((ym = `${y}-${String(m).padStart(2, "0")}`));
  return out;
};
