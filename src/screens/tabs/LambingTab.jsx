import { useState } from "react";
import { useApp } from "../../AppContext";
import LambingForm, { LAMB_SEX } from "./LambingForm";
import * as store from "../../data/store";
import { SheepAvatar } from "../../components/Photo";
import { RecordActions, useRemoveRecord } from "../../components/RecordActions";
import { SaveButton, TextField } from "../../components/fields";
import { GESTATION_DAYS } from "../../utils/constants";
import { formatDate, newestFirst } from "../../utils/dates";
import { birthAfterMating, expectedBirth, lambsOf } from "../../utils/family";
import { G, S } from "../../utils/styles";
import { dayText, lambText } from "../../utils/text";
import { useUnsaved } from "../../utils/unsaved";

function MatingBox({ sheep }) {
  const { save } = useApp();
  const [date, setDate] = useState(sheep.matingDate || "");
  const changed = date !== (sheep.matingDate || "");
  useUnsaved(changed);
  const birth = expectedBirth(sheep), done = birthAfterMating(sheep);
  return (
    <div style={{...S.purpleBox,borderRadius:14,padding:"14px 16px",marginBottom:14}}>
      <div style={{...S.secTit,color:"var(--purple)"}}>Parenje</div>
      <TextField label="Datum posljednjeg parenja" type="date" value={date} onChange={setDate}/>
      {changed && <SaveButton onSave={() => save(() => store.updateSheep(sheep.id, { matingDate: date || null }))}>Sačuvaj datum parenja</SaveButton>}
      {!changed && birth && (
        <div style={{marginTop:12,background:"var(--purple-strong)",borderRadius:10,padding:"12px 14px"}}>
          <div style={{fontSize:12,color:"var(--purple)",marginBottom:4}}>Očekivani datum poroda (+ {GESTATION_DAYS} dana)</div>
          <div style={{fontSize:18,fontWeight:700,color:"var(--text)"}}>{formatDate(birth.date)}</div>
          <div style={{fontSize:13,marginTop:4,fontWeight:600,color:birth.days<0?"var(--red)":birth.days===0?"var(--green)":"var(--purple)"}}>
            {birth.days < 0 ? `⚠️ Kasni ${dayText(-birth.days)}` : birth.days === 0 ? "🐣 Danas!" : `Za ${dayText(birth.days)}`}
          </div>
        </div>
      )}
      {!changed && done && sheep.sex !== "M" && <div style={{marginTop:10,fontSize:13,color:"var(--green-2)"}}>✓ Poslije ovog parenja ojagnjila se {formatDate(done.date)}</div>}
    </div>
  );
}

function LambingCard({ lambing: l, title, lambs = [], onOpen, children }) {
  const { nameOf } = useApp();
  return (
    <div style={S.purpleBox}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6,gap:8}}>
        <span style={{background:"var(--purple-border)",color:"var(--purple)",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}}>🐣 Jagnjenje</span>
        <span style={{fontSize:12,color:"var(--label)",flex:1}}>{formatDate(l.date)}</span>
        {children}
      </div>
      <div style={{fontWeight:600,fontSize:15,marginBottom:4}}>{title}</div>
      {l.ramName && l.ramName !== "Nepoznat" && <div style={{fontSize:12,color:"var(--label)"}}>🐏 Ovan: {l.ramName}</div>}
      {l.notes && <div style={{fontSize:12,color:"var(--text-2)",marginTop:4}}>{l.notes}</div>}
      {lambs.length > 0 && (
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:8}}>
          {lambs.map(lamb => (
            <button key={lamb.id} onClick={() => onOpen(lamb.id)} style={{...S.sexBadge(lamb.sex),border:"none",display:"flex",alignItems:"center",gap:6,padding:"5px 9px",cursor:"pointer",fontFamily:"inherit",fontSize:12}}>
              <SheepAvatar sheep={lamb} size={26} style={{borderRadius:6}}/>{nameOf(lamb)} →
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const lambsText = l => `${lambText(l.lambCount)} · ${LAMB_SEX[l.lambSex] || "Nepoznato"}`;

// Kod ovna: jagnjenja svih ovaca u kojima je on upisan kao otac.
function RamLambings({ ram, onOpen }) {
  const { sheep, nameOf } = useApp();
  const list = sheep.flatMap(ewe => ewe.lambings.filter(l => l.ramId === ram.id).map(l => ({ ...l, ewe }))).sort(newestFirst);
  return (
    <>
      <div style={S.secTit}>Jagnjenja ovaca koje je oplodio</div>
      {list.length === 0 && <p style={G.empty}>Nema zapisa. Jagnjenje se upisuje na profilu ovce, gdje se bira i ovan.</p>}
      {list.map(l => <LambingCard key={l.ewe.id + l.id} lambing={{ ...l, ramName: "" }} title={`${nameOf(l.ewe)} · ${lambsText(l)}`} lambs={lambsOf(l, l.ewe, sheep)} onOpen={onOpen}/>)}
    </>
  );
}

export default function LambingTab({ sheep, onOpen }) {
  const { sheep: flock } = useApp();
  const [editing, setEditing] = useState(null);   // null, "new" ili ID zapisa
  const remove = useRemoveRecord(sheep.id, "lambings");
  const canAdd = sheep.sex === "F";
  const sorted = [...sheep.lambings].sort(newestFirst);

  return (
    <div style={S.sec}>
      <MatingBox key={sheep.matingDate} sheep={sheep}/>
      {sheep.sex === "M" && <RamLambings ram={sheep} onOpen={onOpen}/>}
      {/* Zapisi se prikazuju i kad spol nije "Žensko", da se ne izgube ako je spol pogrešno promijenjen. */}
      {(sheep.sex !== "M" || sorted.length > 0) && (
        <div style={S.secHdr}>
          <div style={S.secTit}>Zapisi jagnjenja</div>
          {canAdd && <button style={S.actionBtn} onClick={() => setEditing(editing === "new" ? null : "new")}>+ Dodaj</button>}
        </div>
      )}
      {sheep.sex === "N" && <p style={{...G.empty,padding:"8px 0 14px"}}>Spol nije poznat. Da biste upisali jagnjenje, dodirnite „Uredi“ na vrhu profila i izaberite „Žensko“.</p>}
      {editing === "new" && <LambingForm mother={sheep} onDone={() => setEditing(null)}/>}
      {sorted.length === 0 && canAdd && !editing && <p style={G.empty}>Nema zapisa jagnjenja.</p>}
      {sorted.map(l => editing === l.id
        ? <LambingForm key={l.id} mother={sheep} lambing={l} onDone={() => setEditing(null)}/>
        : (
          <LambingCard key={l.id} lambing={l} title={lambsText(l)} lambs={lambsOf(l, sheep, flock)} onOpen={onOpen}>
            <RecordActions label={`Jagnjenje ${formatDate(l.date)}`} onEdit={() => setEditing(l.id)}
              onDelete={() => remove(l, `Jagnjenje ${formatDate(l.date)}`, "Profili jagnjadi ostaju u stadu.")}/>
          </LambingCard>
        ))}
    </div>
  );
}
