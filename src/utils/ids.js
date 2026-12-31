// Jedinstven ID za svaki novi zapis.
export function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // randomUUID postoji samo na https i localhost. Ovo je za probu na telefonu preko
  // kućne mreže (http://192.168...): isti oblik ID-a od nasumičnih brojeva.
  const hex = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20)}`;
}
