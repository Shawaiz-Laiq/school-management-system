// value: 0 se 100. Aadha gol meter (attendance jaisa)
export default function Gauge({ value, label, sub }) {
  const v = Math.max(0, Math.min(100, Math.round(value || 0)));
  const len = Math.PI * 80, id = `g${label.replace(/\W/g, "")}`;
  const arc = "M20 100 A80 80 0 0 1 180 100";
  return (
    <div className="gauge">
      <div className="gwrap">
        <svg viewBox="0 0 200 108" role="img" aria-label={`${label} ${v}%`}>
          <defs><linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor="#12b76a" /><stop offset="0.55" stopColor="#3b82f6" /><stop offset="1" stopColor="#7c4dff" /></linearGradient></defs>
          <path d={arc} fill="none" stroke="var(--soft)" strokeWidth="16" strokeLinecap="round" />
          <path d={arc} fill="none" stroke={`url(#${id})`} strokeWidth="16" strokeLinecap="round" strokeDasharray={`${(len * v) / 100} ${len}`} />
        </svg>
        <div className="gauge-text"><b>{v}%</b><span>{label}</span></div>
      </div>
      {sub && <p className="muted" style={{ marginTop: 8 }}>{sub}</p>}
    </div>
  );
}
