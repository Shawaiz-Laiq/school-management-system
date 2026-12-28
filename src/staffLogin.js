// Login server par check hota hai
import { startSync } from "./schoolSync";

export default async function staffLogin(role, id, password) {
  let res;
  try {
    res = await fetch("https://schoolsyetem.vercel.app/api/staff/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role, id, password }) });
  } catch {
    throw new Error("Could not reach the server. Check your internet.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
  await startSync(data.token, role);
}
