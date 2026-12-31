import { displayName } from "./names";
import { getAge, today } from "./dates";
import { lastWeights } from "./names";

export function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);  // telefon nekad kasni s preuzimanjem
}

const SEX_TEXT = { M: "Muško", F: "Žensko", N: "Nepoznato" };

// Tabela za Excel. Tačka-zarez je razdjelnik koji Excel očekuje kod naših postavki,
// a \uFEFF na početku mu kaže da su slova č, ć, ž, š, đ u UTF-8.
export function sheepTable(sheep) {
  const rows = [["Oznaka","Ime","Pasmina","Spol","Status","Datum rođenja","Starost","Posljednja težina (kg)","Datum težine",
    "Medicinski zapisi","Aktivni podsjetnici","Jagnjenja","Majka","Otac"]];
  const nameById = id => { const s = sheep.find(x => x.id === id); return s ? displayName(s) : ""; };
  for (const s of sheep) {
    const [last] = lastWeights(s);
    rows.push([s.tagNumber, s.name, s.breed, SEX_TEXT[s.sex], s.status, s.birthDate, getAge(s.birthDate),
      last ? String(last.weight).replace(".", ",") : "", last ? last.date : "", s.medicals.length,
      s.reminders.filter(r => !r.done).length, s.lambings.length, nameById(s.motherId), nameById(s.fatherId)]);
  }
  const text = rows.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  return new File(["\uFEFF" + text], `moje-ovce_tabela_${today()}.csv`, { type: "text/csv" });
}
