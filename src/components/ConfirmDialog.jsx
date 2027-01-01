import { G, S, TITLE_FONT } from "../utils/styles";
import { useBackButton } from "../utils/backButton";

// Pitanje prije važne radnje. Vlastiti prozor, jer window.confirm ima dugmad na jeziku telefona.
export default function ConfirmDialog({ title, text, yes = "Da", no = "Odustani", danger, onAnswer }) {
  useBackButton(() => onAnswer(false));
  const yesStyle = danger ? { background:"#b91c1c", color:"#fff" } : {};
  return (
    <div style={{...G.overlay,zIndex:400,justifyContent:"center",padding:20}} onClick={e => e.target === e.currentTarget && onAnswer(false)}>
      <div role="alertdialog" aria-modal="true" aria-label={title} style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:16,padding:20,
        width:"100%",maxWidth:360,margin:"0 auto",color:"var(--text)",fontFamily:S.app.fontFamily,boxSizing:"border-box"}}>
        <div style={{fontFamily:TITLE_FONT,fontSize:18,fontWeight:700,marginBottom:8}}>{title}</div>
        {text && <div style={{fontSize:14,lineHeight:1.5,color:"var(--text-2)",whiteSpace:"pre-line",overflowWrap:"anywhere"}}>{text}</div>}
        <button style={{...G.saveBtn,marginTop:18,...yesStyle}} onClick={() => onAnswer(true)}>{yes}</button>
        <button style={G.cancelBtn} onClick={() => onAnswer(false)}>{no}</button>
      </div>
    </div>
  );
}
