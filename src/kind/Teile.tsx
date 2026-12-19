// Wetterbereich, Pausenbildschirm, Hintergrundstimmung und die versteckte Eltern-Ecke.
import { useRef, useState } from 'react';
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

/** 3 Sekunden auf die obere rechte Ecke drücken öffnet die Eltern-Abfrage. */
export function ElternEcke({ onOeffnen }: { onOeffnen: () => void }) {
  const timer = useRef<number | undefined>(undefined);
  const [haelt, setHaelt] = useState(false);
  const start = () => {
    clearTimeout(timer.current);
    setHaelt(true);
    timer.current = window.setTimeout(() => {
      setHaelt(false);
      onOeffnen();
    }, 3000);
  };
  const stopp = () => {
    clearTimeout(timer.current);
    setHaelt(false);
  };
  return (
    <div
      className={'eltern-ecke' + (haelt ? ' haelt' : '')}
      onTouchStart={start}
      onTouchEnd={(e) => {
        e.preventDefault();
        stopp();
      }}
      onTouchCancel={stopp}
      onMouseDown={start}
      onMouseUp={stopp}
      onMouseLeave={stopp}
    >
      <div className="eltern-ring" />
    </div>
  );
}
