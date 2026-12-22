// Zahnputz-Timer: ein Ring, der langsam voll wird, eine tanzende Biene und das Zahnputzlied.
// Ist die Zeit um, kommt wie gewohnt das Tier hinter der Karte.
import { useEffect, useRef, useState } from 'react';
import type { Einstellungen } from '../daten/typen';
import { Biene, Pikto } from '../svg/Svg';
import { tipp } from '../technik/hooks';
import { starteLied } from '../technik/ton';

interface Props {
  sekunden: number;
  einstellungen: Einstellungen;
  symbol: string;
  onFertig: () => void;
  onAbbruch: () => void;
}

export function PutzTimer({ sekunden, einstellungen, symbol, onFertig, onAbbruch }: Props) {
  const start = useRef(Date.now());
  const [rest, setRest] = useState(sekunden * 1000);
  const fertig = useRef(onFertig);
  fertig.current = onFertig;

  useEffect(() => {
    const stopp = einstellungen.zahnLied ? starteLied(einstellungen) : () => undefined;
    const t = window.setInterval(() => {
      const r = Math.max(0, sekunden * 1000 - (Date.now() - start.current));
      setRest(r);
      if (r <= 0) {
        window.clearInterval(t);
        stopp();
        fertig.current();
      }
    }, 250);
    return () => {
      window.clearInterval(t);
      stopp();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const anteil = 1 - rest / (sekunden * 1000);
  const umfang = 2 * Math.PI * 45;
  const s = Math.ceil(rest / 1000);
  const anzeige = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="putz">
      <div className="putz-abbruch" {...tipp(() => onAbbruch())} aria-label="Abbrechen">
        ✕
      </div>
      <div className="putz-mitte">
        <svg className="putz-ring" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="#fffdf8" stroke="#efe3c6" strokeWidth="7" />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#5db761"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={umfang}
            strokeDashoffset={umfang * (1 - anteil)}
            transform="rotate(-90 50 50)"
          />
        </svg>
        <Pikto id={symbol} className="putz-buerste" />
        <Biene className="putz-biene" />
      </div>
      <div className="putz-zeit">{anzeige}</div>
    </div>
  );
}
