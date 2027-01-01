import Sheet from "../components/Sheet";
import { S } from "../utils/styles";

const GUIDES = [
  ["iPhone (Safari)", [
    "Otvorite ovu stranicu u aplikaciji Safari.",
    "Dodirnite dugme za dijeljenje (kvadratić sa strelicom prema gore).",
    "Izaberite „Dodaj na početni ekran“ (Add to Home Screen), pa „Dodaj“.",
  ]],
  ["Android (Chrome)", [
    "Otvorite ovu stranicu u aplikaciji Chrome.",
    "Dodirnite tri tačke gore desno.",
    "Izaberite „Dodaj na početni ekran“ ili „Instaliraj aplikaciju“ i potvrdite.",
  ]],
];

export default function InstallPanel({ onClose }) {
  return (
    <Sheet title="📲 Dodavanje na početni ekran" onClose={onClose}>
      <div style={{...S.sec,fontSize:14,lineHeight:1.6}}>
        <p style={{color:"var(--text-2)"}}>Aplikacija se tada otvara kao i svaka druga, preko cijelog ekrana i bez interneta, a podaci su sigurniji od brisanja.</p>
        {GUIDES.map(([title, steps]) => (
          <div key={title} style={{...S.formBox,marginTop:14}}>
            <div style={{fontWeight:700,marginBottom:6}}>{title}</div>
            <ol style={{paddingLeft:20}}>{steps.map(step => <li key={step}>{step}</li>)}</ol>
          </div>
        ))}
        <p style={{color:"var(--yellow)",fontSize:13}}>
          Važno za iPhone: ikona na početnom ekranu ima svoju memoriju, odvojenu od Safarija. Prvo dodajte ikonu, pa tek onda unosite ovce.
          Ako ste ih već unijeli u Safariju, tamo napravite rezervnu kopiju i uvezite je u aplikaciju otvorenu preko ikone.
        </p>
      </div>
    </Sheet>
  );
}
