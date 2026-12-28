export const DEFAULT_PATTERN = [
  { name: "A", title: "MCQs", give: 15, attempt: 15, marks: 1 },
  { name: "B", title: "Short questions", give: 6, attempt: 5, marks: 10 },
  { name: "C", title: "Long questions", give: 9, attempt: 7, marks: 5 },
];
export const loadPattern = () => { try { return JSON.parse(localStorage.getItem("school_pattern")) || DEFAULT_PATTERN; } catch { return DEFAULT_PATTERN; } };
export const savePattern = (p) => localStorage.setItem("school_pattern", JSON.stringify(p));
// Choice wale paper me total = jitne karne hain x marks
export const maxOf = (p) => (p.sections
  ? p.sections.reduce((a, s) => a + s.attempt * s.marks, 0)
  : (p.questions || []).reduce((a, q) => a + Number(q.marks || 0), 0));
