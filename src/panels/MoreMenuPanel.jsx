import { useBackButton } from "../utils/backButton";
import { G, TITLE_FONT } from "../utils/styles";

// onOpen dobije naziv prozora koji treba otvoriti.
const SECTIONS = [
  [
    {icon:"📊", label:"Statistike stada",        sub:"Pregled broja, težina, poroda...",         panel:"stats"},
    {icon:"⚖️", label:"Grupno vaganje",          sub:"Unesite težine za više ovaca odjednom",    panel:"weigh"},
    {icon:"💊", label:"Grupni tretman",          sub:"Jedan lijek za više ovaca odjednom",       panel:"medical"},
  ],
  [
    {icon:"💾", label:"Napravi rezervnu kopiju", sub:"Jedan fajl sa svim podacima i slikama",    panel:"backup"},
    {icon:"📂", label:"Uvezi rezervnu kopiju",   sub:"Vratite prethodno sačuvane podatke",       panel:"import"},
    {icon:"⚙️", label:"Postavke",                sub:"Izgled, memorija telefona, tabela",          panel:"settings"},
  ],
];

export default function MoreMenuPanel({ onOpen, onClose }) {
  useBackButton(onClose);
  return (
    <div style={G.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{...G.sheet,paddingBottom:"calc(32px + env(safe-area-inset-bottom))"}} role="dialog" aria-modal="true" aria-label="Akcije">
        <div style={G.handle}/>
        <div style={{padding:"12px 20px 8px",borderBottom:"1px solid var(--line)"}}>
          <div style={{fontFamily:TITLE_FONT,fontSize:17,fontWeight:700}}>Akcije</div>
        </div>
        {SECTIONS.map((section, i) => (
          <div key={i}>
            {i > 0 && <div style={{height:1,background:"var(--line)",margin:"6px 0"}}/>}
            {section.map(item => (
              <button key={item.panel} onClick={() => onOpen(item.panel)}
                style={{display:"flex",alignItems:"center",gap:14,padding:"13px 20px",cursor:"pointer",border:"none",borderBottom:"1px solid var(--line)",background:"transparent",width:"100%",textAlign:"left",fontFamily:"inherit"}}>
                <div aria-hidden="true" style={{width:48,height:48,borderRadius:14,background:"var(--card)",border:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{item.icon}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontWeight:600,fontSize:15,color:"var(--text)"}}>{item.label}</div>
                  <div style={{fontSize:12,color:"var(--muted)",marginTop:2}}>{item.sub}</div>
                </div>
                <span aria-hidden="true" style={{color:"var(--muted)",fontSize:18,flexShrink:0}}>›</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
