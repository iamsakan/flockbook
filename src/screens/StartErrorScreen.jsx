import { useApp } from "../AppContext";
import * as store from "../data/store";
import { today } from "../utils/dates";
import { errorText } from "../utils/errors";
import { downloadFile } from "../utils/files";
import { G, S } from "../utils/styles";

// Prikazuje se kad se baza ne može otvoriti ili se stari podaci ne mogu prebaciti.
export default function StartErrorScreen() {
  const { startError, start, ask, save } = useApp();
  const oldText = store.readOldText();

  async function skip() {
    const ok = await ask({ title: "Nastaviti bez starih podataka?", yes: "Nastavi", danger: true,
      text: "Stari podaci ostaju u memoriji telefona, ali ih aplikacija neće prikazivati. Prvo ih preuzmite kao fajl." });
    if (ok && await save(store.skipMigration)) start();
  }

  return (
    <div style={{...S.app,padding:"60px 24px"}}>
      <div style={{fontSize:40,marginBottom:12}}>⚠️</div>
      <h1 style={{...S.title,marginBottom:10}}>Podaci se ne mogu učitati</h1>
      <p role="alert" style={{fontSize:14,lineHeight:1.6,color:"var(--text-2)"}}>
        {oldText ? "Stari podaci nisu prebačeni u novu memoriju aplikacije. Nisu obrisani." : errorText(startError)}
      </p>
      <p style={{fontSize:12,color:"var(--muted)",margin:"10px 0",overflowWrap:"anywhere"}}>Detalji: {String(startError?.message || startError)}</p>
      <button style={G.saveBtn} onClick={start}>Pokušaj ponovo</button>
      {oldText && <>
        <button style={{...G.blueBtn,width:"100%",marginTop:10}} onClick={() => downloadFile(new File([oldText], `moje-ovce_stari-podaci_${today()}.json`, { type: "application/json" }))}>Preuzmi stare podatke</button>
        <button style={G.cancelBtn} onClick={skip}>Nastavi bez starih podataka</button>
      </>}
    </div>
  );
}
