import { useState, useMemo, useRef, useCallback } from "react";

const TODAY = new Date().toISOString().split("T")[0];
const MES = ["jan","feb","mar","apr","maj","jun","jul","aug","sep","okt","nov","dec"];

// ── Konstante ─────────────────────────────────────────────────────────────────
const MEDICAL_TYPES  = ["Vakcina","Antiparazitik","Antibiotik","Vitamin","Operacija","Ostalo"];
const REMINDER_TYPES = ["Vakcina","Antiparazitik","Antibiotik","Provjera težine","Njega kopita","Šišanje","Ostalo"];
const BREEDS         = ["Merino","Suffolk","Texel","Dorper","Romney","Corriedale","Ostalo"];
const STATUS_OPTIONS = ["Aktivna","Prodana","Uginula","Izgubljena"];
const STATUS_STYLE   = {
  Aktivna:    {bg:"#1f2d1f",color:"#4ade80",border:"#2d4a35"},
  Prodana:    {bg:"#1e293b",color:"#7dd3fc",border:"#1e3a5f"},
  Uginula:    {bg:"#2d1212",color:"#f87171",border:"#5c1a1a"},
  Izgubljena: {bg:"#2d2412",color:"#fbbf24",border:"#5c3d14"},
};

// ── Pomoćne funkcije ──────────────────────────────────────────────────────────
const daysFromNow = d => Math.ceil((new Date(d) - new Date(TODAY)) / 86400000);
const formatDate  = d => { if(!d)return"—"; const t=new Date(d); return`${t.getDate()}. ${MES[t.getMonth()]}. ${t.getFullYear()}.`; };
const formatShort = d => { if(!d)return"—"; const t=new Date(d); return`${t.getDate()}. ${MES[t.getMonth()]}.`; };
const emoji       = sex => sex==="M" ? "🐏" : "🐑";
const addDays  = (d, n) => { const dt=new Date(d); dt.setDate(dt.getDate()+n); return dt.toISOString().split("T")[0]; };

function getAge(b) {
  if(!b) return "—";
  const diff=Date.now()-new Date(b).getTime();
  const y=Math.floor(diff/31557600000), m=Math.floor((diff%31557600000)/2629800000);
  return y===0?`${m} mj`:m>0?`${y}g ${m}mj`:`${y}g`;
}
const remUrgency = (d,done) => { if(done)return"done"; const n=daysFromNow(d); return n<0?"overdue":n<=7?"soon":"ok"; };
const urgencyMeta = {
  overdue:{bg:"#2d1212",border:"#5c1a1a",badge:"#f87171",badgeBg:"#2d1212",label:"Kasni"},
  soon:   {bg:"#2d2412",border:"#5c3d14",badge:"#fbbf24",badgeBg:"#2d2212",label:"Uskoro"},
  done:   {bg:"#192219",border:"#243329",badge:"#6b7c6e",badgeBg:"#192219",label:"Završeno"},
  ok:     {bg:"#192219",border:"#243329",badge:"#4ade80",badgeBg:"#1a2d1a",label:"Predstojeće"},
};

// ── Zajednički stilovi ────────────────────────────────────────────────────────
const G = {
  lbl:       {fontSize:12,color:"#6b7c6e",marginBottom:4,display:"block"},
  input:     {background:"#111714",border:"1px solid #2a3830",borderRadius:10,color:"#e8ede9",fontSize:14,padding:"10px 12px",width:"100%",outline:"none",boxSizing:"border-box"},
  select:    {background:"#111714",border:"1px solid #2a3830",borderRadius:10,color:"#e8ede9",fontSize:14,padding:"10px 12px",width:"100%",outline:"none",boxSizing:"border-box"},
  saveBtn:   {background:"#4ade80",color:"#0d1f14",border:"none",borderRadius:10,padding:"12px",fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginTop:8},
  cancelBtn: {background:"transparent",color:"#7b9b82",border:"none",fontSize:13,cursor:"pointer",width:"100%",padding:"8px",marginTop:2},
  sheet:     {background:"#111714",borderRadius:"20px 20px 0 0",maxHeight:"88vh",overflowY:"auto",paddingBottom:40},
  overlay:   {position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:200,display:"flex",flexDirection:"column",justifyContent:"flex-end"},
  handle:    {width:36,height:4,background:"#2a3830",borderRadius:2,margin:"12px auto 0"},
  sheetHdr:  {padding:"16px 20px 12px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #1e2a22"},
  closeBtn:  {background:"#1c2620",border:"1px solid #2a3830",borderRadius:8,color:"#e8ede9",padding:"6px 12px",cursor:"pointer",fontSize:13},
};

// ── Seed podaci ───────────────────────────────────────────────────────────────
const SEED = [
  { id:"S001",name:"Bella",tagNumber:"47",breed:"Merino",birthDate:"2021-03-12",sex:"F",
    color:"Bijela",notes:"Mirna, dobra majka",photo:null,status:"Aktivna",motherId:null,fatherId:null,matingDate:"2024-10-05",saleInfo:null,
    weights:[{date:"2024-01-10",weight:52.3},{date:"2024-04-15",weight:55.1},{date:"2024-09-02",weight:58.8}],
    medicals:[{date:"2024-02-20",type:"Vakcina",name:"Klostridijalna",notes:"Godišnja doza",vet:"Dr. Kovač"},
              {date:"2024-06-01",type:"Antiparazitik",name:"Ivermektin",notes:"Redovni tretman",vet:""}],
    reminders:[{id:"r1",title:"Godišnja klostridijalna vakcina",dueDate:"2025-02-20",type:"Vakcina",done:false},
               {id:"r2",title:"Redovni antiparazitik",dueDate:"2024-12-01",type:"Antiparazitik",done:true}],
    lambings:[{id:"l1",date:"2023-02-28",ramId:"S002",ramName:"Rambo",lambCount:1,lambSex:"F",notes:"Jedno zdravo janje — Snowy"}],
  },
  { id:"S002",name:"Rambo",tagNumber:"12",breed:"Suffolk",birthDate:"2020-05-03",sex:"M",
    color:"Crno lice",notes:"Priplodni ovan",photo:null,status:"Aktivna",motherId:null,fatherId:null,matingDate:null,saleInfo:null,
    weights:[{date:"2024-01-10",weight:89.2},{date:"2024-05-20",weight:94.7}],
    medicals:[{date:"2024-03-10",type:"Vakcina",name:"Šapavost",notes:"",vet:"Dr. Kovač"}],
    reminders:[{id:"r3",title:"Podrezivanje kopita",dueDate:"2025-01-15",type:"Njega kopita",done:false}],
    lambings:[],
  },
  { id:"S003",name:"Snowy",tagNumber:"33",breed:"Texel",birthDate:"2023-02-28",sex:"F",
    color:"Bijela",notes:"Janje od Belle i Ramba",photo:null,status:"Aktivna",motherId:"S001",fatherId:"S002",matingDate:null,saleInfo:null,
    weights:[{date:"2024-01-10",weight:28.0},{date:"2024-06-10",weight:35.5},{date:"2024-09-01",weight:41.2}],
    medicals:[],reminders:[],lambings:[],
  },
];
const LS_KEY  = "flockbook_v2";
const loadData = () => { try { const s=localStorage.getItem(LS_KEY); return s?JSON.parse(s):SEED; } catch { return SEED; } };
const saveData = d  => { try { localStorage.setItem(LS_KEY,JSON.stringify(d)); } catch {} };

