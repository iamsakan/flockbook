// Obrada slika prije spremanja.
import { UserError } from "./errors";

const MAX_SIDE   = 1600;  // najduža strana velike slike
const THUMB_SIDE = 400;   // najduža strana sličice za liste

const UNREADABLE = "Slika se ne može pročitati. Ovaj telefon možda ne podržava njen format (npr. HEIC). " +
  "U postavkama kamere izaberite format JPEG ili pošaljite snimak ekrana te slike.";

// Učita fajl kao sliku. Browser pri tome sam ispravi orijentaciju zapisanu u EXIF-u.
async function loadImage(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth) throw new Error("prazna slika");
    return img;
  } catch (error) {
    console.error("Slika nije pročitana:", blob.type, error);
    throw new UserError(UNREADABLE);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Nacrta sliku smanjenu na zadanu veličinu i vrati je kao JPEG.
async function drawJpeg(img, maxSide, quality) {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width  = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";                 // providni PNG bi inače dobio crnu pozadinu
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
  canvas.width = canvas.height = 0;       // odmah oslobodi memoriju (važno na iPhoneu)
  if (!blob) throw new UserError("Slika se ne može obraditi. Zatvorite druge aplikacije i pokušajte ponovo.");
  return blob;
}

// Velika slika + sličica od fajla koji je korisnik izabrao.
export async function processImage(file) {
  const img = await loadImage(file);
  return {
    blob:  await drawJpeg(img, MAX_SIDE, 0.8),
    thumb: await drawJpeg(img, THUMB_SIDE, 0.75),
  };
}

export async function makeThumb(blob) {
  return drawJpeg(await loadImage(blob), THUMB_SIDE, 0.75);
}

// Stare slike su bile tekst "data:image/jpeg;base64,....". Vraća Blob s istim sadržajem.
export function dataUrlToBlob(dataUrl) {
  const match = /^data:([^;,]*)(?:;[^;,]*)*;base64,(.+)$/s.exec(dataUrl || "");
  if (!match) throw new UserError("Stara slika nije u očekivanom obliku.");
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: match[1] || "image/jpeg" });
}
