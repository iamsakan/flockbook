// Greška čiji je tekst napisan za korisnika i smije se prikazati takav kakav je.
export class UserError extends Error {}

export function isQuotaError(error) {
  // Dexie pravu grešku nekad umota u svoju (polje "inner").
  for (let e = error; e; e = e.inner) if (e.name === "QuotaExceededError") return true;
  return false;
}

// Pretvara tehničku grešku u rečenicu koju korisnik razumije.
export function errorText(error) {
  if (error instanceof UserError) return error.message;
  if (isQuotaError(error)) return "Memorija telefona je puna. Oslobodite prostor pa pokušajte ponovo.";
  return "Upis u memoriju telefona nije uspio. Pokušajte ponovo.";
}
