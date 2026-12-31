import { useEffect, useState } from "react";
import * as store from "../data/store";
import { useBlobUrl } from "./Photo";
import { useBackButton } from "../utils/backButton";

export default function PhotoViewer({ photo, name, onClose }) {
  const [blob, setBlob] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    store.getPhotoFile(photo).then(b => b ? setBlob(b) : setFailed(true))
      .catch(e => { console.error("Slika nije učitana:", e); setFailed(true); });
  }, [photo.id]);
  const url = useBlobUrl(blob, photo.id);
  useBackButton(onClose);

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.97)",zIndex:300,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}} onClick={onClose}>
      <div style={{position:"absolute",top:20,left:20,right:64,color:"#e8ede9",fontSize:15,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{name}</div>
      <button onClick={onClose} aria-label="Zatvori" style={{position:"absolute",top:14,right:14,background:"rgba(255,255,255,0.18)",border:"none",borderRadius:"50%",width:44,height:44,cursor:"pointer",fontSize:22,color:"#fff"}}>✕</button>
      {url && <img src={url} alt={name} style={{maxWidth:"96vw",maxHeight:"80vh",objectFit:"contain",borderRadius:14}} onClick={e => e.stopPropagation()}/>}
      {failed && <p role="alert" style={{color:"#f87171"}}>Slika se ne može prikazati.</p>}
      <div style={{marginTop:16,color:"#6b7c6e",fontSize:12}}>Dodirnite za zatvaranje</div>
    </div>
  );
}
