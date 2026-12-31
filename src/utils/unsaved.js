// Pamti da li je negdje otvorena forma s unosom koji nije sačuvan.
import { useEffect, useRef } from "react";

const dirtyForms = new Set();

export const hasUnsaved = () => dirtyForms.size > 0;

// Korisnik je pristao da se unos odbaci, pa ga ne treba pitati još jednom.
export const forgetUnsaved = () => dirtyForms.clear();

export function useUnsaved(dirty) {
  const form = useRef({}).current;
  useEffect(() => {
    if (!dirty) return;
    dirtyForms.add(form);
    return () => { dirtyForms.delete(form); };
  }, [dirty, form]);
}

// Osvježavanje ili zatvaranje stranice usred unosa: browser prvo pita korisnika.
window.addEventListener("beforeunload", event => { if (hasUnsaved()) event.preventDefault(); });
