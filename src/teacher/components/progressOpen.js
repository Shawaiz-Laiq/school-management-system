import { TEACHERS } from "../data/demo";

// Manager ne progress report kis ke liye ON ki hai
const KEY = "school_progressopen";
export const loadOpen = () => {
  try { return { all: false, teachers: {}, students: {}, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { all: false, teachers: {}, students: {} }; }
};
export const saveOpen = (value) => localStorage.setItem(KEY, JSON.stringify(value));
export const canReport = (open, teacherId, studentKey) =>
  !!(open.all || open.teachers[teacherId] || open.students[studentKey]);
export const liveTeachers = () => TEACHERS.filter((t) => !t.deleted);
