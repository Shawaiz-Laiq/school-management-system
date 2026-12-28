export default function Hero({ name, text, pills = [] }) {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Karachi" }).format(new Date())) % 24;
  const greet = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return (
    <section className="hero">
      <div style={{ position: "relative", zIndex: 1 }}><h2>{greet}, {name}</h2><p>{text}</p></div>
      <div className="hero-pills">{pills.map((p) => <span className="pill" key={p}>{p}</span>)}</div>
    </section>
  );
}
