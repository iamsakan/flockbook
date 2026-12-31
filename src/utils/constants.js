// Stalni popisi i boje koje koristi cijela aplikacija.

export const MEDICAL_TYPES  = ["Vakcina","Antiparazitik","Antibiotik","Vitamin","Operacija","Ostalo"];
export const REMINDER_TYPES = ["Vakcina","Antiparazitik","Antibiotik","Provjera težine","Njega kopita","Šišanje","Ostalo"];
export const BREEDS         = ["Romanovska","Merino","Suffolk","Texel","Dorper","Romney","Corriedale","Ostalo"];
export const PHOTO_VIEWS    = ["Sprijeda","Straga","Lijeva strana","Desna strana","Glava","Detalj"];
export const STATUS_OPTIONS = ["Aktivna","Prodana","Uginula","Izgubljena"];

export const STATUS_STYLE = {
  Aktivna:    {bg:"#1f2d1f",color:"#4ade80",border:"#2d4a35"},
  Prodana:    {bg:"#1e293b",color:"#7dd3fc",border:"#1e3a5f"},
  Uginula:    {bg:"#2d1212",color:"#f87171",border:"#5c1a1a"},
  Izgubljena: {bg:"#2d2412",color:"#fbbf24",border:"#5c3d14"},
};

export const URGENCY_STYLE = {
  overdue:{bg:"#2d1212",border:"#5c1a1a",badge:"#f87171",badgeBg:"#2d1212",label:"Kasni"},
  soon:   {bg:"#2d2412",border:"#5c3d14",badge:"#fbbf24",badgeBg:"#2d2212",label:"Uskoro"},
  done:   {bg:"#192219",border:"#243329",badge:"#6b7c6e",badgeBg:"#192219",label:"Završeno"},
  ok:     {bg:"#192219",border:"#243329",badge:"#4ade80",badgeBg:"#1a2d1a",label:"Predstojeće"},
};

export const GESTATION_DAYS = 147;      // trajanje bređosti
export const BACKUP_REMINDER_DAYS = 7;  // poslije koliko dana podsjećamo na rezervnu kopiju
