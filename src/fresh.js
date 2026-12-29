// Naya start: har browser me purana school data sirf EK baar saaf hota hai.
// Ye index.js ki sab se PEHLI import honi chahiye.
const VERSION = "fresh-1";
if (localStorage.getItem("app_version") !== VERSION) {
  Object.keys(localStorage)
    .filter((k) => /^(school_|teacher2_|sync_)/.test(k) || k === "pending_exam" || k === "backup_before_sync")
    .forEach((k) => localStorage.removeItem(k));
  localStorage.setItem("app_version", VERSION);
}
