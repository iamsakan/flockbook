// Podaci i radnje koje trebaju skoro svakom ekranu. Ekran ih dobije preko useApp().
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import * as store from "./data/store";
import { errorText } from "./utils/errors";
import { displayName } from "./utils/names";
import { photoText, sheepText } from "./utils/text";
import { applyTheme } from "./utils/theme";
import Toast from "./components/Toast";
import ConfirmDialog from "./components/ConfirmDialog";

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const NORMAL_TOAST_MS = 2500, UNDO_TOAST_MS = 8000;

export function AppProvider({ children }) {
  const [flock, setFlock] = useState(null);     // {sheep, photos, lastBackup, theme}; null dok se učitava
  const [startError, setStartError] = useState(null);
  const [toast, setToast] = useState(null);
  const [question, setQuestion] = useState(null);
  const toastTimer = useRef(null);

  // ── Poruke ────────────────────────────────────────────────────────────────
  const showToast = useCallback(next => {
    clearTimeout(toastTimer.current);
    setToast(next && { ...next, key: Date.now() });
    // Greška ostaje na ekranu dok je korisnik ne zatvori.
    if (next && next.type !== "error") {
      toastTimer.current = setTimeout(() => setToast(null), next.undo ? UNDO_TOAST_MS : next.ms || NORMAL_TOAST_MS);
    }
  }, []);

  // Pitanje s dva dugmeta. Koristi se kao: if (await ask({title, text, yes})) ...
  const ask = useCallback(q => new Promise(resolve => setQuestion({ ...q, resolve })), []);
  const answer = value => { question.resolve(value); setQuestion(null); };

  const confirmDiscard = useCallback(() => ask({ title: "Odbaciti unos?", text: "Ono što ste unijeli nije sačuvano.",
    yes: "Odbaci", no: "Nastavi unos", danger: true }), [ask]);

  // ── Podaci ────────────────────────────────────────────────────────────────
  const refresh = useCallback(async () => setFlock(await store.loadFlock()), []);

  // Svaki upis ide kroz ovu funkciju. Poruka o uspjehu se prikaže tek kad je
  // action() završen, dakle kad su podaci stvarno u bazi. Vraća true ili false,
  // pa forma zna smije li se zatvoriti.
  const save = useCallback(async (action, { text = "Sačuvano", undo } = {}) => {
    try {
      await action();
    } catch (error) {
      console.error("Upis nije uspio:", error);
      showToast({ type: "error", text: "Nije sačuvano! " + errorText(error) });
      return false;
    }
    showToast({ text, undo: undo && (() => save(undo, { text: "Vraćeno" })) });
    try {
      await refresh();
    } catch (error) {
      console.error("Osvježavanje prikaza nije uspjelo:", error);
      showToast({ type: "error", text: "Podaci su sačuvani, ali prikaz nije osvježen. Zatvorite i ponovo otvorite aplikaciju." });
    }
    return true;
  }, [refresh, showToast]);

  const start = useCallback(async () => {
    setStartError(null);
    try {
      const migration = await store.initStore();
      await refresh();
      if (migration && (migration.sheep > 0 || migration.failedPhotos > 0)) {
        const lost = migration.failedPhotos ? ` Broj slika koje se nisu mogle prebaciti: ${migration.failedPhotos}.` : "";
        showToast({ type: migration.failedPhotos ? "error" : "ok", ms: 6000,
          text: `Stari podaci su prebačeni: ${sheepText(migration.sheep)}, ${photoText(migration.photos)}.${lost}` });
      }
    } catch (error) {
      console.error("Pokretanje nije uspjelo:", error);
      setStartError(error);
    }
    store.requestPersistence().catch(error => console.warn("Trajna memorija nije odobrena:", error));
  }, [refresh, showToast]);

  useEffect(() => { start(); }, [start]);

  // Kad se korisnik vrati u aplikaciju: konačno ukloni obrisano i osvježi prikaz (možda je prošla ponoć).
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      store.purgeDeleted().then(refresh).catch(error => console.error("Osvježavanje nije uspjelo:", error));
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  // ── Izgled: svijetli ili tamni ────────────────────────────────────────────
  const theme = flock?.theme || "light";
  useEffect(() => applyTheme(theme), [theme]);

  // ── Slike po ovci, najnovija prva ─────────────────────────────────────────
  const photosBySheep = useMemo(() => {
    const map = new Map();
    for (const photo of flock?.photos || []) {
      if (!map.has(photo.sheepId)) map.set(photo.sheepId, []);
      map.get(photo.sheepId).push(photo);
    }
    for (const list of map.values()) {
      list.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
    }
    return map;
  }, [flock]);

  const value = useMemo(() => {
    const sheep = flock?.sheep || [];
    const sheepById = new Map(sheep.map(s => [s.id, s]));
    const photosOf = id => photosBySheep.get(id) || [];
    return {
      loaded: flock !== null, startError, start, sheep, lastBackup: flock?.lastBackup || null,
      photoCount: flock?.photos.length || 0, theme,
      sheepById, photosOf,
      nameOf: s => displayName(s, sheepById),
      mainPhotoOf: s => photosOf(s.id).find(p => p.id === s.mainPhotoId) || photosOf(s.id)[0] || null,
      refresh, save, ask, confirmDiscard, showToast,
    };
  }, [flock, theme, photosBySheep, startError, start, refresh, save, ask, confirmDiscard, showToast]);

  return (
    <AppContext.Provider value={value}>
      {children}
      {question && <ConfirmDialog {...question} onAnswer={answer} />}
      {toast && <Toast key={toast.key} {...toast} onClose={() => showToast(null)} />}
    </AppContext.Provider>
  );
}
