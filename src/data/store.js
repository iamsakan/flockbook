// JEDINO MJESTO kroz koje ekrani čitaju i mijenjaju podatke.
// Kad se jednom bude dodavala sinhronizacija s cloudom, mijenja se samo ovaj folder.
//
// Pravilo: svaka funkcija čeka da upis stvarno završi. Ako upis ne uspije,
// funkcija baca grešku i u bazi ostaje staro stanje.
import { db } from "./db";
import { newId } from "../utils/ids";
import { today } from "../utils/dates";
import { migrateOldData, skipMigration, readOldText } from "./migration";
import { normalizeSheep } from "./normalize";

export { skipMigration, readOldText };
export { createBackup, readBackup, restoreBackup } from "./backup";

const DAY = 24 * 60 * 60 * 1000;

// ── Pokretanje i čitanje ─────────────────────────────────────────────────────

// Poziva se jednom, pri otvaranju aplikacije. Vraća podatke o migraciji ili null.
export async function initStore() {
  await db.open();
  const migration = await migrateOldData();
  await cleanUp();
  return migration;
}

// Zamoli browser da ne briše podatke kad telefonu ponestane mjesta.
export async function requestPersistence() {
  if (!navigator.storage?.persist) return false;
  return (await navigator.storage.persisted()) || navigator.storage.persist();
}

export async function getStorageInfo() {
  const estimate = navigator.storage?.estimate ? await navigator.storage.estimate() : {};
  const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;
  return { usage: estimate.usage, quota: estimate.quota, persisted };
}

// Sve što ekranima treba. Velike slike se ne učitavaju ovdje, nego preko getPhotoFile.
export async function loadFlock() {
  const [sheep, photos, lastBackup, theme] = await Promise.all([
    db.sheep.toArray(), db.photos.toArray(), db.meta.get("lastBackup"), db.meta.get("theme"),
  ]);
  return {
    sheep: sheep.filter(s => !s.deletedAt).sort((a, b) => a.createdAt - b.createdAt),
    photos: photos.filter(p => !p.deletedAt),
    lastBackup: lastBackup?.at || null,
    theme: theme?.name || "light",
  };
}

export async function getPhotoFile(photo) {
  const file = await db.photoFiles.get(photo.fileId);
  return file ? file.blob : null;
}

// ── Ovce ─────────────────────────────────────────────────────────────────────

async function changeSheep(id, change) {
  const count = await db.sheep.where("id").equals(id).modify(sheep => {
    change(sheep);
    sheep.updatedAt = Date.now();
  });
  if (count === 0) throw new Error("Ovca više ne postoji u bazi.");
}

// photos: [{blob, thumb, date, view, note}]. Ovca i slike se upisuju zajedno.
export async function addSheep(fields, photos = []) {
  const sheep = normalizeSheep({ ...fields, id: newId() });
  await db.transaction("rw", db.sheep, db.photos, db.photoFiles, async () => {
    await db.sheep.add(sheep);
    await addPhotos(sheep.id, photos);
  });
  return sheep.id;
}

export const updateSheep = (id, fields) => changeSheep(id, sheep => Object.assign(sheep, fields));

// Brisanje prvo samo označi ovcu, da "Poništi" sigurno vrati baš sve.
// Stvarno se briše u purgeDeleted.
export const deleteSheep  = id => changeSheep(id, sheep => { sheep.deletedAt = Date.now(); });
export const restoreSheep = id => changeSheep(id, sheep => { delete sheep.deletedAt; });

// ── Zapisi unutar ovce: "weights", "medicals", "reminders", "lambings" ───────

export async function addRecord(sheepId, list, record) {
  const saved = { ...record, id: newId() };
  await changeSheep(sheepId, sheep => { sheep[list].push(saved); });
  return saved;
}

// Isti spisak za više ovaca odjednom. entries: [{sheepId, record}]. Upiše se sve ili ništa.
export const addRecordToMany = (list, entries) => db.transaction("rw", db.sheep, async () => {
  for (const { sheepId, record } of entries) await addRecord(sheepId, list, record);
});

export const updateRecord = (sheepId, list, recordId, fields) => changeSheep(sheepId, sheep => {
  const record = sheep[list].find(r => r.id === recordId);
  if (!record) throw new Error("Zapis više ne postoji.");
  Object.assign(record, fields);
});

export const deleteRecord = (sheepId, list, recordId) => changeSheep(sheepId, sheep => {
  sheep[list] = sheep[list].filter(r => r.id !== recordId);
});

export const restoreRecord = (sheepId, list, record) => changeSheep(sheepId, sheep => {
  if (!sheep[list].some(r => r.id === record.id)) sheep[list].push(record);
});

