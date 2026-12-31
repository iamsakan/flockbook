// Pretvara stari oblik podataka (jedan niz ovaca, slika kao tekst u polju "photo")
// u novi oblik. Koriste ga migracija iz localStorage i uvoz starog JSON fajla.
import { dataUrlToBlob, makeThumb } from "../utils/images";
import { newId } from "../utils/ids";
import { today } from "../utils/dates";
import { LISTS, normalizeSheep } from "./normalize";
import { withoutDemo } from "./demo";

// Prebroji zapise, da se poslije upisa može provjeriti da je sve stiglo.
export function countRecords(sheepList) {
  const counts = { sheep: sheepList.length };
  for (const list of LISTS) {
    counts[list] = sheepList.reduce((n, s) =>
      n + (Array.isArray(s[list]) ? s[list].filter(item => item && typeof item === "object").length : 0), 0);
  }
  return counts;
}

export async function convertOldSheep(oldList) {
  if (!Array.isArray(oldList) || oldList.some(s => !s || typeof s !== "object" || Array.isArray(s))) {
    throw new Error("Podaci nisu lista ovaca.");
  }
  const kept = withoutDemo(oldList);
  const sheep = [], photos = [], files = [], usedIds = new Set();
  let failedPhotos = 0;

  for (const [index, raw] of kept.entries()) {
    const converted = normalizeSheep(raw, index);
    // Stara aplikacija je ID pravila od zadnjih 5 cifara vremena, pa su se mogli ponoviti.
    // Druga ovca s istim ID-em dobija novi, inače bi prepisala prvu.
    if (usedIds.has(converted.id)) converted.id = newId();
    usedIds.add(converted.id);

    if (raw.photo) {
      try {
        const blob = dataUrlToBlob(raw.photo);
        // Slika se čuva čak i ako se od nje ne može napraviti sličica.
        const thumb = await makeThumb(blob).catch(() => null);
        const id = newId();
        files.push({ id, blob });
        photos.push({ id, fileId: id, sheepId: converted.id, date: today(), view: "", note: "",
          thumb, size: blob.size, createdAt: Date.now() + index });
        converted.mainPhotoId = id;
      } catch (error) {
        console.error("Stara slika nije prebačena:", converted.id, error);
        failedPhotos++;
      }
    }
    sheep.push(converted);
  }
  return { sheep, photos, files, failedPhotos, skippedDemo: oldList.length - kept.length, expected: countRecords(kept) };
}
