// Sirf apni tabdeeli nikalo, poori list nahi
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
export const idOf = (x) => (isObj(x) ? x.id ?? (x.examId && x.studentKey ? `${x.examId}|${x.studentKey}` : x.key) : undefined);
const hasIds = (a) => a.every((x) => idOf(x) !== undefined) && new Set(a.map((x) => String(idOf(x)))).size === a.length;

export function diff(a, b, path = [], out = []) {
  if (JSON.stringify(a) === JSON.stringify(b)) return out;
  if (isObj(a) && isObj(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!(k in b)) out.push({ path: [...path, k], del: true });
      else if (!(k in a)) out.push({ path: [...path, k], value: b[k] });
      else diff(a[k], b[k], [...path, k], out);
    }
  } else if (Array.isArray(a) && Array.isArray(b) && hasIds(a) && hasIds(b)) {
    const old = new Map(a.map((x) => [String(idOf(x)), x]));
    const now = new Set(b.map((x) => String(idOf(x))));
    for (const id of old.keys()) if (!now.has(id)) out.push({ path: [...path, { id }], del: true });
    let front = true;
    for (const x of b) {
      const id = String(idOf(x));
      if (old.has(id)) { front = false; diff(old.get(id), x, [...path, { id }], out); }
      else out.push({ path: [...path, { id }], value: x, front });
    }
  } else out.push({ path, value: b });
  return out;
}
