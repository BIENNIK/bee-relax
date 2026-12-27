// Die Karte dreht sich wie eine Memory-Karte um und zeigt groß ein Tier.
import { useEffect, useState } from 'react';
import type { Einstellungen, Schritt, Tier } from '../daten/typen';
import { englisch } from '../daten/englisch';
import { sprich } from '../technik/sprache';
import { spieleTier } from '../technik/ton';
import { SchrittSymbol, TierBild } from './Bilder';

interface Props {
  schritt: Schritt;
  tier?: Tier;
  rect: { left: number; top: number; width: number; height: number };
  wiederholung: boolean; // erledigte Karte erneut angetippt: kürzer, ohne Ton
  einstellungen: Einstellungen;
  onEnde: () => void;
}

type Phase = 'start' | 'gross' | 'zurueck';

export function Belohnung({ schritt, tier, rect, wiederholung, einstellungen, onEnde }: Props) {
  const [phase, setPhase] = useState<Phase>('start');
  const B = window.innerWidth;
  const H = window.innerHeight;
  // Zielgröße: groß in der Mitte, im Kartenformat
  // Fast quadratisch, damit das Tier auch im Hochformat (iPhone) ganz zu sehen ist
  const tw = Math.min(B * 0.85, H * 0.8 * 0.95);
  const th = tw / 0.95;
  const tl = (B - tw) / 2;
  const tt = (H - th) / 2;

  useEffect(() => {
    const dauer = wiederholung ? 2500 : Math.max(2, einstellungen.belohnungSekunden) * 1000;
    const timer: number[] = [];
    // Zwei Frames warten, damit der Browser die Startposition sicher gezeichnet hat
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase('gross')));
    timer.push(window.setTimeout(() => spieleTier(tier, einstellungen), wiederholung ? 400 : 750));
    // Danach das Tier auf Englisch: „Dog!"
    const wort = englisch(tier);
    if (wort && einstellungen.englisch !== false)
      timer.push(window.setTimeout(() => sprich(wort + '!', 'en-US', einstellungen), wiederholung ? 2300 : 2900));
    timer.push(window.setTimeout(() => setPhase('zurueck'), 1000 + dauer));
    timer.push(window.setTimeout(onEnde, 1000 + dauer + 1000));
    return () => timer.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const klein = `translate(${rect.left - tl}px, ${rect.top - tt}px) scale(${rect.width / tw}, ${rect.height / th})`;
  const stil: React.CSSProperties = {
    left: tl,
    top: tt,
    width: tw,
    height: th,
    transform: phase === 'gross' ? 'translate(0px, 0px) scale(1, 1)' : klein,
    WebkitTransform: phase === 'gross' ? 'translate(0px, 0px) scale(1, 1)' : klein,
    opacity: phase === 'zurueck' ? 0 : 1,
  };
  const umgedreht = wiederholung || phase !== 'start';

  return (
    <div className={'belohnung phase-' + phase}>
      <div className="schleier" />
      <div className="gross-karte" style={stil}>
        <div className="karte">
          <div className={'flipper' + (umgedreht ? ' umgedreht' : '')}>
            <div className="seite vorne">
              <SchrittSymbol symbol={schritt.symbol} className="symbol" />
            </div>
            <div className="seite hinten tier-gross">
              <TierBild tier={tier} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
