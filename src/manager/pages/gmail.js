// Manager jis Google account se login kare, mail usi se jati hai. Koi password save nahi hota.
const CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;
const SEND = "https://www.googleapis.com/auth/gmail.send";
const BLOCKED = "Opening mail is blocked.";
const NO_LOGIN = "No account is logged in.";

let saved = null; // { token, email, until } sirf memory me

export function loadGoogle() {
  if (document.getElementById("google-login")) return;
  const s = document.createElement("script");
  s.id = "google-login";
  s.src = "https://accounts.google.com/gsi/client";
  s.async = true;
  s.onerror = () => s.remove(); // agli baar dobara koshish
  document.head.appendChild(s);
}

export const forgetAccount = () => { saved = null; };

// button dabate hi chalana hai, warna browser Google ki window rok deta hai
export function getAccount() {
  if (saved && Date.now() < saved.until) return Promise.resolve(saved);
  return new Promise((resolve, reject) => {
    const no = (m) => reject(new Error(m));
    if (!CLIENT_ID) return no("REACT_APP_GOOGLE_CLIENT_ID is not set.");
    const oauth = window.google?.accounts?.oauth2;
    if (!oauth) { loadGoogle(); return no(`${BLOCKED} Google did not load. Check internet or ad blocker and try again.`); }
    oauth.initTokenClient({
      client_id: CLIENT_ID,
      scope: `openid email ${SEND}`,
      prompt: "select_account",
      error_callback: (e) => no(e.type === "popup_failed_to_open" ? `${BLOCKED} Allow pop-ups for this site.` : NO_LOGIN),
      callback: async (r) => {
        if (r.error) return no(`${BLOCKED} Google did not allow this account.`);
        if (!oauth.hasGrantedAllScopes(r, SEND)) return no(`${BLOCKED} Allow "Send email" on the Google screen.`);
        try {
          const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${r.access_token}` } });
          const { email } = await res.json();
          saved = { token: r.access_token, email, until: Date.now() + (Number(r.expires_in) - 60) * 1000 };
          resolve(saved);
        } catch { no("Could not reach Google. Check your internet."); }
      },
    }).requestAccessToken();
  });
}

const b64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

export async function sendGmail(account, { to, subject, body }) {
  const clean = (v) => String(v).replace(/[\r\n]+/g, " ").trim();
  // lamba ya Urdu subject tukron me
  const title = (Array.from(clean(subject)).join("").match(/.{1,40}/gu) || [""]).map((p) => `=?UTF-8?B?${b64(p)}?=`).join("\r\n ");
  const mime = [`To: ${clean(to)}`, `Subject: ${title}`, "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", b64(body).replace(/.{76}/g, "$&\r\n")].join("\r\n");
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${account.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: b64(mime).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") }),
  });
  if (res.ok) return;
  if (res.status === 401) { forgetAccount(); throw new Error(`${NO_LOGIN} Press Send again.`); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 403) throw new Error(`${BLOCKED} ${data.error?.message || ""}`);
  throw new Error(data.error?.message || "Mail could not be sent.");
}
