import { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import Sheet from "../components/Sheet";
import { errorText } from "../utils/errors";
import { downloadFile } from "../utils/files";
import { formatSize } from "../utils/numbers";
import { G } from "../utils/styles";
import { photoText, sheepText } from "../utils/text";

// Kopija se prvo napravi, pa tek onda nudi dugme "Podijeli". Browser dozvoljava
// dijeljenje samo odmah poslije dodira, a pravljenje velike kopije može potrajati.
export default function BackupPanel({ onClose }) {
  const { showToast, refresh } = useApp();
  const [progress, setProgress] = useState("Pripremam podatke...");
  const [backup, setBackup] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    store.createBackup((done, total) => setProgress(`Dodajem sliku ${done} od ${total}...`))
      .then(setBackup)
      .catch(e => { console.error("Rezervna kopija nije napravljena:", e); setError(e); });
  }, []);

  const canShare = backup && navigator.canShare?.({ files: [backup.file] });

  async function finish(text) {
    try {
      await store.markBackupDone();
      await refresh();
      showToast({ text, ms: 6000 });
      onClose();
    } catch (e) {
      console.error("Datum kopije nije upisan:", e);
      showToast({ type: "error", text: "Kopija je napravljena, ali njen datum nije zapisan. " + errorText(e) });
    }
  }

  function download() {
    downloadFile(backup.file);
    return finish("Kopija je poslana u Preuzimanja. Provjerite da je fajl tamo.");
  }

  async function share() {
    try {
      await navigator.share({ files: [backup.file], title: backup.file.name });
    } catch (e) {
      if (e.name === "AbortError") return;   // korisnik je odustao, kopija nije poslana
      // Neki telefoni ne dozvoljavaju dijeljenje ZIP fajla. Tada ga preuzmemo.
      console.warn("Dijeljenje nije uspjelo:", e);
      return download();
    }
    return finish("Rezervna kopija je podijeljena.");
  }

  return (
    <Sheet title="💾 Rezervna kopija" onClose={onClose} locked={!backup && !error}>
      <div style={{padding:"16px 20px 0",fontSize:14,lineHeight:1.5}}>
        {!backup && !error && <p role="status" style={G.empty}>{progress}</p>}
        {error && <p role="alert" style={{color:"var(--red)"}}>Rezervna kopija nije napravljena. {errorText(error)}</p>}
        {backup && <>
          <div style={{background:"var(--card-soft)",border:"1px solid var(--soft)",borderRadius:12,padding:14,overflowWrap:"anywhere"}}>
            <div style={{fontWeight:600}}>{backup.file.name}</div>
            <div style={{fontSize:13,color:"var(--label)",marginTop:4}}>{sheepText(backup.sheep)} · {photoText(backup.photos)} · {formatSize(backup.file.size)}</div>
          </div>
          {backup.missing > 0 && <p role="alert" style={{color:"var(--yellow)",marginTop:10}}>⚠️ Broj slika kojih nema u memoriji i nisu u kopiji: {backup.missing}.</p>}
          <p style={{fontSize:13,color:"var(--label)",marginTop:12}}>Čuvajte kopiju izvan ovog telefona: pošaljite je sebi e-poštom ili porukom, ili je spremite na računar.</p>
          {canShare && <button style={G.saveBtn} onClick={share}>Podijeli</button>}
          <button style={canShare ? {...G.blueBtn,width:"100%",marginTop:10,padding:12} : G.saveBtn} onClick={download}>Preuzmi na uređaj</button>
        </>}
      </div>
    </Sheet>
  );
}
