// Zajednički stilovi. Boje, npr. var(--green), su u src/index.css: posebno za svijetli i za tamni izgled.
export const TITLE_FONT = "'Playfair Display',Georgia,serif";

const TEXT = {fontFamily:"'DM Sans','Helvetica Neue',sans-serif",color:"var(--text)"};

// Polja za unos imaju slova od 16 px: iPhone inače sam zumira stranicu kad se polje dodirne.
const field = {background:"var(--field)",border:"1px solid var(--field-border)",borderRadius:10,color:"var(--text)",fontSize:16,padding:"10px 12px",width:"100%",outline:"none",boxSizing:"border-box",fontFamily:"inherit"};

export const G = {
  lbl:       {fontSize:12,color:"var(--label)",marginBottom:4,display:"block"},
  input:     field,
  saveBtn:   {background:"var(--green)",color:"var(--on-green)",border:"none",borderRadius:10,padding:"12px",fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginTop:8},
  cancelBtn: {background:"transparent",color:"var(--label)",border:"none",fontSize:13,cursor:"pointer",width:"100%",padding:"10px",marginTop:2},
  blueBtn:   {background:"var(--blue-bg)",color:"var(--blue)",border:"1px solid var(--blue-border)",borderRadius:10,padding:"10px 14px",fontSize:13,fontWeight:600,cursor:"pointer"},
  sheet:     {background:"var(--bg)",borderRadius:"20px 20px 0 0",maxHeight:"88vh",overflowY:"auto",overscrollBehavior:"contain",paddingBottom:"calc(40px + env(safe-area-inset-bottom))",width:"100%",maxWidth:430,margin:"0 auto"},
  overlay:   {...TEXT,position:"fixed",inset:0,background:"var(--shade)",zIndex:200,display:"flex",flexDirection:"column",justifyContent:"flex-end"},
  handle:    {width:36,height:4,background:"var(--border)",borderRadius:2,margin:"12px auto 0"},
  sheetHdr:  {padding:"16px 20px 12px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid var(--line)"},
  closeBtn:  {background:"var(--card)",border:"1px solid var(--border)",borderRadius:8,color:"var(--text)",padding:"8px 14px",cursor:"pointer",fontSize:13},
  empty:     {color:"var(--muted)",fontSize:13,textAlign:"center",padding:20},
  photo:     {width:"100%",height:"100%",objectFit:"cover",display:"block"},
};

export const S = {
  app:      {background:"var(--bg)",minHeight:"100vh",...TEXT,maxWidth:430,margin:"0 auto"},
  hdr:      {padding:"20px 20px 0",display:"flex",alignItems:"center",justifyContent:"space-between"},
  title:    {fontFamily:TITLE_FONT,fontSize:22,fontWeight:700,letterSpacing:"-0.5px"},
  sub:      {fontSize:12,color:"var(--muted)",marginTop:2},
  addBtn:   {background:"var(--green)",color:"var(--on-green)",border:"none",borderRadius:12,fontWeight:700,fontSize:22,width:42,height:42,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"},
  iconBtn:  a=>({position:"relative",background:a?"var(--yellow-bg)":"var(--card)",border:`1px solid ${a?"var(--yellow-border)":"var(--border)"}`,borderRadius:12,width:42,height:42,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:18,color:"var(--text)"}),
  card:     (a,st)=>({background:st==="Aktivna"?"var(--card)":"var(--card-off)",border:`1px solid ${a?"var(--yellow-border)":"var(--border)"}`,borderRadius:16,padding:"14px 16px",margin:"10px 20px 0",display:"flex",alignItems:"center",gap:14,cursor:"pointer",opacity:st==="Aktivna"?1:"var(--off-opacity)"}),
  tag:      {background:"var(--soft)",color:"var(--green)",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700,letterSpacing:1,whiteSpace:"nowrap"},
  sexBadge: c=>({background:c==="M"?"var(--blue-bg)":c==="F"?"var(--green-bg)":"var(--neutral-bg)",color:c==="M"?"var(--blue)":c==="F"?"var(--green-2)":"var(--text-2)",borderRadius:6,padding:"2px 7px",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}),
  pill:     {background:"var(--soft)",color:"var(--text-2)",borderRadius:20,padding:"3px 10px",fontSize:12},
  backBtn:  {background:"var(--card)",border:"1px solid var(--border)",borderRadius:10,color:"var(--text)",padding:"8px 16px",fontSize:14,cursor:"pointer",display:"flex",alignItems:"center",gap:6,flexShrink:0},
  tabBar:   {display:"flex",gap:4,padding:"12px 20px 0",overflowX:"auto"},
  tab:      a=>({background:a?"var(--green)":"var(--card)",color:a?"var(--on-green)":"var(--label)",border:"1px solid "+(a?"var(--green)":"var(--border)"),borderRadius:20,padding:"7px 14px",fontSize:13,fontWeight:a?700:400,cursor:"pointer",whiteSpace:"nowrap"}),
  chip:     (a,st)=>({background:a?(st?st.bg:"var(--soft)"):"var(--card)",color:a?(st?st.color:"var(--green)"):"var(--muted)",border:`1px solid ${a?(st?st.border:"var(--green-border)"):"var(--border)"}`,borderRadius:20,padding:"5px 12px",fontSize:12,fontWeight:a?700:400,cursor:"pointer",whiteSpace:"nowrap"}),
  sec:      {padding:"16px 20px 0"},
  secHdr:   {display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4},
  secTit:   {fontSize:11,fontWeight:700,color:"var(--muted)",letterSpacing:1.5,textTransform:"uppercase",marginBottom:10},
  infoRow:  {display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid var(--line)",fontSize:14},
  formBox:  {background:"var(--card)",border:"1px solid var(--border)",borderRadius:16,padding:16,margin:"12px 0"},
  actionBtn:{background:"var(--soft)",color:"var(--green)",border:"1px solid var(--green-border)",borderRadius:10,padding:"8px 14px",fontSize:13,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:6},
  medCard:  {background:"var(--card-soft)",border:"1px solid var(--soft)",borderRadius:12,padding:"12px 14px",marginBottom:8},
  medType:  t=>({background:t==="Vakcina"?"var(--blue-bg)":t==="Antiparazitik"?"var(--orange-bg)":"var(--green-bg)",color:t==="Vakcina"?"var(--blue)":t==="Antiparazitik"?"var(--orange)":"var(--green-2)",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}),
  offCard:  {background:"var(--card)",border:"1px solid var(--border)",borderRadius:14,padding:"12px 14px",marginBottom:8,display:"flex",alignItems:"center",gap:12,cursor:"pointer"},
  editBtn:  c=>({background:"transparent",border:`1px solid ${c}`,borderRadius:8,color:c,padding:"5px 12px",fontSize:12,fontWeight:600,cursor:"pointer"}),
  banner:   {margin:"10px 20px 0",background:"var(--yellow-bg)",border:"1px solid var(--yellow-border)",borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:10,cursor:"pointer",width:"calc(100% - 40px)",textAlign:"left",fontFamily:"inherit"},
  avatar:   {borderRadius:12,background:"var(--soft)",border:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,overflow:"hidden",position:"relative"},
  purpleBox:{background:"var(--purple-bg)",border:"1px solid var(--purple-border)",borderRadius:12,padding:"12px 14px",marginBottom:8},
};
