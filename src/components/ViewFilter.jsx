import { PHOTO_VIEWS } from "../utils/constants";
import { S } from "../utils/styles";

// Filter slika po pogledu. value je "" za sve slike.
export default function ViewFilter({ photos, value, onChange }) {
  const count = view => photos.filter(p => p.view === view).length;
  return (
    <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:4}}>
      <button aria-pressed={value === ""} style={{...S.chip(value === ""),padding:"8px 14px"}} onClick={() => onChange("")}>Sve ({photos.length})</button>
      {PHOTO_VIEWS.map(view => (
        <button key={view} aria-pressed={value === view} style={{...S.chip(value === view),padding:"8px 14px"}} onClick={() => onChange(view)}>{view}{count(view) > 0 && ` (${count(view)})`}</button>
      ))}
    </div>
  );
}
