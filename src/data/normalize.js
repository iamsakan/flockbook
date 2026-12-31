// Dovodi ovcu iz bilo kojeg izvora (stari localStorage, stari JSON, ZIP) u jedan isti oblik.
import { newId } from "../utils/ids";

export const LISTS = ["weights", "medicals", "reminders", "lambings"];

const text = value => (value === null || value === undefined ? "" : String(value));

// Svaki zapis mora imati svoj ID. Zapisi bez ID-a, ili s ID-em koji već postoji, dobiju novi.
function normalizeList(list) {
  const used = new Set();
  return (Array.isArray(list) ? list : [])
    .filter(item => item && typeof item === "object")
    .map(item => {
      const id = item.id && !used.has(item.id) ? item.id : newId();
      used.add(id);
      return { ...item, id };
    });
}

export function normalizeSheep(raw, index = 0) {
  const now = Date.now();
  // Ostala polja (...raw) čuvamo i kad ih ne poznajemo, da se ništa ne izgubi.
  const { photo, ...rest } = raw;
  const sheep = {
    ...rest,
    id: raw.id ? String(raw.id) : newId(),
    name: text(raw.name),
    tagNumber: text(raw.tagNumber),
    breed: text(raw.breed),
    birthDate: text(raw.birthDate),
    sex: raw.sex === "M" || raw.sex === "F" ? raw.sex : "N",
    color: text(raw.color),
    notes: text(raw.notes),
    status: raw.status || "Aktivna",
    motherId: raw.motherId || null,
    fatherId: raw.fatherId || null,
    matingDate: raw.matingDate || null,
    saleInfo: raw.saleInfo || null,
    mainPhotoId: raw.mainPhotoId || null,
    // Redoslijed u listi ide po vremenu unosa, pa stare ovce zadrže svoj redoslijed.
    createdAt: raw.createdAt || now + index,
    updatedAt: raw.updatedAt || now,
  };
  for (const list of LISTS) sheep[list] = normalizeList(raw[list]);
  sheep.weights = sheep.weights.map(w => ({ ...w, weight: Number(w.weight) }));
  return sheep;
}
