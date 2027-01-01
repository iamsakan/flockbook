import { useMemo, useState } from "react";
import { useApp } from "../AppContext";
import { SheepAvatar } from "../components/Photo";
import PhotoViewer from "../components/PhotoViewer";
import { BACKUP_REMINDER_DAYS, STATUS_OPTIONS, STATUS_STYLE } from "../utils/constants";
import { daysFromNow, formatDate, getAge, toDateText } from "../utils/dates";
import { SEX_SYMBOL, lastWeights } from "../utils/names";
import { isInstalled } from "../utils/pwa";
import { G, S } from "../utils/styles";
import { plural, sheepText } from "../utils/text";

const needsAttention = r => !r.done && daysFromNow(r.dueDate) <= 7;

function Banner({ icon, title, text, onClick }) {
  return (
    <button onClick={onClick} style={S.banner}>
      <span aria-hidden="true" style={{fontSize:20}}>{icon}</span>
      <span style={{flex:1}}>
        <span style={{display:"block",fontSize:13,fontWeight:600,color:"var(--yellow)"}}>{title}</span>
        <span style={{display:"block",fontSize:11,color:"var(--yellow-2)"}}>{text}</span>
      </span>
      <span aria-hidden="true" style={{color:"var(--yellow)",fontSize:16}}>›</span>
    </button>
  );
}

function BackupBanner({ onOpen }) {
  const { sheep, lastBackup } = useApp();
  if (sheep.length === 0) return null;
  const date = lastBackup && toDateText(new Date(lastBackup));
  if (date && -daysFromNow(date) <= BACKUP_REMINDER_DAYS) return null;
  return <Banner icon="💾" onClick={() => onOpen("backup")}
    title={date ? `Zadnja rezervna kopija: ${formatDate(date)}` : "Još nemate rezervnu kopiju"}
    text="Dodirnite da je napravite"/>;
}

