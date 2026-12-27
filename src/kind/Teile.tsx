// Wetterbereich, Pausenbildschirm, Hintergrundstimmung und der Eltern-Zugang (3 s irgendwo drücken).
import { useEffect, useRef, useState } from 'react';
import { langerDruckErkannt } from '../technik/hooks';
import type { Einstellungen, Stimmung } from '../daten/typen';
import { Biene, Pikto, Svg } from '../svg/Svg';
import { WETTER } from '../svg/szenen';
import { F } from '../svg/farben';
import { wetterBild, type WetterStand } from '../wetter/wetter';

export function Wetter({ stand, e, hoehe }: { stand: WetterStand | null; e: Einstellungen; hoehe: number }) {
  if (!stand) return null;
  const w = wetterBild(stand, e);
  const gross = hoehe * 0.86;
  const klein = hoehe * 0.62;
  return (
    <div className="wetter" style={{ height: hoehe, padding: `0 ${hoehe * 0.12}px`, borderRadius: hoehe * 0.26 }}>
      <Svg markup={`<g stroke="${F.kontur}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${WETTER[w.symbol]}</g>`} style={{ width: gross, height: gross }} />
      <div className="wetter-trenner" style={{ margin: `0 ${hoehe * 0.12}px 0 ${hoehe * 0.08}px` }} />
      {w.kleidung.map((k) => (
        <Pikto key={k} id={k} className="wetter-kleidung" style={{ width: klein, height: klein, marginRight: hoehe * 0.07 }} />
      ))}
    </div>
  );
}

export function Stimmungsbild({
  stimmung,
  symbol,
  groesse,
  links,
}: {
  stimmung: Stimmung;
  symbol: string;
  groesse: number;
  links: number;
}) {
  return (
    <div className={'stimmungsbild stimmung-' + stimmung} style={{ width: groesse, height: groesse, left: links }}>
      <Pikto id={symbol} />
    </div>
  );
}

export function Pause() {
  return (
    <div className="pause">
      <div className="pause-mond">
        <Pikto id="mond" />
      </div>
      <div className="pause-wolke">
        <Svg markup={`<g stroke="${F.kontur}" stroke-width="4" stroke-linejoin="round"><path d="M40 120 Q8 120 8 96 Q8 72 36 72 Q40 40 80 38 Q112 38 124 64 Q160 60 166 92 Q168 120 136 120 Z" fill="#fff"/></g>`} viewBox="0 0 176 130" />
        <Biene schlaf className="pause-biene" />
      </div>
    </div>
  );
}

/**
 * 3 Sekunden irgendwo gedrückt halten öffnet die Eltern-Abfrage.
 * Nach 1 Sekunde wächst unter dem Finger ein Ring, damit man sieht, dass es klappt.
 * Wer den Finger bewegt oder mit zwei Fingern drückt, bricht ab.
 */
export function ElternDruck({ onOeffnen, children }: { onOeffnen: () => void; children: React.ReactNode }) {
  const timer = useRef<number | undefined>(undefined);
  const start0 = useRef<{ x: number; y: number } | null>(null);
  const [ring, setRing] = useState<{ x: number; y: number } | null>(null);
  const stopp = () => {
    clearTimeout(timer.current);
    start0.current = null;
    setRing(null);
  };
  const start = (x: number, y: number) => {
    clearTimeout(timer.current);
    start0.current = { x, y };
    setRing({ x, y });
    timer.current = window.setTimeout(() => {
      langerDruckErkannt();
      stopp();
      window.dispatchEvent(new Event('bienchen-eltern'));
      onOeffnen();
    }, 3000);
  };
  const bewegt = (x: number, y: number) => {
    const s = start0.current;
    if (s && (Math.abs(x - s.x) > 30 || Math.abs(y - s.y) > 30)) stopp();
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div
      className="eltern-druck"
      onTouchStartCapture={(e) => (e.touches.length === 1 ? start(e.touches[0].clientX, e.touches[0].clientY) : stopp())}
      onTouchMoveCapture={(e) => bewegt(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchEndCapture={stopp}
      onTouchCancelCapture={stopp}
      onMouseDownCapture={(e) => start(e.clientX, e.clientY)}
      onMouseMoveCapture={(e) => bewegt(e.clientX, e.clientY)}
      onMouseUpCapture={stopp}
      onMouseLeave={stopp}
    >
      {children}
      {ring && <div className="eltern-ring" style={{ left: ring.x - 40, top: ring.y - 40 }} />}
    </div>
  );
}
