import { useState } from "react";
import { useApp } from "../AppContext";
import { SaveButton } from "./fields";
import { useBackButton } from "../utils/backButton";
import { G, S } from "../utils/styles";
import { useUnsaved } from "../utils/unsaved";

// Okvir forme unutar profila. values su trenutne vrijednosti forme: po njima znamo
// da li je korisnik nešto unio, pa prije odustajanja pitamo.
export default function FormBox({ values, saveLabel, error, onSave, onClose, children }) {
  const { confirmDiscard } = useApp();
  const now = JSON.stringify(values);
  const [start] = useState(now);
  const dirty = now !== start;
  useUnsaved(dirty);
  const close = async () => { if (!dirty || await confirmDiscard()) onClose(); };
  useBackButton(close);

  return (
    <div style={S.formBox}>
      <div style={{display:"grid",gap:12}}>{children}</div>
      {error && <div role="alert" style={{fontSize:13,color:"var(--red)",marginTop:10}}>⚠️ {error}</div>}
      <SaveButton onSave={onSave}>{saveLabel}</SaveButton>
      <button style={G.cancelBtn} onClick={close}>Odustani</button>
    </div>
  );
}
