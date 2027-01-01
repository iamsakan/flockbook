import { useApp } from "../../AppContext";
import * as store from "../../data/store";
import { SheepAvatar } from "../../components/Photo";
import { formatDate, getAge } from "../../utils/dates";
import { SEX_TEXT, lastWeights } from "../../utils/names";
import { kgText } from "../../utils/numbers";
import { G, S } from "../../utils/styles";

function InfoRow({ label, value }) {
  return <div style={S.infoRow}><span style={{color:"var(--label)"}}>{label}</span><span style={{color:"var(--text)",fontWeight:500,textAlign:"right"}}>{value}</span></div>;
}

function ParentRow({ label, parent, unknown, color, onOpen, onEdit }) {
  const { nameOf } = useApp();
  return (
    <div style={S.infoRow}>
      <span style={{color:"var(--label)"}}>{label}</span>
      <div style={{display:"flex",alignItems:"center",gap:8,minWidth:0}}>
        {parent ? <>
          <SheepAvatar sheep={parent} size={28} style={{borderRadius:6}}/>
          <button style={{background:"none",border:"none",padding:"6px 0",fontFamily:"inherit",fontSize:14,textAlign:"right",color,fontWeight:600,cursor:"pointer"}} onClick={() => onOpen(parent.id)}>{nameOf(parent)} →</button>
        </> : <span style={{color:"var(--muted)"}}>{unknown}</span>}
        <button onClick={onEdit} aria-label={`Uredi: ${label}`} style={S.editBtn(color)}>Uredi</button>
      </div>
    </div>
  );
}

export default function OverviewTab({ sheep, offspring, onOpen, onPickParent, onEditSale, onDeleted }) {
  const { sheepById, nameOf, save, ask } = useApp();
  const [last] = lastWeights(sheep);
  const sale = sheep.saleInfo;

  async function remove() {
    const ok = await ask({ title: `Obrisati: ${nameOf(sheep)}?`, yes: "Obriši", danger: true,
      text: "Brišu se svi njeni podaci: slike, težine, medicinski zapisi, podsjetnici i jagnjenja." });
    if (!ok) return;
    if (await save(() => store.deleteSheep(sheep.id), { text: "Ovca je obrisana", undo: () => store.restoreSheep(sheep.id) })) onDeleted();
  }

  return (
    <div style={S.sec}>
      <div style={S.secTit}>Podaci</div>
      <InfoRow label="Broj oznake" value={sheep.tagNumber ? `#${sheep.tagNumber}` : "Nema"}/>
      <InfoRow label="Ime" value={sheep.name || "—"}/>
      <InfoRow label="Pasmina" value={sheep.breed || "—"}/>
      <InfoRow label="Spol" value={SEX_TEXT[sheep.sex]}/>
      <InfoRow label="Status" value={sheep.status}/>
      <InfoRow label="Datum rođenja" value={formatDate(sheep.birthDate)}/>
      <InfoRow label="Starost" value={getAge(sheep.birthDate)}/>
      <InfoRow label="Boja" value={sheep.color || "—"}/>
      <InfoRow label="Posljednja težina" value={last ? `${kgText(last.weight)} (${formatDate(last.date)})` : "Nema zapisa"}/>
      <InfoRow label="Zapisi težine" value={sheep.weights.length}/>
      <InfoRow label="Medicinski zapisi" value={sheep.medicals.length}/>
      <InfoRow label="Aktivni podsjetnici" value={sheep.reminders.filter(r => !r.done).length}/>
      <InfoRow label="Jagnjenja" value={sheep.lambings.length}/>
      <InfoRow label="Potomci u stadu" value={offspring.length}/>

      <div style={{...S.secTit,marginTop:16}}>Roditelji</div>
      <ParentRow label="Majka" unknown="Nepoznata" color="var(--green-2)" parent={sheepById.get(sheep.motherId)} onOpen={onOpen} onEdit={() => onPickParent("mother")}/>
      <ParentRow label="Otac" unknown="Nepoznat" color="var(--blue)" parent={sheepById.get(sheep.fatherId)} onOpen={onOpen} onEdit={() => onPickParent("father")}/>

      {sheep.notes && <div style={{marginTop:16,background:"var(--card-soft)",borderRadius:10,padding:12,fontSize:13,color:"var(--text-2)",lineHeight:1.5,whiteSpace:"pre-line",overflowWrap:"anywhere"}}>📝 {sheep.notes}</div>}

      {sheep.status === "Prodana" && (
        <div style={{marginTop:16}}>
          <div style={S.secTit}>Informacije o prodaji</div>
          {sale ? <>
            <InfoRow label="Kupac" value={sale.buyer || "—"}/>
            <InfoRow label="Datum prodaje" value={formatDate(sale.date)}/>
            <InfoRow label="Cijena" value={sale.price ? `${String(sale.price).replace(".", ",")} KM` : "—"}/>
            <button onClick={onEditSale} style={{...G.blueBtn,marginTop:10}}>✏️ Uredi podatke o prodaji</button>
          </> : <button onClick={onEditSale} style={{...G.blueBtn,width:"100%"}}>+ Dodaj bilješku o prodaji</button>}
        </div>
      )}

      <div style={{marginTop:28,borderTop:"1px solid var(--line)",paddingTop:16,paddingBottom:8}}>
        <button onClick={remove} style={{background:"var(--red-bg)",color:"var(--red)",border:"1px solid var(--red-border)",borderRadius:12,padding:"12px 0",fontSize:14,fontWeight:600,cursor:"pointer",width:"100%"}}>🗑️ Obriši ovcu</button>
        <div style={{fontSize:11,color:"var(--muted)",textAlign:"center",marginTop:6}}>Briše sve podatke ove ovce</div>
      </div>
    </div>
  );
}