// Upiše jagnjenje i, ako je traženo, otvori profile za jagnjad. Sve odjednom ili ništa.
// lambingId: ID postojećeg zapisa, ili undefined za novi.
// newLambs: [{sex, tagNumber}]. lambIdsToSync: postojeći profili kojima se mijenja datum i otac.
export const saveLambing = (motherId, lambingId, record, newLambs = [], lambIdsToSync = []) =>
  db.transaction("rw", db.sheep, async () => {
    if (lambingId) await updateRecord(motherId, "lambings", lambingId, record);
    else lambingId = (await addRecord(motherId, "lambings", record)).id;

    const mother = await db.sheep.get(motherId);
    const shared = { birthDate: record.date, fatherId: record.ramId || null };
    await db.sheep.bulkAdd(newLambs.map((lamb, index) =>
      normalizeSheep({ ...lamb, ...shared, motherId, lambingId, breed: mother.breed }, index)));
    for (const id of lambIdsToSync) await changeSheep(id, sheep => Object.assign(sheep, shared));
  });

// ── Slike ────────────────────────────────────────────────────────────────────

export const addPhotos = (sheepId, photos) =>
  db.transaction("rw", db.sheep, db.photos, db.photoFiles, async () => {
    const saved = photos.map((photo, index) => {
      const id = newId();
      return {
        file: { id, blob: photo.blob },
        photo: { id, fileId: id, sheepId, date: photo.date || today(), view: photo.view || "", note: photo.note || "",
          thumb: photo.thumb, size: photo.blob.size, createdAt: Date.now() + index },
      };
    });
    await db.photoFiles.bulkAdd(saved.map(s => s.file));
    await db.photos.bulkAdd(saved.map(s => s.photo));
    // Prva slika automatski postaje glavna.
    if (saved.length) {
      await changeSheep(sheepId, sheep => { sheep.mainPhotoId = sheep.mainPhotoId || saved[0].photo.id; });
    }
    return saved.map(s => s.photo.id);
  });

async function changePhoto(id, change) {
  if (await db.photos.where("id").equals(id).modify(change) === 0) throw new Error("Slika više ne postoji u bazi.");
}

export const updatePhoto  = (id, fields) => changePhoto(id, photo => { Object.assign(photo, fields); });
// Kao i kod ovaca: prvo samo oznaka, a stvarno brisanje poslije (purgeDeleted).
export const deletePhoto  = id => changePhoto(id, photo => { photo.deletedAt = Date.now(); });
export const restorePhoto = id => changePhoto(id, photo => { delete photo.deletedAt; });

export const setMainPhoto = (sheepId, photoId) => updateSheep(sheepId, { mainPhotoId: photoId });

// ── Rezervna kopija ──────────────────────────────────────────────────────────

export const markBackupDone = () => db.meta.put({ key: "lastBackup", at: new Date().toISOString() });

// ── Izgled ───────────────────────────────────────────────────────────────────

// name je "light" (svijetli) ili "dark" (tamni).
export const saveTheme = name => db.meta.put({ key: "theme", name });

// ── Čišćenje ─────────────────────────────────────────────────────────────────

// Konačno obriše ono što je označeno za brisanje prije više od olderThanMs.
export const purgeDeleted = (olderThanMs = 60 * 1000) =>
  db.transaction("rw", db.sheep, db.photos, db.photoFiles, async () => {
    const limit = Date.now() - olderThanMs;
    const isOld = item => item.deletedAt && item.deletedAt <= limit;

    const sheepIds = (await db.sheep.filter(isOld).primaryKeys());
    const photos = await db.photos.filter(p => isOld(p) || sheepIds.includes(p.sheepId)).toArray();

    await db.photoFiles.bulkDelete(photos.map(p => p.fileId));
    await db.photos.bulkDelete(photos.map(p => p.id));
    await db.sheep.bulkDelete(sheepIds);
    // Potomcima se uklanja veza na roditelja koji više ne postoji.
    await db.sheep.filter(s => sheepIds.includes(s.motherId) || sheepIds.includes(s.fatherId)).modify(s => {
      if (sheepIds.includes(s.motherId)) s.motherId = null;
      if (sheepIds.includes(s.fatherId)) s.fatherId = null;
    });
  });

// Ukloni i velike slike ostale od uvoza koji je prekinut (npr. ugašen telefon).
async function cleanUp() {
  await purgeDeleted();
  const used = new Set((await db.photos.toArray()).map(p => p.fileId));
  const orphans = await db.photoFiles
    .filter(f => !used.has(f.id) && f.importedAt && f.importedAt < Date.now() - DAY).primaryKeys();
  await db.photoFiles.bulkDelete(orphans);
}
