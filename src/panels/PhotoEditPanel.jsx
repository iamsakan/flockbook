import { useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import Sheet from "../components/Sheet";
import { VIEW_OPTIONS } from "../components/PhotoDrafts";
import { FormError, SaveButton, SelectField, TextField } from "../components/fields";

export default function PhotoEditPanel({ photo, onClose }) {
  const { save } = useApp();
  const [start] = useState({ date: photo.date, view: photo.view, note: photo.note });
  const [form, setForm] = useState(start);
  const [error, setError] = useState("");
  const set = field => value => setForm(f => ({ ...f, [field]: value }));

  async function submit() {
    if (!form.date) return setError("Unesite datum slike.");
    setError("");
    if (await save(() => store.updatePhoto(photo.id, { ...form, note: form.note.trim() }))) onClose();
  }

  return (
    <Sheet title="Podaci o slici" onClose={onClose} dirty={JSON.stringify(form) !== JSON.stringify(start)}>
      <div style={{padding:"14px 20px 0",display:"grid",gap:12}}>
        <TextField label="Datum slike" type="date" value={form.date} onChange={set("date")}/>
        <SelectField label="Pogled" value={form.view} onChange={set("view")} options={VIEW_OPTIONS}/>
        <TextField label="Bilješka uz sliku" type="long" value={form.note} onChange={set("note")}/>
        <FormError text={error}/>
        <SaveButton onSave={submit}>Sačuvaj</SaveButton>
      </div>
    </Sheet>
  );
}
