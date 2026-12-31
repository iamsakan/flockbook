// Zajednički stilovi. Boje i mjere su iste kao u prvoj verziji aplikacije.
export const TITLE_FONT = "'Playfair Display',Georgia,serif";

const TEXT = {fontFamily:"'DM Sans','Helvetica Neue',sans-serif",color:"#e8ede9"};

// Polja za unos imaju slova od 16 px: iPhone inače sam zumira stranicu kad se polje dodirne.
const field = {background:"#111714",border:"1px solid #2a3830",borderRadius:10,color:"#e8ede9",fontSize:16,padding:"10px 12px",width:"100%",outline:"none",boxSizing:"border-box",fontFamily:"inherit"};

export const G = {
  lbl:       {fontSize:12,color:"#8fa394",marginBottom:4,display:"block"},
  input:     field,
  saveBtn:   {background:"#4ade80",color:"#0d1f14",border:"none",borderRadius:10,padding:"12px",fontSize:14,fontWeight:700,cursor:"pointer",width:"100%",marginTop:8},
  cancelBtn: {background:"transparent",color:"#7b9b82",border:"none",fontSize:13,cursor:"pointer",width:"100%",padding:"10px",marginTop:2},
  blueBtn:   {background:"#1e293b",color:"#7dd3fc",border:"1px solid #1e3a5f",borderRadius:10,padding:"10px 14px",fontSize:13,fontWeight:600,cursor:"pointer"},
  sheet:     {background:"#111714",borderRadius:"20px 20px 0 0",maxHeight:"88vh",overflowY:"auto",overscrollBehavior:"contain",paddingBottom:"calc(40px + env(safe-area-inset-bottom))",width:"100%",maxWidth:430,margin:"0 auto"},
  overlay:   {...TEXT,position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:200,display:"flex",flexDirection:"column",justifyContent:"flex-end"},
  handle:    {width:36,height:4,background:"#2a3830",borderRadius:2,margin:"12px auto 0"},
  sheetHdr:  {padding:"16px 20px 12px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #1e2a22"},
  closeBtn:  {background:"#1c2620",border:"1px solid #2a3830",borderRadius:8,color:"#e8ede9",padding:"8px 14px",cursor:"pointer",fontSize:13},
  empty:     {color:"#6b7c6e",fontSize:13,textAlign:"center",padding:20},
  photo:     {width:"100%",height:"100%",objectFit:"cover",display:"block"},
};

export const S = {
  app:      {background:"#111714",minHeight:"100vh",...TEXT,maxWidth:430,margin:"0 auto"},
  hdr:      {padding:"20px 20px 0",display:"flex",alignItems:"center",justifyContent:"space-between"},
  title:    {fontFamily:TITLE_FONT,fontSize:22,fontWeight:700,letterSpacing:"-0.5px"},
  sub:      {fontSize:12,color:"#6b7c6e",marginTop:2},
  addBtn:   {background:"#4ade80",color:"#0d1f14",border:"none",borderRadius:12,fontWeight:700,fontSize:22,width:42,height:42,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"},
  iconBtn:  a=>({position:"relative",background:a?"#2d2412":"#1c2620",border:`1px solid ${a?"#5c3d14":"#2a3830"}`,borderRadius:12,width:42,height:42,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:18,color:"#e8ede9"}),
  card:     (a,st)=>({background:st==="Aktivna"?"#1c2620":"#181e18",border:`1px solid ${a?"#5c3d14":"#2a3830"}`,borderRadius:16,padding:"14px 16px",margin:"10px 20px 0",display:"flex",alignItems:"center",gap:14,cursor:"pointer",opacity:st==="Aktivna"?1:0.75}),
  tag:      {background:"#243329",color:"#4ade80",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700,letterSpacing:1,whiteSpace:"nowrap"},
  sexBadge: c=>({background:c==="M"?"#1e293b":c==="F"?"#1f2d1f":"#2a2f2b",color:c==="M"?"#7dd3fc":c==="F"?"#86efac":"#b8c4ba",borderRadius:6,padding:"2px 7px",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}),
  pill:     {background:"#243329",color:"#a3c9ab",borderRadius:20,padding:"3px 10px",fontSize:12},
  backBtn:  {background:"#1c2620",border:"1px solid #2a3830",borderRadius:10,color:"#e8ede9",padding:"8px 16px",fontSize:14,cursor:"pointer",display:"flex",alignItems:"center",gap:6,flexShrink:0},
  tabBar:   {display:"flex",gap:4,padding:"12px 20px 0",overflowX:"auto"},
  tab:      a=>({background:a?"#4ade80":"#1c2620",color:a?"#0d1f14":"#7b9b82",border:"1px solid "+(a?"#4ade80":"#2a3830"),borderRadius:20,padding:"7px 14px",fontSize:13,fontWeight:a?700:400,cursor:"pointer",whiteSpace:"nowrap"}),
  chip:     (a,st)=>({background:a?(st?st.bg:"#243329"):"#1c2620",color:a?(st?st.color:"#4ade80"):"#6b7c6e",border:`1px solid ${a?(st?st.border:"#2d4a35"):"#2a3830"}`,borderRadius:20,padding:"5px 12px",fontSize:12,fontWeight:a?700:400,cursor:"pointer",whiteSpace:"nowrap"}),
  sec:      {padding:"16px 20px 0"},
  secHdr:   {display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4},
  secTit:   {fontSize:11,fontWeight:700,color:"#6b7c6e",letterSpacing:1.5,textTransform:"uppercase",marginBottom:10},
  infoRow:  {display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid #1e2a22",fontSize:14},
  formBox:  {background:"#1c2620",border:"1px solid #2a3830",borderRadius:16,padding:16,margin:"12px 0"},
  actionBtn:{background:"#243329",color:"#4ade80",border:"1px solid #2d4a35",borderRadius:10,padding:"8px 14px",fontSize:13,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:6},
  medCard:  {background:"#192219",border:"1px solid #243329",borderRadius:12,padding:"12px 14px",marginBottom:8},
  medType:  t=>({background:t==="Vakcina"?"#1e293b":t==="Antiparazitik"?"#2d1f12":"#1f2d1f",color:t==="Vakcina"?"#7dd3fc":t==="Antiparazitik"?"#fb923c":"#86efac",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:700}),
  offCard:  {background:"#1c2620",border:"1px solid #2a3830",borderRadius:14,padding:"12px 14px",marginBottom:8,display:"flex",alignItems:"center",gap:12,cursor:"pointer"},
  editBtn:  c=>({background:"transparent",border:`1px solid ${c}`,borderRadius:8,color:c,padding:"5px 12px",fontSize:12,fontWeight:600,cursor:"pointer"}),
  banner:   {margin:"10px 20px 0",background:"#2d2412",border:"1px solid #5c3d14",borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:10,cursor:"pointer",width:"calc(100% - 40px)",textAlign:"left",fontFamily:"inherit"},
  avatar:   {borderRadius:12,background:"#243329",border:"1px solid #2a3830",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,overflow:"hidden",position:"relative"},
  purpleBox:{background:"#1f1a2e",border:"1px solid #302848",borderRadius:12,padding:"12px 14px",marginBottom:8},
};