// ── Grafikon težine ───────────────────────────────────────────────────────────
function WeightChart({weights}) {
  if(!weights||weights.length<2) return <p style={{color:"#6b7c6e",fontSize:13,textAlign:"center",padding:"16px 0"}}>Dodajte barem 2 zapisa za prikaz grafikona.</p>;
  const s=[...weights].sort((a,b)=>new Date(a.date)-new Date(b.date));
  const min=Math.min(...s.map(w=>w.weight))-2, max=Math.max(...s.map(w=>w.weight))+2;
  const W=320,H=120,pad=28, xs=i=>pad+(i/(s.length-1))*(W-pad*2), ys=v=>H-pad-((v-min)/(max-min))*(H-pad*2);
  const pts=s.map((w,i)=>`${xs(i)},${ys(w.weight)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:120}}>
      <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4ade80" stopOpacity="0.25"/><stop offset="100%" stopColor="#4ade80" stopOpacity="0"/></linearGradient></defs>
      <polygon points={`${xs(0)},${H-pad} ${pts} ${xs(s.length-1)},${H-pad}`} fill="url(#wg)"/>
      <polyline points={pts} fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinejoin="round"/>
      {s.map((w,i)=>(
        <g key={i}>
          <circle cx={xs(i)} cy={ys(w.weight)} r="4" fill="#4ade80"/>
          <text x={xs(i)} y={ys(w.weight)-8} textAnchor="middle" fill="#e0e0e0" fontSize="10">{w.weight}kg</text>
          <text x={xs(i)} y={H-6} textAnchor="middle" fill="#888" fontSize="9">{formatShort(w.date)}</text>
        </g>
      ))}
    </svg>
  );
}

// ── Vizualni odabir roditelja ─────────────────────────────────────────────────
function ParentPickerPanel({ sheep, mode, excludeId, currentId, onSelect, onClose }) {
  const title      = mode==="mother" ? "Odaberi majku" : "Odaberi oca";
  const clearLabel = mode==="mother" ? "Bez majke"      : "Bez oca";
  const noLabel    = mode==="mother" ? "Nema ovaca u stadu." : "Nema ovnova u stadu.";

  const eligible = useMemo(() =>
    sheep
      .filter(s => (mode==="mother" ? s.sex==="F" : s.sex==="M") && s.id!==excludeId)
      .sort((a,b) => {
        if(a.status==="Aktivna" && b.status!=="Aktivna") return -1;
        if(a.status!=="Aktivna" && b.status==="Aktivna") return 1;
        return (a.name||a.tagNumber).localeCompare(b.name||b.tagNumber);
      }),
  [sheep, mode, excludeId]);

  return (
    <div style={G.overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={G.sheet}>
        <div style={G.handle}/>
        <div style={G.sheetHdr}>
          <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,fontWeight:700}}>{title}</div>
          <button onClick={onClose} style={G.closeBtn}>✕</button>
        </div>

        <div style={{padding:"14px 20px 0"}}>
          {/* Opcija "bez roditelja" */}
          <div onClick={()=>onSelect(null)} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",background:!currentId?"#1f2d1f":"#1c2620",border:`1px solid ${!currentId?"#2d4a35":"#2a3830"}`,borderRadius:12,marginBottom:14,cursor:"pointer"}}>
            <div style={{width:46,height:46,borderRadius:10,background:"#243329",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>✕</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:600,fontSize:14,color:"#e8ede9"}}>{clearLabel}</div>
              <div style={{fontSize:12,color:"#6b7c6e"}}>Uklonite odabir</div>
            </div>
            {!currentId&&<span style={{color:"#4ade80",fontSize:18,fontWeight:700}}>✓</span>}
          </div>

          {eligible.length===0 && <p style={{color:"#6b7c6e",textAlign:"center",padding:20,fontSize:14}}>{noLabel}</p>}

          {/* Grid sa slikama */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,paddingBottom:20}}>
            {eligible.map(s=>{
              const sel=s.id===currentId;
              const ss=STATUS_STYLE[s.status]||STATUS_STYLE.Aktivna;
              return (
                <div key={s.id} onClick={()=>onSelect(s.id)} style={{background:sel?"#1f2d1f":"#1c2620",border:`${sel?2:1}px solid ${sel?"#4ade80":"#2a3830"}`,borderRadius:14,padding:"14px 10px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:8,position:"relative"}}>
                  {/* Fotografija */}
                  <div style={{width:70,height:70,borderRadius:14,background:"#243329",overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,border:`2px solid ${sel?"#4ade80":"#2a3830"}`,flexShrink:0}}>
                    {s.photo ? <img src={s.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/> : <span>{emoji(s.sex)}</span>}
                  </div>
                  {/* Ime i oznaka */}
                  <div style={{textAlign:"center",width:"100%"}}>
                    <div style={{fontWeight:600,fontSize:13,color:sel?"#4ade80":"#e8ede9",lineHeight:1.2,wordBreak:"break-word",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",padding:"0 4px"}}>{s.name||`Ovca #${s.tagNumber}`}</div>
                    <div style={{fontSize:11,color:"#6b7c6e",marginTop:2}}>#{s.tagNumber} · {getAge(s.birthDate)}</div>
                  </div>
                  {/* Status badge ako nije aktivna */}
                  {s.status!=="Aktivna"&&<span style={{background:ss.bg,color:ss.color,borderRadius:6,padding:"1px 7px",fontSize:10,fontWeight:700}}>{s.status}</span>}
                  {/* Kvačica */}
                  {sel&&<div style={{position:"absolute",top:6,right:6,background:"#4ade80",borderRadius:"50%",width:20,height:20,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:900,color:"#0d1f14"}}>✓</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Mini prikaz odabranog roditelja (dugme za odabir) ─────────────────────────
function ParentSelectButton({ sheepData, placeholder, onClick }) {
  return (
    <div onClick={onClick} style={{display:"flex",alignItems:"center",gap:10,background:"#111714",border:"1px solid #2a3830",borderRadius:10,padding:"8px 12px",cursor:"pointer",minHeight:54}}>
      {sheepData ? (
        <>
          <div style={{width:38,height:38,borderRadius:8,background:"#243329",overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0,border:"1px solid #2a3830"}}>
            {sheepData.photo ? <img src={sheepData.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/> : <span>{emoji(sheepData.sex)}</span>}
          </div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontWeight:600,fontSize:14,color:"#e8ede9",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{sheepData.name||`Ovca #${sheepData.tagNumber}`}</div>
            <div style={{fontSize:11,color:"#6b7c6e"}}>#{sheepData.tagNumber}</div>
          </div>
          <span style={{color:"#4ade80",fontSize:16}}>›</span>
        </>
      ) : (
        <>
          <div style={{width:38,height:38,borderRadius:8,background:"#243329",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,color:"#6b7c6e"}}>+</div>
          <span style={{color:"#6b7c6e",fontSize:14,flex:1}}>{placeholder}</span>
          <span style={{color:"#6b7c6e",fontSize:16}}>›</span>
        </>
      )}
    </div>
  );
}

// ── Panel: Svi podsjetnici ────────────────────────────────────────────────────
function AllRemindersPanel({sheep,onNavigate,onClose}) {
  const all=useMemo(()=>{
    const list=[];
    sheep.forEach(s=>(s.reminders||[]).forEach(r=>list.push({...r,sheepId:s.id,sheepName:s.name||`#${s.tagNumber}`,tagNumber:s.tagNumber})));
    return list.sort((a,b)=>a.done!==b.done?(a.done?1:-1):new Date(a.dueDate)-new Date(b.dueDate));
  },[sheep]);
  const kasni=all.filter(r=>!r.done&&daysFromNow(r.dueDate)<0).length;
  const uskoro=all.filter(r=>!r.done&&daysFromNow(r.dueDate)>=0&&daysFromNow(r.dueDate)<=7).length;
  return (
    <div style={G.overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={G.sheet}>
        <div style={G.handle}/>
        <div style={G.sheetHdr}>
          <div>
            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,fontWeight:700}}>Svi podsjetnici</div>
            <div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>
              {kasni>0&&<span style={{color:"#f87171"}}>{kasni} kasni · </span>}
              {uskoro>0&&<span style={{color:"#fbbf24"}}>{uskoro} uskoro · </span>}
              {all.length} ukupno
            </div>
          </div>
          <button onClick={onClose} style={G.closeBtn}>✕</button>
        </div>
        <div style={{padding:"12px 20px 0"}}>
          {all.length===0&&<p style={{color:"#6b7c6e",textAlign:"center",padding:30,fontSize:14}}>Nema podsjetnika.</p>}
          {all.map(r=>{
            const u=remUrgency(r.dueDate,r.done),us=urgencyMeta[u],d=daysFromNow(r.dueDate);
            return (
              <div key={r.id} style={{background:us.bg,border:`1px solid ${us.border}`,borderRadius:12,padding:"12px 14px",marginBottom:8,cursor:"pointer"}} onClick={()=>{onNavigate(r.sheepId);onClose();}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600,fontSize:14,marginBottom:2,textDecoration:r.done?"line-through":"none",color:r.done?"#6b7c6e":"#e8ede9"}}>{r.title}</div>
                    <div style={{fontSize:12,color:"#7b9b82"}}>🐑 {r.sheepName} · #{r.tagNumber}</div>
                    <div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>{formatDate(r.dueDate)}</div>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                    <span style={{background:us.badgeBg,color:us.badge,border:`1px solid ${us.border}`,borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}}>{us.label}</span>
                    {!r.done&&<span style={{fontSize:11,color:"#6b7c6e"}}>{d<0?`${Math.abs(d)}d kasni`:d===0?"Danas":`za ${d}d`}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Panel: Grupno vaganje ─────────────────────────────────────────────────────
function BatchWeighPanel({sheep,onSave,onClose}) {
  const [date,setDate]=useState(TODAY);
  const [entries,setEntries]=useState(sheep.filter(s=>s.status==="Aktivna").map(s=>({id:s.id,name:s.name||`#${s.tagNumber}`,tagNumber:s.tagNumber,weight:""})));
  const filled=entries.filter(e=>e.weight&&!isNaN(+e.weight));
  return (
    <div style={G.overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={G.sheet}>
        <div style={G.handle}/>
        <div style={G.sheetHdr}>
          <div>
            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,fontWeight:700}}>⚖️ Grupno vaganje</div>
            <div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>Ostavite prazno za preskakanje ovce</div>
          </div>
          <button onClick={onClose} style={G.closeBtn}>✕</button>
        </div>
        <div style={{padding:"14px 20px 0"}}>
          <div style={{marginBottom:12}}><label style={G.lbl}>Datum sesije</label><input style={G.input} type="date" value={date} onChange={e=>setDate(e.target.value)}/></div>
          {entries.map((e,i)=>(
            <div key={e.id} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:"1px solid #1e2a22"}}>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14}}>{e.name}</div>
                <div style={{fontSize:12,color:"#6b7c6e"}}>Oznaka #{e.tagNumber}</div>
              </div>
              <input style={{...G.input,width:90,textAlign:"center",padding:"8px 10px"}} type="number" placeholder="kg"
                value={e.weight} onChange={ev=>{const n=[...entries];n[i]={...n[i],weight:ev.target.value};setEntries(n);}}/>
            </div>
          ))}
          <button style={{...G.saveBtn,marginTop:16}} onClick={()=>{if(filled.length){onSave(date,filled);onClose();}}}>Sačuvaj {filled.length} {filled.length===1?"težinu":"težina"}</button>
          <button style={G.cancelBtn} onClick={onClose}>Odustani</button>
        </div>
      </div>
    </div>
  );
}

// ── CSV izvoz ─────────────────────────────────────────────────────────────────
function exportCSV(sheep) {
  const rows=[["ID","Oznaka","Ime","Pasmina","Spol","Status","Datum rođenja","Starost","Posljednja težina (kg)","Datum težine","Medicinski zapisi","Aktivni podsjetnici","Jagnjenja","Majka ID","Otac ID"]];
  sheep.forEach(s=>{
    const lw=s.weights.length?[...s.weights].sort((a,b)=>new Date(b.date)-new Date(a.date))[0]:null;
    rows.push([s.id,s.tagNumber,s.name,s.breed,s.sex==="M"?"Muško":"Žensko",s.status,s.birthDate,getAge(s.birthDate),lw?lw.weight:"",lw?lw.date:"",s.medicals.length,(s.reminders||[]).filter(r=>!r.done).length,(s.lambings||[]).length,s.motherId||"",s.fatherId||""]);
  });
  const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
  const a=document.createElement("a"); a.href=url; a.download="flockbook_izvoz.csv"; a.click();
  URL.revokeObjectURL(url);
}


function exportJSON(sheepData) {
  const backup = JSON.stringify({version:2, datum:new Date().toISOString().split("T")[0], ovce:sheepData}, null, 2);
  const url = URL.createObjectURL(new Blob([backup],{type:"application/json"}));
  const a = document.createElement("a"); a.href=url; a.download=`flockbook_backup_${new Date().toISOString().split("T")[0]}.json`; a.click();
  URL.revokeObjectURL(url);
}

const buildTimeline = s => {
  const items=[];
  (s.weights||[]).forEach(w=>items.push({type:"weight",date:w.date,data:w}));
  (s.medicals||[]).forEach(m=>items.push({type:"medical",date:m.date,data:m}));
  (s.lambings||[]).forEach(l=>items.push({type:"lambing",date:l.date,data:l}));
  (s.reminders||[]).filter(r=>r.done).forEach(r=>items.push({type:"reminder",date:r.dueDate,data:r}));
  return items.sort((a,b)=>new Date(b.date)-new Date(a.date));
};

// ════════════════════════════════════════════════════════════════════════════


// ── Više akcija panel ──────────────────────────────────────────────────────────
function MoreMenuPanel({onStats, onBatchWeigh, onBatchMedical, onBackup, onImport, onClose}) {
  const sections = [
    [
      {icon:"📊", label:"Statistike stada",   sub:"Pregled broja, težina, poroda...", action:onStats},
      {icon:"⚖️", label:"Grupno vaganje",      sub:"Unesite težine za više ovaca odjednom", action:onBatchWeigh},
      {icon:"💊", label:"Grupni tretman",      sub:"Jedan lijek za više ovaca odjednom", action:onBatchMedical},
    ],
    [
      {icon:"💾", label:"Sačuvaj backup",      sub:"Preuzmite backup svih podataka", action:onBackup},
      {icon:"📂", label:"Uvezi backup",        sub:"Vratite prethodno sačuvane podatke", action:onImport},
    ],
  ];
  return (
    <div style={G.overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{...G.sheet,maxHeight:"80vh"}}>
        <div style={G.handle}/>
        <div style={{padding:"12px 20px 8px",borderBottom:"1px solid #1e2a22"}}>
          <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:17,fontWeight:700}}>Akcije</div>
        </div>
        <div style={{paddingBottom:32}}>
          {sections.map((sec,si)=>(
            <div key={si}>
              {si>0&&<div style={{height:1,background:"#1e2a22",margin:"6px 0"}}/>}
              {sec.map(item=>(
                <div key={item.label} onClick={()=>{item.action();onClose();}}
                  style={{display:"flex",alignItems:"center",gap:14,padding:"13px 20px",cursor:"pointer",borderBottom:"1px solid #161e1a"}}>
                  <div style={{width:48,height:48,borderRadius:14,background:"#1c2620",border:"1px solid #2a3830",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>
                    {item.icon}
                  </div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:600,fontSize:15,color:"#e8ede9"}}>{item.label}</div>
                    <div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>{item.sub}</div>
                  </div>
                  <span style={{color:"#6b7c6e",fontSize:18,flexShrink:0}}>›</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Statistike stada ───────────────────────────────────────────────────────────
function StatsPanel({sheep, onClose}) {
  const thisYear = new Date().getFullYear();
  const active = sheep.filter(s=>s.status==="Aktivna");
  const withW  = active.filter(s=>s.weights.length>0);
  const avgW   = withW.length
    ? (withW.map(s=>[...s.weights].sort((a,b)=>new Date(b.date)-new Date(a.date))[0].weight)
         .reduce((a,b)=>a+b,0)/withW.length).toFixed(1)
    : null;
  const lambsThisYear = sheep.reduce((n,s)=>n+(s.lambings||[]).filter(l=>new Date(l.date).getFullYear()===thisYear).reduce((a,l)=>a+l.lambCount,0),0);
  const noWeight  = active.filter(s=>s.weights.length===0).length;
  const overdueN  = sheep.reduce((n,s)=>n+(s.reminders||[]).filter(r=>!r.done&&daysFromNow(r.dueDate)<0).length,0);
  const upcomingN = sheep.reduce((n,s)=>n+(s.reminders||[]).filter(r=>!r.done&&daysFromNow(r.dueDate)>=0&&daysFromNow(r.dueDate)<=7).length,0);
  const expectedBirths = sheep
    .filter(s=>s.matingDate&&s.sex==="F")
    .map(s=>({...s,expDate:addDays(s.matingDate,147),daysLeft:daysFromNow(addDays(s.matingDate,147))}))
    .filter(s=>s.daysLeft>-14&&s.daysLeft<60)
    .sort((a,b)=>a.daysLeft-b.daysLeft);

  const statRow = (label,value,sub,color) => (
    <div style={{background:"#1c2620",border:"1px solid #2a3830",borderRadius:12,padding:"12px 14px",marginBottom:8}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{color:"#7b9b82",fontSize:13}}>{label}</span>
        <span style={{color:color||"#4ade80",fontWeight:700,fontSize:20}}>{value}</span>
      </div>
      {sub&&<div style={{fontSize:11,color:"#6b7c6e",marginTop:3}}>{sub}</div>}
    </div>
  );

  return (
    <div style={G.overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{...G.sheet,maxHeight:"90vh"}}>
        <div style={G.handle}/>
        <div style={G.sheetHdr}>
          <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,fontWeight:700}}>📊 Statistike stada</div>
          <button onClick={onClose} style={G.closeBtn}>✕</button>
        </div>
        <div style={{padding:"14px 20px 0"}}>
          {/* Status breakdown */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
            {[["Aktivne","Aktivna","#4ade80"],["Prodane","Prodana","#7dd3fc"],["Uginule","Uginula","#f87171"],["Izgubljene","Izgubljena","#fbbf24"]].map(([label,key,color])=>(
              <div key={key} style={{background:STATUS_STYLE[key].bg,border:`1px solid ${STATUS_STYLE[key].border}`,borderRadius:12,padding:"12px 14px",textAlign:"center"}}>
                <div style={{color,fontWeight:700,fontSize:24}}>{sheep.filter(s=>s.status===key).length}</div>
                <div style={{color,fontSize:11,marginTop:2}}>{label}</div>
              </div>
            ))}
          </div>
          {statRow("Prosječna težina stada", avgW?`${avgW} kg`:"—", `${withW.length} od ${active.length} aktivnih ovaca ima mjerenja`)}
          {statRow("Janjad ove godine", lambsThisYear, `${thisYear}. godina`)}
          {statRow("Ovce bez mjerenja težine", noWeight, noWeight>0?"Treba odvagati":"Sve aktivne ovce imaju mjerenja ✓", noWeight>0?"#fbbf24":"#4ade80")}
          {statRow("Podsjetnici — kasni", overdueN, `${upcomingN} uskoro (unutar 7 dana)`, overdueN>0?"#f87171":"#4ade80")}

          {expectedBirths.length>0&&(
            <>
              <div style={{fontSize:11,fontWeight:700,color:"#c4b5fd",letterSpacing:1.5,textTransform:"uppercase",margin:"14px 0 8px"}}>Očekivani porodi</div>
              {expectedBirths.map(s=>(
                <div key={s.id} style={{background:"#1f1a2e",border:"1px solid #302848",borderRadius:12,padding:"12px 14px",marginBottom:8}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div>
                      <div style={{fontWeight:600,fontSize:14,color:"#e8ede9"}}>{s.name||"#"+s.tagNumber}</div>
                      <div style={{fontSize:12,color:"#c4b5fd",marginTop:2}}>Parenje: {formatDate(s.matingDate)}</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontWeight:700,color:s.daysLeft<0?"#f87171":s.daysLeft<=7?"#fbbf24":"#c4b5fd",fontSize:15}}>
                        {s.daysLeft<0?`${Math.abs(s.daysLeft)}d kasni`:s.daysLeft===0?"Danas!":s.daysLeft===1?"Sutra":`Za ${s.daysLeft}d`}
                      </div>
                      <div style={{fontSize:11,color:"#6b7c6e"}}>{formatDate(s.expDate)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Grupni medicinski tretman ──────────────────────────────────────────────────
function BatchMedicalPanel({sheep, onSave, onClose}) {
  const active = sheep.filter(s=>s.status==="Aktivna");
  const [date,setDate]     = useState(TODAY);
  const [type,setType]     = useState("Vakcina");
  const [name,setName]     = useState("");
  const [vet,setVet]       = useState("");
  const [notes,setNotes]   = useState("");
  const [selIds,setSelIds] = useState(active.map(s=>s.id));
  const toggle = id => setSelIds(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);

  return (
    <div style={G.overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={G.sheet}>
        <div style={G.handle}/>
        <div style={G.sheetHdr}>
          <div>
            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,fontWeight:700}}>💊 Grupni tretman</div>
            <div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>Unesite tretman i odaberite ovce</div>
          </div>
          <button onClick={onClose} style={G.closeBtn}>✕</button>
        </div>
        <div style={{padding:"14px 20px 0"}}>
          <div style={{display:"grid",gap:10,marginBottom:14}}>
            <div><label style={G.lbl}>Datum</label><input style={G.input} type="date" value={date} onChange={e=>setDate(e.target.value)}/></div>
            <div><label style={G.lbl}>Vrsta</label><select style={G.select} value={type} onChange={e=>setType(e.target.value)}>{MEDICAL_TYPES.map(t=><option key={t}>{t}</option>)}</select></div>
            <div><label style={G.lbl}>Lijek / tretman *</label><input style={G.input} type="text" placeholder="npr. Ivermektin" value={name} onChange={e=>setName(e.target.value)}/></div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <div><label style={G.lbl}>Veterinar</label><input style={G.input} type="text" placeholder="Dr. ..." value={vet} onChange={e=>setVet(e.target.value)}/></div>
              <div><label style={G.lbl}>Napomena</label><input style={G.input} type="text" placeholder="..." value={notes} onChange={e=>setNotes(e.target.value)}/></div>
            </div>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
            <div style={{fontSize:11,color:"#6b7c6e",fontWeight:700,textTransform:"uppercase",letterSpacing:1.5}}>Odabrane ovce ({selIds.length})</div>
            <div style={{display:"flex",gap:6}}>
              <button onClick={()=>setSelIds(active.map(s=>s.id))} style={{background:"#243329",color:"#4ade80",border:"1px solid #2d4a35",borderRadius:8,padding:"4px 10px",fontSize:12,cursor:"pointer"}}>Sve</button>
              <button onClick={()=>setSelIds([])} style={{background:"#1c2620",color:"#6b7c6e",border:"1px solid #2a3830",borderRadius:8,padding:"4px 10px",fontSize:12,cursor:"pointer"}}>Ništa</button>
            </div>
          </div>
          {active.map(s=>{
            const sel=selIds.includes(s.id);
            return (
              <div key={s.id} onClick={()=>toggle(s.id)} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:"1px solid #1e2a22",cursor:"pointer"}}>
                <div style={{width:22,height:22,borderRadius:6,border:`2px solid ${sel?"#4ade80":"#2a3830"}`,background:sel?"#4ade80":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  {sel&&<span style={{color:"#0d1f14",fontSize:13,fontWeight:900}}>✓</span>}
                </div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:600,fontSize:14}}>{s.name||`#${s.tagNumber}`}</div>
                  <div style={{fontSize:12,color:"#6b7c6e"}}>#{s.tagNumber} · {s.breed}</div>
                </div>
              </div>
            );
          })}
          <button
            style={{...G.saveBtn,marginTop:16,opacity:(!name||!selIds.length)?0.5:1}}
            onClick={()=>{if(name&&selIds.length){onSave(date,type,name,vet,notes,selIds);onClose();}}}
          >
            Primijeni na {selIds.length} {selIds.length===1?"ovcu":"ovaca"}
          </button>
          <button style={G.cancelBtn} onClick={onClose}>Odustani</button>
        </div>
      </div>
    </div>
  );
}

// ── Modal za prodaju ───────────────────────────────────────────────────────────
function SaleModal({sheepName, form, setForm, onSave, onSkip, onClose}) {
  return (
    <div style={G.overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={G.sheet}>
        <div style={G.handle}/>
        <div style={G.sheetHdr}>
          <div>
            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,fontWeight:700}}>💰 Bilješka o prodaji</div>
            <div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>{sheepName}</div>
          </div>
          <button onClick={onClose} style={G.closeBtn}>✕</button>
        </div>
        <div style={{padding:"14px 20px 0"}}>
          <div style={{background:"#1e293b",border:"1px solid #1e3a5f",borderRadius:10,padding:"10px 14px",marginBottom:14,fontSize:13,color:"#7dd3fc"}}>
            ℹ️ Ovi podaci su opcionalni — možete ih preskočiti
          </div>
          <div style={{display:"grid",gap:10}}>
            <div><label style={G.lbl}>Kupac</label><input style={G.input} type="text" placeholder="Ime kupca..." value={form.buyer} onChange={e=>setForm(p=>({...p,buyer:e.target.value}))}/></div>
            <div><label style={G.lbl}>Datum prodaje</label><input style={G.input} type="date" value={form.saleDate} onChange={e=>setForm(p=>({...p,saleDate:e.target.value}))}/></div>
            <div><label style={G.lbl}>Cijena (KM)</label><input style={G.input} type="number" placeholder="0.00" value={form.price} onChange={e=>setForm(p=>({...p,price:e.target.value}))}/></div>
          </div>
          <button style={G.saveBtn} onClick={()=>onSave(false)}>✓ Sačuvaj i označi kao prodanu</button>
          <button style={{...G.cancelBtn,color:"#7b9b82"}} onClick={()=>onSave(true)}>Preskoči — samo označi kao prodanu</button>
        </div>
      </div>
    </div>
  );
}

function PhotoViewer({src, name, onClose}) {
  return (
    <div
      style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.97)",zIndex:300,
              display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}
      onClick={onClose}
    >
      {name && (
        <div style={{position:"absolute",top:20,left:20,right:64,color:"#e8ede9",
                     fontSize:15,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
          {name}
        </div>
      )}
      <button
        onClick={onClose}
        style={{position:"absolute",top:14,right:14,background:"rgba(255,255,255,0.18)",
                border:"none",borderRadius:"50%",width:44,height:44,display:"flex",
                alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:22,color:"#fff"}}
      >✕</button>
      <img
        src={src} alt=""
        style={{maxWidth:"96vw",maxHeight:"80vh",objectFit:"contain",borderRadius:14}}
        onClick={e=>e.stopPropagation()}
      />
      <div style={{marginTop:16,color:"#6b7c6e",fontSize:12}}>Dodirnite za zatvaranje</div>
    </div>
  );
}

export default function App() {
  const [sheep,setSheepRaw]   = useState(loadData);
  const [view,setView]             = useState("list");
  const [selectedId,setSelectedId] = useState(null);
  const [search,setSearch]         = useState("");
  const [statusFilter,setStatusFilter] = useState("Aktivna");
  const [detailTab,setDetailTab]   = useState("pregled");
  const [showAllRem,setShowAllRem] = useState(false);
  const [showBatch,setShowBatch]   = useState(false);
  const [showAddSheep,setShowAddSheep] = useState(false);
  const [showAddWeight,setShowAddWeight] = useState(false);
  const [showAddMed,setShowAddMed]     = useState(false);
  const [showAddRem,setShowAddRem]     = useState(false);
  const [showAddLamb,setShowAddLamb]   = useState(false);
  // parentPicker: { mode:"mother"|"father", target:"new"|sheepId, excludeId:null|sheepId }
  const [parentPicker,setParentPicker] = useState(null);
  const [photoViewer,setPhotoViewer] = useState(null);
  const [showStats,setShowStats]               = useState(false);
  const [showBatchMedical,setShowBatchMedical] = useState(false);
  const [saleModal,setSaleModal]               = useState(false);
  const [saleForm,setSaleForm]                 = useState({buyer:"",date:TODAY,price:"",saleDate:TODAY});
  const [showMoreMenu,setShowMoreMenu]         = useState(false);

  const [newWeight,setNewWeight] = useState({date:TODAY,weight:""});
  const [newMed,setNewMed]       = useState({date:TODAY,type:"Vakcina",name:"",notes:"",vet:""});
  const [newRem,setNewRem]       = useState({title:"",dueDate:TODAY,type:"Vakcina"});
  const [newLamb,setNewLamb]     = useState({date:TODAY,ramId:"",lambCount:1,lambSex:"F",notes:""});
  const [newSheep,setNewSheep]   = useState({name:"",tagNumber:"",breed:"Merino",birthDate:"",sex:"F",color:"",notes:"",photo:null,status:"Aktivna",motherId:null,fatherId:null});

  const photoInputRef = useRef(null);
  const sheepPhotoRef = useRef(null);
  const importRef = useRef(null);

  const setSheep = useCallback(fn=>{
    setSheepRaw(prev=>{ const next=typeof fn==="function"?fn(prev):fn; saveData(next); return next; });
  },[]);

  const selected  = sheep.find(s=>s.id===selectedId);
  const rams      = useMemo(()=>sheep.filter(s=>s.sex==="M"&&s.status==="Aktivna"),[sheep]);
  const offspring = useMemo(()=>selected?sheep.filter(s=>s.motherId===selected.id||s.fatherId===selected.id):[],[sheep,selected]);

  const filtered = useMemo(()=>{
    const q=search.toLowerCase();
    return sheep.filter(s=>(statusFilter==="Sve"||s.status===statusFilter)&&(s.name.toLowerCase().includes(q)||s.tagNumber.includes(q)||s.breed.toLowerCase().includes(q)));
  },[sheep,search,statusFilter]);

  const alertCount=useMemo(()=>{let n=0; sheep.forEach(s=>(s.reminders||[]).forEach(r=>{if(!r.done&&daysFromNow(r.dueDate)<=7)n++;})); return n;},[sheep]);

  function openDetail(id) { setSelectedId(id); setView("detail"); setDetailTab("pregled"); setShowAddWeight(false); setShowAddMed(false); setShowAddRem(false); setShowAddLamb(false); setParentPicker(null); }
  const mutate = fn => setSheep(prev=>prev.map(s=>s.id===selectedId?fn(s):s));
  function handleStatusChange(status) {
    if(status==="Prodana") {
      setSaleForm({buyer:"",saleDate:TODAY,price:""});
      setSaleModal(true);
    } else {
      mutate(s=>({...s,status}));
    }
  }

  function saveSale(skip) {
    if(skip) { mutate(s=>({...s,status:"Prodana",saleInfo:null})); }
    else { mutate(s=>({...s,status:"Prodana",saleInfo:{buyer:saleForm.buyer,date:saleForm.saleDate,price:saleForm.price}})); }
    setSaleModal(false);
  }

  function handleBatchMedicalSave(date,type,name,vet,notes,ids) {
    const rec = {date,type,name,notes,vet};
    setSheep(prev=>prev.map(s=>ids.includes(s.id)?{...s,medicals:[...s.medicals,{...rec}]}:s));
  }



  function openParentPicker(mode, target, excludeId) { setParentPicker({mode, target, excludeId}); }

  function handleParentSelect(id) {
    if(!parentPicker) return;
    const {mode,target}=parentPicker;
    const field=mode==="mother"?"motherId":"fatherId";
    if(target==="new") {
      setNewSheep(p=>({...p,[field]:id}));
    } else {
      setSheep(prev=>prev.map(s=>s.id===target?{...s,[field]:id}:s));
    }
    setParentPicker(null);
  }

  const addWeight = ()=>{ if(!newWeight.weight||isNaN(+newWeight.weight))return; mutate(s=>({...s,weights:[...s.weights,{date:newWeight.date,weight:+newWeight.weight}]})); setNewWeight({date:TODAY,weight:""}); setShowAddWeight(false); };
  const addMed    = ()=>{ if(!newMed.name)return; mutate(s=>({...s,medicals:[...s.medicals,{...newMed}]})); setNewMed({date:TODAY,type:"Vakcina",name:"",notes:"",vet:""}); setShowAddMed(false); };
  const addRem    = ()=>{ if(!newRem.title)return; mutate(s=>({...s,reminders:[...(s.reminders||[]),{...newRem,id:"r"+Date.now(),done:false}]})); setNewRem({title:"",dueDate:TODAY,type:"Vakcina"}); setShowAddRem(false); };
  const toggleRem = rid=>mutate(s=>({...s,reminders:s.reminders.map(r=>r.id===rid?{...r,done:!r.done}:r)}));
  const deleteRem = rid=>mutate(s=>({...s,reminders:s.reminders.filter(r=>r.id!==rid)}));
  const addLamb   = ()=>{ if(!newLamb.date)return; const ram=sheep.find(s=>s.id===newLamb.ramId); mutate(s=>({...s,lambings:[...(s.lambings||[]),{...newLamb,id:"l"+Date.now(),ramName:ram?ram.name||`#${ram.tagNumber}`:"Nepoznat"}]})); setNewLamb({date:TODAY,ramId:"",lambCount:1,lambSex:"F",notes:""}); setShowAddLamb(false); };

  function addSheep() { if(!newSheep.tagNumber)return; setSheep(prev=>[...prev,{...newSheep,id:"S"+String(Date.now()).slice(-5),weights:[],medicals:[],reminders:[],lambings:[]}]); setNewSheep({name:"",tagNumber:"",breed:"Merino",birthDate:"",sex:"F",color:"",notes:"",photo:null,status:"Aktivna",motherId:null,fatherId:null}); setShowAddSheep(false); setView("list"); }
  function handlePhoto(e,target) { const file=e.target.files[0]; if(!file)return; const r=new FileReader(); r.onload=ev=>{ if(target==="new")setNewSheep(p=>({...p,photo:ev.target.result})); else setSheep(prev=>prev.map(s=>s.id===target?{...s,photo:ev.target.result}:s)); }; r.readAsDataURL(file); }

  function handleImportJSON(e) {
    const file=e.target.files[0]; if(!file)return;
    const r=new FileReader();
    r.onload=ev=>{
      try {
        const data=JSON.parse(ev.target.result);
        const imported=data.ovce||data.sheep;
        if(imported&&Array.isArray(imported)){
          if(window.confirm("Uvesti " + imported.length + " ovaca?\nOvo će zamijeniti sve trenutne podatke.\n\nJeste li sigurni?")){
            setSheep(imported);
            alert("✅ Uspješno uvezeno " + imported.length + " ovaca!");
          }
        } else { alert("Nevažeći backup fajl. Provjerite da li je ispravan FlockBook backup."); }
      } catch(err) { alert("Greška pri čitanju fajla: " + err.message); }
    };
    r.readAsText(file); e.target.value="";
  }


  function deleteSheep(id) {
    if(window.confirm("Obrisati ovu ovcu?\n\nTrajno se brišu svi podaci — težina, medicinski zapisi, podsjetnici, jagnjenja.\n\nOvo se ne može poništiti.")){
      setSheep(prev=>prev
        .filter(s=>s.id!==id)
        .map(s=>({...s,motherId:s.motherId===id?null:s.motherId,fatherId:s.fatherId===id?null:s.fatherId}))
      );
      setView("list");
    }
  }

  function handleBatchSave(date,entries) { setSheep(prev=>prev.map(s=>{ const e=entries.find(e=>e.id===s.id); return e?{...s,weights:[...s.weights,{date,weight:+e.weight}]}:s; })); }

  // Stilovi specifični za App (ne trebaju u sub-komponentama)
  const S = {
    app:      {background:"#111714",minHeight:"100vh",fontFamily:"'DM Sans','Helvetica Neue',sans-serif",color:"#e8ede9",maxWidth:430,margin:"0 auto"},
    hdr:      {padding:"20px 20px 0",display:"flex",alignItems:"center",justifyContent:"space-between"},
    title:    {fontFamily:"'Playfair Display',Georgia,serif",fontSize:22,fontWeight:700,letterSpacing:"-0.5px"},
    sub:      {fontSize:12,color:"#6b7c6e",marginTop:2},
    addBtn:   {background:"#4ade80",color:"#0d1f14",border:"none",borderRadius:12,fontWeight:700,fontSize:22,width:42,height:42,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"},
    iconBtn:  a=>({position:"relative",background:a?"#2d2412":"#1c2620",border:`1px solid ${a?"#5c3d14":"#2a3830"}`,borderRadius:12,width:42,height:42,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:18}),
    card:     (a,st)=>({background:st==="Aktivna"?"#1c2620":"#181e18",border:`1px solid ${a?"#5c3d14":"#2a3830"}`,borderRadius:16,padding:"14px 16px",margin:"10px 20px 0",display:"flex",alignItems:"center",gap:14,cursor:"pointer",opacity:st==="Aktivna"?1:0.75}),
    avatar:   {width:48,height:48,borderRadius:12,background:"#243329",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0,overflow:"hidden",position:"relative"},
    tag:      {background:"#243329",color:"#4ade80",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700,letterSpacing:1},
    sexBadge: c=>({background:c==="M"?"#1e293b":"#1f2d1f",color:c==="M"?"#7dd3fc":"#86efac",borderRadius:6,padding:"2px 7px",fontSize:11,fontWeight:600}),
    pill:     {background:"#243329",color:"#a3c9ab",borderRadius:20,padding:"3px 10px",fontSize:12},
    backBtn:  {background:"#1c2620",border:"1px solid #2a3830",borderRadius:10,color:"#e8ede9",padding:"8px 16px",fontSize:14,cursor:"pointer",display:"flex",alignItems:"center",gap:6},
    tabBar:   {display:"flex",gap:4,padding:"12px 20px 0",overflowX:"auto"},
    tab:      a=>({background:a?"#4ade80":"#1c2620",color:a?"#0d1f14":"#7b9b82",border:"1px solid "+(a?"#4ade80":"#2a3830"),borderRadius:20,padding:"7px 14px",fontSize:13,fontWeight:a?700:400,cursor:"pointer",whiteSpace:"nowrap"}),
    sec:      {padding:"16px 20px 0"},
    secTit:   {fontSize:11,fontWeight:700,color:"#6b7c6e",letterSpacing:1.5,textTransform:"uppercase",marginBottom:10},
    infoRow:  {display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid #1e2a22",fontSize:14},
    formBox:  {background:"#1c2620",border:"1px solid #2a3830",borderRadius:16,padding:16,margin:"12px 0 0"},
    actionBtn:g=>({background:g?"#243329":"#1c2620",color:g?"#4ade80":"#e8ede9",border:"1px solid "+(g?"#2d4a35":"#2a3830"),borderRadius:10,padding:"8px 14px",fontSize:13,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:6}),
    wRow:     {display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid #1e2a22"},
    medCard:  {background:"#192219",border:"1px solid #243329",borderRadius:12,padding:"12px 14px",marginBottom:8},
    medType:  t=>({background:t==="Vakcina"?"#1e293b":t==="Antiparazitik"?"#2d1f12":"#1f2d1f",color:t==="Vakcina"?"#7dd3fc":t==="Antiparazitik"?"#fb923c":"#86efac",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}),
    offCard:  {background:"#1c2620",border:"1px solid #2a3830",borderRadius:14,padding:"12px 14px",marginBottom:8,display:"flex",alignItems:"center",gap:12,cursor:"pointer"},
    editBtn:  (c)=>({background:"transparent",border:`1px solid ${c||"#2d4a35"}`,borderRadius:8,color:c||"#4ade80",padding:"3px 10px",fontSize:11,fontWeight:600,cursor:"pointer"}),
  };

  // Helper: prikaz trenutno odabranog roditelja za parentPicker
  const pickerCurrentId = parentPicker
    ? parentPicker.target==="new"
      ? (parentPicker.mode==="mother"?newSheep.motherId:newSheep.fatherId)
      : (() => { const t=sheep.find(s=>s.id===parentPicker.target); return t?(parentPicker.mode==="mother"?t.motherId:t.fatherId):null; })()
    : null;

  // ── DODAJ OVCU ─────────────────────────────────────────────────────────────
  if (showAddSheep) return (
    <div style={S.app}>
      <input ref={photoInputRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>handlePhoto(e,"new")}/>
      <div style={{padding:"20px 20px 0",display:"flex",alignItems:"center",gap:12}}>
        <button style={S.backBtn} onClick={()=>setShowAddSheep(false)}>← Nazad</button>
        <span style={{...S.title,fontSize:18}}>Dodaj novu ovcu</span>
      </div>
      <div style={{padding:"16px 20px 80px"}}>
        {/* Foto */}
        <div style={{display:"flex",justifyContent:"center",marginBottom:16}}>
          <div onClick={()=>photoInputRef.current.click()} style={{width:90,height:90,borderRadius:18,background:"#1c2620",border:"2px dashed #2a3830",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",overflow:"hidden"}}>
            {newSheep.photo?<img src={newSheep.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<div style={{textAlign:"center"}}><div style={{fontSize:28}}>📷</div><div style={{fontSize:11,color:"#6b7c6e",marginTop:4}}>Dodaj foto</div></div>}
          </div>
        </div>
        <div style={S.formBox}>
          <div style={{display:"grid",gap:12}}>
            {[
              {label:"Broj oznake / spreja *",key:"tagNumber",type:"text",ph:"npr. 47"},
              {label:"Ime (opcionalno)",key:"name",type:"text",ph:"npr. Bella"},
              {label:"Datum rođenja",key:"birthDate",type:"date"},
              {label:"Boja / oznake",key:"color",type:"text",ph:"npr. Bijela"},
              {label:"Bilješke",key:"notes",type:"text",ph:"Bilješke..."},
            ].map(f=>(
              <div key={f.key}><label style={G.lbl}>{f.label}</label><input style={G.input} type={f.type} placeholder={f.ph} value={newSheep[f.key]} onChange={e=>setNewSheep(p=>({...p,[f.key]:e.target.value}))}/></div>
            ))}
            <div><label style={G.lbl}>Spol</label><select style={G.select} value={newSheep.sex} onChange={e=>setNewSheep(p=>({...p,sex:e.target.value}))}><option value="F">Žensko (Ovca)</option><option value="M">Muško (Ovan)</option></select></div>
            <div><label style={G.lbl}>Pasmina</label><select style={G.select} value={newSheep.breed} onChange={e=>setNewSheep(p=>({...p,breed:e.target.value}))}>{BREEDS.map(b=><option key={b}>{b}</option>)}</select></div>

            {/* ── Vizualni odabir roditelja ── */}
            <div style={{borderTop:"1px solid #2a3830",paddingTop:14,marginTop:2}}>
              <div style={S.secTit}>Roditelji (opcionalno)</div>
              <div style={{display:"grid",gap:10}}>
                <div>
                  <label style={G.lbl}>Majka</label>
                  <ParentSelectButton
                    sheepData={newSheep.motherId?sheep.find(s=>s.id===newSheep.motherId):null}
                    placeholder="Odaberite majku..."
                    onClick={()=>openParentPicker("mother","new",null)}
                  />
                </div>
                <div>
                  <label style={G.lbl}>Otac</label>
                  <ParentSelectButton
                    sheepData={newSheep.fatherId?sheep.find(s=>s.id===newSheep.fatherId):null}
                    placeholder="Odaberite oca..."
                    onClick={()=>openParentPicker("father","new",null)}
                  />
                </div>
              </div>
            </div>
          </div>
          <button style={G.saveBtn} onClick={addSheep}>Sačuvaj ovcu</button>
          <button style={G.cancelBtn} onClick={()=>setShowAddSheep(false)}>Odustani</button>
        </div>
      </div>

      {photoViewer&&<PhotoViewer src={photoViewer.src} name={photoViewer.name} onClose={()=>setPhotoViewer(null)}/>}
      {parentPicker&&<ParentPickerPanel sheep={sheep} mode={parentPicker.mode} excludeId={parentPicker.excludeId} currentId={pickerCurrentId} onSelect={handleParentSelect} onClose={()=>setParentPicker(null)}/>}
    </div>
  );

  // ── DETALJI OVCE ────────────────────────────────────────────────────────────
  if (view==="detail" && selected) {
    const lw      =selected.weights.length?[...selected.weights].sort((a,b)=>new Date(b.date)-new Date(a.date))[0]:null;
    const wSorted =[...selected.weights].sort((a,b)=>new Date(b.date)-new Date(a.date));
    const mSorted =[...selected.medicals].sort((a,b)=>new Date(b.date)-new Date(a.date));
    const rSorted =[...(selected.reminders||[])].sort((a,b)=>a.done!==b.done?(a.done?1:-1):new Date(a.dueDate)-new Date(b.dueDate));
    const lSorted =[...(selected.lambings||[])].sort((a,b)=>new Date(b.date)-new Date(a.date));
    const pending  =rSorted.filter(r=>!r.done);
    const overdue  =pending.filter(r=>daysFromNow(r.dueDate)<0).length;
    const timeline =buildTimeline(selected);
    const ss       =STATUS_STYLE[selected.status]||STATUS_STYLE.Aktivna;
    const mother   =selected.motherId?sheep.find(s=>s.id===selected.motherId):null;
    const father   =selected.fatherId?sheep.find(s=>s.id===selected.fatherId):null;

    const TABS=[
      {key:"pregled",    label:"📋 Pregled"},
      {key:"tezina",     label:"⚖️ Težina"},
      {key:"medicinski", label:"💉 Medicinski"},
      {key:"podsjetnici",label:`🔔 Alarmi${pending.length?` (${pending.length})`:""}`},
      {key:"jagnjenje",  label:`🐣 Jagnjenje${lSorted.length?` (${lSorted.length})`:""}`},
      {key:"potomci",    label:`👶 Potomci${offspring.length?` (${offspring.length})`:""}`},
      {key:"historija",  label:"📅 Historija"},
    ];

    return (
      <div style={S.app}>
        <input ref={sheepPhotoRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>handlePhoto(e,selectedId)}/>

        <div style={{...S.hdr,paddingBottom:16}}>
          <button style={S.backBtn} onClick={()=>setView("list")}>← Stado</button>
          <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap",justifyContent:"flex-end"}}>
            <span style={S.tag}>#{selected.tagNumber}</span>
            <span style={S.sexBadge(selected.sex)}>{selected.sex==="M"?"♂ Ovan":"♀ Ovca"}</span>
            <span style={{background:ss.bg,color:ss.color,border:`1px solid ${ss.border}`,borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}}>{selected.status}</span>
          </div>
        </div>

        <div style={{padding:"0 20px",display:"flex",alignItems:"center",gap:16}}>
          <div onClick={()=>sheepPhotoRef.current.click()} style={{...S.avatar,width:68,height:68,fontSize:34,background:"#1c2620",border:"2px solid #2a3830",cursor:"pointer",flexShrink:0}}>
            {selected.photo?<img src={selected.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span>{emoji(selected.sex)}</span>}
            <div style={{position:"absolute",bottom:2,right:2,background:"#4ade80",borderRadius:4,width:16,height:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9}}>📷</div>
          </div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:22,fontWeight:700,fontFamily:"'Playfair Display',Georgia,serif"}}>{selected.name||`Ovca #${selected.tagNumber}`}</div>
            <div style={{color:"#6b7c6e",fontSize:13,marginTop:2}}>{selected.breed} · {getAge(selected.birthDate)} stara</div>
            {overdue>0&&<div style={{marginTop:4,background:"#2d1212",border:"1px solid #5c1a1a",borderRadius:6,padding:"3px 8px",fontSize:11,color:"#f87171",display:"inline-block"}}>⚠️ {overdue} kasni</div>}
          </div>
          {lw&&<div style={{textAlign:"right",flexShrink:0}}><div style={{fontSize:26,fontWeight:700,color:"#4ade80"}}>{lw.weight}<span style={{fontSize:14}}>kg</span></div><div style={{fontSize:11,color:"#6b7c6e"}}>Posljednja</div></div>}
        </div>

        <div style={{padding:"10px 20px 0",display:"flex",gap:6,overflowX:"auto"}}>
          {STATUS_OPTIONS.map(st=>{const stl=STATUS_STYLE[st],a=selected.status===st; return(
            <button key={st} onClick={()=>handleStatusChange(st)} style={{background:a?stl.bg:"#1c2620",color:a?stl.color:"#6b7c6e",border:`1px solid ${a?stl.border:"#2a3830"}`,borderRadius:20,padding:"5px 12px",fontSize:12,fontWeight:a?700:400,cursor:"pointer",whiteSpace:"nowrap"}}>{st}</button>
          );})}
        </div>

        <div style={S.tabBar}>
          {TABS.map(t=><button key={t.key} style={S.tab(detailTab===t.key)} onClick={()=>setDetailTab(t.key)}>{t.label}</button>)}
        </div>

        <div style={{paddingBottom:40}}>

          {/* PREGLED */}
          {detailTab==="pregled"&&(
            <div style={S.sec}>
              <div style={S.secTit}>Podaci</div>
              {[
                ["Broj oznake",`#${selected.tagNumber}`],["Ime",selected.name||"—"],["Pasmina",selected.breed],
                ["Spol",selected.sex==="M"?"Ovan (♂)":"Ovca (♀)"],["Status",selected.status],
                ["Datum rođenja",formatDate(selected.birthDate)],["Starost",getAge(selected.birthDate)],
                ["Boja",selected.color||"—"],
                ["Posljednja težina",lw?`${lw.weight} kg (${formatDate(lw.date)})`:"Nema zapisa"],
                ["Zapisi težine",selected.weights.length],["Medicinski zapisi",selected.medicals.length],
                ["Aktivni podsjetnici",pending.length],["Jagnjenja",lSorted.length],["Potomci u stadu",offspring.length],
              ].map(([l,v])=>(
                <div key={l} style={S.infoRow}><span style={{color:"#7b9b82"}}>{l}</span><span style={{color:"#e8ede9",fontWeight:500}}>{v}</span></div>
              ))}

              {/* Roditelji – sa dugmetom za uređivanje */}
              <div style={{marginTop:16}}>
                <div style={S.secTit}>Roditelji</div>

                {/* Majka */}
                <div style={S.infoRow}>
                  <span style={{color:"#7b9b82"}}>Majka</span>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    {mother ? (
                      <>
                        {/* Mini slika majke */}
                        <div style={{width:28,height:28,borderRadius:6,background:"#243329",overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,border:"1px solid #2a3830",flexShrink:0}}>
                          {mother.photo?<img src={mother.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span>{emoji(mother.sex)}</span>}
                        </div>
                        <span style={{color:"#86efac",fontWeight:600,cursor:"pointer"}} onClick={()=>openDetail(mother.id)}>
                          {mother.name||`#${mother.tagNumber}`} →
                        </span>
                      </>
                    ) : (
                      <span style={{color:"#6b7c6e"}}>Nepoznata</span>
                    )}
                    <button onClick={()=>openParentPicker("mother",selectedId,selectedId)} style={S.editBtn("#4ade80")}>Uredi</button>
                  </div>
                </div>

                {/* Otac */}
                <div style={S.infoRow}>
                  <span style={{color:"#7b9b82"}}>Otac</span>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    {father ? (
                      <>
                        {/* Mini slika oca */}
                        <div style={{width:28,height:28,borderRadius:6,background:"#243329",overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,border:"1px solid #2a3830",flexShrink:0}}>
                          {father.photo?<img src={father.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span>{emoji(father.sex)}</span>}
                        </div>
                        <span style={{color:"#7dd3fc",fontWeight:600,cursor:"pointer"}} onClick={()=>openDetail(father.id)}>
                          {father.name||`#${father.tagNumber}`} →
                        </span>
                      </>
                    ) : (
                      <span style={{color:"#6b7c6e"}}>Nepoznat</span>
                    )}
                    <button onClick={()=>openParentPicker("father",selectedId,selectedId)} style={S.editBtn("#7dd3fc")}>Uredi</button>
                  </div>
                </div>
              </div>

              {selected.notes&&<div style={{marginTop:16,background:"#192219",borderRadius:10,padding:12,fontSize:13,color:"#a3c9ab",lineHeight:1.5}}>📝 {selected.notes}</div>}
              {/* Informacije o prodaji */}
              {selected.status==="Prodana"&&(
                <div style={{marginTop:16}}>
                  <div style={S.secTit}>Informacije o prodaji</div>
                  {selected.saleInfo ? (
                    <>
                      {[["Kupac",selected.saleInfo.buyer||"—"],["Datum prodaje",formatDate(selected.saleInfo.date)],["Cijena",selected.saleInfo.price?`${selected.saleInfo.price} KM`:"—"]].map(([l,v])=>(
                        <div key={l} style={S.infoRow}><span style={{color:"#7b9b82"}}>{l}</span><span style={{color:"#e8ede9",fontWeight:500}}>{v}</span></div>
                      ))}
                      <button onClick={()=>{setSaleForm({buyer:selected.saleInfo?.buyer||"",saleDate:selected.saleInfo?.date||TODAY,price:selected.saleInfo?.price||""});setSaleModal(true);}} style={{marginTop:10,background:"#1e293b",color:"#7dd3fc",border:"1px solid #1e3a5f",borderRadius:10,padding:"8px 14px",fontSize:13,fontWeight:600,cursor:"pointer"}}>
                        ✏️ Uredi podatke prodaje
                      </button>
                    </>
                  ) : (
                    <button onClick={()=>{setSaleForm({buyer:"",saleDate:TODAY,price:""});setSaleModal(true);}} style={{background:"#1e293b",color:"#7dd3fc",border:"1px solid #1e3a5f",borderRadius:10,padding:"10px 14px",fontSize:13,fontWeight:600,cursor:"pointer",width:"100%",marginTop:4}}>
                      + Dodaj bilješku o prodaji
                    </button>
                  )}
                </div>
              )}


              {/* Brisanje ovce */}
              <div style={{marginTop:28,borderTop:"1px solid #1e2a22",paddingTop:16,paddingBottom:8}}>
                <button onClick={()=>deleteSheep(selectedId)} style={{background:"#2d1212",color:"#f87171",border:"1px solid #5c1a1a",borderRadius:12,padding:"12px 0",fontSize:14,fontWeight:600,cursor:"pointer",width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                  🗑️ Obriši ovcu
                </button>
                <div style={{fontSize:11,color:"#6b7c6e",textAlign:"center",marginTop:6}}>Trajno briše sve podatke ove ovce — ne može se poništiti</div>
              </div>
            </div>
          )}

          {/* TEŽINA */}
          {detailTab==="tezina"&&(
            <div style={S.sec}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                <div style={S.secTit}>Historija težine</div>
                <button style={S.actionBtn(true)} onClick={()=>setShowAddWeight(v=>!v)}>+ Dodaj</button>
              </div>
              {showAddWeight&&(<div style={S.formBox}><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}><div><label style={G.lbl}>Datum</label><input style={G.input} type="date" value={newWeight.date} onChange={e=>setNewWeight(p=>({...p,date:e.target.value}))}/></div><div><label style={G.lbl}>Težina (kg)</label><input style={G.input} type="number" placeholder="0.0" value={newWeight.weight} onChange={e=>setNewWeight(p=>({...p,weight:e.target.value}))}/></div></div><button style={G.saveBtn} onClick={addWeight}>Sačuvaj težinu</button><button style={G.cancelBtn} onClick={()=>setShowAddWeight(false)}>Odustani</button></div>)}
              {selected.weights.length>1&&<div style={{background:"#1c2620",border:"1px solid #2a3830",borderRadius:16,padding:"12px 8px",marginTop:8}}><WeightChart weights={selected.weights}/></div>}
              <div style={{marginTop:12}}>
                {wSorted.length===0&&<p style={{color:"#6b7c6e",fontSize:13,textAlign:"center",padding:20}}>Nema zapisa težine.</p>}
                {wSorted.map((w,i)=>(
                  <div key={i} style={S.wRow}>
                    <span style={{color:"#7b9b82",fontSize:13}}>{formatDate(w.date)}</span>
                    <span style={{fontWeight:700,fontSize:17,color:"#4ade80"}}>{w.weight} kg</span>
                    {i<wSorted.length-1?<span style={{fontSize:12,color:w.weight>wSorted[i+1].weight?"#4ade80":"#f87171"}}>{w.weight>wSorted[i+1].weight?"▲":"▼"} {Math.abs(w.weight-wSorted[i+1].weight).toFixed(1)}</span>:<span/>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MEDICINSKI */}
          {detailTab==="medicinski"&&(
            <div style={S.sec}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                <div style={S.secTit}>Medicinski zapisi</div>
                <button style={S.actionBtn(true)} onClick={()=>setShowAddMed(v=>!v)}>+ Dodaj</button>
              </div>
              {showAddMed&&(<div style={S.formBox}><div style={{display:"grid",gap:10}}><div><label style={G.lbl}>Datum</label><input style={G.input} type="date" value={newMed.date} onChange={e=>setNewMed(p=>({...p,date:e.target.value}))}/></div><div><label style={G.lbl}>Vrsta</label><select style={G.select} value={newMed.type} onChange={e=>setNewMed(p=>({...p,type:e.target.value}))}>{MEDICAL_TYPES.map(t=><option key={t}>{t}</option>)}</select></div><div><label style={G.lbl}>Lijek / tretman *</label><input style={G.input} type="text" placeholder="npr. Ivermektin" value={newMed.name} onChange={e=>setNewMed(p=>({...p,name:e.target.value}))}/></div><div><label style={G.lbl}>Veterinar</label><input style={G.input} type="text" placeholder="npr. Dr. Kovač" value={newMed.vet} onChange={e=>setNewMed(p=>({...p,vet:e.target.value}))}/></div><div><label style={G.lbl}>Napomena</label><input style={G.input} type="text" placeholder="Napomena..." value={newMed.notes} onChange={e=>setNewMed(p=>({...p,notes:e.target.value}))}/></div></div><button style={G.saveBtn} onClick={addMed}>Sačuvaj zapis</button><button style={G.cancelBtn} onClick={()=>setShowAddMed(false)}>Odustani</button></div>)}
              {mSorted.length===0&&!showAddMed&&<p style={{color:"#6b7c6e",fontSize:13,textAlign:"center",padding:20}}>Nema medicinskih zapisa.</p>}
              {mSorted.map((m,i)=>(<div key={i} style={S.medCard}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}><span style={S.medType(m.type)}>{m.type}</span><span style={{fontSize:12,color:"#6b7c6e"}}>{formatDate(m.date)}</span></div><div style={{fontWeight:600,fontSize:15,marginBottom:2}}>{m.name}</div>{m.vet&&<div style={{fontSize:12,color:"#7b9b82"}}>👨‍⚕️ {m.vet}</div>}{m.notes&&<div style={{fontSize:12,color:"#a3c9ab",marginTop:4}}>{m.notes}</div>}</div>))}
            </div>
          )}

          {/* PODSJETNICI */}
          {detailTab==="podsjetnici"&&(
            <div style={S.sec}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                <div style={S.secTit}>Podsjetnici i alarmi</div>
                <button style={S.actionBtn(true)} onClick={()=>setShowAddRem(v=>!v)}>+ Dodaj</button>
              </div>
              {showAddRem&&(<div style={S.formBox}><div style={{display:"grid",gap:10}}><div><label style={G.lbl}>Naslov *</label><input style={G.input} type="text" placeholder="npr. Godišnja vakcina" value={newRem.title} onChange={e=>setNewRem(p=>({...p,title:e.target.value}))}/></div><div><label style={G.lbl}>Vrsta</label><select style={G.select} value={newRem.type} onChange={e=>setNewRem(p=>({...p,type:e.target.value}))}>{REMINDER_TYPES.map(t=><option key={t}>{t}</option>)}</select></div><div><label style={G.lbl}>Rok</label><input style={G.input} type="date" value={newRem.dueDate} onChange={e=>setNewRem(p=>({...p,dueDate:e.target.value}))}/></div></div><button style={G.saveBtn} onClick={addRem}>Sačuvaj podsjetnik</button><button style={G.cancelBtn} onClick={()=>setShowAddRem(false)}>Odustani</button></div>)}
              {rSorted.length===0&&!showAddRem&&<p style={{color:"#6b7c6e",fontSize:13,textAlign:"center",padding:20}}>Nema podsjetnika.</p>}
              {rSorted.map(r=>{const u=remUrgency(r.dueDate,r.done),us=urgencyMeta[u],d=daysFromNow(r.dueDate); return(
                <div key={r.id} style={{background:us.bg,border:`1px solid ${us.border}`,borderRadius:12,padding:"12px 14px",marginBottom:8}}>
                  <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
                    <div onClick={()=>toggleRem(r.id)} style={{width:22,height:22,borderRadius:6,border:`2px solid ${r.done?"#4ade80":us.border}`,background:r.done?"#4ade80":"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0,marginTop:1}}>{r.done&&<span style={{color:"#0d1f14",fontSize:13,fontWeight:900}}>✓</span>}</div>
                    <div style={{flex:1}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                        <div style={{fontWeight:600,fontSize:14,textDecoration:r.done?"line-through":"none",color:r.done?"#6b7c6e":"#e8ede9"}}>{r.title}</div>
                        <span style={{background:us.badgeBg,color:us.badge,border:`1px solid ${us.border}`,borderRadius:6,padding:"2px 7px",fontSize:10,fontWeight:700,flexShrink:0,marginLeft:6}}>{us.label}</span>
                      </div>
                      <div style={{display:"flex",gap:8,marginTop:4,alignItems:"center"}}>
                        <span style={{fontSize:11,color:"#7b9b82"}}>{r.type}</span>
                        <span style={{fontSize:11,color:"#6b7c6e"}}>· {formatDate(r.dueDate)}</span>
                        {!r.done&&<span style={{fontSize:11,color:d<0?"#f87171":d<=7?"#fbbf24":"#6b7c6e"}}>· {d<0?`${Math.abs(d)}d kasni`:d===0?"Danas!":`za ${d}d`}</span>}
                      </div>
                    </div>
                    <button onClick={()=>deleteRem(r.id)} style={{background:"transparent",border:"none",color:"#6b7c6e",cursor:"pointer",fontSize:16,padding:"0 0 0 6px",flexShrink:0}}>×</button>
                  </div>
                </div>
              );})}
            </div>
          )}

          {/* JAGNJENJE */}
          {detailTab==="jagnjenje"&&(
            <div style={S.sec}>
              {/* Datum parenja i očekivani porod */}
              <div style={{background:"#1f1a2e",border:"1px solid #302848",borderRadius:14,padding:"14px 16px",marginBottom:14}}>
                <div style={{fontSize:11,fontWeight:700,color:"#c4b5fd",letterSpacing:1.5,textTransform:"uppercase",marginBottom:10}}>Parenje</div>
                <div>
                  <label style={G.lbl}>Datum posljednjeg parenja</label>
                  <input style={G.input} type="date" value={selected.matingDate||""} onChange={e=>mutate(s=>({...s,matingDate:e.target.value||null}))}/>
                </div>
                {selected.matingDate&&(
                  <div style={{marginTop:12,background:"#2d1f4e",borderRadius:10,padding:"12px 14px"}}>
                    <div style={{fontSize:12,color:"#c4b5fd",marginBottom:4}}>Očekivani datum poroda (+ 147 dana)</div>
                    <div style={{fontSize:18,fontWeight:700,color:"#e8ede9"}}>{formatDate(addDays(selected.matingDate,147))}</div>
                    <div style={{fontSize:13,marginTop:4,fontWeight:600,color:daysFromNow(addDays(selected.matingDate,147))<0?"#f87171":daysFromNow(addDays(selected.matingDate,147))===0?"#4ade80":"#c4b5fd"}}>
                      {daysFromNow(addDays(selected.matingDate,147))<0
                        ? `⚠️ Kasni ${Math.abs(daysFromNow(addDays(selected.matingDate,147)))} dana`
                        : daysFromNow(addDays(selected.matingDate,147))===0 ? "🐣 Danas!"
                        : `Za ${daysFromNow(addDays(selected.matingDate,147))} dana`}
                    </div>
                  </div>
                )}
              </div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                <div style={S.secTit}>Zapisi jagnjenja</div>
                {selected.sex==="F"&&<button style={S.actionBtn(true)} onClick={()=>setShowAddLamb(v=>!v)}>+ Dodaj</button>}
              </div>
              {selected.sex==="M"&&<div style={{background:"#1c2620",border:"1px solid #2a3830",borderRadius:12,padding:14,marginBottom:12,fontSize:13,color:"#7b9b82"}}>🐏 Zapisi jagnjenja se vode na ovcama. Pogledajte koje ovce je ovaj ovan oplodio.</div>}
              {selected.sex==="F"&&showAddLamb&&(
                <div style={S.formBox}>
                  <div style={{display:"grid",gap:10}}>
                    <div><label style={G.lbl}>Datum jagnjenja *</label><input style={G.input} type="date" value={newLamb.date} onChange={e=>setNewLamb(p=>({...p,date:e.target.value}))}/></div>
                    <div><label style={G.lbl}>Ovan (opcionalno)</label><select style={G.select} value={newLamb.ramId} onChange={e=>setNewLamb(p=>({...p,ramId:e.target.value}))}><option value="">Nepoznat / nije zabilježen</option>{rams.map(r=><option key={r.id} value={r.id}>{r.name||`#${r.tagNumber}`} (#{r.tagNumber})</option>)}</select></div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                      <div><label style={G.lbl}>Broj janjadi</label><input style={G.input} type="number" min="1" max="5" value={newLamb.lambCount} onChange={e=>setNewLamb(p=>({...p,lambCount:+e.target.value}))}/></div>
                      <div><label style={G.lbl}>Spol janjadi</label><select style={G.select} value={newLamb.lambSex} onChange={e=>setNewLamb(p=>({...p,lambSex:e.target.value}))}><option value="F">Žensko</option><option value="M">Muško</option><option value="Mixed">Mješovito</option><option value="?">Nepoznato</option></select></div>
                    </div>
                    <div><label style={G.lbl}>Napomena</label><input style={G.input} type="text" placeholder="npr. Jedno janje slabije" value={newLamb.notes} onChange={e=>setNewLamb(p=>({...p,notes:e.target.value}))}/></div>
                  </div>
                  <button style={G.saveBtn} onClick={addLamb}>Sačuvaj zapis jagnjenja</button>
                  <button style={G.cancelBtn} onClick={()=>setShowAddLamb(false)}>Odustani</button>
                </div>
              )}
              {lSorted.length===0&&selected.sex==="F"&&!showAddLamb&&<p style={{color:"#6b7c6e",fontSize:13,textAlign:"center",padding:20}}>Nema zapisa jagnjenja.</p>}
              {lSorted.map((l,i)=>(
                <div key={l.id||i} style={{background:"#1f1a2e",border:"1px solid #302848",borderRadius:12,padding:"12px 14px",marginBottom:8}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}><span style={{background:"#302848",color:"#c4b5fd",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}}>🐣 Jagnjenje</span><span style={{fontSize:12,color:"#6b7c6e"}}>{formatDate(l.date)}</span></div>
                  <div style={{fontWeight:600,fontSize:15,marginBottom:4}}>{l.lambCount} {l.lambCount===1?"janje":"janjadi"} · {l.lambSex==="F"?"Žensko":l.lambSex==="M"?"Muško":l.lambSex==="Mixed"?"Mješovito":"Nepoznato"}</div>
                  {l.ramName&&l.ramName!=="Nepoznat"&&<div style={{fontSize:12,color:"#7b9b82"}}>🐏 Ovan: {l.ramName}</div>}
                  {l.notes&&<div style={{fontSize:12,color:"#a3c9ab",marginTop:4}}>{l.notes}</div>}
                </div>
              ))}
            </div>
          )}

          {/* POTOMCI */}
          {detailTab==="potomci"&&(
            <div style={S.sec}>
              <div style={S.secTit}>Potomci u stadu ({offspring.length})</div>
              {offspring.length===0?(
                <div style={{textAlign:"center",padding:"30px 20px"}}>
                  <div style={{fontSize:40,marginBottom:12}}>🐑</div>
                  <div style={{color:"#6b7c6e",fontSize:14}}>Nema zabilježenih potomaka.</div>
                  <div style={{color:"#4b5c4e",fontSize:12,marginTop:6}}>Pri dodavanju novog janjeta, odaberite ovu ovcu kao majku ili oca.</div>
                </div>
              ) : offspring.map(child=>{
                const clw=child.weights.length?[...child.weights].sort((a,b)=>new Date(b.date)-new Date(a.date))[0]:null;
                const rel=child.motherId===selected.id?"Majka":"Otac";
                const css=STATUS_STYLE[child.status]||STATUS_STYLE.Aktivna;
                return(
                  <div key={child.id} style={S.offCard} onClick={()=>openDetail(child.id)}>
                    <div style={{width:48,height:48,borderRadius:10,background:"#243329",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,overflow:"hidden",flexShrink:0,border:"1px solid #2a3830"}}>
                      {child.photo?<img src={child.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span>{emoji(child.sex)}</span>}
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                        <span style={{...S.tag,fontSize:10,padding:"1px 6px"}}>#{child.tagNumber}</span>
                        <span style={{fontWeight:600,fontSize:14,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{child.name||`Ovca #${child.tagNumber}`}</span>
                      </div>
                      <div style={{display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
                        <span style={{background:rel==="Majka"?"#1f2d1f":"#1e293b",color:rel==="Majka"?"#86efac":"#7dd3fc",borderRadius:6,padding:"2px 7px",fontSize:10,fontWeight:700}}>{rel}</span>
                        <span style={S.pill}>{child.breed}</span>
                        <span style={{fontSize:11,color:"#6b7c6e"}}>{getAge(child.birthDate)}</span>
                        {child.status!=="Aktivna"&&<span style={{background:css.bg,color:css.color,borderRadius:20,padding:"1px 7px",fontSize:10}}>{child.status}</span>}
                      </div>
                    </div>
                    <div style={{textAlign:"right",flexShrink:0}}>
                      {clw?<><div style={{fontWeight:700,fontSize:16,color:"#4ade80"}}>{clw.weight}<span style={{fontSize:10}}>kg</span></div><div style={{fontSize:10,color:"#6b7c6e"}}>{formatShort(clw.date)}</div></>:<div style={{fontSize:11,color:"#6b7c6e"}}>Nema težine</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* HISTORIJA */}
          {detailTab==="historija"&&(
            <div style={S.sec}>
              <div style={S.secTit}>Cijela historija</div>
              {timeline.length===0&&<p style={{color:"#6b7c6e",fontSize:13,textAlign:"center",padding:20}}>Nema događaja.</p>}
              {timeline.map((item,i)=>{
                const t=item.type,d=item.data;
                const icon=t==="weight"?"⚖️":t==="medical"?"💉":t==="lambing"?"🐣":"✅";
                const ibg=t==="weight"?"#243329":t==="medical"?"#1e293b":t==="lambing"?"#2d1f4e":"#1a2d1a";
                const tbg=t==="weight"?"#192219":t==="medical"?"#1a1f2e":t==="lambing"?"#1f1a2e":"#1c2620";
                const tbd=t==="weight"?"#243329":t==="medical"?"#253048":t==="lambing"?"#302848":"#2a3830";
                return(
                  <div key={i} style={{display:"flex",gap:12,marginBottom:4}}>
                    <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                      <div style={{width:32,height:32,borderRadius:10,background:ibg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>{icon}</div>
                      {i<timeline.length-1&&<div style={{width:2,flex:1,background:"#1e2a22",minHeight:12,marginTop:4}}/>}
                    </div>
                    <div style={{background:tbg,border:`1px solid ${tbd}`,borderRadius:12,padding:"11px 14px",flex:1,marginBottom:i<timeline.length-1?8:0}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                        <div>
                          {t==="weight"&&<><div style={{fontWeight:600,color:"#4ade80",fontSize:15}}>{d.weight} kg</div><div style={{fontSize:12,color:"#6b7c6e"}}>Težina zabilježena</div></>}
                          {t==="medical"&&<><div style={{fontWeight:600,fontSize:14}}>{d.name}</div><div style={{fontSize:12,color:"#7dd3fc"}}>{d.type}{d.vet?` · ${d.vet}`:""}</div>{d.notes&&<div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>{d.notes}</div>}</>}
                          {t==="lambing"&&<><div style={{fontWeight:600,fontSize:14}}>{d.lambCount} {d.lambCount===1?"janje":"janjadi"} rođeno</div><div style={{fontSize:12,color:"#c4b5fd"}}>{d.lambSex==="F"?"Žensko":d.lambSex==="M"?"Muško":"Mješovito"}{d.ramName&&d.ramName!=="Nepoznat"?` · 🐏 ${d.ramName}`:""}</div>{d.notes&&<div style={{fontSize:12,color:"#6b7c6e",marginTop:2}}>{d.notes}</div>}</>}
                          {t==="reminder"&&<><div style={{fontWeight:600,fontSize:14}}>{d.title}</div><div style={{fontSize:12,color:"#4ade80"}}>✓ Završeno</div></>}
                        </div>
                        <span style={{fontSize:12,color:"#6b7c6e",flexShrink:0,marginLeft:8}}>{formatShort(item.date)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Vizualni odabir roditelja – overlay unutar detail screena */}
        {parentPicker&&<ParentPickerPanel sheep={sheep} mode={parentPicker.mode} excludeId={parentPicker.excludeId} currentId={pickerCurrentId} onSelect={handleParentSelect} onClose={()=>setParentPicker(null)}/>}
      </div>
    );
  }

  // ── LISTA STADA ─────────────────────────────────────────────────────────────
  return (
    <div style={S.app}>
      <input ref={importRef} type="file" accept=".json,application/json" style={{display:"none"}} onChange={handleImportJSON}/>
      {photoViewer&&<PhotoViewer src={photoViewer.src} name={photoViewer.name} onClose={()=>setPhotoViewer(null)}/>}
      {showMoreMenu&&<MoreMenuPanel
        onStats={()=>setShowStats(true)}
        onBatchWeigh={()=>setShowBatch(true)}
        onBatchMedical={()=>setShowBatchMedical(true)}
        onBackup={()=>exportJSON(sheep)}
        onImport={()=>importRef.current.click()}
        onClose={()=>setShowMoreMenu(false)}
      />}
      {showStats&&<StatsPanel sheep={sheep} onClose={()=>setShowStats(false)}/>}
      {showBatchMedical&&<BatchMedicalPanel sheep={sheep} onSave={handleBatchMedicalSave} onClose={()=>setShowBatchMedical(false)}/>}
      {saleModal&&selected&&<SaleModal sheepName={selected.name||"#"+selected.tagNumber} form={saleForm} setForm={setSaleForm} onSave={saveSale} onSkip={()=>saveSale(true)} onClose={()=>setSaleModal(false)}/>}
      {showAllRem&&<AllRemindersPanel sheep={sheep} onNavigate={id=>{openDetail(id);setDetailTab("podsjetnici");}} onClose={()=>setShowAllRem(false)}/>}
      {showBatch&&<BatchWeighPanel sheep={sheep} onSave={handleBatchSave} onClose={()=>setShowBatch(false)}/>}

      <div style={S.hdr}>
        <div><div style={S.title}>🐑 FlockBook</div><div style={S.sub}>{sheep.length} ovaca u stadu</div></div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <button onClick={()=>setShowAllRem(true)} style={S.iconBtn(alertCount>0)}>
            🔔{alertCount>0&&<span style={{position:"absolute",top:-4,right:-4,background:"#f87171",color:"#fff",borderRadius:10,fontSize:10,fontWeight:700,padding:"1px 5px"}}>{alertCount}</span>}
          </button>
          <button onClick={()=>setShowMoreMenu(true)} style={S.iconBtn(false)} title="Više akcija" aria-label="Više">⋯</button>
          <button style={S.addBtn} onClick={()=>setShowAddSheep(true)} title="Dodaj ovcu">+</button>
        </div>
      </div>

      <div style={{display:"flex",gap:8,padding:"14px 20px 0"}}>
        {[{label:"Ukupno",value:sheep.length,icon:"🐑"},{label:"Ovce",value:sheep.filter(s=>s.sex==="F").length,icon:"♀"},{label:"Ovnovi",value:sheep.filter(s=>s.sex==="M").length,icon:"♂"},{label:"Aktivne",value:sheep.filter(s=>s.status==="Aktivna").length,icon:"✅"}].map(st=>(
          <div key={st.label} style={{flex:1,background:"#1c2620",border:"1px solid #2a3830",borderRadius:12,padding:"8px 10px"}}>
            <div style={{fontSize:16,marginBottom:2}}>{st.icon}</div>
            <div style={{fontSize:18,fontWeight:700,color:"#4ade80"}}>{st.value}</div>
            <div style={{fontSize:10,color:"#6b7c6e"}}>{st.label}</div>
          </div>
        ))}
      </div>

      {alertCount>0&&(
        <div onClick={()=>setShowAllRem(true)} style={{margin:"10px 20px 0",background:"#2d2412",border:"1px solid #5c3d14",borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
          <span style={{fontSize:20}}>⚠️</span>
          <div><div style={{fontSize:13,fontWeight:600,color:"#fbbf24"}}>{alertCount} podsjetnika zahtijeva pažnju</div><div style={{fontSize:11,color:"#a0762e"}}>Dodirnite za prikaz svih</div></div>
          <span style={{marginLeft:"auto",color:"#fbbf24",fontSize:16}}>›</span>
        </div>
      )}

      <div style={{padding:"10px 20px 0"}}>
        <input style={{...G.input,padding:"11px 14px",marginBottom:8}} placeholder="🔍 Pretraži po imenu, oznaci ili pasmini..." value={search} onChange={e=>setSearch(e.target.value)}/>
        <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:4}}>
          {["Sve",...STATUS_OPTIONS].map(f=>{const stl=f==="Sve"?null:STATUS_STYLE[f],a=statusFilter===f; return(
            <button key={f} onClick={()=>setStatusFilter(f)} style={{background:a?(stl?stl.bg:"#243329"):"#1c2620",color:a?(stl?stl.color:"#4ade80"):"#6b7c6e",border:`1px solid ${a?(stl?stl.border:"#2d4a35"):"#2a3830"}`,borderRadius:20,padding:"5px 12px",fontSize:12,fontWeight:a?700:400,cursor:"pointer",whiteSpace:"nowrap"}}>{f}</button>
          );})}
        </div>
      </div>

      <div style={{paddingBottom:40}}>
        {filtered.length===0&&<p style={{color:"#6b7c6e",textAlign:"center",padding:40,fontSize:14}}>Nema pronađenih ovaca.</p>}
        {filtered.map(s=>{
          const latest=s.weights.length?[...s.weights].sort((a,b)=>new Date(b.date)-new Date(a.date))[0]:null;
          const prev=s.weights.length>1?[...s.weights].sort((a,b)=>new Date(b.date)-new Date(a.date))[1]:null;
          const diff=latest&&prev?(latest.weight-prev.weight).toFixed(1):null;
          const pending=(s.reminders||[]).filter(r=>!r.done).length;
          const hasAlert=(s.reminders||[]).some(r=>!r.done&&daysFromNow(r.dueDate)<=7);
          const offCount=sheep.filter(c=>c.motherId===s.id||c.fatherId===s.id).length;
          const ss=STATUS_STYLE[s.status]||STATUS_STYLE.Aktivna;
          return(
            <div key={s.id} style={S.card(hasAlert,s.status)} onClick={()=>openDetail(s.id)}>
              <div style={{...S.avatar,width:70,height:70,background:"#243329",border:"2px solid #2a3830",cursor:s.photo?"zoom-in":"default"}} onClick={s.photo?(e)=>{e.stopPropagation();setPhotoViewer({src:s.photo,name:s.name||"#"+s.tagNumber});}:undefined}>
                {s.photo?<img src={s.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span style={{fontSize:26}}>{emoji(s.sex)}</span>}
                {hasAlert&&<span style={{position:"absolute",top:-4,right:-4,background:"#fbbf24",borderRadius:8,fontSize:9,width:14,height:14,display:"flex",alignItems:"center",justifyContent:"center"}}>!</span>}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                  <span style={S.tag}>#{s.tagNumber}</span>
                  <span style={{fontWeight:600,fontSize:15,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.name||`Ovca #${s.tagNumber}`}</span>
                </div>
                <div style={{display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
                  <span style={S.pill}>{s.breed}</span>
                  {s.status!=="Aktivna"&&<span style={{background:ss.bg,color:ss.color,borderRadius:20,padding:"2px 8px",fontSize:11,fontWeight:600}}>{s.status}</span>}
                  <span style={{fontSize:12,color:"#6b7c6e"}}>{getAge(s.birthDate)}</span>
                  {s.medicals.length>0&&<span style={{fontSize:12,color:"#7dd3fc"}}>💉{s.medicals.length}</span>}
                  {pending>0&&<span style={{fontSize:12,color:hasAlert?"#fbbf24":"#6b7c6e"}}>🔔{pending}</span>}
                  {offCount>0&&<span style={{fontSize:12,color:"#c4b5fd"}}>👶{offCount}</span>}
                </div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                {latest?<><div style={{fontWeight:700,fontSize:18,color:"#4ade80"}}>{latest.weight}<span style={{fontSize:11}}>kg</span></div>{diff!==null&&<div style={{fontSize:11,color:+diff>=0?"#4ade80":"#f87171"}}>{+diff>=0?"▲":"▼"} {Math.abs(+diff)}</div>}</>:<div style={{fontSize:12,color:"#6b7c6e"}}>Nema težine</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
