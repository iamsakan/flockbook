// Jednokratno prebacivanje podataka iz starog localStorage ključa u bazu.
// Stari ključ se nikad ne briše i ne mijenja, pa ostaje kao dodatna sigurnost.
import { db } from "./db";
import { convertOldSheep, countRecords } from "./oldFormat";

const OLD_KEY = "flockbook_v2";

export const readOldText = () => localStorage.getItem(OLD_KEY);

export async function migrateOldData() {
  const oldText = readOldText();
  if (oldText === null) return null;
  if (await db.meta.get("migration")) return null;   // već urađeno

  const converted = await convertOldSheep(JSON.parse(oldText));
  const { sheep, photos, files, failedPhotos, skippedDemo, expected } = converted;

  const summary = {
    key: "migration", at: new Date().toISOString(),
    sheep: sheep.length, photos: photos.length, failedPhotos, skippedDemo,
  };

  // Sve ide u jednoj transakciji: ili se upiše sve, ili ništa.
  return db.transaction("rw", db.sheep, db.photos, db.photoFiles, db.meta, async () => {
    if (await db.meta.get("migration")) return null;  // druga kartica je bila brža
    await db.sheep.bulkAdd(sheep);
    await db.photos.bulkAdd(photos);
    await db.photoFiles.bulkAdd(files);

    // Provjera: pročitaj iz baze ono što je upisano i uporedi s brojem starih zapisa.
    const written = countRecords(await db.sheep.bulkGet(sheep.map(s => s.id)));
    for (const name of Object.keys(expected)) {
      if (written[name] !== expected[name]) {
        throw new Error(`Provjera nije prošla (${name}): očekivano ${expected[name]}, upisano ${written[name]}.`);
      }
    }
    if (await db.photoFiles.count() < files.length) throw new Error("Provjera nije prošla: nedostaju slike.");

    await db.meta.put(summary);
    return summary;
  });
}

// Korisnik je odlučio nastaviti bez starih podataka (npr. oštećeni su).
export const skipMigration = () =>
  db.meta.put({ key: "migration", at: new Date().toISOString(), skipped: true });
