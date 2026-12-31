import { useState } from "react";
import { useApp } from "../../AppContext";
import * as store from "../../data/store";
import WeightChart from "../../components/WeightChart";
import { FormError, SaveButton, TextField } from "../../components/fields";
import { formatDate, newestFirst, today } from "../../utils/dates";
import { parsePositive } from "../../utils/numbers";
import { G, S } from "../../utils/styles";

function WeightForm({ sheepId, onDone }) {
  const { save } = useApp();
  const [date, setDate] = useState(today);
  const [weight, setWeight] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    const kg = parsePositive(weight);
    if (kg === null) return setError("Unesite težinu kao broj, npr. 52,3.");
    if (!date) return setError("Unesite datum.");
    setError("");
    if (await save(() => store.addRecord(sheepId, "weights", { date, weight: kg }))) onDone();
  }

  return (
    <div style={S.formBox}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <TextField label="Datum" type="date" value={date} onChange={setDate}/>
        <TextField label="Težina (kg)" type="decimal" placeholder="0,0" value={weight} onChange={setWeight}/>
      </div>
      <FormError text={error}/>
      <SaveButton onSave={submit}>Sačuvaj težinu</SaveButton>
      <button style={G.cancelBtn} onClick={onDone}>Odustani</button>
    </div>
  );
}

export default function WeightTab({ sheep }) {
  const [adding, setAdding] = useState(false);
  const sorted = [...sheep.weights].sort(newestFirst);
  return (
    <div style={S.sec}>
      <div style={S.secHdr}>
        <div style={S.secTit}>Historija težine</div>
        <button style={S.actionBtn} onClick={() => setAdding(v => !v)}>+ Dodaj</button>
      </div>
      {adding && <WeightForm sheepId={sheep.id} onDone={() => setAdding(false)}/>}
      {sorted.length > 1 && <div style={{background:"#1c2620",border:"1px solid #2a3830",borderRadius:16,padding:"12px 8px",marginTop:8}}><WeightChart weights={sheep.weights}/></div>}
      <div style={{marginTop:12}}>
        {sorted.length === 0 && <p style={G.empty}>Nema zapisa težine.</p>}
        {sorted.map((w, i) => {
          const diff = i < sorted.length - 1 ? w.weight - sorted[i + 1].weight : null;
          return (
            <div key={w.id} style={S.infoRow}>
              <span style={{color:"#7b9b82",fontSize:13}}>{formatDate(w.date)}</span>
              <span style={{fontWeight:700,fontSize:17,color:"#4ade80"}}>{w.weight} kg</span>
              {diff !== null ? <span style={{fontSize:12,color:diff>=0?"#4ade80":"#f87171"}}>{diff >= 0 ? "▲" : "▼"} {Math.abs(diff).toFixed(1)}</span> : <span/>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
