// Rad bez interneta. Service worker (sw.js) pravi vite-plugin-pwa pri buildu;
// on sačuva sve fajlove aplikacije u telefon. Ovdje ga samo registrujemo i pratimo nove verzije.
import { useEffect, useState } from "react";

const HOUR = 60 * 60 * 1000;

let waiting = null;          // nova verzija koja čeka da je korisnik prihvati
const listeners = new Set();
const setWaiting = worker => { waiting = worker; listeners.forEach(tell => tell(worker)); };

export async function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return;
  try {
    const registration = await navigator.serviceWorker.register("./sw.js");
    if (registration.waiting && navigator.serviceWorker.controller) setWaiting(registration.waiting);

    registration.addEventListener("updatefound", () => {
      const worker = registration.installing;
      worker?.addEventListener("statechange", () => {
        // Bez "controller" je ovo prva instalacija, a ne nova verzija.
        if (worker.state === "installed" && navigator.serviceWorker.controller) setWaiting(worker);
      });
    });

    // Aplikacija zna biti otvorena danima, pa povremeno sami provjerimo ima li nove verzije.
    let lastCheck = Date.now();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible" || !navigator.onLine || Date.now() - lastCheck < HOUR) return;
      lastCheck = Date.now();
      registration.update().catch(error => console.warn("Provjera nove verzije nije uspjela:", error));
    });
  } catch (error) {
    console.error("Rad bez interneta nije uključen:", error);
  }
}

export function useNewVersion() {
  const [worker, setWorker] = useState(waiting);
  useEffect(() => {
    listeners.add(setWorker);
    return () => { listeners.delete(setWorker); };
  }, []);
  return worker !== null;
}

// Poziva se samo na dugme. Stranica se nigdje drugdje ne osvježava sama.
export function applyNewVersion() {
  navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
  waiting.postMessage({ type: "SKIP_WAITING" });
}

// Da li su fajlovi aplikacije već sačuvani u telefonu.
export async function isOfflineReady() {
  const registration = await navigator.serviceWorker?.getRegistration();
  return Boolean(registration?.active);
}

export const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
