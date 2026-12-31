// Množina u bosanskom ima tri oblika:
//   1, 21, 31...      -> "1 ovca"
//   2, 3, 4, 22...    -> "2 ovce"
//   0, 5-20, 25...    -> "5 ovaca"
export function pick(count, one, few, many) {
  const last = count % 10, lastTwo = count % 100;
  if (last === 1 && lastTwo !== 11) return one;
  if (last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return few;
  return many;
}

export const plural = (count, one, few, many) => `${count} ${pick(count, one, few, many)}`;

export const sheepText = n => plural(n, "ovca", "ovce", "ovaca");
export const photoText = n => plural(n, "slika", "slike", "slika");
export const lambText  = n => plural(n, "jagnje", "jagnjeta", "jagnjadi");
export const dayText   = n => plural(n, "dan", "dana", "dana");
