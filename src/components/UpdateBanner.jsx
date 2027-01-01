import { useState } from "react";
import { useApp } from "../AppContext";
import { historySettled } from "../utils/backButton";
import { S } from "../utils/styles";
import { applyNewVersion, useNewVersion } from "../utils/pwa";
import { forgetUnsaved, hasUnsaved } from "../utils/unsaved";

export default function UpdateBanner() {
  const { confirmDiscard } = useApp();
  const available = useNewVersion();
  const [later, setLater] = useState(false);
  if (!available || later) return null;

  // Ako je korisnik usred unosa, prvo pitaj. Bez njegovog dodira se ništa ne osvježava.
  async function update() {
    if (hasUnsaved() && !(await confirmDiscard())) return;
    forgetUnsaved();
    await historySettled();
    applyNewVersion();
  }

  return (
    <div role="region" aria-label="Nova verzija" style={{...S.app,minHeight:0,background:"var(--blue-bg)",borderBottom:"1px solid var(--blue-border)",color:"var(--blue)",
      display:"flex",alignItems:"center",gap:10,padding:"10px 20px",fontSize:14}}>
      <span style={{flex:1}}>Dostupna je nova verzija</span>
      <button onClick={update} style={{background:"var(--blue)",color:"var(--on-blue)",border:"none",borderRadius:8,padding:"9px 14px",fontWeight:700,fontSize:13,cursor:"pointer"}}>Ažuriraj</button>
      <button onClick={() => setLater(true)} aria-label="Kasnije" style={{background:"transparent",border:"none",color:"inherit",fontSize:16,padding:8,cursor:"pointer"}}>✕</button>
    </div>
  );
}
