import { useState } from "react";
import { useApp } from "../../AppContext";
import * as store from "../../data/store";
import { RecordActions, useRemoveRecord } from "../../components/RecordActions";
import FormBox from "../../components/FormBox";
import { SelectField, TextField } from "../../components/fields";
import { REMINDER_TYPES, URGENCY_STYLE } from "../../utils/constants";
import { daysFromNow, formatDate, reminderUrgency, today } from "../../utils/dates";
import { G, S } from "../../utils/styles";

// Novi podsjetnik (bez "record") ili uređivanje postojećeg.
function ReminderForm({ sheepId, record, onDone }) {
  const { save } = useApp();
  const [form, setForm] = useState(() => ({ title: "", type: "Vakcina", dueDate: today(), done: false, ...record }));
  const [error, setError] = useState("");
  const set = field => value => setForm(f => ({ ...f, [field]: value }));

  async function submit() {
    if (!form.title.trim()) return setError("Unesite naslov podsjetnika.");
    if (!form.dueDate) return setError("Unesite rok.");
    setError("");
    if (await save(() => record ? store.updateRecord(sheepId, "reminders", record.id, form) : store.addRecord(sheepId, "reminders", form))) onDone();
  }

  return (
    <FormBox values={form} saveLabel="Sačuvaj podsjetnik" error={error} onSave={submit} onClose={onDone}>
      <TextField label="Naslov *" placeholder="npr. Godišnja vakcina" value={form.title} onChange={set("title")}/>
      <SelectField label="Vrsta" value={form.type} onChange={set("type")} options={REMINDER_TYPES}/>
      <TextField label="Rok" type="date" value={form.dueDate} onChange={set("dueDate")}/>
    </FormBox>
  );
}

export default function RemindersTab({ sheep }) {
  const { save } = useApp();
  const [editing, setEditing] = useState(null);   // null, "new" ili ID zapisa
  const remove = useRemoveRecord(sheep.id, "reminders");
  const sorted = [...sheep.reminders].sort((a, b) =>
    a.done !== b.done ? (a.done ? 1 : -1) : (a.dueDate || "").localeCompare(b.dueDate || ""));
  const toggle = r => save(() => store.updateRecord(sheep.id, "reminders", r.id, { done: !r.done }));

  return (
    <div style={S.sec}>
      <div style={S.secHdr}>
        <div style={S.secTit}>Podsjetnici i alarmi</div>
        <button style={S.actionBtn} onClick={() => setEditing(editing === "new" ? null : "new")}>+ Dodaj</button>
      </div>
      {editing === "new" && <ReminderForm sheepId={sheep.id} onDone={() => setEditing(null)}/>}
      {sorted.length === 0 && !editing && <p style={G.empty}>Nema podsjetnika.</p>}
      {sorted.map(r => {
        if (editing === r.id) return <ReminderForm key={r.id} sheepId={sheep.id} record={r} onDone={() => setEditing(null)}/>;
        const us = URGENCY_STYLE[reminderUrgency(r.dueDate, r.done)], d = daysFromNow(r.dueDate);
        return (
          <div key={r.id} style={{background:us.bg,border:`1px solid ${us.border}`,borderRadius:12,padding:"12px 14px",marginBottom:8}}>
            <div style={{display:"flex",alignItems:"flex-start",gap:4}}>
              <button role="checkbox" aria-checked={r.done} aria-label={`Završeno: ${r.title}`} onClick={() => toggle(r)}
                style={{background:"transparent",border:"none",padding:10,margin:"-10px 0 -10px -10px",cursor:"pointer",flexShrink:0}}>
                <span style={{width:22,height:22,borderRadius:6,border:`2px solid ${r.done?"#4ade80":"#6b7c6e"}`,background:r.done?"#4ade80":"transparent",display:"flex",alignItems:"center",justifyContent:"center",color:"#0d1f14",fontSize:13,fontWeight:900}}>{r.done && "✓"}</span>
              </button>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div style={{fontWeight:600,fontSize:14,textDecoration:r.done?"line-through":"none",color:r.done?"#6b7c6e":"#e8ede9"}}>{r.title}</div>
                  <span style={{background:us.badgeBg,color:us.badge,border:`1px solid ${us.border}`,borderRadius:6,padding:"2px 7px",fontSize:10,fontWeight:700,flexShrink:0,marginLeft:6}}>{us.label}</span>
                </div>
                <div style={{display:"flex",gap:8,marginTop:4,flexWrap:"wrap",fontSize:11,color:"#6b7c6e"}}>
                  <span style={{color:"#7b9b82"}}>{r.type}</span>
                  <span>· {formatDate(r.dueDate)}</span>
                  {!r.done && <span style={{color:d<0?"#f87171":d<=7?"#fbbf24":"#6b7c6e"}}>· {d < 0 ? `${-d} d kasni` : d === 0 ? "Danas!" : `za ${d} d`}</span>}
                </div>
              </div>
              <RecordActions label={r.title} onEdit={() => setEditing(r.id)} onDelete={() => remove(r, r.title)}/>
            </div>
          </div>
        );
      })}
    </div>
  );
}
