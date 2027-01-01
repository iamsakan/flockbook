import { useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import Sheet from "../components/Sheet";
import { FormError, SaveButton, SelectField, TextField } from "../components/fields";
import { MEDICAL_TYPES } from "../utils/constants";
import { today } from "../utils/dates";
import { S } from "../utils/styles";
import { plural } from "../utils/text";

export default function BatchMedicalPanel({ onClose }) {
  const { sheep, save, nameOf } = useApp();
  const active = sheep.filter(s => s.status === "Aktivna");
  const [form, setForm] = useState(() => ({ date: today(), type: "Vakcina", name: "", vet: "", notes: "" }));
  const [selected, setSelected] = useState(() => active.map(s => s.id));
  const [error, setError] = useState("");
  const set = field => value => setForm(f => ({ ...f, [field]: value }));
  const toggle = id => setSelected(list => list.includes(id) ? list.filter(x => x !== id) : [...list, id]);

  async function submit() {
    if (!form.name.trim()) return setError("Unesite naziv lijeka ili tretmana.");
    if (!form.date) return setError("Unesite datum.");
    setError("");
    const entries = selected.map(sheepId => ({ sheepId, record: form }));
    if (await save(() => store.addRecordToMany("medicals", entries))) onClose();
  }

  const smallBtn = {borderRadius:8,padding:"8px 14px",fontSize:12,cursor:"pointer"};
  return (
    <Sheet title="💊 Grupni tretman" subtitle="Unesite tretman i odaberite ovce" onClose={onClose} dirty={Boolean(form.name || form.vet || form.notes)}>
      <div style={{padding:"14px 20px 0"}}>
        <div style={{display:"grid",gap:10,marginBottom:14}}>
          <TextField label="Datum" type="date" value={form.date} onChange={set("date")}/>
          <SelectField label="Vrsta" value={form.type} onChange={set("type")} options={MEDICAL_TYPES}/>
          <TextField label="Lijek / tretman *" placeholder="npr. Ivermektin" value={form.name} onChange={set("name")}/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <TextField label="Veterinar" placeholder="Dr. ..." value={form.vet} onChange={set("vet")}/>
            <TextField label="Napomena" placeholder="..." value={form.notes} onChange={set("notes")}/>
          </div>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <div style={{...S.secTit,marginBottom:0}}>Odabrane ovce ({selected.length})</div>
          <div style={{display:"flex",gap:6}}>
            <button onClick={() => setSelected(active.map(s => s.id))} style={{...smallBtn,background:"var(--soft)",color:"var(--green)",border:"1px solid var(--green-border)"}}>Sve</button>
            <button onClick={() => setSelected([])} style={{...smallBtn,background:"var(--card)",color:"var(--label)",border:"1px solid var(--border)"}}>Nijedna</button>
          </div>
        </div>
        {active.map(s => {
          const sel = selected.includes(s.id);
          return (
            <div key={s.id} role="checkbox" aria-checked={sel} aria-label={nameOf(s)} onClick={() => toggle(s.id)} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:"1px solid var(--line)",cursor:"pointer"}}>
              <div style={{width:22,height:22,borderRadius:6,border:`2px solid ${sel?"var(--green)":"var(--border)"}`,background:sel?"var(--green)":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                {sel && <span style={{color:"var(--on-green)",fontSize:13,fontWeight:900}}>✓</span>}
              </div>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14}}>{nameOf(s)}</div>
                <div style={{fontSize:12,color:"var(--muted)"}}>{s.name && s.tagNumber ? `#${s.tagNumber} · ` : ""}{s.breed}</div>
              </div>
            </div>
          );
        })}
        <FormError text={error}/>
        <SaveButton style={{marginTop:16}} onSave={submit} disabled={selected.length === 0}>Primijeni na {plural(selected.length, "ovcu", "ovce", "ovaca")}</SaveButton>
      </div>
    </Sheet>
  );
}
