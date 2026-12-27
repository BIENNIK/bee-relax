// Startbildschirm: eine große Kachel pro Routine (Morgen, Mittag, Abend …).
// Die Uhrzeit entscheidet, welche Kachel leuchtet und wo die Biene sitzt – tippen darf man aber jede.
import { schritteFuer } from '../daten/logik';
import type { Config, Routine, Tagesdaten } from '../daten/typen';
import { Biene, Pikto, Svg } from '../svg/Svg';
import { tipp } from '../technik/hooks';
import type { WetterStand } from '../wetter/wetter';
import { HAKEN } from './Karte';
import { Wetter } from './Teile';

interface Props {
  config: Config;
  tag: Tagesdaten;
  jetzt: Date;
  wetter: WetterStand | null;
  vorschlag: Routine | null;
  b: number;
  h: number;
  onWahl: (r: Routine) => void;
  onSpielen: () => void;
}

export function Start({ config, tag, jetzt, wetter, vorschlag, b, h, onWahl, onSpielen }: Props) {
  const routinen = config.routinen;
  const spielen = config.einstellungen.lernen !== false;
  const n = Math.max(1, routinen.length + (spielen ? 1 : 0));
  const kopf = Math.min(h * 0.16, b * 0.09);
  // Hochformat (iPhone): Kacheln untereinander, sonst nebeneinander
  const hoch = h > b * 1.2;
  const rand = b * 0.04;
  const obenFrei = h * 0.04 + kopf + h * 0.03;
  const slot = hoch ? (h - obenFrei - h * 0.03) / n : (b - 2 * rand) / n;
  // Kachel so groß wie möglich, aber mit Platz fürs Wetter oben
  const w = hoch ? Math.min((slot * 0.84) / 1.12, b * 0.62) : Math.min(slot * 0.82, h * 0.5);
  const kh = w * 1.12;
  const top = Math.max(h * 0.28, (h - kh) / 2 + h * 0.06);

  return (
    <div className="start">
      {wetter && (
        <div className="kopf" style={{ height: kopf, top: h * 0.04, left: b * 0.025 }}>
          <Wetter stand={wetter} e={config.einstellungen} hoehe={kopf} />
        </div>
      )}
      {routinen.map((r, i) => {
        const schritte = schritteFuer(config, r, tag, jetzt);
        const erledigt = tag.erledigt[r.id] ?? [];
        const fertig = schritte.length > 0 && schritte.every((s) => erledigt.indexOf(s.id) >= 0);
        const dran = vorschlag?.id === r.id;
        const gross = dran ? 1.12 : 1;
        const kw = w * gross;
        const kkh = kh * gross;
        const x = hoch ? (b - kw) / 2 : rand + slot * i + (slot - kw) / 2;
        const y = hoch ? obenFrei + slot * i + (slot - kkh) / 2 : top - (kkh - kh) / 2;
        return (
          <div
            key={r.id}
            className={'start-kachel stimmung-' + r.stimmung + (dran ? ' dran' : '') + (fertig ? ' fertig' : '')}
            style={{ left: x, top: y, width: kw, height: kkh }}
            {...tipp(() => onWahl(r))}
          >
            <Pikto id={r.symbol} className="start-symbol" />
            <div className="start-name" style={{ fontSize: Math.max(16, kw * 0.11) }}>
              {r.name}
            </div>
            {fertig && (
              <Svg markup={HAKEN} viewBox="0 0 100 100" className="haken"
                style={{ width: kw * 0.3, height: kw * 0.3, left: -kw * 0.08, top: -kw * 0.08 }} />
            )}
            {dran && (
              <Biene className="start-biene" style={{ width: kw * 0.38, height: kw * 0.38, right: -kw * 0.12, top: -kw * 0.22 }} />
            )}
          </div>
        );
      })}
      {spielen &&
        (() => {
          const i = routinen.length;
          const x = hoch ? (b - w) / 2 : rand + slot * i + (slot - w) / 2;
          const y = hoch ? obenFrei + slot * i + (slot - kh) / 2 : top;
          return (
            <div className="start-kachel start-spielen" style={{ left: x, top: y, width: w, height: kh }} {...tipp(() => onSpielen())}>
              <Pikto id="ball" className="start-symbol" />
              <div className="start-name" style={{ fontSize: Math.max(16, w * 0.11) }}>
                Spielen
              </div>
            </div>
          );
        })()}
    </div>
  );
}

/** Zurück zum Startbildschirm: kleines Haus oben rechts. */
export function NachHause({ onZurueck, groesse }: { onZurueck: () => void; groesse: number }) {
  return (
    <div className="nach-hause" style={{ width: groesse, height: groesse }} {...tipp(() => onZurueck())}>
      <Pikto id="haus" />
    </div>
  );
}
