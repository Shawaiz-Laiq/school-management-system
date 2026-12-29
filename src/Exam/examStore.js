import { useState, useEffect } from "react";
import { HELP, MESSAGES, TEACHERS } from "../teacher/data/demo";
import { allStudents, today, nowHM, fmt, dayName } from "../teacher/components/utils";

// Online exam ka data (Manager, Teacher, Reception aur Student sab yahi se parhte hain)
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const getExams = () => read("school_online", []);
export const getSubs = () => read("school_onlinesub", []);
export const saveSub = (s) => localStorage.setItem("school_onlinesub", JSON.stringify([...getSubs(), s]));

export function useShared(key, initial) {
  const [v, setV] = useState(() => read(key, initial));
  useEffect(() => {
    const f = (e) => { if (e.key === key) setV(read(key, initial)); };
    window.addEventListener("storage", f);
    return () => window.removeEventListener("storage", f);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (next) => {
    const val = typeof next === "function" ? next(read(key, initial)) : next;
    localStorage.setItem(key, JSON.stringify(val)); setV(val);
  };
  return [v, set];
}
export const useExams = () => useShared("school_online", []);
export const useSubs = () => useShared("school_onlinesub", []);

// waiting: Manager ne banaya, teacher ke intezar mein. review: teacher ne bhej diya. live: Manager ne OK kiya
export const STATUS = { waiting: "Waiting for teacher", review: "Waiting for manager", live: "Live" };
export const totalMarks = (e) => (e.questions?.length ? e.questions.reduce((a, q) => a + Number(q.marks), 0) : e.mcqCount * e.mcqMarks + e.qCount * e.qMarks);

const mins = (hm) => +hm.slice(0, 2) * 60 + +hm.slice(3, 5);
export const endHM = (e) => { const t = mins(e.start) + Number(e.minutes); return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };
const nowSec = () => { const [h, m, s] = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi" }).split(":").map(Number); return h * 3600 + m * 60 + s; };
export const secondsLeft = (e) => (mins(e.start) + Number(e.minutes)) * 60 - nowSec();
export const startsIn = (e) => mins(e.start) * 60 - nowSec();

// ID aur password (admit card par chhapte hain). Password har exam aur har student ka alag hai.
export const studentExamId = (s) => s.gr || s.key;
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const examPassword = (examId, studentKey, salt = "") => {
  let h = 2166136261;
  for (const c of `${examId}|${studentKey}|school${salt}`) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  let out = "";
  for (let i = 0; i < 6; i++) { out += ALPHA[h % 31]; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; }
  return out;
};

// Student login: password sirf usi exam ka paper kholta hai jis ka woh hai
export function checkLogin(id, pw) {
  const s = allStudents().find((x) => !x.deleted && studentExamId(x).toLowerCase() === id.trim().toLowerCase());
  const p = pw.trim().toUpperCase();
  if (!s || !p) return { error: "Wrong ID or password." };
  const exam = getExams().find((e) => e.status === "live" && e.cls === s.cls && examPassword(e.id, s.key, e.salt) === p);
  if (!exam) return { error: "Wrong ID or password." };
  if (getSubs().some((x) => x.examId === exam.id && x.studentKey === s.key)) return { error: `You have already submitted the ${exam.subject} paper.` };
  const t = today();
  if (exam.date > t) return { error: `This password is for ${exam.subject} on ${fmt(exam.date)} (${dayName(exam.date)}), not today.` };
  if (exam.date < t) return { error: `The ${exam.subject} exam was on ${fmt(exam.date)}. It is closed.` };
  if (startsIn(exam) > 0) return { error: `The ${exam.subject} exam starts at ${exam.start}. Please login then.` };
  const left = secondsLeft(exam);
  if (left <= 0) return { error: `The ${exam.subject} exam time is over (${exam.start} to ${endHM(exam)}).` };
  return { exam, student: s, seconds: Math.min(left, exam.minutes * 60) };
}

// Teacher ko message (uske Messages inbox mein)
export function notifyTeacher(teacherId, subject, body) {
  const t = TEACHERS.find((x) => x.id === teacherId);
  if (!t) return;
  localStorage.setItem("teacher2_messages", JSON.stringify([...read("teacher2_messages", MESSAGES), { id: Date.now(), t: teacherId, folder: "inbox", from: "Manager", to: t.name, subject, body, date: today(), time: nowHM(), read: false }]));
}

// Student ka likha hua answer dikhane se pehle saaf karo (script wagera hata do)
const OK = new Set(["B", "I", "U", "STRONG", "EM", "UL", "OL", "LI", "BR", "DIV", "P", "SPAN", "FONT"]);
const STYLE = /^\s*(font-size|font-family|font-weight|font-style|text-decoration|text-align)\s*:\s*[\w\s,'"%.-]+$/i;
export const clean = (html) => {
  const doc = new DOMParser().parseFromString(`<div>${html || ""}</div>`, "text/html");
  const walk = (node) => [...node.children].forEach((el) => {
    if (!OK.has(el.tagName)) { el.replaceWith(document.createTextNode(el.textContent)); return; }
    const style = (el.getAttribute("style") || "").split(";").filter((r) => STYLE.test(r)).join(";");
    const dir = el.getAttribute("dir");
    [...el.attributes].forEach((a) => el.removeAttribute(a.name));
    if (dir === "rtl" || dir === "ltr") el.setAttribute("dir", dir);
    if (style) el.setAttribute("style", style);
    walk(el);
  });
  walk(doc.body.firstChild);
  return doc.body.firstChild.innerHTML;
};

HELP["Online Exam"] = ["Online Exam", "To make: the Manager gives you the class, subject, time and how many MCQs and questions. Write them and press Send to manager.", "After the Manager says OK, the exam goes live for the students.", "Answers: see the MCQ result and give marks for the written answers."];
