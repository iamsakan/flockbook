import { useState } from "react";
import { useApp } from "../../AppContext";
import * as store from "../../data/store";
import { RecordActions, useRemoveRecord } from "../../components/RecordActions";
import FormBox from "../../components/FormBox";
import { SelectField, TextField } from "../../components/fields";
import { MEDICAL_TYPES } from "../../utils/constants";
import { formatDate, newestFirst, today } from "../../utils/dates";
import { G, S } from "../../utils/styles";

// Novi zapis (bez "record") ili uređivanje postojećeg.
function MedicalForm({ sheepId, record, onDone }) {
  const { save } = useApp();
  const [form, setForm] = useState(() => ({ date: today(), type: "Vakcina", name: "", vet: "", notes: "", ...record }));
  const [error, setError] = useState("");
  const set = field => value => setForm(f => ({ ...f, [field]: value }));

  async function submit() {
    if (!form.name.trim()) return setError("Unesite naziv lijeka ili tretmana.");
    if (!form.date) return setError("Unesite datum.");
    setError("");
    if (await save(() => record ? store.updateRecord(sheepId, "medicals", record.id, form) : store.addRecord(sheepId, "medicals", form))) onDone();
  }

  return (
    <FormBox values={form} saveLabel="Sačuvaj zapis" error={error} onSave={submit} onClose={onDone}>
      <TextField label="Datum" type="date" value={form.date} onChange={set("date")}/>
      <SelectField label="Vrsta" value={form.type} onChange={set("type")} options={MEDICAL_TYPES}/>
      <TextField label="Lijek / tretman *" placeholder="npr. Ivermektin" value={form.name} onChange={set("name")}/>
      <TextField label="Veterinar" placeholder="npr. Dr. Kovač" value={form.vet} onChange={set("vet")}/>
      <TextField label="Napomena" placeholder="Napomena..." value={form.notes} onChange={set("notes")}/>
    </FormBox>
  );
}

export default function MedicalTab({ sheep }) {
  const [editing, setEditing] = useState(null);   // null, "new" ili ID zapisa
  const remove = useRemoveRecord(sheep.id, "medicals");
  const sorted = [...sheep.medicals].sort(newestFirst);
  return (
    <div style={S.sec}>
      <div style={S.secHdr}>
        <div style={S.secTit}>Medicinski zapisi</div>
        <button style={S.actionBtn} onClick={() => setEditing(editing === "new" ? null : "new")}>+ Dodaj</button>
      </div>
      {editing === "new" && <MedicalForm sheepId={sheep.id} onDone={() => setEditing(null)}/>}
      {sorted.length === 0 && !editing && <p style={G.empty}>Nema medicinskih zapisa.</p>}
      {sorted.map(m => editing === m.id ? <MedicalForm key={m.id} sheepId={sheep.id} record={m} onDone={() => setEditing(null)}/> : (
        <div key={m.id} style={S.medCard}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,marginBottom:6}}>
            <span style={S.medType(m.type)}>{m.type}</span>
            <span style={{fontSize:12,color:"var(--label)",flex:1}}>{formatDate(m.date)}</span>
            <RecordActions label={m.name} onEdit={() => setEditing(m.id)} onDelete={() => remove(m, `${m.name}, ${formatDate(m.date)}`)}/>
          </div>
          <div style={{fontWeight:600,fontSize:15,marginBottom:2}}>{m.name}</div>
          {m.vet && <div style={{fontSize:12,color:"var(--label)"}}>👨‍⚕️ {m.vet}</div>}
          {m.notes && <div style={{fontSize:12,color:"var(--text-2)",marginTop:4}}>{m.notes}</div>}
        </div>
      ))}
    </div>
  );
}
