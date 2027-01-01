import { useState } from "react";
import { useApp } from "../../AppContext";
import * as store from "../../data/store";
import { RecordActions, useRemoveRecord } from "../../components/RecordActions";
import WeightChart from "../../components/WeightChart";
import FormBox from "../../components/FormBox";
import { TextField } from "../../components/fields";
import { formatDate, newestFirst, today } from "../../utils/dates";
import { kgText, parsePositive } from "../../utils/numbers";
import { G, S } from "../../utils/styles";

// Novo vaganje (bez "record") ili uređivanje postojećeg.
function WeightForm({ sheepId, record, onDone }) {
  const { save } = useApp();
  const [date, setDate] = useState(() => record?.date || today());
  const [weight, setWeight] = useState(record ? String(record.weight).replace(".", ",") : "");
  const [error, setError] = useState("");

  async function submit() {
    const kg = parsePositive(weight);
    if (kg === null) return setError("Unesite težinu kao broj, npr. 52,3.");
    if (!date) return setError("Unesite datum.");
    setError("");
    const fields = { date, weight: kg };
    if (await save(() => record ? store.updateRecord(sheepId, "weights", record.id, fields) : store.addRecord(sheepId, "weights", fields))) onDone();
  }

  return (
    <FormBox values={[date, weight]} saveLabel="Sačuvaj težinu" error={error} onSave={submit} onClose={onDone}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <TextField label="Datum" type="date" value={date} onChange={setDate}/>
        <TextField label="Težina (kg)" type="decimal" placeholder="0,0" value={weight} onChange={setWeight}/>
      </div>
    </FormBox>
  );
}

export default function WeightTab({ sheep }) {
  const [editing, setEditing] = useState(null);   // null, "new" ili ID zapisa
  const remove = useRemoveRecord(sheep.id, "weights");
  const sorted = [...sheep.weights].sort(newestFirst);
  return (
    <div style={S.sec}>
      <div style={S.secHdr}>
        <div style={S.secTit}>Historija težine</div>
        <button style={S.actionBtn} onClick={() => setEditing(editing === "new" ? null : "new")}>+ Dodaj</button>
      </div>
      {editing === "new" && <WeightForm sheepId={sheep.id} onDone={() => setEditing(null)}/>}
      {sorted.length > 1 && <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:16,padding:"12px 8px",marginTop:8}}><WeightChart weights={sheep.weights}/></div>}
      <div style={{marginTop:12}}>
        {sorted.length === 0 && <p style={G.empty}>Nema zapisa težine.</p>}
        {sorted.map((w, i) => {
          const diff = i < sorted.length - 1 ? w.weight - sorted[i + 1].weight : null;
          const label = `${formatDate(w.date)}, ${kgText(w.weight)}`;
          if (editing === w.id) return <WeightForm key={w.id} sheepId={sheep.id} record={w} onDone={() => setEditing(null)}/>;
          return (
            <div key={w.id} style={S.infoRow}>
              <span style={{color:"var(--label)",fontSize:13,width:100}}>{formatDate(w.date)}</span>
              <span style={{fontWeight:700,fontSize:17,color:"var(--green)",flex:1}}>{kgText(w.weight)}</span>
              {diff !== null && <span style={{fontSize:12,color:diff>=0?"var(--green)":"var(--red)"}}>{diff >= 0 ? "▲" : "▼"} {Math.abs(diff).toFixed(1).replace(".", ",")}</span>}
              <RecordActions label={label} onEdit={() => setEditing(w.id)} onDelete={() => remove(w, label)}/>
            </div>
          );
        })}
      </div>
    </div>
  );
}
