// Stalni popisi i boje koje koristi cijela aplikacija.

export const MEDICAL_TYPES  = ["Vakcina","Antiparazitik","Antibiotik","Vitamin","Operacija","Ostalo"];
export const REMINDER_TYPES = ["Vakcina","Antiparazitik","Antibiotik","Provjera težine","Njega kopita","Šišanje","Ostalo"];
export const BREEDS         = ["Romanovska","Merino","Suffolk","Texel","Dorper","Romney","Corriedale","Ostalo"];
export const PHOTO_VIEWS    = ["Sprijeda","Straga","Lijeva strana","Desna strana","Glava","Detalj"];
export const STATUS_OPTIONS = ["Aktivna","Prodana","Uginula","Izgubljena"];

export const STATUS_STYLE = {
  Aktivna:    {bg:"var(--green-bg)",color:"var(--green)",border:"var(--green-border)"},
  Prodana:    {bg:"var(--blue-bg)",color:"var(--blue)",border:"var(--blue-border)"},
  Uginula:    {bg:"var(--red-bg)",color:"var(--red)",border:"var(--red-border)"},
  Izgubljena: {bg:"var(--yellow-bg)",color:"var(--yellow)",border:"var(--yellow-border)"},
};

export const URGENCY_STYLE = {
  overdue:{bg:"var(--red-bg)",border:"var(--red-border)",badge:"var(--red)",badgeBg:"var(--red-bg)",label:"Kasni"},
  soon:   {bg:"var(--yellow-bg)",border:"var(--yellow-border)",badge:"var(--yellow)",badgeBg:"var(--yellow-bg)",label:"Uskoro"},
  done:   {bg:"var(--card-soft)",border:"var(--soft)",badge:"var(--muted)",badgeBg:"var(--card-soft)",label:"Završeno"},
  ok:     {bg:"var(--card-soft)",border:"var(--soft)",badge:"var(--green)",badgeBg:"var(--green-bg)",label:"Predstojeće"},
};

export const GESTATION_DAYS = 147;      // trajanje bređosti
export const BACKUP_REMINDER_DAYS = 7;  // poslije koliko dana podsjećamo na rezervnu kopiju
