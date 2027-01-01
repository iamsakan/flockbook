import { useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import { usePhotoUrl } from "./Photo";
import ZoomImage from "./ZoomImage";
import PhotoEditPanel from "../panels/PhotoEditPanel";
import { useBackButton } from "../utils/backButton";
import { formatDate, getAge } from "../utils/dates";
import { S } from "../utils/styles";

// Slike se uvijek gledaju na crnoj pozadini, pa boje ovdje ne zavise od izgleda aplikacije.
const round = {background:"rgba(255,255,255,0.18)",border:"none",borderRadius:"50%",width:44,height:44,cursor:"pointer",fontSize:20,color:"#fff",flexShrink:0};
const action = {background:"transparent",border:"none",color:"#e8ede9",fontSize:13,padding:"12px 10px",cursor:"pointer",fontFamily:"inherit"};

// Pregled slika jedne ovce preko cijelog ekrana.
// view: ako je zadan (npr. "Glava"), lista se samo kroz slike iz tog pogleda.
export default function PhotoViewer({ sheep, startId, view, onClose }) {
  const { photosOf, nameOf, save, ask } = useApp();
  const [position, setPosition] = useState({ id: startId, index: 0 });
  const [editing, setEditing] = useState(false);
  useBackButton(onClose);

  const photos = photosOf(sheep.id).filter(p => !view || p.view === view);
  // Kad slika nestane iz niza (obrisana ili joj je promijenjen pogled), prikaži onu koja je došla na njeno mjesto.
  const found = photos.findIndex(p => p.id === position.id);
  const index = found >= 0 ? found : Math.min(position.index, photos.length - 1);
  const photo = photos[index];
  const { url, failed } = usePhotoUrl(photo);
  if (!photo) return null;

  const isMain = sheep.mainPhotoId === photo.id;
  const go = step => { const next = index + step; if (photos[next]) setPosition({ id: photos[next].id, index: next }); };

  async function remove() {
    if (!(await ask({ title: "Obrisati ovu sliku?", yes: "Obriši", danger: true }))) return;
    setPosition({ id: photo.id, index });
    const isLast = photos.length === 1;
    if (await save(() => store.deletePhoto(photo.id), { text: "Slika je obrisana", undo: () => store.restorePhoto(photo.id) }) && isLast) onClose();
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={`Slike: ${nameOf(sheep)}`} style={{position:"fixed",inset:0,background:"#000",zIndex:150,display:"flex",flexDirection:"column",
      fontFamily:S.app.fontFamily,color:"#e8ede9",paddingTop:"env(safe-area-inset-top)",paddingBottom:"env(safe-area-inset-bottom)"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px"}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:15,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nameOf(sheep)}</div>
          <div style={{fontSize:12,color:"#a3b5a8",marginTop:2}}>
            {[formatDate(photo.date), sheep.birthDate && `starost ${getAge(sheep.birthDate, photo.date)}`, photo.view].filter(Boolean).join(" · ")}
          </div>
        </div>
        <span data-testid="redni-broj" style={{fontSize:13,color:"#a3b5a8"}}>{index + 1} / {photos.length}</span>
        <button onClick={onClose} aria-label="Zatvori" style={round}>✕</button>
      </div>

      <div style={{flex:1,minHeight:0,position:"relative"}}>
        <ZoomImage key={photo.id} src={url} alt={[nameOf(sheep), photo.view, formatDate(photo.date)].filter(Boolean).join(", ")} onSwipe={go}/>
        {failed && <p role="alert" style={{position:"absolute",bottom:10,left:20,right:20,textAlign:"center",color:"#f87171",fontSize:14}}>Velika slika se ne može učitati iz memorije.</p>}
        {index > 0 && <button onClick={() => go(-1)} aria-label="Prethodna slika" style={{...round,position:"absolute",left:8,top:"calc(50% - 22px)"}}>‹</button>}
        {index < photos.length - 1 && <button onClick={() => go(1)} aria-label="Sljedeća slika" style={{...round,position:"absolute",right:8,top:"calc(50% - 22px)"}}>›</button>}
      </div>

      {photo.note && <div style={{padding:"10px 18px 0",fontSize:14,lineHeight:1.4,maxHeight:80,overflowY:"auto"}}>📝 {photo.note}</div>}
      <div style={{display:"flex",justifyContent:"space-around",padding:"6px 6px 10px"}}>
        <button style={{...action,color:isMain?"#fbbf24":action.color}} aria-pressed={isMain} disabled={isMain} onClick={() => save(() => store.setMainPhoto(sheep.id, photo.id), { text: "Glavna slika je promijenjena" })}>{isMain ? "★ Glavna slika" : "☆ Postavi kao glavnu"}</button>
        <button style={action} onClick={() => setEditing(true)}>✏️ Uredi</button>
        <button style={{...action,color:"#f87171"}} onClick={remove}>🗑️ Obriši</button>
      </div>
      {editing && <PhotoEditPanel photo={photo} onClose={() => setEditing(false)}/>}
    </div>
  );
}
