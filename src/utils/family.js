// Pravila o roditeljima, potomcima i porodima.
import { GESTATION_DAYS } from "./constants";
import { addDays, daysFromNow, today } from "./dates";

// Životinja i svi njeni potomci. Niko od njih joj ne može biti roditelj.
export function withDescendants(sheepId, flock) {
  const ids = new Set([sheepId]);
  let before;
  do {
    before = ids.size;
    for (const s of flock) if (ids.has(s.motherId) || ids.has(s.fatherId)) ids.add(s.id);
  } while (ids.size > before);
  return ids;
}

// Očekivani porod, ili null ako se ne čeka (nema parenja, ili se ovca poslije parenja već ojagnjila).
export function expectedBirth(sheep) {
  if (!sheep.matingDate || sheep.sex === "M" || sheep.status !== "Aktivna") return null;
  if (birthAfterMating(sheep)) return null;
  const date = addDays(sheep.matingDate, GESTATION_DAYS);
  return { date, days: daysFromNow(date) };
}

export const birthAfterMating = sheep =>
  sheep.lambings.find(l => sheep.matingDate && l.date > sheep.matingDate);

// Profili jagnjadi iz jednog jagnjenja. Jagnjad upisana prije ove verzije nema lambingId,
// pa ih prepoznajemo po majci i datumu rođenja.
export const lambsOf = (lambing, mother, flock) => flock.filter(s =>
  s.lambingId ? s.lambingId === lambing.id : s.motherId === mother.id && s.birthDate === lambing.date);

// ── Upozorenja pri unosu. Prazan tekst znači da je sve u redu. ───────────────

export const birthDateWarning = date => (date && date > today() ? "Datum rođenja je u budućnosti." : "");

export function tagWarning(tagNumber, ownId, flock, nameOf) {
  const tag = tagNumber.trim().toLowerCase();
  const other = tag && flock.find(s => s.id !== ownId && s.tagNumber.trim().toLowerCase() === tag);
  return other ? `Broj ${tagNumber.trim()} već ima: ${nameOf(other)} (${other.status.toLowerCase()}).` : "";
}

export function sexWarning(sex, sheep, flock) {
  if (!sheep) return "";
  const isMother = sheep.lambings.length > 0 || flock.some(s => s.motherId === sheep.id);
  const isFather = flock.some(s => s.fatherId === sheep.id);
  if (sex !== "F" && isMother) return "Ova životinja je upisana kao majka ili ima zapise jagnjenja.";
  if (sex !== "M" && isFather) return "Ova životinja je upisana kao otac.";
  return "";
}
