import { useState } from "react";
import { useApp } from "../../AppContext";
import * as store from "../../data/store";
import FormBox from "../../components/FormBox";
import { SelectField, TextField } from "../../components/fields";
import { today } from "../../utils/dates";
import { birthDateWarning, lambsOf, tagWarning } from "../../utils/family";
import { SEX_TEXT } from "../../utils/names";
import { G, S } from "../../utils/styles";

export const LAMB_SEX = { F: "Žensko", M: "Muško", Mixed: "Mješovito", "?": "Nepoznato" };

const NEW_LAMB = { sex: "N", tagNumber: "" };

// ["F","M"] -> "Mixed", ["F","F"] -> "F", sve nepoznato -> "?"
function summarizeSex(sexes) {
  if (sexes.every(s => s === "N")) return "?";
  return sexes.every(s => s === sexes[0]) ? sexes[0] : "Mixed";
}

// Spol jagnjadi bez profila, kakav je zapisan ranije. Stari zapisi imaju samo zajednički spol za sve.
function savedSexes(lambing, count) {
  const common = lambing.lambSex === "F" || lambing.lambSex === "M" ? lambing.lambSex : "N";
  const own = lambing.lambSexes || [];
  return Array.from({ length: count }, (_, i) => own[own.length - count + i] || common);
}

const roundBtn = {width:44,height:44,borderRadius:12,background:"var(--soft)",border:"1px solid var(--green-border)",color:"var(--green)",fontSize:22,fontWeight:700,cursor:"pointer"};

