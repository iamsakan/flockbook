// Kako se životinja zove na ekranu.

export const emoji = sex => (sex === "M" ? "🐏" : "🐑");

export const SEX_TEXT   = { F: "Žensko", M: "Muško", N: "Nepoznato" };
export const SEX_SYMBOL = { F: "♀", M: "♂", N: "?" };
export const SEX_BADGE  = { F: "♀ Ovca", M: "♂ Ovan", N: "Spol nepoznat" };

// Tek rođeno jagnje često nema ni ime ni broj, pa ga zovemo po majci: "Jagnje od #47".
// sheepById je mapa svih ovaca. U ekranima koristite nameOf iz useApp().
export function displayName(sheep, sheepById) {
  if (sheep.name) return sheep.name;
  if (sheep.tagNumber) return `${sheep.sex === "M" ? "Ovan" : "Ovca"} #${sheep.tagNumber}`;
  const mother = sheepById.get(sheep.motherId), father = sheepById.get(sheep.fatherId);
  if (mother?.tagNumber) return `Jagnje od #${mother.tagNumber}`;
  if (mother?.name) return `Jagnje (majka: ${mother.name})`;
  if (father?.name || father?.tagNumber) return `Jagnje (otac: ${father.name || "#" + father.tagNumber})`;
  return "Bez oznake";
}

// Zadnje i pretposljednje vaganje (ili undefined).
export const lastWeights = sheep =>
  [...sheep.weights].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 2);
