import { formatShort, newestFirst } from "../../utils/dates";
import { kgText } from "../../utils/numbers";
import { G, S } from "../../utils/styles";
import { lambText } from "../../utils/text";
import { LAMB_SEX } from "./LambingForm";

const LOOK = {
  weight:  {icon:"⚖️", iconBg:"var(--soft)", bg:"var(--card-soft)", border:"var(--soft)"},
  medical: {icon:"💉", iconBg:"var(--blue-bg)", bg:"var(--blue-soft)", border:"var(--blue-border)"},
  lambing: {icon:"🐣", iconBg:"var(--purple-strong)", bg:"var(--purple-bg)", border:"var(--purple-border)"},
  reminder:{icon:"✅", iconBg:"var(--green-bg)", bg:"var(--card)", border:"var(--border)"},
};

function buildTimeline(sheep) {
  return [
    ...sheep.weights.map(data => ({ type: "weight", date: data.date, data })),
    ...sheep.medicals.map(data => ({ type: "medical", date: data.date, data })),
    ...sheep.lambings.map(data => ({ type: "lambing", date: data.date, data })),
    ...sheep.reminders.filter(r => r.done).map(data => ({ type: "reminder", date: data.dueDate, data })),
  ].sort(newestFirst);
}

function Event({ type, data }) {
  const title = {fontWeight:600,fontSize:14}, note = data.notes && <div style={{fontSize:12,color:"var(--muted)",marginTop:2}}>{data.notes}</div>;
  if (type === "weight") return <><div style={{...title,color:"var(--green)",fontSize:15}}>{kgText(data.weight)}</div><div style={{fontSize:12,color:"var(--muted)"}}>Težina zabilježena</div></>;
  if (type === "medical") return <><div style={title}>{data.name}</div><div style={{fontSize:12,color:"var(--blue)"}}>{data.type}{data.vet ? ` · ${data.vet}` : ""}</div>{note}</>;
  if (type === "lambing") return <><div style={title}>Jagnjenje: {lambText(data.lambCount)}</div><div style={{fontSize:12,color:"var(--purple)"}}>{LAMB_SEX[data.lambSex] || "Nepoznato"}{data.ramName && data.ramName !== "Nepoznat" ? ` · 🐏 ${data.ramName}` : ""}</div>{note}</>;
  return <><div style={title}>{data.title}</div><div style={{fontSize:12,color:"var(--green)"}}>✓ Završeno</div></>;
}

export default function HistoryTab({ sheep }) {
  const timeline = buildTimeline(sheep);
  return (
    <div style={S.sec}>
      <div style={S.secTit}>Cijela historija</div>
      {timeline.length === 0 && <p style={G.empty}>Nema događaja.</p>}
      {timeline.map(({ type, date, data }, i) => {
        const look = LOOK[type], isLast = i === timeline.length - 1;
        return (
          <div key={type + data.id} style={{display:"flex",gap:12,marginBottom:4}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
              <div style={{width:32,height:32,borderRadius:10,background:look.iconBg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>{look.icon}</div>
              {!isLast && <div style={{width:2,flex:1,background:"var(--line)",minHeight:12,marginTop:4}}/>}
            </div>
            <div style={{background:look.bg,border:`1px solid ${look.border}`,borderRadius:12,padding:"11px 14px",flex:1,marginBottom:isLast?0:8}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div><Event type={type} data={data}/></div>
                <span style={{fontSize:12,color:"var(--muted)",flexShrink:0,marginLeft:8}}>{formatShort(date)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
