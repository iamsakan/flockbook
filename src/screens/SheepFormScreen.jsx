import { useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import { ParentPicker, ParentSelectButton } from "../components/ParentPicker";
import { FormError, SaveButton, SelectField, TextField } from "../components/fields";
import { PhotoButtons, PhotoDraftList, usePhotoDrafts } from "../components/PhotoDrafts";
import { useBackButton } from "../utils/backButton";
import { BREEDS, STATUS_OPTIONS } from "../utils/constants";
import { birthDateWarning, sexWarning, tagWarning } from "../utils/family";
import { G, S } from "../utils/styles";
import { useUnsaved } from "../utils/unsaved";

const EMPTY = { tagNumber:"", name:"", birthDate:"", sex:"F", breed:BREEDS[0], color:"", notes:"", status:"Aktivna", motherId:null, fatherId:null };

// Ista forma za novu ovcu (bez "sheep") i za uređivanje postojeće.
export default function SheepFormScreen({ sheep, onClose }) {
  const { sheep: flock, sheepById, nameOf, save, ask, confirmDiscard } = useApp();
  const isNew = !sheep;
  const [start] = useState(() => isNew ? EMPTY : Object.fromEntries(Object.keys(EMPTY).map(key => [key, sheep[key]])));
  const [form, setForm] = useState(start);
  const photos = usePhotoDrafts();
  const [picking, setPicking] = useState(null);     // "mother" ili "father"
  const [error, setError] = useState("");
  const set = field => value => setForm(f => ({ ...f, [field]: value }));

  const warnings = {
    tag:  tagWarning(form.tagNumber, sheep?.id, flock, nameOf),
    date: birthDateWarning(form.birthDate),
    sex:  sexWarning(form.sex, sheep, flock),
  };

  const dirty = photos.drafts.length > 0 || Boolean(photos.progress) || JSON.stringify(form) !== JSON.stringify(start);
  async function close() {
    if (dirty && !(await confirmDiscard())) return;
    onClose();
  }
  useBackButton(close);
  useUnsaved(dirty);

  async function submit() {
    if (isNew && !dirty) return setError("Unesite bar jedan podatak, npr. broj oznake, ime ili sliku.");
    setError("");
    const problems = Object.values(warnings).filter(Boolean);
    if (problems.length && !(await ask({ title: "Provjerite unos", text: problems.join("\n"), yes: "Ipak sačuvaj", no: "Ispravi" }))) return;
    const fields = { ...form, tagNumber: form.tagNumber.trim(), name: form.name.trim(), color: form.color.trim(), notes: form.notes.trim() };
    const ok = await save(() => isNew ? store.addSheep(fields, photos.drafts) : store.updateSheep(sheep.id, fields));
    if (ok) onClose();
  }

  return (
    <div style={S.app}>
      <div style={{padding:"20px 20px 0",display:"flex",alignItems:"center",gap:12}}>
        <button style={S.backBtn} onClick={close}>← Nazad</button>
        <span style={{...S.title,fontSize:18}}>{isNew ? "Dodaj novu ovcu" : "Uredi podatke"}</span>
      </div>
      <div style={{padding:"16px 20px 80px"}}>
        {isNew && (
          <div style={{marginBottom:16}}>
            <PhotoButtons state={photos}/>
            <PhotoDraftList state={photos}/>
          </div>
        )}
        <div style={S.formBox}>
          <div style={{display:"grid",gap:12}}>
            <TextField label="Broj oznake / spreja (može ostati prazno)" placeholder="npr. 47" value={form.tagNumber} onChange={set("tagNumber")} hint={warnings.tag}/>
            <TextField label="Ime (opcionalno)" placeholder="npr. Bella" value={form.name} onChange={set("name")}/>
            <TextField label="Datum rođenja (može ostati prazno)" type="date" value={form.birthDate} onChange={set("birthDate")} hint={warnings.date}/>
            <SelectField label="Spol" value={form.sex} onChange={set("sex")} options={[["F","Žensko (ovca)"],["M","Muško (ovan)"],["N","Nepoznato"]]} hint={warnings.sex}/>
            <SelectField label="Pasmina" value={form.breed} onChange={set("breed")} options={BREEDS}/>
            <TextField label="Boja / oznake" placeholder="npr. Crna, bijela tačka na čelu" value={form.color} onChange={set("color")}/>
            <TextField label="Bilješke" type="long" placeholder="Bilješke..." value={form.notes} onChange={set("notes")}/>
            {!isNew && <SelectField label="Status" value={form.status} onChange={set("status")} options={STATUS_OPTIONS}/>}
            <div style={{borderTop:"1px solid var(--border)",paddingTop:14,marginTop:2,display:"grid",gap:10}}>
              <div style={{...S.secTit,marginBottom:0}}>Roditelji (opcionalno)</div>
              <ParentSelectButton label="Majka" parent={sheepById.get(form.motherId)} placeholder="Odaberite majku..." onClick={() => setPicking("mother")}/>
              <ParentSelectButton label="Otac" parent={sheepById.get(form.fatherId)} placeholder="Odaberite oca..." onClick={() => setPicking("father")}/>
            </div>
          </div>
          <FormError text={error}/>
          <SaveButton onSave={submit} disabled={Boolean(photos.progress)}>{isNew ? "Sačuvaj ovcu" : "Sačuvaj izmjene"}</SaveButton>
          <button style={G.cancelBtn} onClick={close}>Odustani</button>
        </div>
      </div>
      {picking && <ParentPicker mode={picking} childId={sheep?.id} currentId={picking === "mother" ? form.motherId : form.fatherId}
        onSelect={id => { set(picking === "mother" ? "motherId" : "fatherId")(id); setPicking(null); }} onClose={() => setPicking(null)}/>}
    </div>
  );
}
