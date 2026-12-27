import { useEffect, useMemo, useRef, useState } from 'react';
import {
  datumKey,
  vorgeschlageneRoutine,
  personFuer,
  schritteFuer,
  tierZuordnung,
} from '../daten/logik';
import { aendereConfig, aendereTag, useConfig, useTag } from '../daten/speicher';
import { naechstesTier } from '../daten/tierwahl';
import type { Config, Routine, Schritt, Tagesdaten, Tier } from '../daten/typen';
import { tippFreigeben, tippSperren, useFenstergroesse, useJetzt } from '../technik/hooks';
import { spieleAbschluss, tiereVorladen } from '../technik/ton';
import { istBeschaeftigt, setzeBeschaeftigt } from '../technik/update';
import { useWetter, wetterBild, type WetterStand } from '../wetter/wetter';
import { Belohnung } from './Belohnung';
import { Bienenflug } from './Bienenflug';
import { Karte } from './Karte';
import { berechneLayout } from './layout';
import { ElternDruck, Stimmungsbild, Wetter } from './Teile';
import { Lernen } from './Lernen';
import { NachHause, Start } from './Start';
import { PutzTimer } from './PutzTimer';
import { Pikto } from '../svg/Svg';
import './kind.css';

const SPIELEN = '__spielen';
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
    if (gewaehltId && !istBeschaeftigt() && Date.now() - letzteBeruehrung.current > RUHE_BIS_START) setGewaehltId(null);
  }, [jetzt, gewaehltId]);
  // Neuer Tag: wieder beim Startbildschirm beginnen
  useEffect(() => setGewaehltId(null), [datum]);
  // App wieder geöffnet (iOS startet sie oft nicht neu, sondern holt sie nur nach vorne): zum Startbildschirm
  useEffect(() => {
    const f = () => {
      if (document.visibilityState !== 'visible') return;
      setGewaehltId(null);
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
        {gewaehltId === SPIELEN ? (
          <Lernen config={config} b={b} h={h} onZurueck={() => setGewaehltId(null)} />
        ) : gewaehlt ? (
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
            onSpielen={() => {
              beruehrt();
              setGewaehltId(SPIELEN);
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
  // Erledigte Karten zeigen das Tier, das beim Antippen gezogen wurde
  const gezogen = tag.tiere?.[routine.id] ?? {};
  const tierFuer = (id: string): Tier | undefined => {
    const tid = erledigt.indexOf(id) >= 0 ? gezogen[id] : undefined;
    return (tid && config.tiere.find((t) => t.id === tid)) || tiere[id];
  };
  const [zeige, setZeige] = useState<Zeige | null>(null);
  useEffect(() => {
    if (!vorschau) tiereVorladen(config.tiere.filter((t) => t.aktiv));
  }, [config.tiere, vorschau]);
  const geradeFertig = useRef(false);
  const [putzen, setPutzen] = useState<{ schritt: Schritt; rect: Zeige['rect'] } | null>(null);

  // ---- Karten verschieben: lange drücken (½ s), dann ziehen ----
  const [reihenfolge, setReihenfolge] = useState<string[] | null>(null);
  const [zieh, setZieh] = useState<{ id: string; x: number } | null>(null);
  const druck = useRef<{ id: string; x0: number; y0: number; timer: number; aktiv: boolean } | null>(null);
  const reihenfolgeRef = useRef<string[] | null>(null);
  const angezeigt = reihenfolge
    ? (reihenfolge.map((id) => schritte.find((s) => s.id === id)).filter(Boolean) as Schritt[])
    : schritte;

  // Während die Belohnung läuft, bleibt alles (Biene, große Karte) wie vor dem Tipp.
  const sichtbarErledigt = zeige && !zeige.wiederholung ? erledigt.filter((id) => id !== zeige.schritt.id) : erledigt;
  const aktuell = angezeigt.findIndex((s) => sichtbarErledigt.indexOf(s.id) < 0);
  const allesFertig = angezeigt.length > 0 && aktuell < 0;
  const layout = berechneLayout(b, h, angezeigt.length, aktuell);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  useEffect(() => {
    setzeBeschaeftigt(!!zeige || !!putzen);
  }, [zeige, putzen]);

  // Neue Reihenfolge dauerhaft speichern (in allen Varianten bzw. in der Tagesplanung)
  const ordnen = (l: Schritt[], ids: string[]) => {
    const pos = (s: Schritt) => (ids.indexOf(s.id) < 0 ? 999 : ids.indexOf(s.id));
    return l.slice().sort((x, y) => pos(x) - pos(y));
  };
  const speichern = useRef<(ids: string[]) => void>(() => undefined);
  speichern.current = (ids: string[]) => {
    if (ids.join() === schritte.map((s) => s.id).join()) return;
    if (tag.ausnahmen[routine.id]) {
      aendereTag(datum, (t) => {
        t.ausnahmen[routine.id] = ordnen(t.ausnahmen[routine.id], ids);
      });
    } else {
      aendereConfig((c) => {
        const r = c.routinen.find((x) => x.id === routine.id);
        if (r) for (const v of r.varianten) v.schritte = ordnen(v.schritte, ids);
      });
    }
  };
  const ziehStart = (id: string, x: number, y: number) => {
    if (zeige || putzen || vorschau) return;
    if (druck.current) clearTimeout(druck.current.timer);
    const ids = angezeigt.map((s) => s.id);
    const d = {
      id,
      x0: x,
      y0: y,
      aktiv: false,
      timer: window.setTimeout(() => {
        d.aktiv = true;
        tippSperren(true);
        reihenfolgeRef.current = ids;
        setReihenfolge(ids);
        setZieh({ id, x });
      }, 500),
    };
    druck.current = d;
  };
  useEffect(() => {
    const bewegen = (x: number, y: number) => {
      const d = druck.current;
      if (!d) return;
      if (!d.aktiv) {
        if (Math.abs(x - d.x0) > 15 || Math.abs(y - d.y0) > 15) {
          clearTimeout(d.timer);
          druck.current = null;
        }
        return;
      }
      setZieh({ id: d.id, x });
      const ids = reihenfolgeRef.current;
      const k = layoutRef.current.karten;
      if (!ids || !k.length) return;
      let ziel = k.findIndex((m) => x >= m.x && x < m.x + m.slot);
      if (ziel < 0) ziel = x < k[0].x ? 0 : k.length - 1;
      const von = ids.indexOf(d.id);
      if (ziel !== von) {
        const neu = ids.slice();
        neu.splice(von, 1);
        neu.splice(ziel, 0, d.id);
        reihenfolgeRef.current = neu;
        setReihenfolge(neu);
      }
    };
    const ende = () => {
      const d = druck.current;
      druck.current = null;
      if (!d) return;
      clearTimeout(d.timer);
      if (!d.aktiv) return;
      if (reihenfolgeRef.current) speichern.current(reihenfolgeRef.current);
      reihenfolgeRef.current = null;
      setReihenfolge(null);
      setZieh(null);
      tippSperren(false);
    };
    // Elternmodus geht auf: angefangenes Verschieben abbrechen, ohne zu speichern
    const abbrechen = () => {
      const d = druck.current;
      druck.current = null;
      if (d) clearTimeout(d.timer);
      reihenfolgeRef.current = null;
      setReihenfolge(null);
      setZieh(null);
      tippFreigeben();
    };
    window.addEventListener('bienchen-eltern', abbrechen);
    const tm = (e: TouchEvent) => e.touches[0] && bewegen(e.touches[0].clientX, e.touches[0].clientY);
    const mm = (e: MouseEvent) => bewegen(e.clientX, e.clientY);
    document.addEventListener('touchmove', tm);
    document.addEventListener('mousemove', mm);
    document.addEventListener('touchend', ende);
    document.addEventListener('touchcancel', ende);
    document.addEventListener('mouseup', ende);
    return () => {
      document.removeEventListener('touchmove', tm);
      document.removeEventListener('mousemove', mm);
      document.removeEventListener('touchend', ende);
      document.removeEventListener('touchcancel', ende);
      document.removeEventListener('mouseup', ende);
      window.removeEventListener('bienchen-eltern', abbrechen);
      tippFreigeben();
    };
  }, []);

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
    if (zeige || putzen || vorschau) return;
    const istErledigt = erledigt.indexOf(s.id) >= 0;
    const r = karte.getBoundingClientRect();
    const rect = { left: r.left, top: r.top, width: r.width, height: r.height };
    if (istErledigt) {
      if (e.belohnungAn) setZeige({ schritt: s, tier: tierFuer(s.id), rect, wiederholung: true });
      return;
    }
    // Zähneputzen: erst der Timer mit Lied, danach das Tier
    if (s.symbol === 'zahnbuerste' && e.zahnTimerSekunden > 0) {
      setPutzen({ schritt: s, rect });
      return;
    }
    erledigen(s, rect);
  };

  const erledigen = (s: Schritt, rect: Zeige['rect']) => {
    const nochOffen = schritte.filter((x) => x.id !== s.id && erledigt.indexOf(x.id) < 0).length;
    if (nochOffen === 0) geradeFertig.current = true;
    // Neues Tier ziehen – nicht eines, das gerade auf einer anderen erledigten Karte liegt
    const besetzt = erledigt.filter((id) => id !== s.id).map((id) => tierFuer(id)?.id ?? '');
    const tier = naechstesTier(config, besetzt) ?? tiere[s.id];
    aendereTag(datum, (t) => {
      const liste = t.erledigt[routine.id] ?? [];
      if (liste.indexOf(s.id) < 0) liste.push(s.id);
      t.erledigt[routine.id] = liste;
      if (tier) t.tiere = { ...(t.tiere || {}), [routine.id]: { ...((t.tiere || {})[routine.id] || {}), [s.id]: tier.id } };
    });
    if (e.belohnungAn) setZeige({ schritt: s, tier, rect, wiederholung: false });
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
      {angezeigt.map((s, i) => (
        <Karte
          key={s.id}
          schritt={s}
          mass={layout.karten[i]}
          ziehDx={zieh && zieh.id === s.id ? zieh.x - (layout.karten[i].x + layout.karten[i].slot / 2) : undefined}
          onZiehStart={(x, y) => ziehStart(s.id, x, y)}
          reiheTop={layout.reiheTop}
          reiheHoehe={layout.reiheHoehe}
          aktuell={i === aktuell}
          erledigt={erledigt.indexOf(s.id) >= 0}
          versteckt={!!zeige && zeige.schritt.id === s.id}
          mitTier={e.belohnungAn}
          tier={tierFuer(s.id)}
          person={personFuer(config, tag, routine.id, s.id, i, jetzt)}
          onTipp={(karte) => tippen(s, karte)}
        />
      ))}
      {angezeigt.length > 0 && (
        <Bienenflug x={bx} y={by} groesse={bg} ziel={aktuell >= 0 ? angezeigt[aktuell].id : 'fertig'} />
      )}
      {putzen && (
        <PutzTimer
          sekunden={e.zahnTimerSekunden}
          einstellungen={e}
          symbol={putzen.schritt.symbol}
          onFertig={() => {
            const p = putzen;
            setPutzen(null);
            erledigen(p.schritt, p.rect);
          }}
          onAbbruch={() => setPutzen(null)}
        />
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
