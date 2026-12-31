// Odlučuje koji se ekran i koji prozor prikazuje.
import { useLayoutEffect, useRef, useState } from "react";
import { useApp } from "./AppContext";
import ListScreen from "./screens/ListScreen";
import DetailScreen from "./screens/DetailScreen";
import SheepFormScreen from "./screens/SheepFormScreen";
import StartErrorScreen from "./screens/StartErrorScreen";
import MoreMenuPanel from "./panels/MoreMenuPanel";
import StatsPanel from "./panels/StatsPanel";
import BatchWeighPanel from "./panels/BatchWeighPanel";
import BatchMedicalPanel from "./panels/BatchMedicalPanel";
import AllRemindersPanel from "./panels/AllRemindersPanel";
import BackupPanel from "./panels/BackupPanel";
import ImportPanel from "./panels/ImportPanel";
import SettingsPanel from "./panels/SettingsPanel";
import { BackStep } from "./utils/backButton";
import { G, S } from "./utils/styles";

export default function App() {
  const { loaded, startError, sheepById } = useApp();
  const [path, setPath] = useState([]);          // otvoreni profili: [{id, tab}], zadnji je na ekranu
  const [adding, setAdding] = useState(false);
  const [panel, setPanel] = useState(null);      // naziv otvorenog prozora na listi
  const [filter, setFilter] = useState({ search: "", status: "Aktivna" });
  const listScroll = useRef(0);

  // Obrisani profili ispadaju iz niza.
  const openPath = path.filter(p => sheepById.has(p.id));
  const current = openPath[openPath.length - 1];

  // Profil počinje od vrha, a lista tamo gdje je korisnik stao.
  const place = adding ? "form" : current ? current.id + openPath.length : "list";
  useLayoutEffect(() => { window.scrollTo(0, place === "list" ? listScroll.current : 0); }, [place]);

  function openSheep(id, tab) {
    if (place === "list") listScroll.current = window.scrollY;
    setPanel(null);
    setPath([...openPath, { id, tab }]);
  }
  function openForm() {
    listScroll.current = window.scrollY;
    setAdding(true);
  }

  if (startError) return <StartErrorScreen/>;
  if (!loaded) return <div style={S.app}><p role="status" style={{...G.empty,padding:80}}>Učitavam...</p></div>;
  if (adding) return <SheepFormScreen onClose={() => setAdding(false)}/>;

  const closePanel = () => setPanel(null);
  return (
    <>
      {openPath.map((p, i) => <BackStep key={i} onBack={() => setPath(openPath.slice(0, -1))}/>)}
      {current
        ? <DetailScreen key={place} sheep={sheepById.get(current.id)} startTab={current.tab} onOpen={openSheep} onBackToList={() => setPath([])}/>
        : <ListScreen filter={filter} setFilter={setFilter} onOpenSheep={openSheep} onOpenPanel={setPanel} onAdd={openForm}/>}
      {panel === "menu"      && <MoreMenuPanel onOpen={setPanel} onClose={closePanel}/>}
      {panel === "stats"     && <StatsPanel onClose={closePanel}/>}
      {panel === "weigh"     && <BatchWeighPanel onClose={closePanel}/>}
      {panel === "medical"   && <BatchMedicalPanel onClose={closePanel}/>}
      {panel === "reminders" && <AllRemindersPanel onNavigate={id => openSheep(id, "podsjetnici")} onClose={closePanel}/>}
      {panel === "backup"    && <BackupPanel onClose={closePanel}/>}
      {panel === "import"    && <ImportPanel onClose={closePanel}/>}
      {panel === "settings"  && <SettingsPanel onOpen={setPanel} onClose={closePanel}/>}
    </>
  );
}