// Novo jagnjenje (bez "lambing") ili uređivanje postojećeg.
export default function LambingForm({ mother, lambing, onDone }) {
  const { sheep: flock, sheepById, nameOf, save, ask } = useApp();
  const profiles = lambing ? lambsOf(lambing, mother, flock) : [];   // jagnjad koja već ima profil
  const [form, setForm] = useState(() => ({ date: lambing?.date || today(), ramId: lambing?.ramId || "", notes: lambing?.notes || "" }));
  // Jagnjad koja još nema profil, po jedan red za svako.
  const [lambs, setLambs] = useState(() => {
    if (!lambing) return [NEW_LAMB];
    const count = Math.max(0, (Number(lambing.lambCount) || 0) - profiles.length);
    return savedSexes(lambing, count).map(sex => ({ ...NEW_LAMB, sex }));
  });
  const [open, setOpen] = useState(!lambing);         // otvoriti profile za jagnjad?
  const [sync, setSync] = useState(true);             // prenijeti izmjene na postojeće profile?
  const [error, setError] = useState("");
  const set = field => value => setForm(f => ({ ...f, [field]: value }));
  const setLamb = (index, change) => setLambs(list => list.map((lamb, i) => i === index ? { ...lamb, ...change } : lamb));
  const total = profiles.length + lambs.length;

  const rams = flock.filter(s => s.sex === "M").sort((a, b) => (b.status === "Aktivna") - (a.status === "Aktivna"));
  const ramOptions = [["", "Nepoznat / nije zabilježen"],
    ...rams.map(r => [r.id, nameOf(r) + (r.status === "Aktivna" ? "" : ` (${r.status.toLowerCase()})`)])];
  // Ovan koji je u međuvremenu obrisan ostaje u starom zapisu.
  if (form.ramId && !rams.some(r => r.id === form.ramId)) ramOptions.push([form.ramId, `${lambing?.ramName || "Ovan"} (nije na popisu ovnova)`]);

  const relatedChanged = lambing && (form.date !== lambing.date || form.ramId !== (lambing.ramId || ""));

  async function submit() {
    if (!form.date) return setError("Unesite datum jagnjenja.");
    if (total < 1) return setError("Upišite bar jedno jagnje.");
    setError("");

    const problems = [];
    if (birthDateWarning(form.date)) problems.push("Datum jagnjenja je u budućnosti.");
    if (open) {
      const tags = lambs.map(l => l.tagNumber.trim().toLowerCase()).filter(Boolean);
      if (new Set(tags).size < tags.length) problems.push("Dva jagnjeta imaju isti broj oznake.");
      for (const lamb of lambs) problems.push(tagWarning(lamb.tagNumber, null, flock, nameOf));
    }
    const text = problems.filter(Boolean).join("\n");
    if (text && !(await ask({ title: "Provjerite unos", text, yes: "Ipak sačuvaj", no: "Ispravi" }))) return;

    const ram = sheepById.get(form.ramId);
    const lambSexes = [...profiles.map(p => p.sex), ...lambs.map(l => l.sex)];
    // Stari zapis "Mješovito" ne zna koje je jagnje kojeg spola. Ne smije se pretvoriti u "Nepoznato".
    const keepMixed = lambing?.lambSex === "Mixed" && lambSexes.every(s => s === "N");
    const record = {
      ...form, notes: form.notes.trim(), lambCount: total, lambSexes,
      lambSex: keepMixed ? "Mixed" : summarizeSex(lambSexes),
      ramName: ram ? nameOf(ram) : form.ramId ? lambing.ramName : "Nepoznat",
    };
    const newProfiles = open ? lambs.map(l => ({ sex: l.sex, tagNumber: l.tagNumber.trim() })) : [];
    const profilesToSync = relatedChanged && sync ? profiles.map(p => p.id) : [];
    const ok = await save(() => store.saveLambing(mother.id, lambing?.id, record, newProfiles, profilesToSync),
      { text: newProfiles.length ? `Sačuvano. Novih profila: ${newProfiles.length}` : "Sačuvano" });
    if (ok) onDone();
  }

  return (
    <FormBox values={[form, lambs]} saveLabel={lambing ? "Sačuvaj izmjene" : "Sačuvaj jagnjenje"} error={error} onSave={submit} onClose={onDone}>
      <TextField label="Datum jagnjenja *" type="date" value={form.date} onChange={set("date")}/>
      <SelectField label="Ovan (opcionalno)" value={form.ramId} onChange={set("ramId")} options={ramOptions}/>

      <div>
        <span style={G.lbl}>Broj jagnjadi</span>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <button style={roundBtn} aria-label="Jedno jagnje manje" disabled={lambs.length === 0 || total === 1} onClick={() => setLambs(list => list.slice(0, -1))}>−</button>
          <span data-testid="broj-jagnjadi" style={{fontSize:24,fontWeight:700,minWidth:28,textAlign:"center"}}>{total}</span>
          <button style={roundBtn} aria-label="Jedno jagnje više" onClick={() => setLambs(list => [...list, NEW_LAMB])}>+</button>
        </div>
      </div>

      {lambs.length > 0 && (
        <label style={{display:"flex",alignItems:"center",gap:10,fontSize:14,cursor:"pointer",padding:"6px 0"}}>
          <input type="checkbox" checked={open} onChange={e => setOpen(e.target.checked)} style={{width:22,height:22,accentColor:"var(--green)",flexShrink:0}}/>
          <span>{profiles.length ? `Otvori profile za jagnjad koja ih nema (${lambs.length})` : "Odmah otvori profil za svako jagnje"}
            <span style={{display:"block",fontSize:12,color:"var(--label)"}}>Majka, otac i datum rođenja upisuju se sami</span></span>
        </label>
      )}

      {profiles.map((p, i) => <div key={p.id} style={{fontSize:13,color:"var(--text-2)"}}>Jagnje {i + 1}: {nameOf(p)} · {SEX_TEXT[p.sex]} (ima profil)</div>)}

      {lambs.map((lamb, i) => (
        <div key={i} role="group" aria-label={`Jagnje ${profiles.length + i + 1}`} style={{background:"var(--card-soft)",border:"1px solid var(--soft)",borderRadius:12,padding:"10px 12px"}}>
          <div style={{fontSize:13,fontWeight:600,marginBottom:8}}>Jagnje {profiles.length + i + 1}</div>
          <div style={{display:"flex",gap:6}}>
            {Object.entries(SEX_TEXT).map(([sex, text]) => (
              <button key={sex} aria-pressed={lamb.sex === sex} onClick={() => setLamb(i, { sex })} style={{...S.chip(lamb.sex === sex),flex:1,padding:"10px 4px",fontSize:13}}>{text}</button>
            ))}
          </div>
          {open && <div style={{marginTop:8}}><TextField label="Broj oznake (može ostati prazno)" value={lamb.tagNumber} onChange={tagNumber => setLamb(i, { tagNumber })} hint={tagWarning(lamb.tagNumber, null, flock, nameOf)}/></div>}
        </div>
      ))}

      {relatedChanged && profiles.length > 0 && (
        <label style={{display:"flex",alignItems:"center",gap:10,fontSize:14,cursor:"pointer"}}>
          <input type="checkbox" checked={sync} onChange={e => setSync(e.target.checked)} style={{width:22,height:22,accentColor:"var(--green)",flexShrink:0}}/>
          Promijeni datum rođenja i oca i na profilima jagnjadi ({profiles.length})
        </label>
      )}
      <TextField label="Napomena" placeholder="npr. Jedno jagnje slabije" value={form.notes} onChange={set("notes")}/>
    </FormBox>
  );
}
