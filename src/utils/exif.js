// Čita datum snimanja iz JPEG slike. Kamera ga upisuje u dio fajla koji se zove EXIF.
import { isValidDate, today } from "./dates";

const EXIF_POINTER = 0x8769, DATE_TAKEN = 0x9003, DATE_CHANGED = 0x0132;

// Vraća "GGGG-MM-DD" ili null ako datuma nema ili nije uvjerljiv.
export async function readPhotoDate(file) {
  try {
    const data = new DataView(await file.slice(0, 256 * 1024).arrayBuffer());
    const start = findExif(data);
    const date = start === null ? null : readDate(data, start);
    // Kamera s pogrešno podešenim satom zna upisati npr. 1970. ili budući datum.
    return isValidDate(date) && date >= "2000-01-01" && date <= today() ? date : null;
  } catch (error) {
    console.warn("EXIF nije pročitan:", error);   // nije važno, korisnik može upisati datum
    return null;
  }
}

// JPEG se sastoji od dijelova. Svaki počinje oznakom (2 bajta) i dužinom (2 bajta).
function findExif(data) {
  if (data.getUint16(0) !== 0xffd8) return null;            // nije JPEG
  let pos = 2;
  while (pos + 10 < data.byteLength) {
    const marker = data.getUint16(pos), size = data.getUint16(pos + 2);
    if (marker === 0xffe1 && data.getUint32(pos + 4) === 0x45786966) return pos + 10;  // "Exif"
    if (marker === 0xffda || (marker & 0xff00) !== 0xff00) return null;                // počinje sama slika
    pos += 2 + size;
  }
  return null;
}

// EXIF je tabela polja. Svako polje ima 12 bajtova: oznaka, tip, dužina, vrijednost (ili njeno mjesto).
function readDate(data, start) {
  const little = data.getUint16(start) === 0x4949;          // redoslijed bajtova
  const u16 = pos => data.getUint16(pos, little), u32 = pos => data.getUint32(pos, little);

  const readTable = offset => {
    const fields = new Map();
    for (let i = 0; i < u16(start + offset); i++) {
      const pos = start + offset + 2 + i * 12;
      fields.set(u16(pos), u32(pos + 8));
    }
    return fields;
  };

  const main = readTable(u32(start + 4));
  const details = main.has(EXIF_POINTER) ? readTable(main.get(EXIF_POINTER)) : new Map();
  const place = details.get(DATE_TAKEN) ?? main.get(DATE_CHANGED);
  if (place === undefined) return null;
  let text = "";                                            // oblik: "2026:03:12 14:05:00"
  for (let i = 0; i < 10; i++) text += String.fromCharCode(data.getUint8(start + place + i));
  return text.replaceAll(":", "-");
}
