import { useApp } from "../AppContext";
import Sheet from "../components/Sheet";
import { URGENCY_STYLE } from "../utils/constants";
import { daysFromNow, formatDate, reminderUrgency } from "../utils/dates";
import { shortName } from "../utils/names";
import { G } from "../utils/styles";

export default function AllRemindersPanel({ onNavigate, onClose }) {
  const { sheep } = useApp();
  const all = sheep
    .flatMap(s => s.reminders.map(r => ({ ...r, owner: s })))
    .sort((a, b) => a.done !== b.done ? (a.done ? 1 : -1) : a.dueDate.localeCompare(b.dueDate));
  const count = kind => all.filter(r => reminderUrgency(r.dueDate, r.done) === kind).length;
  const late = count("overdue"), soon = count("soon");

  return (
    <Sheet title="Svi podsjetnici" onClose={onClose} subtitle={<>
      {late > 0 && <span style={{color:"#f87171"}}>{late} kasni · </span>}
      {soon > 0 && <span style={{color:"#fbbf24"}}>{soon} uskoro · </span>}
      {all.length} ukupno
    </>}>
      <div style={{padding:"12px 20px 0"}}>
        {all.length === 0 && <p style={{...G.empty,padding:30}}>Nema podsjetnika.</p>}
        {all.map(r => {
          const us = URGENCY_STYLE[reminderUrgency(r.dueDate, r.done)], d = daysFromNow(r.dueDate);
          return (
            <div key={r.owner.id + r.id} role="button" style={{background:us.bg,border:`1px solid ${us.border}`,borderRadius:12,padding:"12px 14px",marginBottom:8,cursor:"pointer"}} onClick={() => onNavigate(r.owner.id)}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:14,marginBottom:2,textDecoration:r.done?"line-through":"none",color:r.done?"#6b7c6e":"#e8ede9"}}>{r.title}</div>
                  <div style={{fontSize:12,color:"#7b9b82"}}>🐑 {shortName(r.owner)}</div>
                  <div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>{formatDate(r.dueDate)}</div>
                </div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                  <span style={{background:us.badgeBg,color:us.badge,border:`1px solid ${us.border}`,borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}}>{us.label}</span>
                  {!r.done && <span style={{fontSize:11,color:"#6b7c6e"}}>{d < 0 ? `${-d} d kasni` : d === 0 ? "Danas" : `za ${d} d`}</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}
