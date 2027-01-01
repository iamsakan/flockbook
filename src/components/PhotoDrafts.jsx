// Izbor novih slika (kamera ili galerija) i unos njihovih podataka prije spremanja.
import { useRef, useState } from "react";
import { SelectField, TextField } from "./fields";
import { useBlobUrl } from "./Photo";
import { PHOTO_VIEWS } from "../utils/constants";
import { today } from "../utils/dates";
import { errorText } from "../utils/errors";
import { readPhotoDate } from "../utils/exif";
import { newId } from "../utils/ids";
import { processImage } from "../utils/images";
import { G, S } from "../utils/styles";

export const VIEW_OPTIONS = [["", "Nije označeno"], ...PHOTO_VIEWS];

// Stanje izabranih a još nesačuvanih slika. Drži ga ekran koji ih na kraju sačuva.
export function usePhotoDrafts() {
  const [drafts, setDrafts] = useState([]);
  const [progress, setProgress] = useState("");   // nije prazno dok se slike obrađuju
  const [error, setError] = useState("");

  async function addFiles(files) {
    setError("");
    const failed = [];
    // Jedna po jedna: velike slike odjednom bi napunile memoriju telefona.
    for (const [index, file] of files.entries()) {
      setProgress(`Obrađujem sliku ${index + 1} od ${files.length}...`);
      try {
        const date = await readPhotoDate(file);
        const { blob, thumb } = await processImage(file);
        setDrafts(list => [...list, { id: newId(), blob, thumb, date: date || today(), view: "", note: "" }]);
      } catch (e) {
        failed.push({ name: file.name, text: errorText(e) });
      }
    }
    setProgress("");
    if (failed.length) setError(`Slike koje nisu dodane: ${failed.map(f => f.name).join(", ")}. ${failed[0].text}`);
  }

  return {
    drafts, progress, error, addFiles,
    update: (id, change) => setDrafts(list => list.map(d => d.id === id ? { ...d, ...change } : d)),
    remove: id => setDrafts(list => list.filter(d => d.id !== id)),
    clear: () => { setDrafts([]); setError(""); },
  };
}

export function PhotoButtons({ state }) {
  const camera = useRef(null), gallery = useRef(null);
  function choose(event) {
    const files = [...event.target.files];
    event.target.value = "";   // inače se isti fajl ne bi mogao izabrati dvaput zaredom
    if (files.length) state.addFiles(files);
  }
  const button = {...S.actionBtn,flex:1,justifyContent:"center",padding:"12px 8px",opacity:state.progress?0.5:1};
  return (
    <div style={{display:"flex",gap:8}}>
      <input ref={camera} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={choose}/>
      <input ref={gallery} type="file" accept="image/*" multiple style={{display:"none"}} onChange={choose} data-testid="slike-galerija"/>
      <button type="button" style={button} disabled={Boolean(state.progress)} onClick={() => camera.current.click()}>📷 Slikaj</button>
      <button type="button" style={button} disabled={Boolean(state.progress)} onClick={() => gallery.current.click()}>🖼️ Iz galerije</button>
    </div>
  );
}

function Draft({ draft, onChange, onRemove, number }) {
  const url = useBlobUrl(draft.thumb, draft.id);
  return (
    <div role="group" aria-label={`Nova slika ${number}`} style={{background:"var(--card-soft)",border:"1px solid var(--soft)",borderRadius:12,padding:12}}>
      <div style={{display:"flex",gap:12}}>
        <div style={{width:110,height:110,borderRadius:10,overflow:"hidden",flexShrink:0,background:"var(--soft)",position:"relative"}}>
          {url && <img src={url} alt={`Nova slika ${number}`} style={G.photo}/>}
          <button type="button" onClick={onRemove} aria-label={`Ukloni sliku ${number}`} style={{position:"absolute",top:4,right:4,width:36,height:36,borderRadius:"50%",border:"none",background:"rgba(0,0,0,0.65)",color:"#fff",fontSize:15,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{flex:1,minWidth:0,display:"grid",gap:8}}>
          <TextField label="Datum slike" type="date" value={draft.date} onChange={date => onChange({ date })}/>
          <SelectField label="Pogled" value={draft.view} onChange={view => onChange({ view })} options={VIEW_OPTIONS}/>
        </div>
      </div>
      <div style={{marginTop:8}}><TextField label="Bilješka uz sliku" value={draft.note} onChange={note => onChange({ note })}/></div>
    </div>
  );
}

export function PhotoDraftList({ state }) {
  return (
    <>
      {state.progress && <p role="status" style={{...G.empty,padding:"14px 0"}}>{state.progress}</p>}
      {state.error && <p role="alert" style={{color:"var(--red)",fontSize:13,lineHeight:1.5,marginTop:10,overflowWrap:"anywhere"}}>⚠️ {state.error}</p>}
      {state.drafts.length > 0 && (
        <div style={{display:"grid",gap:10,marginTop:12}}>
          {state.drafts.map((d, i) => <Draft key={d.id} number={i + 1} draft={d} onChange={change => state.update(d.id, change)} onRemove={() => state.remove(d.id)}/>)}
        </div>
      )}
    </>
  );
}
