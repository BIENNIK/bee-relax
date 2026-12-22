import type { Person, Schritt, Tier } from '../daten/typen';
import { tipp } from '../technik/hooks';
import { Svg } from '../svg/Svg';
import { STERN } from '../svg/szenen';
import { PersonFoto, SchrittSymbol, TierBild } from './Bilder';
import type { KartenMass } from './layout';

interface Props {
  schritt: Schritt;
  mass: KartenMass;
  reiheTop: number;
  reiheHoehe: number;
  aktuell: boolean;
  erledigt: boolean;
  versteckt: boolean;
  mitTier: boolean;
  tier?: Tier;
  person?: Person;
  onTipp: (karte: HTMLElement) => void;
  /** Wird gerade verschoben: um so viele Pixel waagerecht versetzt */
  ziehDx?: number;
  onZiehStart?: (x: number, y: number) => void;
}


/** Großer grüner Haken für erledigte Karten. */
export const HAKEN = `<circle cx="50" cy="50" r="44" fill="#5DB761" stroke="#fff" stroke-width="7"/><path d="M29 52 L44 66 L72 36" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`;

export function Karte(p: Props) {
  const { mass: m } = p;
  const klassen = ['kartenplatz'];
  if (p.aktuell) klassen.push('aktuell');
  if (p.erledigt) klassen.push('erledigt');
  if (p.schritt.besonders) klassen.push('besonders');
  if (p.versteckt) klassen.push('versteckt');
  if (p.ziehDx !== undefined) klassen.push('zieht');

  return (
    <div
      className={klassen.join(' ')}
      style={{ left: m.x, width: m.slot, top: p.reiheTop, height: p.reiheHoehe }}
      {...tipp((el) => {
        const karte = el.querySelector('.karte') as HTMLElement;
        p.onTipp(karte);
      })}
    >
      <div
        className="karten-halter"
        style={{
          left: (m.slot - m.w) / 2,
          top: m.top - p.reiheTop,
          width: m.w,
          height: m.h,
          ...(p.ziehDx !== undefined
            ? { WebkitTransform: `translateX(${p.ziehDx}px) scale(1.08)`, transform: `translateX(${p.ziehDx}px) scale(1.08)` }
            : {}),
        }}
        onTouchStart={(e) => e.touches.length === 1 && p.onZiehStart?.(e.touches[0].clientX, e.touches[0].clientY)}
        onMouseDown={(e) => p.onZiehStart?.(e.clientX, e.clientY)}
      >
        <div className="karte">
          <div className={'flipper' + (p.erledigt ? ' umgedreht' : '')}>
            <div className="seite vorne">
              <SchrittSymbol symbol={p.schritt.symbol} className="symbol" />
            </div>
            <div className="seite hinten">
              {p.mitTier ? (
                <div className="tier-klein">
                  <TierBild tier={p.tier} />
                </div>
              ) : (
                <SchrittSymbol symbol={p.schritt.symbol} className="symbol symbol-erledigt" />
              )}
            </div>
          </div>
        </div>
        {p.schritt.besonders && (
          <>
            <Svg markup={STERN} className="stern s1" />
            <Svg markup={STERN} className="stern s2" />
            <Svg markup={STERN} className="stern s3" />
            <Svg markup={STERN} className="stern s4" />
          </>
        )}
        {p.erledigt && (
          <Svg
            markup={HAKEN}
            viewBox="0 0 100 100"
            className="haken"
            style={{ width: m.w * 0.34, height: m.w * 0.34, right: -m.w * 0.1, top: -m.w * 0.1 }}
          />
        )}
        <PersonFoto person={p.person} groesse={m.foto} className="an-karte" />
      </div>
    </div>
  );
}
