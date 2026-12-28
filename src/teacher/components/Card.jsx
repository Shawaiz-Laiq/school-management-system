export default function Card({ title, children }) {
  return <section className="card">{title && <h2>{title}</h2>}{children}</section>;
}
export const St = ({ v }) => (v ? <span className={`st st-${v}`}>{v}</span> : <span className="muted">-</span>);
