// Mali dijelovi od kojih se prave forme.
import { useId, useState } from "react";
import { G } from "../utils/styles";

// Upozorenje ispod polja. Ne sprečava spremanje.
function Hint({ text }) {
  return text ? <div style={{fontSize:12,color:"var(--yellow)",marginTop:5,lineHeight:1.4}}>⚠️ {text}</div> : null;
}

// Polje s natpisom. type: "text", "date", "decimal" (broj sa zarezom ili tačkom), "long" (više redova).
// hint je upozorenje ispod polja.
export function TextField({ label, value, onChange, type = "text", placeholder, hint }) {
  const id = useId();
  const common = { id, value, placeholder, style: G.input, onChange: e => onChange(e.target.value) };
  return (
    <div>
      <label htmlFor={id} style={G.lbl}>{label}</label>
      {type === "long"
        ? <textarea {...common} rows={3} style={{...G.input,resize:"vertical"}}/>
        : <input {...common} type={type === "date" ? "date" : "text"} inputMode={type === "decimal" ? "decimal" : undefined} autoComplete="off"/>}
      <Hint text={hint}/>
    </div>
  );
}

// options: ["Vakcina", ...] ili [["F","Žensko"], ...]
export function SelectField({ label, value, onChange, options, hint }) {
  const id = useId();
  const pairs = options.map(o => (Array.isArray(o) ? o : [o, o]));
  // Stara vrijednost koje nema na popisu mora ostati vidljiva, inače bi se neprimjetno promijenila.
  if (!pairs.some(([v]) => v === value)) pairs.unshift([value, value || "—"]);
  return (
    <div>
      <label htmlFor={id} style={G.lbl}>{label}</label>
      <select id={id} style={G.input} value={value} onChange={e => onChange(e.target.value)}>
        {pairs.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
      <Hint text={hint}/>
    </div>
  );
}

// Zeleno dugme. Dok upis traje, ne može se pritisnuti drugi put.
export function SaveButton({ onSave, disabled, style, children }) {
  const [busy, setBusy] = useState(false);
  async function click() {
    setBusy(true);
    try { await onSave(); } finally { setBusy(false); }
  }
  const off = busy || disabled;
  return (
    <button style={{...G.saveBtn,...style,opacity:off?0.5:1}} disabled={off} onClick={click}>
      {busy ? "Spremam..." : children}
    </button>
  );
}

export function FormError({ text }) {
  return text ? <div role="alert" style={{fontSize:13,color:"var(--red)",marginTop:10}}>⚠️ {text}</div> : null;
}
