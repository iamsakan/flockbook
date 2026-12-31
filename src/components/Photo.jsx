import { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import { emoji } from "../utils/names";
import { G, S } from "../utils/styles";

// Blob iz baze pretvara u adresu koju <img> može prikazati, i poslije je oslobodi.
// key kaže kad je to stvarno druga slika (baza pri svakom čitanju vrati novi Blob objekat).
export function useBlobUrl(blob, key) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!blob) { setUrl(null); return; }
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [key, Boolean(blob)]);
  return url;
}

// Adresa velike slike. Dok se ona učitava, vraća sličicu.
export function usePhotoUrl(photo) {
  const [file, setFile] = useState({ id: null, blob: null, failed: false });
  useEffect(() => {
    if (!photo) return;
    let current = true;   // korisnik je možda već prešao na drugu sliku
    store.getPhotoFile(photo)
      .then(blob => { if (current) setFile({ id: photo.id, blob, failed: !blob }); })
      .catch(error => {
        console.error("Slika nije učitana:", error);
        if (current) setFile({ id: photo.id, blob: null, failed: true });
      });
    return () => { current = false; };
  }, [photo?.id]);
  const isReady = photo && file.id === photo.id;
  const full = useBlobUrl(isReady ? file.blob : null, photo?.id);
  const thumb = useBlobUrl(photo?.thumb, photo?.id);
  return { url: full || thumb, failed: Boolean(isReady && file.failed) };
}

export function Thumb({ photo, alt = "" }) {
  const url = useBlobUrl(photo.thumb, photo.id);
  if (!photo.thumb) return <span role="img" aria-label={alt || "Slika"}>🖼️</span>;
  return url && <img src={url} alt={alt} style={G.photo}/>;
}

// Kvadratić s glavnom slikom ovce, a ako slike nema, sa sličicom životinje.
export function SheepAvatar({ sheep, size, style }) {
  const photo = useApp().mainPhotoOf(sheep);
  return (
    <div style={{...S.avatar,width:size,height:size,fontSize:Math.round(size*0.42),...style}}>
      {photo ? <Thumb photo={photo}/> : <span aria-hidden="true">{emoji(sheep.sex)}</span>}
    </div>
  );
}
