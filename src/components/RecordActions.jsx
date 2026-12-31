import { useApp } from "../AppContext";
import * as store from "../data/store";

const button = {background:"transparent",border:"none",cursor:"pointer",fontSize:15,minWidth:40,minHeight:40,padding:0};

// Dugmad "Uredi" i "Obriši" uz jedan zapis.
export function RecordActions({ label, onEdit, onDelete }) {
  return (
    <div style={{display:"flex",flexShrink:0,margin:"-8px -10px -8px 0"}}>
      <button style={button} onClick={onEdit} aria-label={`Uredi: ${label}`}>✏️</button>
      <button style={button} onClick={onDelete} aria-label={`Obriši: ${label}`}>🗑️</button>
    </div>
  );
}

// Brisanje zapisa s potvrdom i mogućnošću "Poništi".
export function useRemoveRecord(sheepId, list) {
  const { ask, save } = useApp();
  return async (record, label, text) => {
    if (!(await ask({ title: "Obrisati zapis?", text: text ? `${label}\n\n${text}` : label, yes: "Obriši", danger: true }))) return;
    await save(() => store.deleteRecord(sheepId, list, record.id),
      { text: "Zapis je obrisan", undo: () => store.restoreRecord(sheepId, list, record) });
  };
}
