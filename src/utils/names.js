// Kako se životinja zove na ekranu.

export const emoji = sex => (sex === "M" ? "🐏" : "🐑");

export const displayName = sheep => sheep.name || `Ovca #${sheep.tagNumber}`;
export const shortName   = sheep => sheep.name || `#${sheep.tagNumber}`;

// Zadnje i pretposljednje vaganje (ili undefined).
export const lastWeights = sheep =>
  [...sheep.weights].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 2);
