import { useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import Sheet from "../components/Sheet";
import { FormError, SaveButton, TextField } from "../components/fields";
import { today } from "../utils/dates";
import { parsePositive } from "../utils/numbers";
import { G } from "../utils/styles";

export default function SalePanel({ sheep, onClose }) {
  const { save, ask, nameOf } = useApp();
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

  async function remove() {
    if (!(await ask({ title: "Obrisati podatke o prodaji?", text: "Status ovce ostaje „Prodana“.", yes: "Obriši", danger: true }))) return;
    const old = sheep.saleInfo;
    if (await save(() => store.updateSheep(sheep.id, { saleInfo: null }),
      { text: "Podaci o prodaji su obrisani", undo: () => store.updateSheep(sheep.id, { saleInfo: old }) })) onClose();
  }

  return (
    <Sheet title="💰 Bilješka o prodaji" subtitle={nameOf(sheep)} onClose={onClose} dirty={JSON.stringify(form) !== JSON.stringify(start)}>
      <div style={{padding:"14px 20px 0"}}>
        <div style={{background:"var(--blue-bg)",border:"1px solid var(--blue-border)",borderRadius:10,padding:"10px 14px",marginBottom:14,fontSize:13,color:"var(--blue)"}}>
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
        {sheep.status === "Prodana" && sheep.saleInfo && <button style={{...G.cancelBtn,color:"var(--red)"}} onClick={remove}>🗑️ Obriši podatke o prodaji</button>}
      </div>
    </Sheet>
  );
}
