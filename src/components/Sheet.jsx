import { useApp } from "../AppContext";
import { G, TITLE_FONT } from "../utils/styles";
import { useBackButton } from "../utils/backButton";

// Prozor koji se otvori s dna ekrana.
// dirty = u prozoru ima nesačuvanog unosa, pa prije zatvaranja pitamo.
// locked = radnja je u toku i prozor se ne smije zatvoriti.
export default function Sheet({ title, subtitle, onClose, dirty, locked, children }) {
  const { ask } = useApp();

  async function close() {
    if (locked) return;
    if (dirty && !(await ask({ title: "Odbaciti unos?", text: "Ono što ste unijeli nije sačuvano.", yes: "Odbaci", no: "Nastavi unos", danger: true }))) return;
    onClose();
  }
  useBackButton(close);

  return (
    <div style={G.overlay} onClick={e => e.target === e.currentTarget && close()}>
      <div style={G.sheet} role="dialog" aria-modal="true" aria-label={title}>
        <div style={G.handle}/>
        <div style={G.sheetHdr}>
          <div>
            <div style={{fontFamily:TITLE_FONT,fontSize:18,fontWeight:700}}>{title}</div>
            {subtitle && <div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>{subtitle}</div>}
          </div>
          {!locked && <button onClick={close} style={G.closeBtn} aria-label="Zatvori">✕</button>}
        </div>
        {children}
      </div>
    </div>
  );
}
