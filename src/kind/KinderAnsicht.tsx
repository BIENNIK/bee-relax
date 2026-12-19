import { useEffect, useMemo, useRef, useState } from 'react';
import {
  datumKey,
  vorgeschlageneRoutine,
  personFuer,
  schritteFuer,
  tierZuordnung,
} from '../daten/logik';
import { aendereTag, useConfig, useTag } from '../daten/speicher';
import type { Config, Routine, Schritt, Tagesdaten, Tier } from '../daten/typen';
import { useFenstergroesse, useJetzt } from '../technik/hooks';
import { spieleAbschluss } from '../technik/ton';
import { setzeBeschaeftigt } from '../technik/update';
import { useWetter, wetterBild, type WetterStand } from '../wetter/wetter';
import { Belohnung } from './Belohnung';
import { Bienenflug } from './Bienenflug';
import { Karte } from './Karte';
import { berechneLayout } from './layout';
import { ElternDruck, Stimmungsbild, Wetter } from './Teile';
import { NachHause, Start } from './Start';
import { Pikto } from '../svg/Svg';
import './kind.css';

const RUHE_BIS_START = 3 * 60 * 1000; // so lange ohne Berührung, dann zurück zum Startbildschirm

export function KinderAnsicht({ onEltern }: { onEltern: () => void }) {
  const config = useConfig();
  const jetzt = useJetzt();
  const datum = datumKey(jetzt);
  const tag = useTag(datum);
  const wetter = useWetter(config.einstellungen, jetzt);
  const { b, h } = useFenstergroesse();
  const [gewaehltId, setGewaehltId] = useState<string | null>(null);
  const letzteBeruehrung = useRef(Date.now());

  const gewaehlt = config.routinen.find((r) => r.id === gewaehltId) ?? null;
  const vorschlag = vorgeschlageneRoutine(config, tag, jetzt);

  // Lange nichts berührt: wieder zum Startbildschirm
  useEffect(() => {
    if (gewaehltId && Date.now() - letzteBeruehrung.current > RUHE_BIS_START) setGewaehltId(null);
  }, [jetzt, gewaehltId]);
  // Neuer Tag: wieder beim Startbildschirm beginnen
  useEffect(() => setGewaehltId(null), [datum]);
  // App wieder geöffnet (iOS startet sie oft nicht neu, sondern holt sie nur nach vorne): zum Startbildschirm
  // Dabei gelten alle Karten wieder als offen, mit neu gemischten Tieren.
  useEffect(() => {
    const frisch = () => {
      const d = datumKey(new Date());
      aendereTag(d, (x) => {
        if (!Object.keys(x.erledigt).some((k) => x.erledigt[k].length)) return;
        for (const k of Object.keys(x.erledigt)) {
          if (!x.erledigt[k].length) continue;
          x.erledigt[k] = [];
          x.mischung = { ...(x.mischung || {}), [k]: ((x.mischung || {})[k] || 0) + 1 };
        }
      });
    };
    frisch();
    const f = () => {
      if (document.visibilityState !== 'visible') return;
      setGewaehltId(null);
      frisch();
    };
    document.addEventListener('visibilitychange', f);
    window.addEventListener('pageshow', f);
    return () => {
      document.removeEventListener('visibilitychange', f);
      window.removeEventListener('pageshow', f);
    };
  }, []);

  const beruehrt = () => {
    letzteBeruehrung.current = Date.now();
  };
  const stimmung = (gewaehlt ?? vorschlag ?? config.routinen[0])?.stimmung ?? 'morgen';

  return (
    <div className={'kind stimmung-' + stimmung} onTouchStartCapture={beruehrt} onMouseDownCapture={beruehrt}>
      <ElternDruck onOeffnen={onEltern}>
        {gewaehlt ? (
          <Tafel
            key={gewaehlt.id + datum}
            config={config}
            routine={gewaehlt}
            tag={tag}
            jetzt={jetzt}
            datum={datum}
            wetter={wetter}
            onZurueck={() => setGewaehltId(null)}
          />
        ) : (
          <Start
            config={config}
            tag={tag}
            jetzt={jetzt}
            wetter={wetter}
            vorschlag={vorschlag}
            b={b}
            h={h}
            onWahl={(r) => {
              beruehrt();
              setGewaehltId(r.id);
            }}
          />
        )}
      </ElternDruck>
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
  /** Zurück zum Startbildschirm (Haus-Knopf, und nach dem Neustart) */
  onZurueck?: () => void;
}

interface Zeige {
  schritt: Schritt;
  tier?: Tier;
  rect: { left: number; top: number; width: number; height: number };
  wiederholung: boolean;
}

export function Tafel({ config, routine, tag, jetzt, datum, wetter, vorschau, onZurueck }: TafelProps) {
  const fenster = useFenstergroesse();
  const { b, h } = vorschau ?? fenster;
  const e = config.einstellungen;
  const schritte = schritteFuer(config, routine, tag, jetzt);
  const erledigt = tag.erledigt[routine.id] ?? [];
  const mischung = tag.mischung?.[routine.id] ?? 0;
  const tiere = useMemo(
    () => tierZuordnung(config, routine.id, schritte, datum, mischung),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.tiere, routine.id, schritte.map((s) => s.id).join(','), datum, mischung],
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

  const zurueck = useRef(onZurueck);
  zurueck.current = onZurueck;
  // Alles erledigt: nach einer Weile von vorne beginnen, mit neu gemischten Tieren.
  const neustart = e.neustartSekunden;
  useEffect(() => {
    if (!allesFertig || vorschau || !neustart) return;
    const t = setTimeout(() => {
      aendereTag(datum, (x) => {
        x.erledigt[routine.id] = [];
        x.mischung = { ...(x.mischung || {}), [routine.id]: ((x.mischung || {})[routine.id] || 0) + 1 };
      });
      zurueck.current?.();
    }, neustart * 1000);
    return () => clearTimeout(t);
  }, [allesFertig, vorschau, neustart, datum, routine.id]);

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

  // Kopfzeile: Wetter links, Sonne/Mond rechts daneben – passt sich jeder Bildschirmbreite an,
  // damit sich nichts überdeckt (auch im Hochformat oder auf dem iPhone).
  const anzahlKleidung = wetter ? wetterBild(wetter, e).kleidung.length : 0;
  const randL = b * 0.025;
  const ecke = 90; // freie Fläche oben rechts für den Haus-Knopf
  const kopf = wetter ? Math.min(h * 0.2, (b - randL - ecke - 20) / (1.32 + 0.69 * anzahlKleidung)) : h * 0.2;
  const wetterBreite = wetter ? kopf * (1.32 + 0.69 * anzahlKleidung) : 0;
  const sonneGroesse = h * 0.19;
  const sonneX = Math.max(b * 0.66, randL + wetterBreite + h * 0.04);
  const sonneSichtbar = sonneX + sonneGroesse <= b - ecke * 0.5;

  // Biene: auf der aktuellen Karte oben rechts, am Ende groß bei Sonne/Mond (oder in der Mitte)
  const bg = layout.biene;
  let bx: number;
  let by: number;
  if (aktuell >= 0) {
    const k = layout.karten[aktuell];
    bx = k.x + (k.slot + k.w) / 2 - bg * 0.62;
    by = k.top - bg * 0.6;
  } else {
    // Am Ende fliegt die Biene zur Sonne / zum Mond und ruht dort
    bx = sonneSichtbar ? sonneX + sonneGroesse / 2 - bg / 2 : b / 2 - bg / 2;
    by = sonneSichtbar ? h * 0.03 + sonneGroesse / 2 - bg / 2 : layout.reiheTop - bg * 1.1;
  }

  if (schritte.length === 0)
    return (
      <div className="tafel" style={vorschau ? { width: b, height: h } : undefined}>
        {onZurueck && !vorschau && <NachHause onZurueck={onZurueck} groesse={70} />}
        <div className="leer-hinweis">
          <Pikto id={routine.symbol} className="leer-symbol" />
          <div>Hier gibt es noch keine Karten.</div>
          <div className="leer-klein">Im Elternmodus unter „Routinen bearbeiten“ Schritte hinzufügen.</div>
        </div>
      </div>
    );
  return (
    <div className={'tafel' + (allesFertig ? ' alles-fertig' : '')} style={vorschau ? { width: b, height: h } : undefined}>
      {onZurueck && !vorschau && <NachHause onZurueck={onZurueck} groesse={70} />}
      <div className="kopf" style={{ height: kopf, top: h * 0.04, left: randL }}>
        <Wetter stand={wetter} e={e} hoehe={kopf} />
      </div>
      {sonneSichtbar && (
        <Stimmungsbild stimmung={routine.stimmung} symbol={routine.symbol} groesse={sonneGroesse} links={sonneX} />
      )}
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
