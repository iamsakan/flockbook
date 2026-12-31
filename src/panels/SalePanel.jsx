import { useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import Sheet from "../components/Sheet";
import { FormError, SaveButton, TextField } from "../components/fields";
import { today } from "../utils/dates";
import { displayName } from "../utils/names";
import { parsePositive } from "../utils/numbers";
import { G } from "../utils/styles";

export default function SalePanel({ sheep, onClose }) {
  const { save } = useApp();
  const [start] = useState(() => {
    const info = sheep.saleInfo || {};
    return { buyer: info.buyer || "", date: info.date || today(), price: String(info.price || "").replace(".", ",") };
  });
  const [form, setForm] = useState(start);
  const [error, setError] = useState("");
  const set = field => value => setForm(f => ({ ...f, [field]: value }));

  async function submit() {
    if (form.price.trim() && parsePositive(form.price) === null) return setError("Cijena nije ispravan broj.");
    setError("");
    const saleInfo = { buyer: form.buyer.trim(), date: form.date, price: parsePositive(form.price) || "" };
    if (await save(() => store.updateSheep(sheep.id, { status: "Prodana", saleInfo }))) onClose();
  }
  // Preskakanje mijenja samo status. Raniji podaci o prodaji, ako postoje, ostaju.
  const skip = async () => { if (await save(() => store.updateSheep(sheep.id, { status: "Prodana" }))) onClose(); };

  return (
    <Sheet title="💰 Bilješka o prodaji" subtitle={displayName(sheep)} onClose={onClose} dirty={JSON.stringify(form) !== JSON.stringify(start)}>
      <div style={{padding:"14px 20px 0"}}>
        <div style={{background:"#1e293b",border:"1px solid #1e3a5f",borderRadius:10,padding:"10px 14px",marginBottom:14,fontSize:13,color:"#7dd3fc"}}>
          ℹ️ Ovi podaci nisu obavezni, možete ih preskočiti
        </div>
        <div style={{display:"grid",gap:10}}>
          <TextField label="Kupac" placeholder="Ime kupca..." value={form.buyer} onChange={set("buyer")}/>
          <TextField label="Datum prodaje" type="date" value={form.date} onChange={set("date")}/>
          <TextField label="Cijena (KM)" type="decimal" placeholder="0,00" value={form.price} onChange={set("price")}/>
        </div>
        <FormError text={error}/>
        <SaveButton onSave={submit}>{sheep.status === "Prodana" ? "Sačuvaj" : "✓ Sačuvaj i označi kao prodanu"}</SaveButton>
        {sheep.status !== "Prodana" && <button style={G.cancelBtn} onClick={skip}>Preskoči, samo označi kao prodanu</button>}
      </div>
    </Sheet>
  );
}
