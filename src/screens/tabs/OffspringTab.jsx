import { useApp } from "../../AppContext";
import { SheepAvatar } from "../../components/Photo";
import { STATUS_STYLE } from "../../utils/constants";
import { formatShort, getAge } from "../../utils/dates";
import { SEX_SYMBOL, lastWeights } from "../../utils/names";
import { S } from "../../utils/styles";

export default function OffspringTab({ sheep, offspring, onOpen }) {
  const { nameOf } = useApp();
  return (
    <div style={S.sec}>
      <div style={S.secTit}>Potomci u stadu ({offspring.length})</div>
      {offspring.length === 0 && (
        <div style={{textAlign:"center",padding:"30px 20px"}}>
          <div style={{fontSize:40,marginBottom:12}}>🐑</div>
          <div style={{color:"var(--muted)",fontSize:14}}>Nema zabilježenih potomaka.</div>
          <div style={{color:"var(--muted)",fontSize:12,marginTop:6}}>Pri dodavanju novog jagnjeta odaberite ovu životinju kao majku ili oca.</div>
        </div>
      )}
      {offspring.map(child => {
        const [last] = lastWeights(child);
        const isMother = child.motherId === sheep.id;
        const css = STATUS_STYLE[child.status] || STATUS_STYLE.Aktivna;
        return (
          <div key={child.id} role="button" style={S.offCard} onClick={() => onOpen(child.id)}>
            <SheepAvatar sheep={child} size={48}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                <span style={{...S.sexBadge(child.sex),fontSize:10}}>{SEX_SYMBOL[child.sex]}</span>
                {child.tagNumber && <span style={{...S.tag,fontSize:10,padding:"1px 6px"}}>#{child.tagNumber}</span>}
                <span style={{fontWeight:600,fontSize:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nameOf(child)}</span>
              </div>
              <div style={{display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
                <span style={{background:isMother?"var(--green-bg)":"var(--blue-bg)",color:isMother?"var(--green-2)":"var(--blue)",borderRadius:6,padding:"2px 7px",fontSize:10,fontWeight:700}}>{isMother ? "Majka" : "Otac"}</span>
                <span style={S.pill}>{child.breed}</span>
                <span style={{fontSize:11,color:"var(--muted)"}}>{getAge(child.birthDate)}</span>
                {child.status !== "Aktivna" && <span style={{background:css.bg,color:css.color,borderRadius:20,padding:"1px 7px",fontSize:10}}>{child.status}</span>}
              </div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              {last ? <><div style={{fontWeight:700,fontSize:16,color:"var(--green)"}}>{String(last.weight).replace(".", ",")}<span style={{fontSize:10}}>kg</span></div><div style={{fontSize:10,color:"var(--muted)"}}>{formatShort(last.date)}</div></>
                : <div style={{fontSize:11,color:"var(--muted)"}}>Nema težine</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
