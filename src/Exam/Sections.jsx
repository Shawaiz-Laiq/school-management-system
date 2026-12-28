import { useState } from "react";
import { loadPattern, savePattern, maxOf } from "../teacher/components/paper";

const rule = (s) => `Section ${s.name}: ${s.title}. Attempt ${s.attempt} of ${s.give} (${s.attempt} x ${s.marks} = ${s.attempt * s.marks} marks)`;

// Manager: kitne section, kitne sawal dene hain, kitne karne hain
export function PatternBox({ value, onChange }) {
  const [own, setOwn] = useState(loadPattern);
  const list = value || own;
  const save = (next) => { if (onChange) onChange(next); else { savePattern(next); setOwn(next); } };
  const set = (i, k, v) => save(list.map((s, n) => (n === i ? { ...s, [k]: v } : s)));
  const num = (i, k, label) => <label>{label}<input className="mark" type="number" min="1" value={list[i][k]} onChange={(e) => set(i, k, Math.max(1, Number(e.target.value)))} /></label>;
  return <div className="item">
    <b>Paper pattern (total {maxOf({ sections: list })} marks)</b>
    {list.map((s, i) => <div className="row" key={i}>
      <label className="grow">Section {s.name}<input value={s.title} onChange={(e) => set(i, "title", e.target.value)} /></label>
      {num(i, "give", "Give")}{num(i, "attempt", "Attempt")}{num(i, "marks", "Marks each")}
      {list.length > 1 && i === list.length - 1 && <button type="button" className="btn outline sm" onClick={() => save(list.slice(0, -1))}>Remove</button>}
    </div>)}
    <button type="button" className="btn outline sm" onClick={() => save([...list, { name: String.fromCharCode(65 + list.length), title: "Questions", give: 5, attempt: 3, marks: 5 }])}>Add section</button>
  </div>;
}

export const sectionsReady = (sections, qs) => sections.every((s) => s.attempt <= s.give && qs.filter((q) => (q.sec || sections[0].name) === s.name && q.text.trim()).length === s.give);
export const withMarks = (sections, qs) => qs.map((q) => { const s = sections.find((x) => x.name === q.sec) || sections[0]; return { ...q, sec: s.name, marks: s.marks }; });

export function SectionList({ sections, qs, setQs }) {
  const change = (i, k, v) => setQs(qs.map((q, n) => (n === i ? { ...q, [k]: v } : q)));
  return sections.map((s) => {
    const mine = qs.map((q, i) => [q, i]).filter(([q]) => (sections.some((x) => x.name === q.sec) ? q.sec : sections[0].name) === s.name);
    return <div className="item" key={s.name}>
      <b>{rule(s)}</b> <span className={mine.length === s.give ? "tag ok" : "tag"}>{mine.length} / {s.give} written</span>
      {mine.map(([q, i], n) => <div className="row" key={i}>
        <label className="grow">Q{n + 1}<textarea dir="auto" rows={s.name === "A" ? 3 : 2} value={q.text} onChange={(e) => change(i, "text", e.target.value)} /></label>
        <label>Section<select value={s.name} onChange={(e) => change(i, "sec", e.target.value)}>{sections.map((x) => <option key={x.name}>{x.name}</option>)}</select></label>
        <button type="button" className="btn outline sm" onClick={() => setQs(qs.filter((_, k) => k !== i))}>Remove</button>
      </div>)}
      {mine.length < s.give && <button type="button" className="btn outline sm" onClick={() => setQs([...qs, { text: "", marks: s.marks, sec: s.name }])}>Add to section {s.name}</button>}
    </div>;
  });
}

// Old paper ko section wise dikhana
export const PaperView = ({ p }) => (p.sections || [null]).map((s) => <div key={s?.name || "all"}>
  {s && <p><b>{rule(s)}</b></p>}
  {p.questions.filter((q) => !s || q.sec === s.name).map((q, i) => <p key={i} dir="auto" style={{ whiteSpace: "pre-wrap" }}>{i + 1}. {q.text}{!s && ` (${q.marks} marks)`}</p>)}
</div>);
