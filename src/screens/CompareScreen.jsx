import { useState } from "react";
import { useApp } from "../AppContext";
import { SheepPicker } from "../components/ParentPicker";
import { SheepAvatar, Thumb, usePhotoUrl } from "../components/Photo";
import ViewFilter from "../components/ViewFilter";
import ZoomImage from "../components/ZoomImage";
import { useBackButton } from "../utils/backButton";
import { formatDate, getAge } from "../utils/dates";
import { G, S } from "../utils/styles";

// Jedna strana poređenja: ovca, velika slika i sličice za izbor.
function Side({ label, sheep, photos, photo, onChangeSheep, onChoose }) {
  const { nameOf } = useApp();
  const { url } = usePhotoUrl(photo);
  return (
    <div role="group" aria-label={label} style={{flex:1,minWidth:0}}>
      <button onClick={onChangeSheep} aria-label={`Promijeni ovcu: ${nameOf(sheep)}`} style={{display:"flex",alignItems:"center",gap:6,width:"100%",background:"var(--card)",border:"1px solid var(--border)",borderRadius:10,padding:6,color:"var(--text)",fontFamily:"inherit",cursor:"pointer",textAlign:"left"}}>
        <SheepAvatar sheep={sheep} size={30} style={{borderRadius:7}}/>
        <span style={{flex:1,minWidth:0,fontSize:12,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nameOf(sheep)}</span>
        <span aria-hidden="true" style={{color:"var(--label)"}}>▾</span>
      </button>
      <div style={{height:"46vh",marginTop:6,background:photo?"#000":"var(--soft)",borderRadius:10,overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center"}}>
        {photo ? <ZoomImage key={photo.id} src={url} alt={`${nameOf(sheep)}, ${formatDate(photo.date)}`}/> : <p style={G.empty}>Nema slika iz ovog pogleda.</p>}
      </div>
      <div style={{fontSize:12,textAlign:"center",padding:"6px 0",minHeight:48,lineHeight:1.5}}>
        {photo && <>{formatDate(photo.date)}<br/><span style={{color:"var(--label)"}}>{[sheep.birthDate && getAge(sheep.birthDate, photo.date), photo.view].filter(Boolean).join(" · ")}</span></>}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
        {photos.map(p => (
          <button key={p.id} aria-pressed={p.id === photo?.id} aria-label={`Izaberi sliku: ${formatDate(p.date)}`} onClick={() => onChoose(p.id)}
            style={{aspectRatio:"1",padding:0,borderRadius:8,overflow:"hidden",background:"var(--soft)",cursor:"pointer",border:`2px solid ${p.id===photo?.id?"var(--green)":"var(--border)"}`}}><Thumb photo={p}/></button>
        ))}
      </div>
    </div>
  );
}

// Dvije slike jedna pored druge: ista ovca kroz vrijeme ili dvije ovce iz istog pogleda.
export default function CompareScreen({ sheep, startView, onClose }) {
  const { sheep: flock, sheepById, photosOf } = useApp();
  const [view, setView] = useState(startView);
  const [sides, setSides] = useState([{ sheepId: sheep.id, photoId: null }, { sheepId: sheep.id, photoId: null }]);
  const [picking, setPicking] = useState(null);   // 0 ili 1: strana za koju se bira ovca
  useBackButton(onClose);

  const setSide = (index, change) => setSides(list => list.map((side, i) => i === index ? { ...side, ...change } : side));
  const animals = sides.map(side => sheepById.get(side.sheepId) || sheep);
  const isSame = animals[0].id === animals[1].id;

  const withPhotos = flock.filter(s => photosOf(s.id).length > 0);
  const allPhotos = [...new Set(animals)].flatMap(a => photosOf(a.id));

  return (
    <div role="dialog" aria-modal="true" aria-label="Poređenje slika" style={{...S.app,position:"fixed",inset:0,margin:"0 auto",zIndex:150,overflowY:"auto",maxWidth:700,
      paddingTop:"env(safe-area-inset-top)",paddingBottom:"calc(20px + env(safe-area-inset-bottom))"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 12px 10px"}}>
        <button style={S.backBtn} onClick={onClose}>← Nazad</button>
        <span style={{...S.title,fontSize:18}}>Uporedi</span>
      </div>
      <div style={{padding:"0 12px 10px"}}><ViewFilter photos={allPhotos} value={view} onChange={setView}/></div>
      <div style={{display:"flex",gap:8,padding:"0 12px"}}>
        {animals.map((animal, i) => {
          const photos = photosOf(animal.id).filter(p => !view || p.view === view);
          // Dok korisnik ne izabere: najnovija slika. Kod iste ovce lijevo ide najstarija, da se vidi razlika.
          const photo = photos.find(p => p.id === sides[i].photoId) || (isSame && i === 0 ? photos.at(-1) : photos[0]);
          return <Side key={i} label={i === 0 ? "Lijeva slika" : "Desna slika"} sheep={animal} photos={photos} photo={photo} onChangeSheep={() => setPicking(i)} onChoose={photoId => setSide(i, { photoId })}/>;
        })}
      </div>
      {picking !== null && <SheepPicker title="Odaberi ovcu" list={withPhotos} currentId={animals[picking].id} emptyText="Nijedna ovca nema slika."
        onSelect={sheepId => { setSide(picking, { sheepId, photoId: null }); setPicking(null); }} onClose={() => setPicking(null)}/>}
    </div>
  );
}
