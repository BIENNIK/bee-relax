// Die Biene sitzt still auf der Karte, die als Nächstes dran ist, und fliegt ruhig zur nächsten.
import { useEffect, useRef, useState } from 'react';
import { Biene } from '../svg/Svg';

interface Props {
  x: number;
  y: number;
  groesse: number;
  ziel: string; // ID der Zielkarte oder "fertig"
}

export const FLUGZEIT = 1800;

export function Bienenflug({ x, y, groesse, ziel }: Props) {
  const [fliegt, setFliegt] = useState(false);
  const erstesMal = useRef(true);

  useEffect(() => {
    if (erstesMal.current) {
      erstesMal.current = false;
      return;
    }
    setFliegt(true);
    const t = setTimeout(() => setFliegt(false), FLUGZEIT + 100);
    return () => clearTimeout(t);
  }, [ziel]);

  const fertig = ziel === 'fertig';
  const t = `translate(${x}px, ${y}px)`;
  return (
    <>
      {fertig && <div className="abschluss-schein" style={{ left: x + groesse / 2, top: y + groesse / 2 }} />}
      <div className="biene-flug" style={{ transform: t, WebkitTransform: t, width: groesse, height: groesse }}>
        <div className={'biene-skala' + (fertig ? ' gross' : '')}>
          <div className={'biene-hopser' + (fliegt ? ' fliegt' : '')}>
            <Biene className="biene" />
          </div>
        </div>
      </div>
    </>
  );
}
