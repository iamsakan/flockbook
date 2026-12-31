// Rezervna kopija: jedan ZIP u kojem su podaci.json i sve slike.
// Uvoz čita i taj ZIP i stari JSON format ({version:2, ovce:[...]}).
import { BlobReader, BlobWriter, TextReader, TextWriter, ZipReader, ZipWriter, configure } from "@zip.js/zip.js";
import { db } from "./db";
import { makeThumb } from "../utils/images";
import { newId } from "../utils/ids";
import { today } from "../utils/dates";
import { UserError, isQuotaError } from "../utils/errors";
import { normalizeSheep } from "./normalize";
import { convertOldSheep } from "./oldFormat";

configure({ useWebWorkers: false });  // jednostavnije i sigurno radi bez interneta

const FORMAT_VERSION = 3;
const DATA_FILE = "podaci.json";

// ── Izvoz ────────────────────────────────────────────────────────────────────

export async function createBackup(onProgress = () => {}) {
  const [allSheep, allPhotos] = await Promise.all([db.sheep.toArray(), db.photos.toArray()]);
  const sheep = allSheep.filter(s => !s.deletedAt);
  const sheepById = new Map(sheep.map(s => [s.id, s]));
  const photos = allPhotos.filter(p => !p.deletedAt && sheepById.has(p.sheepId));

  const zip = new ZipWriter(new BlobWriter("application/zip"));
  const list = [];
  let missing = 0;

  for (const [index, photo] of photos.entries()) {
    onProgress(index + 1, photos.length);
    const file = await db.photoFiles.get(photo.fileId);
    if (!file) { missing++; continue; }
    const { thumb, fileId, ...info } = photo;
    // Naziv je čitljiv, da se slike mogu naći i bez aplikacije.
    const tag = (sheepById.get(photo.sheepId).tagNumber || "bez-oznake").replace(/[^\p{L}\p{N}-]/gu, "_");
    const entry = { ...info, type: file.blob.type, file: `slike/${tag}_${photo.date}_${photo.id}.jpg` };
    // JPEG je već sažet, zato level: 0 (bez ponovnog sažimanja, mnogo brže).
    await zip.add(entry.file, new BlobReader(file.blob), { level: 0 });
    if (thumb) {
      entry.thumbFile = `slicice/${photo.id}.jpg`;
      await zip.add(entry.thumbFile, new BlobReader(thumb), { level: 0 });
    }
    list.push(entry);
  }

  const data = { app: "flockbook", version: FORMAT_VERSION, datum: new Date().toISOString(), ovce: sheep, slike: list };
  await zip.add(DATA_FILE, new TextReader(JSON.stringify(data, null, 2)));
  const blob = await zip.close();
  return {
    file: new File([blob], `moje-ovce_rezervna-kopija_${today()}.zip`, { type: "application/zip" }),
    sheep: sheep.length, photos: list.length, missing,
  };
}

// ── Uvoz, 1. korak: pročitaj i provjeri fajl. Baza se još ne dira. ───────────

export async function readBackup(file) {
  const start = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  const isZip = start[0] === 0x50 && start[1] === 0x4b;  // svaki ZIP počinje slovima "PK"
  try {
    return isZip ? await readZip(file) : await readOldJson(file);
  } catch (error) {
    if (error instanceof UserError) throw error;
    console.error("Rezervna kopija nije pročitana:", error);
    throw new UserError("Fajl nije ispravna rezervna kopija ili je oštećen. Vaši podaci nisu promijenjeni.");
  }
}

const validDate = text => (Number.isNaN(Date.parse(text)) ? null : text);

async function readOldJson(file) {
  const data = JSON.parse(await file.text());
  const list = data?.ovce || data?.sheep;
  if (!Array.isArray(list)) throw new Error("nema liste ovaca");
  const converted = await convertOldSheep(list);
  return {
    date: validDate(data.datum),
    sheep: converted.sheep,
    photoCount: converted.photos.length,
    failedPhotos: converted.failedPhotos,
    skippedDemo: converted.skippedDemo,
    loadPhoto: async index => ({ photo: converted.photos[index], blob: converted.files[index].blob }),
  };
}

