import { useState } from "react";
import { useApp } from "../../AppContext";
import * as store from "../../data/store";
import { Thumb } from "../../components/Photo";
import { PhotoButtons, PhotoDraftList, usePhotoDrafts } from "../../components/PhotoDrafts";
import ViewFilter from "../../components/ViewFilter";
import { SaveButton } from "../../components/fields";
import { BackStep } from "../../utils/backButton";
import { formatDate, getAge } from "../../utils/dates";
import { G, S } from "../../utils/styles";
import { useUnsaved } from "../../utils/unsaved";

// Slike s istim datumom idu zajedno: [{date, photos}, ...], najnovije prve.
function groupByDate(photos) {
  const groups = [];
  for (const photo of photos) {
    if (groups.at(-1)?.date !== photo.date) groups.push({ date: photo.date, photos: [] });
    groups.at(-1).photos.push(photo);
  }
  return groups;
}

export default function PhotosTab({ sheep, onView, onCompare }) {
  const { photosOf, save, confirmDiscard } = useApp();
  const [view, setView] = useState("");
  const state = usePhotoDrafts();
  const hasDrafts = state.drafts.length > 0;
  useUnsaved(hasDrafts || Boolean(state.progress));

  const all = photosOf(sheep.id);
  const shown = all.filter(p => !view || p.view === view);

  async function discard() { if (await confirmDiscard()) state.clear(); }
  async function submit() {
    if (await save(() => store.addPhotos(sheep.id, state.drafts))) state.clear();
  }

  return (
    <div style={S.sec}>
      <PhotoButtons state={state}/>
      <PhotoDraftList state={state}/>
      {hasDrafts && !state.progress && <>
        <BackStep onBack={discard}/>
        <SaveButton style={{marginTop:14}} onSave={submit}>Sačuvaj slike ({state.drafts.length})</SaveButton>
        <button style={G.cancelBtn} onClick={discard}>Odustani</button>
      </>}

      {all.length > 0 && <button style={{...G.blueBtn,width:"100%",margin:"10px 0 14px"}} onClick={() => onCompare(view)}>⇄ Uporedi slike</button>}
      {all.length > 0 && <ViewFilter photos={all} value={view} onChange={setView}/>}
      {all.length === 0 && !hasDrafts && !state.progress && <p style={{...G.empty,padding:30,lineHeight:1.6}}>Nema slika. Uslikajte životinju iz više uglova, da je kasnije lakše prepoznate.</p>}
      {all.length > 0 && shown.length === 0 && <p style={G.empty}>Nema slika iz ovog pogleda.</p>}

      {groupByDate(shown).map(group => (
        <div key={group.date} style={{marginTop:16}}>
          <div style={{fontSize:13,fontWeight:600,marginBottom:8}}>
            {formatDate(group.date)}
            {sheep.birthDate && <span style={{color:"var(--label)",fontWeight:400}}> · starost {getAge(sheep.birthDate, group.date)}</span>}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3, 1fr)",gap:6}}>
            {group.photos.map(photo => (
              <button key={photo.id} data-testid="slika" aria-label={`Otvori sliku: ${photo.view || "bez pogleda"}, ${formatDate(photo.date)}`} onClick={() => onView(photo.id, view)}
                style={{position:"relative",aspectRatio:"1",border:"1px solid var(--border)",borderRadius:10,overflow:"hidden",padding:0,background:"var(--soft)",cursor:"pointer",fontSize:30}}>
                <Thumb photo={photo}/>
                {sheep.mainPhotoId === photo.id && <span aria-label="Glavna slika" style={{position:"absolute",top:4,right:4,background:"rgba(0,0,0,0.6)",color:"#fbbf24",borderRadius:6,padding:"1px 5px",fontSize:13}}>★</span>}
                <span style={{position:"absolute",left:0,right:0,bottom:0,background:"rgba(0,0,0,0.6)",color:"#fff",fontSize:11,lineHeight:1.3,padding:"3px 5px",fontFamily:"inherit"}}>
                  {[photo.view, sheep.birthDate && getAge(sheep.birthDate, photo.date)].filter(Boolean).join(" · ") || "Bez pogleda"}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
