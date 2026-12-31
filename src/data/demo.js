// Demo ovce iz prve verzije aplikacije. Služe samo da ih pri migraciji prepoznamo i preskočimo.

const DEMO = [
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

// Tekst koji je isti za iste podatke, bez obzira na redoslijed polja.
function fingerprint(value) {
  if (Array.isArray(value)) return "[" + value.map(fingerprint).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(k => k + ":" + fingerprint(value[k])).join(",") + "}";
  }
  return JSON.stringify(value);
}

const isUntouchedDemo = sheep => DEMO.some(d => d.id === sheep.id && fingerprint(d) === fingerprint(sheep));

const linksOf = sheep => [sheep.motherId, sheep.fatherId, ...(sheep.lambings || []).map(l => l.ramId)].filter(Boolean);

// Vraća ovce bez demo ovaca. Demo ovca se preskače samo ako je nepromijenjena
// i nije povezana ni s jednom ovcom koja ostaje.
export function withoutDemo(list) {
  let skip = list.filter(isUntouchedDemo);
  let changed = true;
  while (changed) {
    const kept = list.filter(s => !skip.includes(s));
    const next = skip.filter(demo =>
      !kept.some(s => linksOf(s).includes(demo.id) || linksOf(demo).includes(s.id)));
    changed = next.length !== skip.length;
    skip = next;
  }
  return list.filter(s => !skip.includes(s));
}
