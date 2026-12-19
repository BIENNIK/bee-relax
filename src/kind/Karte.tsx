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
}

export function Karte(p: Props) {
  const { mass: m } = p;
  const klassen = ['kartenplatz'];
  if (p.aktuell) klassen.push('aktuell');
  if (p.erledigt) klassen.push('erledigt');
  if (p.schritt.besonders) klassen.push('besonders');
  if (p.versteckt) klassen.push('versteckt');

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
        style={{ left: (m.slot - m.w) / 2, top: m.top - p.reiheTop, width: m.w, height: m.h }}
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
        <PersonFoto person={p.person} groesse={m.foto} className="an-karte" />
      </div>
    </div>
  );
}