async function readZip(file) {
  const entries = await new ZipReader(new BlobReader(file)).getEntries();
  const byName = new Map(entries.map(e => [e.filename, e]));
  if (!byName.has(DATA_FILE)) throw new Error("nema fajla " + DATA_FILE);

  const data = JSON.parse(await byName.get(DATA_FILE).getData(new TextWriter(), { checkSignature: true }));
  if (data.version > FORMAT_VERSION) {
    throw new UserError("Kopija je napravljena novijom verzijom aplikacije. Prvo ažurirajte aplikaciju.");
  }
  if (!Array.isArray(data.ovce) || !Array.isArray(data.slike)) throw new Error("podaci nisu potpuni");
  if (data.ovce.some(s => !s || typeof s !== "object" || !s.id)) throw new Error("neispravna ovca");

  const sheep = data.ovce.map(normalizeSheep);
  const ids = new Set(sheep.map(s => s.id));
  if (ids.size !== sheep.length) throw new Error("dvije ovce imaju isti ID");
  for (const p of data.slike) {
    if (!p?.id || !ids.has(p.sheepId) || !byName.has(p.file)) throw new Error("nedostaje slika " + p?.file);
  }

  return {
    date: validDate(data.datum), sheep, photoCount: data.slike.length, failedPhotos: 0, skippedDemo: 0,
    loadPhoto: async index => {
      const { file: name, thumbFile, type, ...info } = data.slike[index];
      // checkSignature: provjeri da slika u ZIP-u nije oštećena
      const blob = await byName.get(name).getData(new BlobWriter(type || "image/jpeg"), { checkSignature: true });
      const thumb = byName.has(thumbFile)
        ? await byName.get(thumbFile).getData(new BlobWriter("image/jpeg"), { checkSignature: true })
        : await makeThumb(blob).catch(() => null);
      return { photo: { ...info, thumb, size: blob.size }, blob };
    },
  };
}

// ── Uvoz, 2. korak: zamijeni postojeće podatke ───────────────────────────────

// Slike se prvo upišu jedna po jedna pod novim ID-em (da ne pune memoriju telefona),
// a stari podaci se zamijene tek na kraju, u jednoj transakciji. Ako bilo šta prije toga
// ne uspije, nove slike se obrišu i ostaje sve kako je bilo.
export async function restoreBackup(backup, onProgress = () => {}) {
  const newFileIds = [], photos = [];
  try {
    for (let i = 0; i < backup.photoCount; i++) {
      onProgress(i + 1, backup.photoCount);
      const { photo, blob } = await backup.loadPhoto(i);
      const fileId = newId();
      await db.photoFiles.add({ id: fileId, blob, importedAt: Date.now() });
      newFileIds.push(fileId);
      photos.push({ ...photo, fileId });
    }
    await db.transaction("rw", db.sheep, db.photos, db.photoFiles, db.meta, async () => {
      const oldPhotos = await db.photos.toArray();
      await db.photoFiles.bulkDelete(oldPhotos.map(p => p.fileId));
      await db.photos.clear();
      await db.sheep.clear();
      await db.sheep.bulkAdd(backup.sheep);
      await db.photos.bulkAdd(photos);
      if (backup.date) await db.meta.put({ key: "lastBackup", at: new Date(backup.date).toISOString() });
    });
  } catch (error) {
    await db.photoFiles.bulkDelete(newFileIds)
      .catch(e => console.error("Nove slike nisu uklonjene:", e));
    if (isQuotaError(error)) throw error;
    console.error("Uvoz nije uspio:", error);
    throw new UserError("Uvoz nije uspio, moguće je da je fajl oštećen. Vaši podaci nisu promijenjeni.");
  }
}