function SheepCard({ sheep, offspringCount, onOpen, onPhoto }) {
  const { mainPhotoOf, nameOf } = useApp();
  const photo = mainPhotoOf(sheep);
  const [latest, previous] = lastWeights(sheep);
  const diff = latest && previous ? latest.weight - previous.weight : null;
  const pending = sheep.reminders.filter(r => !r.done).length;
  const hasAlert = sheep.reminders.some(needsAttention);
  const ss = STATUS_STYLE[sheep.status] || STATUS_STYLE.Aktivna;
  return (
    <div role="button" aria-label={nameOf(sheep)} data-testid="ovca" style={S.card(hasAlert, sheep.status)} onClick={onOpen}>
      <div style={{position:"relative",flexShrink:0,cursor:photo?"zoom-in":"pointer"}} onClick={photo ? e => { e.stopPropagation(); onPhoto(photo); } : undefined}>
        <SheepAvatar sheep={sheep} size={70} style={{border:"2px solid var(--border)"}}/>
        {hasAlert && <span aria-hidden="true" style={{position:"absolute",top:-4,right:-4,background:"var(--yellow)",color:"var(--bg)",fontWeight:700,borderRadius:8,fontSize:10,width:16,height:16,display:"flex",alignItems:"center",justifyContent:"center"}}>!</span>}
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
          {sheep.tagNumber ? <span style={S.tag}>#{sheep.tagNumber}</span>
            : <span style={S.sexBadge(sheep.sex)}>{SEX_SYMBOL[sheep.sex]}</span>}
          <span style={{fontWeight:600,fontSize:15,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nameOf(sheep)}</span>
        </div>
        <div style={{display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
          {sheep.breed && <span style={S.pill}>{sheep.breed}</span>}
          {sheep.status !== "Aktivna" && <span style={{background:ss.bg,color:ss.color,borderRadius:20,padding:"2px 8px",fontSize:11,fontWeight:600}}>{sheep.status}</span>}
          <span style={{fontSize:12,color:"var(--muted)"}}>{sheep.birthDate && getAge(sheep.birthDate)}</span>
          {sheep.medicals.length > 0 && <span style={{fontSize:12,color:"var(--blue)"}}>💉{sheep.medicals.length}</span>}
          {pending > 0 && <span style={{fontSize:12,color:hasAlert?"var(--yellow)":"var(--muted)"}}>🔔{pending}</span>}
          {offspringCount > 0 && <span style={{fontSize:12,color:"var(--purple)"}}>👶{offspringCount}</span>}
        </div>
      </div>
      <div style={{textAlign:"right",flexShrink:0}}>
        {latest ? <>
          <div style={{fontWeight:700,fontSize:18,color:"var(--green)"}}>{String(latest.weight).replace(".", ",")}<span style={{fontSize:11}}>kg</span></div>
          {diff !== null && <div style={{fontSize:11,color:diff>=0?"var(--green)":"var(--red)"}}>{diff >= 0 ? "▲" : "▼"} {Math.abs(diff).toFixed(1).replace(".", ",")}</div>}
        </> : <div style={{fontSize:12,color:"var(--muted)"}}>Nema težine</div>}
      </div>
    </div>
  );
}

// filter = {search, status}; čuva ga App da ostane isti kad se korisnik vrati s profila.
export default function ListScreen({ filter, setFilter, onOpenSheep, onOpenPanel, onAdd }) {
  const { sheep, sheepById, nameOf } = useApp();
  const [viewing, setViewing] = useState(null);   // {sheep, startId}

  const offspringCount = useMemo(() => {
    const counts = new Map();
    for (const s of sheep) for (const id of [s.motherId, s.fatherId]) if (id) counts.set(id, (counts.get(id) || 0) + 1);
    return counts;
  }, [sheep]);

  const q = filter.search.trim().toLowerCase();
  const filtered = sheep.filter(s => (filter.status === "Sve" || s.status === filter.status) &&
    [nameOf(s), s.tagNumber, s.breed].some(text => text.toLowerCase().includes(q)));
  const alertCount = sheep.flatMap(s => s.reminders).filter(needsAttention).length;

  const boxes = [
    {label:"Ukupno", value:sheep.length, icon:"🐑"},
    {label:"Ovce",   value:sheep.filter(s => s.sex === "F").length, icon:"♀"},
    {label:"Ovnovi", value:sheep.filter(s => s.sex === "M").length, icon:"♂"},
    {label:"Aktivne",value:sheep.filter(s => s.status === "Aktivna").length, icon:"✅"},
  ];
  const unknown = sheep.filter(s => s.sex === "N").length;
  if (unknown > 0) boxes.splice(3, 0, {label:"Spol?", value:unknown, icon:"?"});

  return (
    <div style={S.app}>
      <div style={S.hdr}>
        <div><div style={S.title}>🐑 Moje ovce</div><div style={S.sub}>{sheepText(sheep.length)} u stadu</div></div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <button onClick={() => onOpenPanel("reminders")} aria-label="Svi podsjetnici" style={S.iconBtn(alertCount > 0)}>
            🔔{alertCount > 0 && <span style={{position:"absolute",top:-4,right:-4,background:"var(--red)",color:"#fff",borderRadius:10,fontSize:10,fontWeight:700,padding:"1px 5px"}}>{alertCount}</span>}
          </button>
          <button onClick={() => onOpenPanel("menu")} style={S.iconBtn(false)} aria-label="Više akcija">⋯</button>
          <button style={S.addBtn} onClick={onAdd} aria-label="Dodaj ovcu">+</button>
        </div>
      </div>

      <div style={{display:"flex",gap:6,padding:"14px 20px 0"}}>
        {boxes.map(b => (
          <div key={b.label} style={{flex:1,minWidth:0,background:"var(--card)",border:"1px solid var(--border)",borderRadius:12,padding:"8px 7px 8px 9px"}}>
            <div aria-hidden="true" style={{fontSize:16,marginBottom:2}}>{b.icon}</div>
            <div style={{fontSize:18,fontWeight:700,color:"var(--green)"}}>{b.value}</div>
            <div style={{fontSize:10,color:"var(--muted)"}}>{b.label}</div>
          </div>
        ))}
      </div>

      {alertCount > 0 && <Banner icon="⚠️" title={`${plural(alertCount, "podsjetnik zahtijeva", "podsjetnika zahtijevaju", "podsjetnika zahtijeva")} pažnju`} text="Dodirnite za prikaz svih" onClick={() => onOpenPanel("reminders")}/>}
      <BackupBanner onOpen={onOpenPanel}/>

      <div style={{padding:"10px 20px 0"}}>
        <input style={{...G.input,padding:"11px 14px",marginBottom:8}} type="search" aria-label="Pretraga" placeholder="🔍 Ime, oznaka ili pasmina..." value={filter.search} onChange={e => setFilter({ ...filter, search: e.target.value })}/>
        <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:4}}>
          {["Sve", ...STATUS_OPTIONS].map(st => <button key={st} aria-pressed={filter.status === st} onClick={() => setFilter({ ...filter, status: st })} style={S.chip(filter.status === st, STATUS_STYLE[st])}>{st}</button>)}
        </div>
      </div>

      <div style={{paddingBottom:80}}>
        {sheep.length === 0 && (
          <div style={{textAlign:"center",padding:"50px 30px"}}>
            <div style={{fontSize:44,marginBottom:12}}>🐑</div>
            <div style={{fontSize:16,fontWeight:600}}>Stado je prazno</div>
            <div style={{color:"var(--label)",fontSize:14,lineHeight:1.5,marginTop:6}}>Dodajte prvu ovcu ili uvezite rezervnu kopiju.</div>
            <button style={{...G.saveBtn,marginTop:18}} onClick={onAdd}>+ Dodaj prvu ovcu</button>
            <button style={{...G.blueBtn,width:"100%",marginTop:10}} onClick={() => onOpenPanel("import")}>Uvezi rezervnu kopiju</button>
            {!isInstalled() && <button style={{...G.cancelBtn,marginTop:10}} onClick={() => onOpenPanel("install")}>📲 Prvo dodajte aplikaciju na početni ekran</button>}
          </div>
        )}
        {sheep.length > 0 && filtered.length === 0 && <p style={{...G.empty,padding:40,fontSize:14}}>Nema pronađenih ovaca.</p>}
        {filtered.map(s => <SheepCard key={s.id} sheep={s} offspringCount={offspringCount.get(s.id) || 0} onOpen={() => onOpenSheep(s.id)} onPhoto={photo => setViewing({ sheep: s, startId: photo.id })}/>)}
      </div>
      {viewing && <PhotoViewer sheep={sheepById.get(viewing.sheep.id) || viewing.sheep} startId={viewing.startId} onClose={() => setViewing(null)}/>}
    </div>
  );
}
