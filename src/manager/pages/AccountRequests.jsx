import { useState } from "react";
import Card from "../../teacher/components/Card";
import { allStudents } from "../../teacher/components/utils";

const API = "https://schoolsyetem.vercel.app/api";
const digits = (v) => String(v || "").replace(/\D/g, "");

const mail = (r, pid, tempPassword) => {
  let text;
  if (r.type === "password") {
    text = `Your login details are ready.\nParent ID: ${pid.toUpperCase()}\n` +
      (tempPassword ? `Password: ${tempPassword}` : "Password: the new password you wrote in your request.");
  } else {
    const who = r.target === "student" ? `The details of ${r.students}` : "Your details";
    text = `${who} have been changed:\n\n` + r.changes.map((c) => `- ${c.field}: ${c.old ? `${c.old} -> ` : ""}${c.new}`).join("\n");
  }
  return `mailto:${r.email}?subject=${encodeURIComponent("School parent account")}&body=${encodeURIComponent(`Dear ${r.parentName || "Parent"},\n\n${text}\n\nSchool Manager`)}`;
};

export default function AccountRequests() {
  const [key, setKey] = useState("");
  const [list, setList] = useState([]);
  const [pids, setPids] = useState({});
  const [links, setLinks] = useState({});
  const [note, setNote] = useState("");

  const call = async (path, body) => {
    const res = await fetch(`${API}/admin/${path}`, { method: body ? "PATCH" : "GET", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);
    return data;
  };

  // CNIC se school record dhoondo, phir us bache ka Parent ID
  const load = async () => {
    const [rows, logins] = await Promise.all([call("account-requests"), call("parent-logins")]);
    const students = allStudents().filter((s) => !s.deleted);
    const full = await Promise.all(rows.map(async (r) => {
      if (r.type !== "password" || r.status !== "Pending") return r;
      const kids = students.filter((s) => digits(s.cnic) === r.cnic);
      let parent;
      for (const k of kids) {
        const [linked] = await call(`students?${new URLSearchParams({ schoolKey: k.key })}`);
        parent = linked && logins.find((p) => p._id === linked.parent);
        if (parent) break;
      }
      return { ...r, kids, found: parent?.loginId };
    }));
    setList(full);
    setNote(rows.length ? "" : "No requests.");
  };
  const show = (e) => { e.preventDefault(); setNote("Please wait..."); load().catch((err) => setNote(err.message)); };

  const close = async (r, status, pid) => {
    const ask = r.type === "password"
      ? `Have you confirmed by phone that this is really the parent? Change password of ${pid?.toUpperCase()}?`
      : "Have you made these changes in the school record?";
    if (status === "Done" && !window.confirm(ask)) return;
    try {
      const data = await call(`account-requests/${r._id}`, { status, pid });
      if (status === "Done") {
        const link = mail(r, data.pid || "", data.tempPassword);
        setLinks((l) => ({ ...l, [r._id]: link }));
        window.location.href = link; // mail app khulti hai, Manager Send dabaye
      }
      await load();
    } catch (err) { setNote(err.message); }
  };

  return (
    <Card title="Password and details requests">
      <form onSubmit={show}>
        <label>Admin key<input type="password" required value={key} onChange={(e) => setKey(e.target.value)} /></label>
        <button className="btn">Show</button>
      </form>
      {note && <p className="notice" role="status">{note}</p>}
      {list.map((r) => {
        const password = r.type === "password";
        const pid = pids[r._id] ?? r.found ?? "";
        const pending = r.status === "Pending";
        return (
          <div key={r._id} style={{ borderTop: "1px solid #8884", padding: "12px 0", overflowWrap: "anywhere" }}>
            <b>{password ? "Get / Change ID and Password" : `Change ${r.target} details`}</b> ({r.status})
            <p>Parent: {r.parentName || "-"}<br />Students: {r.students || "-"}<br />Email: {r.email}<br />
              {password ? <>CNIC: {r.cnic}<br />Parent ID written: {r.pid || "not given"}</> : <>Parent ID: {r.pid}</>}</p>

            {password && pending && <>
              {r.kids?.length
                ? <p className="muted">School record: {r.kids[0].father}, phone {r.kids[0].phone || "-"}, email {r.kids[0].email || "-"}, children: {r.kids.map((k) => `${k.name} (${k.cls})`).join(", ")}</p>
                : <p className="notice">This CNIC is not in the school record. Check before you do anything.</p>}
              <label>Parent ID<input value={pid} onChange={(e) => setPids({ ...pids, [r._id]: e.target.value })} /></label>
            </>}

            {!password && r.changes?.map((c) => <div key={c.field}>{c.field}: {c.old || "-"} → <b>{c.new}</b></div>)}
            {!password && pending && <p className="muted">First change this in Students &gt; Manage Students, then press the button.
              {r.changes?.some((c) => c.field === "B-Form number") && " Careful: B-Form links the student to the parent app. Check the parent app after changing it."}</p>}

            <div className="row">
              {pending && <>
                <button className="btn sm" disabled={password && (!pid.trim() || !r.kids?.length)} onClick={() => close(r, "Done", pid.trim())}>Change and send mail</button>
                <button className="btn outline sm" onClick={() => close(r, "Rejected")}>Reject</button>
              </>}
              {links[r._id] && <a className="btn outline sm" href={links[r._id]}>Open mail again</a>}
              {!links[r._id] && !password && r.status === "Done" && <a className="btn outline sm" href={mail(r, r.pid)}>Send mail</a>}
            </div>
          </div>
        );
      })}
    </Card>
  );
}
