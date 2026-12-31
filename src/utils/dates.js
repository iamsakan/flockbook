// Datumi se svuda čuvaju kao tekst "GGGG-MM-DD", po lokalnom vremenu telefona.
// Nigdje ne koristimo toISOString(), jer ona daje datum po UTC vremenu
// (kod nas bi iza ponoći još neko vrijeme bio "jučer").

const MONTHS = ["jan.","feb.","mar.","apr.","maj","jun","jul","aug.","sep.","okt.","nov.","dec."];

export function toDateText(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Današnji datum se računa pri svakom pozivu, jer aplikacija može ostati otvorena danima.
export const today = () => toDateText(new Date());

// "2026-03-12" -> {y:2026, m:3, d:12}; null ako datum nije ispravan
function parts(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text || "");
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const check = new Date(y, m - 1, d);
  return check.getMonth() === m - 1 && check.getDate() === d ? { y, m, d } : null;
}

export const isValidDate = text => parts(text) !== null;

// Broj dana od prvog do drugog datuma.
export function daysBetween(from, to) {
  const a = parts(from), b = parts(to);
  if (!a || !b) return 0;
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
}

export const daysFromNow = text => daysBetween(today(), text);

export function addDays(text, count) {
  const p = parts(text);
  return p ? toDateText(new Date(p.y, p.m - 1, p.d + count)) : "";
}

export function formatDate(text) {
  const p = parts(text);
  return p ? `${p.d}. ${MONTHS[p.m - 1]} ${p.y}.` : "—";
}

export function formatShort(text) {
  const p = parts(text);
  return p ? `${p.d}. ${MONTHS[p.m - 1]}` : "—";
}

// Starost na određeni dan (ako dan nije zadan, onda danas).
export function getAge(birthDate, onDate = today()) {
  const b = parts(birthDate), t = parts(onDate);
  if (!b || !t || birthDate > onDate) return "—";
  let months = (t.y - b.y) * 12 + (t.m - b.m);
  if (t.d < b.d) months--;
  if (months < 1) return `${daysBetween(birthDate, onDate)} d`;
  const years = Math.floor(months / 12), rest = months % 12;
  if (years === 0) return `${rest} mj`;
  return rest > 0 ? `${years} g ${rest} mj` : `${years} g`;
}

export function reminderUrgency(dueDate, done) {
  if (done) return "done";
  const n = daysFromNow(dueDate);
  return n < 0 ? "overdue" : n <= 7 ? "soon" : "ok";
}

// Za sortiranje: noviji datum prvi, odnosno stariji datum prvi.
export const newestFirst = (a, b) => (b.date || "").localeCompare(a.date || "");
export const oldestFirst = (a, b) => (a.date || "").localeCompare(b.date || "");
