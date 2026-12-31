import { useState } from "react";
import { useApp } from "../../AppContext";
import * as store from "../../data/store";
import { FormError, SaveButton, SelectField, TextField } from "../../components/fields";
import { MEDICAL_TYPES } from "../../utils/constants";
import { formatDate, newestFirst, today } from "../../utils/dates";
import { G, S } from "../../utils/styles";

function MedicalForm({ sheepId, onDone }) {
  const { save } = useApp();
  const [form, setForm] = useState(() => ({ date: today(), type: "Vakcina", name: "", vet: "", notes: "" }));
  const [error, setError] = useState("");
  const set = field => value => setForm(f => ({ ...f, [field]: value }));

  async function submit() {
    if (!form.name.trim()) return setError("Unesite naziv lijeka ili tretmana.");
    if (!form.date) return setError("Unesite datum.");
    setError("");
    if (await save(() => store.addRecord(sheepId, "medicals", form))) onDone();
  }

  return (
    <div style={S.formBox}>
      <div style={{display:"grid",gap:10}}>
        <TextField label="Datum" type="date" value={form.date} onChange={set("date")}/>
        <SelectField label="Vrsta" value={form.type} onChange={set("type")} options={MEDICAL_TYPES}/>
        <TextField label="Lijek / tretman *" placeholder="npr. Ivermektin" value={form.name} onChange={set("name")}/>
        <TextField label="Veterinar" placeholder="npr. Dr. Kovač" value={form.vet} onChange={set("vet")}/>
        <TextField label="Napomena" placeholder="Napomena..." value={form.notes} onChange={set("notes")}/>
      </div>
      <FormError text={error}/>
      <SaveButton onSave={submit}>Sačuvaj zapis</SaveButton>
      <button style={G.cancelBtn} onClick={onDone}>Odustani</button>
    </div>
  );
}

export default function MedicalTab({ sheep }) {
  const [adding, setAdding] = useState(false);
  const sorted = [...sheep.medicals].sort(newestFirst);
  return (
    <div style={S.sec}>
      <div style={S.secHdr}>
        <div style={S.secTit}>Medicinski zapisi</div>
        <button style={S.actionBtn} onClick={() => setAdding(v => !v)}>+ Dodaj</button>
      </div>
      {adding && <MedicalForm sheepId={sheep.id} onDone={() => setAdding(false)}/>}
      {sorted.length === 0 && !adding && <p style={G.empty}>Nema medicinskih zapisa.</p>}
      {sorted.map(m => (
        <div key={m.id} style={S.medCard}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <span style={S.medType(m.type)}>{m.type}</span>
            <span style={{fontSize:12,color:"#6b7c6e"}}>{formatDate(m.date)}</span>
          </div>
          <div style={{fontWeight:600,fontSize:15,marginBottom:2}}>{m.name}</div>
          {m.vet && <div style={{fontSize:12,color:"#7b9b82"}}>👨‍⚕️ {m.vet}</div>}
          {m.notes && <div style={{fontSize:12,color:"#a3c9ab",marginTop:4}}>{m.notes}</div>}
        </div>
      ))}
    </div>
  );
}
