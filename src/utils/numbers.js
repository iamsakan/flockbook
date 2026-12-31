// "52,3" i "52.3" -> 52.3; null ako tekst nije broj veći od nule
export function parsePositive(text) {
  const value = Number(String(text).trim().replace(",", "."));
  return Number.isFinite(value) && value > 0 ? value : null;
}

export const kgText = weight => `${String(weight).replace(".", ",")} kg`;

export function formatSize(bytes) {
  if (bytes === undefined) return "nepoznato";
  const mb = bytes / (1024 * 1024);
  const text = mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(1)} MB`;
  return text.replace(".", ",");
}
