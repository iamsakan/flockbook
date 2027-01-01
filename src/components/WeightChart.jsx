import { formatShort, oldestFirst } from "../utils/dates";
import { kgText } from "../utils/numbers";

export default function WeightChart({ weights }) {
  const s = [...weights].sort(oldestFirst);
  const min = Math.min(...s.map(w => w.weight)) - 2, max = Math.max(...s.map(w => w.weight)) + 2;
  const W = 320, H = 120, pad = 28;
  const xs = i => pad + (i / (s.length - 1)) * (W - pad * 2);
  const ys = v => H - pad - ((v - min) / (max - min)) * (H - pad * 2);
  const pts = s.map((w, i) => `${xs(i)},${ys(w.weight)}`).join(" ");
  // Kod mnogo vaganja natpisi bi se preklapali, pa se ispiše svaki drugi, treći...
  const step = Math.ceil(s.length / 6);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:120}} role="img" aria-label="Grafikon težine">
      <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--green)" stopOpacity="0.25"/><stop offset="100%" stopColor="var(--green)" stopOpacity="0"/></linearGradient></defs>
      <polygon points={`${xs(0)},${H-pad} ${pts} ${xs(s.length-1)},${H-pad}`} fill="url(#wg)"/>
      <polyline points={pts} fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinejoin="round"/>
      {s.map((w, i) => (
        <g key={w.id}>
          <circle cx={xs(i)} cy={ys(w.weight)} r="4" fill="var(--green)"/>
          {(s.length - 1 - i) % step === 0 && <>
            <text x={xs(i)} y={ys(w.weight)-8} textAnchor="middle" fill="var(--text)" fontSize="10">{kgText(w.weight)}</text>
            <text x={xs(i)} y={H-6} textAnchor="middle" fill="var(--muted)" fontSize="9">{formatShort(w.date)}</text>
          </>}
        </g>
      ))}
    </svg>
  );
}
