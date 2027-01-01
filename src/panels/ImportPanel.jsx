import { useRef, useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import Sheet from "../components/Sheet";
import { FormError } from "../components/fields";
import { formatDate, toDateText } from "../utils/dates";
import { errorText } from "../utils/errors";
import { G } from "../utils/styles";
import { photoText, sheepText } from "../utils/text";

export default function ImportPanel({ onClose }) {
  const { sheep, photoCount, ask, showToast, refresh } = useApp();
  const input = useRef(null);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  async function choose(event) {
    const file = event.target.files[0];
    event.target.value = "";   // da se isti fajl može izabrati ponovo
    if (!file) return;
    setError("");
    setProgress("Provjeravam fajl...");
    try {
      const backup = await store.readBackup(file);
      const from = backup.date ? `Kopija od ${formatDate(toDateText(new Date(backup.date)))}\n` : "";
      const skipped = (backup.skippedDemo ? `\nPreskočene demo ovce: ${backup.skippedDemo}` : "") +
        (backup.failedPhotos ? `\nNečitljive slike koje se preskaču: ${backup.failedPhotos}` : "");
      const ok = await ask({
        title: "Zamijeniti sve podatke?",
        text: `${from}U fajlu: ${sheepText(backup.sheep.length)}, ${photoText(backup.photoCount)}.${skipped}\n\n` +
          `Trenutno u aplikaciji: ${sheepText(sheep.length)}, ${photoText(photoCount)}. To će biti obrisano i zamijenjeno.`,
        yes: "Zamijeni", danger: true,
      });
      if (ok) {
        await store.restoreBackup(backup, (done, total) => setProgress(`Upisujem sliku ${done} od ${total}...`));
        await refresh();
        showToast({ text: `Uvezeno: ${sheepText(backup.sheep.length)}, ${photoText(backup.photoCount)}.`, ms: 5000 });
        onClose();
      }
    } catch (e) {
      console.error("Uvoz nije uspio:", e);
      setError(errorText(e));
    }
    setProgress("");
  }

  return (
    <Sheet title="📂 Uvoz rezervne kopije" onClose={onClose} locked={Boolean(progress)}>
      <div style={{padding:"16px 20px 0",fontSize:14,lineHeight:1.5}}>
        <p style={{color:"var(--text-2)"}}>Izaberite rezervnu kopiju (ZIP) ili stari JSON fajl. Uvoz zamjenjuje sve podatke koji su sada u aplikaciji.</p>
        {/* Bez "accept": Android fajlove primljene porukom nekad ne prepozna kao ZIP i ne bi se mogli izabrati. */}
        <input ref={input} type="file" style={{display:"none"}} onChange={choose} data-testid="uvoz-fajl"/>
        {progress ? <p role="status" style={G.empty}>{progress}</p>
          : <button style={{...G.saveBtn,marginTop:16}} onClick={() => input.current.click()}>Izaberi fajl</button>}
        <FormError text={error}/>
      </div>
    </Sheet>
  );
}
