// Dugme "Nazad" na telefonu zatvara gornji prozor ili ekran, a ne cijelu aplikaciju.
//
// Svaki otvoreni prozor doda svoju funkciju na stog "handlers", a u historiji browsera
// držimo tačno onoliko koraka koliko ima otvorenih prozora.
import { useEffect, useRef } from "react";

const handlers = [];
let syncTimer = null;
let goingBack = false;   // true dok mi sami vraćamo historiju (tada to nije pritisak na "Nazad")

const historyDepth = () => history.state?.depth || 0;

function syncHistory() {
  if (goingBack) return;
  const extra = historyDepth() - handlers.length;
  if (extra > 0) {
    goingBack = true;
    history.go(-extra);   // završi se malo kasnije i javi kroz "popstate"
    return;
  }
  for (let depth = historyDepth() + 1; depth <= handlers.length; depth++) history.pushState({ depth }, "");
}

function scheduleSync() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncHistory, 0);
}

window.addEventListener("popstate", () => {
  if (goingBack) goingBack = false;
  // Ako je koraka manje nego otvorenih prozora, korisnik je pritisnuo "Nazad".
  else if (historyDepth() < handlers.length) handlers[handlers.length - 1].current();
  scheduleSync();
});

scheduleSync();  // poslije osvježavanja stranice mogu ostati stari koraci

export function useBackButton(onBack) {
  const latest = useRef(onBack);
  latest.current = onBack;
  useEffect(() => {
    handlers.push(latest);
    scheduleSync();
    return () => {
      handlers.splice(handlers.indexOf(latest), 1);
      scheduleSync();
    };
  }, []);
}

// Isto kao gore, ali kao komponenta (kad broj koraka nije unaprijed poznat).
export function BackStep({ onBack }) {
  useBackButton(onBack);
  return null;
}

// Čeka da se završi vraćanje historije. Osvježavanje stranice pokrenuto usred
// vraćanja browser bi odbacio, pa se ovo poziva prije njega.
export async function historySettled() {
  for (let i = 0; i < 20; i++) {
    await new Promise(resolve => setTimeout(resolve, 50));
    if (!goingBack && historyDepth() === handlers.length) return;
  }
}
