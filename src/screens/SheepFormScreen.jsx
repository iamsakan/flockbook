import { useRef, useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import { ParentPicker, ParentSelectButton } from "../components/ParentPicker";
import { FormError, SaveButton, SelectField, TextField } from "../components/fields";
import { useBlobUrl } from "../components/Photo";
import { useBackButton } from "../utils/backButton";
import { BREEDS } from "../utils/constants";
import { errorText } from "../utils/errors";
import { processImage } from "../utils/images";
import { G, S } from "../utils/styles";

const EMPTY = { name:"", tagNumber:"", breed:"Merino", birthDate:"", sex:"F", color:"", notes:"", status:"Aktivna", motherId:null, fatherId:null };

export default function SheepFormScreen({ onClose }) {
  const { sheepById, save, ask } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [picking, setPicking] = useState(null);
  const [error, setError] = useState("");
  const photoInput = useRef(null);
  const photoUrl = useBlobUrl(photo?.thumb, photo);
  const set = field => value => setForm(f => ({ ...f, [field]: value }));

  const dirty = photo !== null || JSON.stringify(form) !== JSON.stringify(EMPTY);
  async function close() {
    if (dirty && !(await ask({ title: "Odbaciti unos?", text: "Ono što ste unijeli nije sačuvano.", yes: "Odbaci", no: "Nastavi unos", danger: true }))) return;
    onClose();
  }
  useBackButton(close);

  async function choosePhoto(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      setPhoto(await processImage(file));
      setError("");
    } catch (e) {
      setError(errorText(e));
    }
  }

  async function submit() {
    if (!form.tagNumber.trim()) return setError("Unesite broj oznake.");
    setError("");
    if (await save(() => store.addSheep({ ...form, tagNumber: form.tagNumber.trim(), name: form.name.trim() }, photo ? [photo] : []))) onClose();
  }

  return (
    <div style={S.app}>
      <input ref={photoInput} type="file" accept="image/*" style={{display:"none"}} onChange={choosePhoto}/>
      <div style={{padding:"20px 20px 0",display:"flex",alignItems:"center",gap:12}}>
        <button style={S.backBtn} onClick={close}>← Nazad</button>
        <span style={{...S.title,fontSize:18}}>Dodaj novu ovcu</span>
      </div>
      <div style={{padding:"16px 20px 80px"}}>
        <div style={{display:"flex",justifyContent:"center",marginBottom:16}}>
          <button onClick={() => photoInput.current.click()} style={{width:90,height:90,borderRadius:18,background:"#1c2620",border:"2px dashed #2a3830",cursor:"pointer",overflow:"hidden",padding:0}}>
            {photoUrl ? <img src={photoUrl} alt="Izabrana slika" style={G.photo}/> : <><div style={{fontSize:28}}>📷</div><div style={{fontSize:11,color:"#6b7c6e",marginTop:4}}>Dodaj sliku</div></>}
          </button>
        </div>
        <div style={S.formBox}>
          <div style={{display:"grid",gap:12}}>
            <TextField label="Broj oznake / spreja *" placeholder="npr. 47" value={form.tagNumber} onChange={set("tagNumber")}/>
            <TextField label="Ime (opcionalno)" placeholder="npr. Bella" value={form.name} onChange={set("name")}/>
            <TextField label="Datum rođenja" type="date" value={form.birthDate} onChange={set("birthDate")}/>
            <TextField label="Boja / oznake" placeholder="npr. Bijela" value={form.color} onChange={set("color")}/>
            <TextField label="Bilješke" type="long" placeholder="Bilješke..." value={form.notes} onChange={set("notes")}/>
            <SelectField label="Spol" value={form.sex} onChange={set("sex")} options={[["F","Žensko (ovca)"],["M","Muško (ovan)"]]}/>
            <SelectField label="Pasmina" value={form.breed} onChange={set("breed")} options={BREEDS}/>
            <div style={{borderTop:"1px solid #2a3830",paddingTop:14,marginTop:2,display:"grid",gap:10}}>
              <div style={{...S.secTit,marginBottom:0}}>Roditelji (opcionalno)</div>
              <ParentSelectButton label="Majka" parent={sheepById.get(form.motherId)} placeholder="Odaberite majku..." onClick={() => setPicking("mother")}/>
              <ParentSelectButton label="Otac" parent={sheepById.get(form.fatherId)} placeholder="Odaberite oca..." onClick={() => setPicking("father")}/>
            </div>
          </div>
          <FormError text={error}/>
          <SaveButton onSave={submit}>Sačuvaj ovcu</SaveButton>
          <button style={G.cancelBtn} onClick={close}>Odustani</button>
        </div>
      </div>
      {picking && <ParentPicker mode={picking} currentId={picking === "mother" ? form.motherId : form.fatherId}
        onSelect={id => { set(picking === "mother" ? "motherId" : "fatherId")(id); setPicking(null); }} onClose={() => setPicking(null)}/>}
    </div>
  );
}
