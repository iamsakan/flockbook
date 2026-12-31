import { useEffect, useState } from "react";
import { useApp } from "../AppContext";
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

export function Thumb({ photo, alt = "" }) {
  const url = useBlobUrl(photo.thumb, photo.id);
  if (!photo.thumb) return <span aria-label={alt}>🖼️</span>;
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
