import { useMemo, useState } from "react";
import { useApp } from "../AppContext";
import Sheet from "./Sheet";
import { SheepAvatar } from "./Photo";
import { STATUS_STYLE } from "../utils/constants";
import { getAge } from "../utils/dates";
import { withDescendants } from "../utils/family";
import { SEX_SYMBOL } from "../utils/names";
import { G } from "../utils/styles";

// Odabir životinje iz mreže sa slikama.
// clearLabel (npr. "Bez majke") dodaje opciju da se odabir ukloni.
export function SheepPicker({ title, list, currentId, clearLabel, emptyText, onSelect, onClose }) {
  const { nameOf } = useApp();
  const [search, setSearch] = useState("");
  const q = search.trim().toLowerCase();
  const shown = list
    .filter(s => nameOf(s).toLowerCase().includes(q) || s.tagNumber.toLowerCase().includes(q))
    .sort((a, b) => (b.status === "Aktivna") - (a.status === "Aktivna") || nameOf(a).localeCompare(nameOf(b), "bs", { numeric: true }));

  return (
    <Sheet title={title} onClose={onClose}>
      <div style={{padding:"14px 20px 0"}}>
        {clearLabel && (
          <button onClick={() => onSelect(null)} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",width:"100%",textAlign:"left",fontFamily:"inherit",background:!currentId?"var(--green-bg)":"var(--card)",border:`1px solid ${!currentId?"var(--green-border)":"var(--border)"}`,borderRadius:12,marginBottom:14,cursor:"pointer"}}>
            <span aria-hidden="true" style={{width:46,height:46,borderRadius:10,background:"var(--soft)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0,color:"var(--text)"}}>✕</span>
            <span style={{flex:1}}>
              <span style={{display:"block",fontWeight:600,fontSize:14,color:"var(--text)"}}>{clearLabel}</span>
              <span style={{fontSize:12,color:"var(--muted)"}}>Uklonite odabir</span>
            </span>
            {!currentId && <span style={{color:"var(--green)",fontSize:18,fontWeight:700}}>✓</span>}
          </button>
        )}
        {list.length > 6 && <input style={{...G.input,marginBottom:14}} type="search" aria-label="Pretraga" placeholder="🔍 Ime ili oznaka..." value={search} onChange={e => setSearch(e.target.value)}/>}
        {shown.length === 0 && <p style={G.empty}>{list.length ? "Nema pronađenih ovaca." : emptyText}</p>}

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,paddingBottom:20}}>
          {shown.map(s => {
            const sel = s.id === currentId;
            const ss = STATUS_STYLE[s.status] || STATUS_STYLE.Aktivna;
            return (
              <button key={s.id} aria-pressed={sel} onClick={() => onSelect(s.id)} style={{background:sel?"var(--green-bg)":"var(--card)",border:`${sel?2:1}px solid ${sel?"var(--green)":"var(--border)"}`,borderRadius:14,padding:"14px 10px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:8,position:"relative",minWidth:0,fontFamily:"inherit"}}>
                <SheepAvatar sheep={s} size={70} style={{border:`2px solid ${sel?"var(--green)":"var(--border)"}`,borderRadius:14}}/>
                <span style={{textAlign:"center",width:"100%"}}>
                  <span style={{display:"block",fontWeight:600,fontSize:13,color:sel?"var(--green)":"var(--text)",lineHeight:1.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",padding:"0 4px"}}>{nameOf(s)}</span>
                  <span style={{display:"block",fontSize:11,color:"var(--muted)",marginTop:2}}>{SEX_SYMBOL[s.sex]} {s.tagNumber && `#${s.tagNumber}`} · {getAge(s.birthDate)}</span>
                </span>
                {s.status !== "Aktivna" && <span style={{background:ss.bg,color:ss.color,borderRadius:6,padding:"1px 7px",fontSize:10,fontWeight:700}}>{s.status}</span>}
                {sel && <span style={{position:"absolute",top:6,right:6,background:"var(--green)",borderRadius:"50%",width:20,height:20,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:900,color:"var(--on-green)"}}>✓</span>}
              </button>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

// mode: "mother" ili "father". childId je životinja kojoj biramo roditelja (nema ga kod nove ovce).
export function ParentPicker({ mode, childId, currentId, onSelect, onClose }) {
  const { sheep } = useApp();
  const isMother = mode === "mother";
  // Nude se i životinje nepoznatog spola. Potomci se ne nude, jer ne mogu biti roditelji.
  const list = useMemo(() => {
    const excluded = childId ? withDescendants(childId, sheep) : new Set();
    return sheep.filter(s => s.id === currentId || (s.sex !== (isMother ? "M" : "F") && !excluded.has(s.id)));
  }, [sheep, childId, currentId, isMother]);

  return <SheepPicker title={isMother ? "Odaberi majku" : "Odaberi oca"} clearLabel={isMother ? "Bez majke" : "Bez oca"}
    emptyText={isMother ? "Nema ovaca u stadu." : "Nema ovnova u stadu."}
    list={list} currentId={currentId} onSelect={onSelect} onClose={onClose}/>;
}

// Dugme u formi koje pokazuje odabranog roditelja.
export function ParentSelectButton({ label, parent, placeholder, onClick }) {
  const { nameOf } = useApp();
  return (
    <div>
      <span style={G.lbl}>{label}</span>
      <button type="button" aria-label={label} onClick={onClick} style={{display:"flex",alignItems:"center",gap:10,background:"var(--field)",border:"1px solid var(--field-border)",borderRadius:10,padding:"8px 12px",cursor:"pointer",minHeight:54,width:"100%",textAlign:"left",fontFamily:"inherit"}}>
        {parent ? <SheepAvatar sheep={parent} size={38}/>
          : <span aria-hidden="true" style={{width:38,height:38,borderRadius:8,background:"var(--soft)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,color:"var(--muted)"}}>+</span>}
        <span style={{flex:1,minWidth:0,fontSize:14,fontWeight:parent?600:400,color:parent?"var(--text)":"var(--muted)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
          {parent ? nameOf(parent) : placeholder}
          {parent?.name && parent.tagNumber && <span style={{display:"block",fontWeight:400,fontSize:11,color:"var(--muted)"}}>#{parent.tagNumber}</span>}
        </span>
        <span aria-hidden="true" style={{color:parent?"var(--green)":"var(--muted)",fontSize:16}}>›</span>
      </button>
    </div>
  );
}
