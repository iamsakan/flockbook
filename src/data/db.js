// Opis baze (IndexedDB preko biblioteke Dexie).
// Ovaj fajl koriste samo drugi fajlovi iz foldera data/. Ekrani koriste store.js.
import Dexie from "dexie";

export const db = new Dexie("flockbook");

db.version(1).stores({
  // Ovca zajedno sa svojim vaganjima, tretmanima, podsjetnicima i jagnjenjima.
  sheep: "id",
  // Podaci o slici i mala sličica za liste.
  photos: "id, sheepId",
  // Velike slike. Odvojene su da se ne učitavaju dok ih korisnik ne otvori.
  photoFiles: "id",
  // Pojedinačni podaci: datum zadnje kopije, podaci o migraciji...
  meta: "key",
});
