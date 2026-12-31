import { useMemo } from "react";
import { useApp } from "../AppContext";
import Sheet from "./Sheet";
import { SheepAvatar } from "./Photo";
import { STATUS_STYLE } from "../utils/constants";
import { getAge } from "../utils/dates";
import { displayName } from "../utils/names";
import { G } from "../utils/styles";

// Odabir majke ili oca iz mreže sa slikama. mode: "mother" ili "father".
export function ParentPicker({ mode, excludeId, currentId, onSelect, onClose }) {
  const { sheep } = useApp();
  const isMother = mode === "mother";

  const eligible = useMemo(() =>
    sheep
      .filter(s => (isMother ? s.sex === "F" : s.sex === "M") && s.id !== excludeId)
      .sort((a, b) =>
        (b.status === "Aktivna") - (a.status === "Aktivna") || displayName(a).localeCompare(displayName(b), "bs", { numeric: true })),
  [sheep, isMother, excludeId]);

  return (
    <Sheet title={isMother ? "Odaberi majku" : "Odaberi oca"} onClose={onClose}>
      <div style={{padding:"14px 20px 0"}}>
        <div role="button" onClick={() => onSelect(null)} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:!currentId?"#1f2d1f":"#1c2620",border:`1px solid ${!currentId?"#2d4a35":"#2a3830"}`,borderRadius:12,marginBottom:14,cursor:"pointer"}}>
          <div style={{width:46,height:46,borderRadius:10,background:"#243329",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>✕</div>
          <div style={{flex:1}}>
            <div style={{fontWeight:600,fontSize:14,color:"#e8ede9"}}>{isMother ? "Bez majke" : "Bez oca"}</div>
            <div style={{fontSize:12,color:"#6b7c6e"}}>Uklonite odabir</div>
          </div>
          {!currentId && <span style={{color:"#4ade80",fontSize:18,fontWeight:700}}>✓</span>}
        </div>

        {eligible.length === 0 && <p style={G.empty}>{isMother ? "Nema ovaca u stadu." : "Nema ovnova u stadu."}</p>}

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,paddingBottom:20}}>
          {eligible.map(s => {
            const sel = s.id === currentId;
            const ss = STATUS_STYLE[s.status] || STATUS_STYLE.Aktivna;
            return (
              <div key={s.id} role="button" onClick={() => onSelect(s.id)} style={{background:sel?"#1f2d1f":"#1c2620",border:`${sel?2:1}px solid ${sel?"#4ade80":"#2a3830"}`,borderRadius:14,padding:"14px 10px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:8,position:"relative",minWidth:0}}>
                <SheepAvatar sheep={s} size={70} style={{border:`2px solid ${sel?"#4ade80":"#2a3830"}`,borderRadius:14}}/>
                <div style={{textAlign:"center",width:"100%"}}>
                  <div style={{fontWeight:600,fontSize:13,color:sel?"#4ade80":"#e8ede9",lineHeight:1.2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",padding:"0 4px"}}>{displayName(s)}</div>
                  <div style={{fontSize:11,color:"#6b7c6e",marginTop:2}}>#{s.tagNumber} · {getAge(s.birthDate)}</div>
                </div>
                {s.status !== "Aktivna" && <span style={{background:ss.bg,color:ss.color,borderRadius:6,padding:"1px 7px",fontSize:10,fontWeight:700}}>{s.status}</span>}
                {sel && <div style={{position:"absolute",top:6,right:6,background:"#4ade80",borderRadius:"50%",width:20,height:20,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:900,color:"#0d1f14"}}>✓</div>}
              </div>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

// Dugme u formi koje pokazuje odabranog roditelja.
export function ParentSelectButton({ label, parent, placeholder, onClick }) {
  return (
    <div>
      <span style={G.lbl}>{label}</span>
      <button type="button" aria-label={label} onClick={onClick} style={{display:"flex",alignItems:"center",gap:10,background:"#111714",border:"1px solid #2a3830",borderRadius:10,padding:"8px 12px",cursor:"pointer",minHeight:54,width:"100%",textAlign:"left",fontFamily:"inherit"}}>
        {parent ? (
          <>
            <SheepAvatar sheep={parent} size={38}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontWeight:600,fontSize:14,color:"#e8ede9",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{displayName(parent)}</div>
              <div style={{fontSize:11,color:"#6b7c6e"}}>#{parent.tagNumber}</div>
            </div>
            <span style={{color:"#4ade80",fontSize:16}}>›</span>
          </>
        ) : (
          <>
            <div style={{width:38,height:38,borderRadius:8,background:"#243329",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,color:"#6b7c6e"}}>+</div>
            <span style={{color:"#6b7c6e",fontSize:14,flex:1}}>{placeholder}</span>
            <span style={{color:"#6b7c6e",fontSize:16}}>›</span>
          </>
        )}
      </button>
    </div>
  );
}
