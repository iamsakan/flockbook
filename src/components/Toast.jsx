import { S } from "../utils/styles";

// Boje su iste u oba izgleda: tamna poruka se dobro vidi i na svijetloj pozadini.
// Kratka poruka. Uspjeh je dolje, greška gore (da ne prekrije dugme "Sačuvaj").
export default function Toast({ type, text, undo, onClose }) {
  const isError = type === "error";
  const place = isError
    ? { top: "calc(12px + env(safe-area-inset-top))" }
    : { bottom: "calc(16px + env(safe-area-inset-bottom))" };
  return (
    <div style={{position:"fixed",left:0,right:0,...place,zIndex:500,display:"flex",justifyContent:"center",padding:"0 16px",pointerEvents:"none"}}>
      <div role={isError ? "alert" : "status"} style={{pointerEvents:"auto",width:"100%",maxWidth:398,boxSizing:"border-box",
        display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:12,fontSize:14,lineHeight:1.4,
        fontFamily:S.app.fontFamily,boxShadow:"0 6px 24px rgba(0,0,0,0.5)",color:isError?"#fecaca":"#d9f7e2",
        background:isError?"#4a1616":"#1f3a28",border:`1px solid ${isError?"#f87171":"#2f6b45"}`}}>
        <span aria-hidden="true">{isError ? "⚠️" : "✓"}</span>
        <span style={{flex:1}}>{text}</span>
        {undo && <button onClick={undo} style={{background:"#4ade80",color:"#0d1f14",border:"none",borderRadius:8,padding:"9px 14px",fontWeight:700,fontSize:14,cursor:"pointer"}}>Poništi</button>}
        {isError && <button onClick={onClose} aria-label="Zatvori poruku" style={{background:"transparent",border:"none",color:"inherit",fontSize:18,cursor:"pointer",padding:8}}>✕</button>}
      </div>
    </div>
  );
}
