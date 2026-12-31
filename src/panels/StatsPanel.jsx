import { useApp } from "../AppContext";
import Sheet from "../components/Sheet";
import { GESTATION_DAYS, STATUS_STYLE } from "../utils/constants";
import { addDays, daysFromNow, formatDate, reminderUrgency, today } from "../utils/dates";
import { displayName, lastWeights } from "../utils/names";
import { S } from "../utils/styles";

function StatRow({ label, value, sub, color = "#4ade80" }) {
  return (
    <div style={{background:"#1c2620",border:"1px solid #2a3830",borderRadius:12,padding:"12px 14px",marginBottom:8}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{color:"#7b9b82",fontSize:13}}>{label}</span>
        <span style={{color,fontWeight:700,fontSize:20}}>{value}</span>
      </div>
      {sub && <div style={{fontSize:11,color:"#6b7c6e",marginTop:3}}>{sub}</div>}
    </div>
  );
}

export default function StatsPanel({ onClose }) {
  const { sheep } = useApp();
  const year = today().slice(0, 4);
  const active = sheep.filter(s => s.status === "Aktivna");
  const weighed = active.filter(s => s.weights.length > 0);
  const average = weighed.length
    ? (weighed.reduce((sum, s) => sum + lastWeights(s)[0].weight, 0) / weighed.length).toFixed(1).replace(".", ",") + " kg"
    : "—";
  const lambsThisYear = sheep.flatMap(s => s.lambings).filter(l => (l.date || "").startsWith(year))
    .reduce((sum, l) => sum + (Number(l.lambCount) || 0), 0);
  const noWeight = active.length - weighed.length;
  const reminders = sheep.flatMap(s => s.reminders).map(r => reminderUrgency(r.dueDate, r.done));
  const late = reminders.filter(u => u === "overdue").length, soon = reminders.filter(u => u === "soon").length;
  const births = sheep
    .filter(s => s.matingDate && s.sex === "F")
    .map(s => ({ sheep: s, date: addDays(s.matingDate, GESTATION_DAYS) }))
    .map(b => ({ ...b, days: daysFromNow(b.date) }))
    .filter(b => b.days > -14 && b.days < 60)
    .sort((a, b) => a.days - b.days);

  return (
    <Sheet title="📊 Statistike stada" onClose={onClose}>
      <div style={{padding:"14px 20px 0"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
          {[["Aktivne","Aktivna"],["Prodane","Prodana"],["Uginule","Uginula"],["Izgubljene","Izgubljena"]].map(([label, key]) => (
            <div key={key} style={{background:STATUS_STYLE[key].bg,border:`1px solid ${STATUS_STYLE[key].border}`,color:STATUS_STYLE[key].color,borderRadius:12,padding:"12px 14px",textAlign:"center"}}>
              <div style={{fontWeight:700,fontSize:24}}>{sheep.filter(s => s.status === key).length}</div>
              <div style={{fontSize:11,marginTop:2}}>{label}</div>
            </div>
          ))}
        </div>
        <StatRow label="Prosječna težina stada" value={average} sub={`Izvagano: ${weighed.length} od ${active.length} aktivnih`}/>
        <StatRow label="Janjad ove godine" value={lambsThisYear} sub={`${year}. godina`}/>
        <StatRow label="Ovce bez mjerenja težine" value={noWeight} sub={noWeight > 0 ? "Treba izvagati" : "Sve aktivne ovce imaju mjerenja ✓"} color={noWeight > 0 ? "#fbbf24" : undefined}/>
        <StatRow label="Podsjetnici koji kasne" value={late} sub={`Uskoro (unutar 7 dana): ${soon}`} color={late > 0 ? "#f87171" : undefined}/>

        {births.length > 0 && <div style={{...S.secTit,color:"#c4b5fd",margin:"14px 0 8px"}}>Očekivani porodi</div>}
        {births.map(({ sheep: s, date, days }) => (
          <div key={s.id} style={S.purpleBox}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontWeight:600,fontSize:14,color:"#e8ede9"}}>{displayName(s)}</div>
                <div style={{fontSize:12,color:"#c4b5fd",marginTop:2}}>Parenje: {formatDate(s.matingDate)}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontWeight:700,color:days<0?"#f87171":days<=7?"#fbbf24":"#c4b5fd",fontSize:15}}>
                  {days < 0 ? `${-days} d kasni` : days === 0 ? "Danas!" : days === 1 ? "Sutra" : `Za ${days} d`}
                </div>
                <div style={{fontSize:11,color:"#6b7c6e"}}>{formatDate(date)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  );
}
