import { useRef, useState } from "react";

const MAX_ZOOM = 6, DOUBLE_TAP_ZOOM = 2.5, SWIPE_PX = 50;
const START = { scale: 1, x: 0, y: 0 };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Slika koja se zumira s dva prsta ili dvostrukim dodirom i pomjera jednim prstom.
// Kad nije zumirana, povlačenje ulijevo ili udesno poziva onSwipe(1) ili onSwipe(-1).
export default function ZoomImage({ src, alt, onSwipe }) {
  const [view, setView] = useState(START);        // trenutno uvećanje i pomak
  const box = useRef(null);
  const fingers = useRef(new Map());              // prsti koji su sada na ekranu
  const gesture = useRef(null);                   // stanje na početku pokreta
  const lastTap = useRef(0);

  // Položaj u odnosu na sredinu okvira.
  function position(event) {
    const r = box.current.getBoundingClientRect();
    return { x: event.clientX - r.left - r.width / 2, y: event.clientY - r.top - r.height / 2 };
  }
  // Sredina između prstiju i njihov razmak.
  function measure() {
    const [a, b = a] = [...fingers.current.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) };
  }
  // Slika se ne smije odvući izvan okvira.
  function limit({ scale, x, y }) {
    const r = box.current.getBoundingClientRect();
    const maxX = r.width * (scale - 1) / 2, maxY = r.height * (scale - 1) / 2;
    return { scale, x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY) };
  }
  // Uvećaj tako da tačka pod prstom ostane na istom mjestu.
  const zoomAt = (from, start, now, scale) => limit({
    scale,
    x: now.x - (start.x - from.x) * scale / from.scale,
    y: now.y - (start.y - from.y) * scale / from.scale,
  });

  function begin() {
    gesture.current = fingers.current.size ? { view, start: measure() } : null;
  }
  function down(event) {
    box.current.setPointerCapture(event.pointerId);
    fingers.current.set(event.pointerId, position(event));
    begin();
  }
  function move(event) {
    if (!fingers.current.has(event.pointerId) || !gesture.current) return;
    fingers.current.set(event.pointerId, position(event));
    const { view: from, start } = gesture.current, now = measure();
    if (fingers.current.size >= 2 && start.distance > 0) {
      setView(zoomAt(from, start, now, clamp(from.scale * now.distance / start.distance, 1, MAX_ZOOM)));
    } else if (from.scale > 1) {
      setView(limit({ scale: from.scale, x: from.x + now.x - start.x, y: from.y + now.y - start.y }));
    } else if (onSwipe) {
      setView({ scale: 1, x: now.x - start.x, y: 0 });
    }
  }
  function up(event) {
    if (!fingers.current.has(event.pointerId)) return;
    const single = fingers.current.size === 1 && gesture.current;
    const end = position(event);
    fingers.current.delete(event.pointerId);

    if (single && event.type === "pointerup") {
      const { view: from, start } = gesture.current;
      const dx = end.x - start.x, dy = end.y - start.y;
      if (Math.hypot(dx, dy) < 10) {
        if (event.timeStamp - lastTap.current < 300) {
          setView(from.scale > 1 ? START : zoomAt(from, end, end, DOUBLE_TAP_ZOOM));
          lastTap.current = 0;
          return begin();
        }
        lastTap.current = event.timeStamp;
      } else if (from.scale === 1 && Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
        onSwipe?.(dx < 0 ? 1 : -1);
      }
    }
    if (fingers.current.size === 0) setView(v => (v.scale === 1 ? START : v));
    begin();
  }

  return (
    <div ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} data-zoom={view.scale.toFixed(1)}
      style={{width:"100%",height:"100%",overflow:"hidden",touchAction:"none",userSelect:"none",display:"flex",alignItems:"center",justifyContent:"center"}}>
      {src && <img src={src} alt={alt} draggable={false} style={{maxWidth:"100%",maxHeight:"100%",width:"100%",height:"100%",objectFit:"contain",
        transform:`translate(${view.x}px, ${view.y}px) scale(${view.scale})`}}/>}
    </div>
  );
}
