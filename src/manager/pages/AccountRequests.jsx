import { useEffect, useState } from "react";
import Card from "../../teacher/components/Card";
import { allStudents } from "../../teacher/components/utils";
import { reloadSchool } from "../../schoolSync";
import { loadGoogle, getAccount, forgetAccount, sendGmail } from "./gmail";

const API = "https://schoolsyetem.vercel.app/api";
const digits = (v) => String(v || "").replace(/\D/g, "");

// parent ne jo manga tha us ke hisab se mail
const draftFor = (r, tempPassword) => {
  let subject, text;
  if (r.type === "password") {
    subject = "Your parent login details";
    text = `Your login details are ready.\nParent ID: ${String(r.pid || "").toUpperCase()}\n` +
      (tempPassword ? `Password: ${tempPassword}` : "Password: the new password you wrote in your request.");
  } else {
    const who = r.target === "student" ? `the details of ${r.students}` : "your details";
    subject = `Changed: ${r.changes.map((c) => c.field).join(", ")}`;
    text = `As you asked, we have changed ${who}:\n\n` + r.changes.map((c) => `- ${c.field}: ${c.old ? `${c.old} -> ` : ""}${c.new}`).join("\n");
  }
  const email = r.changes?.find((c) => /e-?mail/i.test(c.field))?.new;
  return { to: email || r.email || "", subject, body: `Dear ${r.parentName || "Parent"},\n\n${text}\n\nSchool Manager` };
};

// page khud refresh ho to likha hua mail aur list gum na ho
const memo = { key: "", list: [], drafts: {}, temps: {} };

export default function AccountRequests() {
  const [key, setKey] = useState(memo.key);
  const [list, setList] = useState(memo.list);
  const [pids, setPids] = useState({});
  const [drafts, setDrafts] = useState(memo.drafts);
  const [msg, setMsg] = useState({}); // har request ka apna message ya error
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");

  Object.assign(memo, { key, list, drafts });
  useEffect(loadGoogle, []);
  const say = (id, text, error) => setMsg((m) => ({ ...m, [id]: { text, error } }));
  const setDraft = (id, draft) => setDrafts((d) => ({ ...d, [id]: draft }));

  const call = async (path, body, method = body ? "PATCH" : "GET") => {
    const res = await fetch(`${API}/admin/${path}`, { method, headers: { "Content-Type": "application/json", "x-admin-key": key }, body: body && JSON.stringify(body) });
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
      : "Change these details now?";
    if (status === "Done" && !window.confirm(ask)) return;
    setBusy(r._id); say(r._id, "Please wait...");
    try {
      const data = await call(`account-requests/${r._id}`, { status, pid });
      if (data.tempPassword) memo.temps[r._id] = data.tempPassword;
      say(r._id, status === "Done" ? "Details changed. Now press Send mail." : "Request rejected.");
      if (status === "Done" && r.type !== "password") await reloadSchool().catch(() => say(r._id, "Details changed. Log in again to see them in the school record."));
      await load();
    } catch (err) { say(r._id, err.message, true); }
    setBusy("");
  };

  const send = async (e, r) => {
    e.preventDefault();
    setBusy(r._id); say(r._id, "Sending...");
    try {
      const account = await getAccount(); // sab se pehle, taake Google ki window na ruke
      await sendGmail(account, drafts[r._id]);
      setDraft(r._id, undefined);
      say(r._id, `Mail sent from ${account.email}.`);
      await call(`account-requests/${r._id}/mail`, {}, "POST").then(load).catch(() => {}); // mail ja chuki hai
    } catch (err) { say(r._id, err.message, true); }
    setBusy("");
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
            <div className="row">
              {pending && <>
                <button className="btn sm" disabled={busy === r._id || (password && (!pid.trim() || !r.kids?.length))} onClick={() => close(r, "Done", pid.trim())}>{password ? "Change password" : "Change details"}</button>
                <button className="btn outline sm" disabled={busy === r._id} onClick={() => close(r, "Rejected")}>Reject</button>
              </>}
              {r.status === "Done" && !drafts[r._id] && (!password || memo.temps[r._id]) &&
                <button className="btn sm" onClick={() => setDraft(r._id, draftFor(r, memo.temps[r._id]))}>{r.mailedAt ? "Send mail again" : "Send mail"}</button>}
            </div>

            {drafts[r._id] && <form onSubmit={(e) => send(e, r)}>
              <label>To<input type="email" required value={drafts[r._id].to} onChange={(e) => setDraft(r._id, { ...drafts[r._id], to: e.target.value })} /></label>
              <label>Subject<input required value={drafts[r._id].subject} onChange={(e) => setDraft(r._id, { ...drafts[r._id], subject: e.target.value })} /></label>
              <label>Message<textarea required rows={10} value={drafts[r._id].body} onChange={(e) => setDraft(r._id, { ...drafts[r._id], body: e.target.value })} /></label>
              <div className="row">
                <button className="btn sm" disabled={busy === r._id}>Send</button>
                <button type="button" className="btn outline sm" onClick={() => { forgetAccount(); say(r._id, "Press Send and choose the account."); }}>Change account</button>
                <button type="button" className="btn outline sm" onClick={() => setDraft(r._id, undefined)}>Cancel</button>
              </div>
            </form>}
            {msg[r._id] && <p className={msg[r._id].error ? "error" : "notice"} role="status">{msg[r._id].text}</p>}
          </div>
        );
      })}
    </Card>
  );
}
