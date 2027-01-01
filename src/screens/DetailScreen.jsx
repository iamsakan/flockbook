import { useMemo, useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import { ParentPicker } from "../components/ParentPicker";
import { SheepAvatar } from "../components/Photo";
import PhotoViewer from "../components/PhotoViewer";
import SalePanel from "../panels/SalePanel";
import { STATUS_OPTIONS, STATUS_STYLE } from "../utils/constants";
import { daysFromNow, getAge } from "../utils/dates";
import { SEX_BADGE, lastWeights } from "../utils/names";
import { S, TITLE_FONT } from "../utils/styles";
import { hasUnsaved } from "../utils/unsaved";
import CompareScreen from "./CompareScreen";
import OverviewTab from "./tabs/OverviewTab";
import PhotosTab from "./tabs/PhotosTab";
import WeightTab from "./tabs/WeightTab";
import MedicalTab from "./tabs/MedicalTab";
import RemindersTab from "./tabs/RemindersTab";
import LambingTab from "./tabs/LambingTab";
import OffspringTab from "./tabs/OffspringTab";
import HistoryTab from "./tabs/HistoryTab";

export default function DetailScreen({ sheep, tab, onTab, onOpen, onEdit, onBackToList }) {
  const { sheep: flock, photosOf, mainPhotoOf, save, nameOf, confirmDiscard } = useApp();
  const [picking, setPicking] = useState(null);     // "mother" ili "father"
  const [selling, setSelling] = useState(false);
  const [viewing, setViewing] = useState(null);     // {photoId, view}: slika preko cijelog ekrana
  const [comparing, setComparing] = useState(null); // {view}: poređenje slika

  const offspring = useMemo(() => flock.filter(s => s.motherId === sheep.id || s.fatherId === sheep.id), [flock, sheep.id]);
  const pending = sheep.reminders.filter(r => !r.done);
  const overdue = pending.filter(r => daysFromNow(r.dueDate) < 0).length;
  const [last] = lastWeights(sheep);
  const mainPhoto = mainPhotoOf(sheep);
  const ss = STATUS_STYLE[sheep.status] || STATUS_STYLE.Aktivna;
  const count = n => (n ? ` (${n})` : "");

  const TABS = [
    ["pregled", "📋 Pregled"],
    ["slike", `📷 Slike${count(photosOf(sheep.id).length)}`],
    ["tezina", "⚖️ Težina"],
    ["medicinski", "💉 Medicinski"],
    ["podsjetnici", `🔔 Alarmi${count(pending.length)}`],
    ["jagnjenje", `🐣 Jagnjenje${count(sheep.lambings.length)}`],
    ["potomci", `👶 Potomci${count(offspring.length)}`],
    ["historija", "📅 Historija"],
  ];

  // Prije odlaska s kartice ili profila pitaj ako ima nesačuvanog unosa.
  const leave = action => async () => { if (!hasUnsaved() || await confirmDiscard()) action(); };

  function changeStatus(status) {
    if (status === "Prodana") setSelling(true);
    else if (status !== sheep.status) save(() => store.updateSheep(sheep.id, { status }));
  }

  async function chooseParent(id) {
    const field = picking === "mother" ? "motherId" : "fatherId";
    if (await save(() => store.updateSheep(sheep.id, { [field]: id }))) setPicking(null);
  }

  return (
    <div style={S.app}>
      <div style={{...S.hdr,paddingBottom:16}}>
        <button style={S.backBtn} onClick={leave(onBackToList)}>← Stado</button>
        <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap",justifyContent:"flex-end"}}>
          {sheep.tagNumber && <span style={S.tag}>#{sheep.tagNumber}</span>}
          <span style={S.sexBadge(sheep.sex)}>{SEX_BADGE[sheep.sex]}</span>
          <span style={{background:ss.bg,color:ss.color,border:`1px solid ${ss.border}`,borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}}>{sheep.status}</span>
          <button style={S.editBtn("var(--green)")} onClick={leave(onEdit)}>✏️ Uredi</button>
        </div>
      </div>

      <div style={{padding:"0 20px",display:"flex",alignItems:"center",gap:16}}>
        <button aria-label={mainPhoto ? "Otvori sliku" : "Dodaj sliku"} onClick={mainPhoto ? () => setViewing({ photoId: mainPhoto.id, view: "" }) : leave(() => onTab("slike"))} style={{position:"relative",background:"none",border:"none",padding:0,cursor:"pointer",flexShrink:0}}>
          <SheepAvatar sheep={sheep} size={68} style={{background:"var(--card)",border:"2px solid var(--border)"}}/>
          {!mainPhoto && <span aria-hidden="true" style={{position:"absolute",bottom:4,right:4,background:"var(--green)",borderRadius:4,width:18,height:18,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10}}>📷</span>}
        </button>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontSize:22,fontWeight:700,fontFamily:TITLE_FONT,overflowWrap:"anywhere"}}>{nameOf(sheep)}</div>
          <div style={{color:"var(--muted)",fontSize:13,marginTop:2}}>{[sheep.breed, sheep.birthDate && getAge(sheep.birthDate)].filter(Boolean).join(" · ")}</div>
          {overdue > 0 && <div style={{marginTop:4,background:"var(--red-bg)",border:"1px solid var(--red-border)",borderRadius:6,padding:"3px 8px",fontSize:11,color:"var(--red)",display:"inline-block"}}>⚠️ {overdue} kasni</div>}
        </div>
        {last && <div style={{textAlign:"right",flexShrink:0}}><div style={{fontSize:26,fontWeight:700,color:"var(--green)"}}>{String(last.weight).replace(".", ",")}<span style={{fontSize:14}}>kg</span></div><div style={{fontSize:11,color:"var(--muted)"}}>Posljednja</div></div>}
      </div>

      <div style={{padding:"10px 20px 0",display:"flex",gap:6,overflowX:"auto"}}>
        {STATUS_OPTIONS.map(st => <button key={st} aria-pressed={sheep.status === st} onClick={() => changeStatus(st)} style={S.chip(sheep.status === st, STATUS_STYLE[st])}>{st}</button>)}
      </div>

      <div style={S.tabBar} role="tablist">
        {TABS.map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} style={S.tab(tab === key)} onClick={leave(() => onTab(key))}>{label}</button>)}
      </div>

      <div style={{paddingBottom:80}}>
        {tab === "pregled"     && <OverviewTab sheep={sheep} offspring={offspring} onOpen={onOpen} onPickParent={setPicking} onEditSale={() => setSelling(true)} onDeleted={onBackToList}/>}
        {tab === "slike"       && <PhotosTab sheep={sheep} onView={(photoId, view) => setViewing({ photoId, view })} onCompare={view => setComparing({ view })}/>}
        {tab === "tezina"      && <WeightTab sheep={sheep}/>}
        {tab === "medicinski"  && <MedicalTab sheep={sheep}/>}
        {tab === "podsjetnici" && <RemindersTab sheep={sheep}/>}
        {tab === "jagnjenje"   && <LambingTab sheep={sheep} onOpen={onOpen}/>}
        {tab === "potomci"     && <OffspringTab sheep={sheep} offspring={offspring} onOpen={onOpen}/>}
        {tab === "historija"   && <HistoryTab sheep={sheep}/>}
      </div>

      {picking && <ParentPicker mode={picking} childId={sheep.id} currentId={picking === "mother" ? sheep.motherId : sheep.fatherId} onSelect={chooseParent} onClose={() => setPicking(null)}/>}
      {viewing && <PhotoViewer sheep={sheep} startId={viewing.photoId} view={viewing.view} onClose={() => setViewing(null)}/>}
      {comparing && <CompareScreen sheep={sheep} startView={comparing.view} onClose={() => setComparing(null)}/>}
      {selling && <SalePanel sheep={sheep} onClose={() => setSelling(false)}/>}
    </div>
  );
}
