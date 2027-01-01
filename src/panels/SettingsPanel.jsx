import { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import * as store from "../data/store";
import Sheet from "../components/Sheet";
import { formatDate, toDateText } from "../utils/dates";
import { downloadFile, sheepTable } from "../utils/files";
import { formatSize } from "../utils/numbers";
import { isOfflineReady } from "../utils/pwa";
import { G, S } from "../utils/styles";

function Row({ label, children }) {
  return <div style={S.infoRow}><span style={{color:"var(--label)"}}>{label}</span><span style={{fontWeight:500,textAlign:"right"}}>{children}</span></div>;
}

const THEMES = [["light", "☀️ Svijetli"], ["dark", "🌙 Tamni"]];

export default function SettingsPanel({ onOpen, onClose }) {
  const { sheep, photoCount, lastBackup, nameOf, theme, save } = useApp();
  const [storage, setStorage] = useState(null);
  const [offline, setOffline] = useState(null);
  useEffect(() => {
    store.getStorageInfo().then(setStorage).catch(e => { console.error("Zauzeće nije pročitano:", e); setStorage({}); });
    isOfflineReady().then(setOffline).catch(e => { console.error("Service worker nije provjeren:", e); setOffline(false); });
  }, []);

  return (
    <Sheet title="⚙️ Postavke" onClose={onClose}>
      <div style={S.sec}>
        <div style={S.secTit}>Izgled</div>
        <div style={{display:"flex",gap:8}}>
          {THEMES.map(([name, label]) => (
            <button key={name} aria-pressed={theme === name} onClick={() => save(() => store.saveTheme(name), { text: "Izgled je promijenjen" })}
              style={{...S.tab(theme === name),flex:1,padding:"11px 14px"}}>{label}</button>
          ))}
        </div>
      </div>
      <div style={S.sec}>
        <div style={S.secTit}>Memorija telefona</div>
        <Row label="Broj ovaca">{sheep.length}</Row>
        <Row label="Broj slika">{photoCount}</Row>
        <Row label="Zauzeto">{storage ? formatSize(storage.usage) : "..."}</Row>
        <Row label="Dostupno aplikaciji">{storage ? formatSize(storage.quota) : "..."}</Row>
        <Row label="Zaštita od brisanja">{storage ? (storage.persisted ? "Uključena ✓" : "Nije odobrena") : "..."}</Row>
        {storage && !storage.persisted && <p style={{fontSize:12,color:"var(--yellow)",marginTop:8,lineHeight:1.5}}>
          Telefon bi mogao obrisati podatke kad mu ponestane mjesta. Dodajte aplikaciju na početni ekran i redovno pravite rezervnu kopiju.
        </p>}
      </div>
      <div style={S.sec}>
        <div style={S.secTit}>Rezervna kopija</div>
        <Row label="Zadnja kopija">{lastBackup ? formatDate(toDateText(new Date(lastBackup))) : "Još nije napravljena"}</Row>
        <button style={G.saveBtn} onClick={() => onOpen("backup")}>Napravi rezervnu kopiju</button>
        <button style={{...G.blueBtn,width:"100%",marginTop:10}} onClick={() => downloadFile(sheepTable(sheep, nameOf))}>Izvezi tabelu za Excel (CSV)</button>
      </div>
      <div style={S.sec}>
        <div style={S.secTit}>Aplikacija</div>
        <Row label="Rad bez interneta">{offline === null ? "..." : offline ? "Spreman ✓" : "Nije spreman, otvorite aplikaciju uz internet"}</Row>
        <button style={{...G.blueBtn,width:"100%",marginTop:10}} onClick={() => onOpen("install")}>📲 Kako dodati na početni ekran</button>
      </div>
    </Sheet>
  );
}
