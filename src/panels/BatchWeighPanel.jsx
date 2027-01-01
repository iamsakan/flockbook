import { useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import Sheet from "../components/Sheet";
import { FormError, SaveButton, TextField } from "../components/fields";
import { today } from "../utils/dates";
import { parsePositive } from "../utils/numbers";
import { G } from "../utils/styles";
import { plural } from "../utils/text";

export default function BatchWeighPanel({ onClose }) {
  const { sheep, save, nameOf } = useApp();
  const [date, setDate] = useState(today);
  const [weights, setWeights] = useState({});   // {idOvce: "uneseni tekst"}
  const [error, setError] = useState("");
  const active = sheep.filter(s => s.status === "Aktivna");
  const filled = active.filter(s => (weights[s.id] || "").trim());

  async function submit() {
    const wrong = filled.filter(s => parsePositive(weights[s.id]) === null);
    if (!date) return setError("Unesite datum.");
    if (wrong.length) return setError("Težina nije ispravan broj: " + wrong.map(nameOf).join(", "));
    setError("");
    const entries = filled.map(s => ({ sheepId: s.id, record: { date, weight: parsePositive(weights[s.id]) } }));
    if (await save(() => store.addRecordToMany("weights", entries))) onClose();
  }

  return (
    <Sheet title="⚖️ Grupno vaganje" subtitle="Ostavite prazno za preskakanje ovce" onClose={onClose} dirty={filled.length > 0}>
      <div style={{padding:"14px 20px 0"}}>
        <div style={{marginBottom:12}}><TextField label="Datum vaganja" type="date" value={date} onChange={setDate}/></div>
        {active.map(s => (
          <div key={s.id} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:"1px solid var(--line)"}}>
            <div style={{flex:1,fontWeight:600,fontSize:14}}>
              {nameOf(s)}
              {s.name && s.tagNumber && <div style={{fontSize:12,fontWeight:400,color:"var(--muted)"}}>Oznaka #{s.tagNumber}</div>}
            </div>
            <input style={{...G.input,width:90,textAlign:"center",padding:"8px 10px"}} inputMode="decimal" placeholder="kg" aria-label={`Težina: ${nameOf(s)}`}
              value={weights[s.id] || ""} onChange={e => setWeights({ ...weights, [s.id]: e.target.value })}/>
          </div>
        ))}
        {active.length === 0 && <p style={G.empty}>Nema aktivnih ovaca.</p>}
        <FormError text={error}/>
        <SaveButton style={{marginTop:16}} onSave={submit} disabled={filled.length === 0}>Sačuvaj {plural(filled.length, "težinu", "težine", "težina")}</SaveButton>
      </div>
    </Sheet>
  );
}
