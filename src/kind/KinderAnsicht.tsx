import { useEffect, useMemo, useRef, useState } from 'react';
import {
  aktiveRoutine,
  datumKey,
  personFuer,
  schritteFuer,
  tierZuordnung,
} from '../daten/logik';
import { aendereTag, useConfig, useTag } from '../daten/speicher';
import type { Config, Routine, Schritt, Tagesdaten, Tier } from '../daten/typen';
import { useFenstergroesse, useJetzt } from '../technik/hooks';
import { spieleAbschluss } from '../technik/ton';
import { setzeBeschaeftigt } from '../technik/update';
import { useWetter, type WetterStand } from '../wetter/wetter';
import { Belohnung } from './Belohnung';
import { Bienenflug } from './Bienenflug';
import { Karte } from './Karte';
import { berechneLayout } from './layout';
import { ElternEcke, Pause, Stimmungsbild, Wetter } from './Teile';
import './kind.css';

export function KinderAnsicht({ onEltern }: { onEltern: () => void }) {
  const config = useConfig();
  const jetzt = useJetzt();
  const datum = datumKey(jetzt);
  const tag = useTag(datum);
  const routine = aktiveRoutine(config, tag, jetzt);
  const wetter = useWetter(config.einstellungen, jetzt);

  return (
    <div className={'kind stimmung-' + (routine ? routine.stimmung : 'pause')}>
      {routine ? (
        <Tafel key={routine.id + datum} config={config} routine={routine} tag={tag} jetzt={jetzt} datum={datum} wetter={wetter} />
      ) : (
        <Pause />
      )}
      <ElternEcke onOeffnen={onEltern} />
    </div>
  );
}

interface TafelProps {
  config: Config;
  routine: Routine;
  tag: Tagesdaten;
  jetzt: Date;
  datum: string;
  wetter: WetterStand | null;
  /** Vorschau im Elternmodus: feste Größe, keine Speicherung */
  vorschau?: { b: number; h: number };
}

interface Zeige {
  schritt: Schritt;
  tier?: Tier;
  rect: { left: number; top: number; width: number; height: number };
  wiederholung: boolean;
}

export function Tafel({ config, routine, tag, jetzt, datum, wetter, vorschau }: TafelProps) {
  const fenster = useFenstergroesse();
  const { b, h } = vorschau ?? fenster;
  const e = config.einstellungen;
  const schritte = schritteFuer(config, routine, tag, jetzt);
  const erledigt = tag.erledigt[routine.id] ?? [];
  const tiere = useMemo(
    () => tierZuordnung(config, routine.id, schritte, datum),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.tiere, routine.id, schritte.map((s) => s.id).join(','), datum],
  );
  const [zeige, setZeige] = useState<Zeige | null>(null);
  const geradeFertig = useRef(false);

  // Während die Belohnung läuft, bleibt alles (Biene, große Karte) wie vor dem Tipp.
  const sichtbarErledigt = zeige && !zeige.wiederholung ? erledigt.filter((id) => id !== zeige.schritt.id) : erledigt;
  const aktuell = schritte.findIndex((s) => sichtbarErledigt.indexOf(s.id) < 0);
  const allesFertig = schritte.length > 0 && aktuell < 0;
  const layout = berechneLayout(b, h, schritte.length, aktuell);

  useEffect(() => {
    setzeBeschaeftigt(!!zeige);
  }, [zeige]);

  useEffect(() => {
    if (allesFertig && geradeFertig.current) {
      geradeFertig.current = false;
      const t = setTimeout(() => spieleAbschluss(e), 900);
      return () => clearTimeout(t);
    }
  }, [allesFertig, e]);

  const tippen = (s: Schritt, karte: HTMLElement) => {
    if (zeige || vorschau) return;
    const istErledigt = erledigt.indexOf(s.id) >= 0;
    const r = karte.getBoundingClientRect();
    const rect = { left: r.left, top: r.top, width: r.width, height: r.height };
    if (istErledigt) {
      if (e.belohnungAn) setZeige({ schritt: s, tier: tiere[s.id], rect, wiederholung: true });
      return;
    }
    const nochOffen = schritte.filter((x) => x.id !== s.id && erledigt.indexOf(x.id) < 0).length;
    if (nochOffen === 0) geradeFertig.current = true;
    aendereTag(datum, (t) => {
      const liste = t.erledigt[routine.id] ?? [];
      if (liste.indexOf(s.id) < 0) liste.push(s.id);
      t.erledigt[routine.id] = liste;
    });
    if (e.belohnungAn) setZeige({ schritt: s, tier: tiere[s.id], rect, wiederholung: false });
  };

  // Biene: auf der aktuellen Karte oben rechts, am Ende groß in der Mitte
  const bg = layout.biene;
  let bx: number;
  let by: number;
  if (aktuell >= 0) {
    const k = layout.karten[aktuell];
    bx = k.x + (k.slot + k.w) / 2 - bg * 0.62;
    by = k.top - bg * 0.6;
  } else {
    // Am Ende fliegt die Biene zur Sonne / zum Mond und ruht dort
    bx = b * 0.66 + h * 0.095 - bg / 2;
    by = h * 0.03 + h * 0.095 - bg / 2;
  }

  const kopf = h * 0.2;
  if (schritte.length === 0) return <Pause />;
  return (
    <div className={'tafel' + (allesFertig ? ' alles-fertig' : '')} style={vorschau ? { width: b, height: h } : undefined}>
      <div className="kopf" style={{ height: kopf, top: h * 0.04, left: b * 0.025 }}>
        <Wetter stand={wetter} e={e} hoehe={kopf} />
      </div>
      <Stimmungsbild stimmung={routine.stimmung} symbol={routine.symbol} groesse={h * 0.19} />
      {schritte.map((s, i) => (
        <Karte
          key={s.id}
          schritt={s}
          mass={layout.karten[i]}
          reiheTop={layout.reiheTop}
          reiheHoehe={layout.reiheHoehe}
          aktuell={i === aktuell}
          erledigt={erledigt.indexOf(s.id) >= 0}
          versteckt={!!zeige && zeige.schritt.id === s.id}
          mitTier={e.belohnungAn}
          tier={tiere[s.id]}
          person={personFuer(config, tag, routine.id, s.id, i, jetzt)}
          onTipp={(karte) => tippen(s, karte)}
        />
      ))}
      {schritte.length > 0 && (
        <Bienenflug x={bx} y={by} groesse={bg} ziel={aktuell >= 0 ? schritte[aktuell].id : 'fertig'} />
      )}
      {zeige && (
        <Belohnung
          key={zeige.schritt.id + (zeige.wiederholung ? 'w' : '')}
          schritt={zeige.schritt}
          tier={zeige.tier}
          rect={zeige.rect}
          wiederholung={zeige.wiederholung}
          einstellungen={e}
          onEnde={() => setZeige(null)}
        />
      )}
    </div>
  );
}
