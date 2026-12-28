import { useState } from "react";
import { HELP } from "../data/demo";

export default function HelpIcon({ page }) {
  const [open, setOpen] = useState(false);
  const [title, ...steps] = HELP[page] || [page];
  return (
    <div className="help">
      <button className="help-btn" aria-label={`Help for ${title}`} aria-expanded={open} onClick={() => setOpen(!open)}>?</button>
      {open && (
        <div className="help-pop" role="dialog" aria-label={title}>
          <b>How {title} works</b>
          <ul>{steps.map((s) => <li key={s}>{s}</li>)}</ul>
          <button className="btn outline sm" onClick={() => setOpen(false)}>Close</button>
        </div>
      )}
    </div>
  );
}
