import { useState } from "react";
import { useApp } from "../../AppContext";
import * as store from "../../data/store";
import { FormError, SaveButton, SelectField, TextField } from "../../components/fields";
import { GESTATION_DAYS } from "../../utils/constants";
import { addDays, daysFromNow, formatDate, newestFirst, today } from "../../utils/dates";
import { displayName, shortName } from "../../utils/names";
import { G, S } from "../../utils/styles";

export const LAMB_SEX = { F: "Žensko", M: "Muško", Mixed: "Mješovito", "?": "Nepoznato" };

function LambingForm({ sheepId, onDone }) {
  const { sheep, sheepById, save } = useApp();
  const rams = sheep.filter(s => s.sex === "M" && s.status === "Aktivna");
  const [form, setForm] = useState(() => ({ date: today(), ramId: "", lambCount: "1", lambSex: "F", notes: "" }));
  const [error, setError] = useState("");
  const set = field => value => setForm(f => ({ ...f, [field]: value }));

  async function submit() {
    if (!form.date) return setError("Unesite datum jagnjenja.");
    if (!(Number(form.lambCount) >= 1)) return setError("Unesite broj janjadi.");
    setError("");
    const ram = sheepById.get(form.ramId);
    const record = { ...form, lambCount: Number(form.lambCount), ramName: ram ? shortName(ram) : "Nepoznat" };
    if (await save(() => store.addRecord(sheepId, "lambings", record))) onDone();
  }

  return (
    <div style={S.formBox}>
      <div style={{display:"grid",gap:10}}>
        <TextField label="Datum jagnjenja *" type="date" value={form.date} onChange={set("date")}/>
        <SelectField label="Ovan (opcionalno)" value={form.ramId} onChange={set("ramId")} options={[["", "Nepoznat / nije zabilježen"], ...rams.map(r => [r.id, displayName(r)])]}/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <TextField label="Broj janjadi" type="decimal" value={form.lambCount} onChange={set("lambCount")}/>
          <SelectField label="Spol janjadi" value={form.lambSex} onChange={set("lambSex")} options={Object.entries(LAMB_SEX)}/>
        </div>
        <TextField label="Napomena" placeholder="npr. Jedno janje slabije" value={form.notes} onChange={set("notes")}/>
      </div>
      <FormError text={error}/>
      <SaveButton onSave={submit}>Sačuvaj zapis jagnjenja</SaveButton>
      <button style={G.cancelBtn} onClick={onDone}>Odustani</button>
    </div>
  );
}

function MatingBox({ sheep }) {
  const { save } = useApp();
  const expected = sheep.matingDate ? addDays(sheep.matingDate, GESTATION_DAYS) : null;
  const days = expected ? daysFromNow(expected) : 0;
  return (
    <div style={{...S.purpleBox,borderRadius:14,padding:"14px 16px",marginBottom:14}}>
      <div style={{...S.secTit,color:"#c4b5fd"}}>Parenje</div>
      <TextField label="Datum posljednjeg parenja" type="date" value={sheep.matingDate || ""} onChange={value => save(() => store.updateSheep(sheep.id, { matingDate: value || null }))}/>
      {expected && (
        <div style={{marginTop:12,background:"#2d1f4e",borderRadius:10,padding:"12px 14px"}}>
          <div style={{fontSize:12,color:"#c4b5fd",marginBottom:4}}>Očekivani datum poroda (+ {GESTATION_DAYS} dana)</div>
          <div style={{fontSize:18,fontWeight:700,color:"#e8ede9"}}>{formatDate(expected)}</div>
          <div style={{fontSize:13,marginTop:4,fontWeight:600,color:days<0?"#f87171":days===0?"#4ade80":"#c4b5fd"}}>
            {days < 0 ? `⚠️ Kasni ${-days} dana` : days === 0 ? "🐣 Danas!" : `Za ${days} dana`}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LambingTab({ sheep }) {
  const [adding, setAdding] = useState(false);
  const isRam = sheep.sex === "M";
  const sorted = [...sheep.lambings].sort(newestFirst);
  return (
    <div style={S.sec}>
      <MatingBox sheep={sheep}/>
      <div style={S.secHdr}>
        <div style={S.secTit}>Zapisi jagnjenja</div>
        {!isRam && <button style={S.actionBtn} onClick={() => setAdding(v => !v)}>+ Dodaj</button>}
      </div>
      {isRam && <div style={{background:"#1c2620",border:"1px solid #2a3830",borderRadius:12,padding:14,marginBottom:12,fontSize:13,color:"#7b9b82"}}>🐏 Zapisi jagnjenja se vode na ovcama. Pogledajte koje ovce je ovaj ovan oplodio.</div>}
      {!isRam && adding && <LambingForm sheepId={sheep.id} onDone={() => setAdding(false)}/>}
      {sorted.length === 0 && !isRam && !adding && <p style={G.empty}>Nema zapisa jagnjenja.</p>}
      {sorted.map(l => (
        <div key={l.id} style={S.purpleBox}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <span style={{background:"#302848",color:"#c4b5fd",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}}>🐣 Jagnjenje</span>
            <span style={{fontSize:12,color:"#6b7c6e"}}>{formatDate(l.date)}</span>
          </div>
          <div style={{fontWeight:600,fontSize:15,marginBottom:4}}>{l.lambCount} {l.lambCount === 1 ? "janje" : "janjadi"} · {LAMB_SEX[l.lambSex] || "Nepoznato"}</div>
          {l.ramName && l.ramName !== "Nepoznat" && <div style={{fontSize:12,color:"#7b9b82"}}>🐏 Ovan: {l.ramName}</div>}
          {l.notes && <div style={{fontSize:12,color:"#a3c9ab",marginTop:4}}>{l.notes}</div>}
        </div>
      ))}
    </div>
  );
}
