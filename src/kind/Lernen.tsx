// Spielen & Lernen: zwei kurze Spiele für Kleine.
// „Where is the …?" – Tiere auf Englisch finden. „Zählen" – Bienen antippen und mitzählen.
// Die Stimme kommt von der Sprachausgabe des Geräts.
import { useEffect, useMemo, useRef, useState } from 'react';
import { englisch, satz as S } from '../daten/englisch';
import type { Config, Tier } from '../daten/typen';
import { Biene, Svg } from '../svg/Svg';
import { tipp } from '../technik/hooks';
import { sage, sagenStoppen, type Satz } from '../technik/sprache';
import { saetzeVorladen, spieleTier, tiereVorladen } from '../technik/ton';
import { TierBild } from './Bilder';
import { HAKEN } from './Karte';
import { NachHause } from './Start';

type Spiel = 'wo' | 'zaehlen';

interface Props {
  config: Config;
  b: number;
  h: number;
  onZurueck: () => void;
}

const LAUTSPRECHER = `<g fill="#3d2b1f"><path d="M18 38 H36 L58 18 V82 L36 62 H18 Z" stroke="#3d2b1f" stroke-width="4" stroke-linejoin="round"/></g>
<g fill="none" stroke="#3d2b1f" stroke-width="7" stroke-linecap="round"><path d="M68 36 Q78 50 68 64"/><path d="M78 26 Q96 50 78 74"/></g>`;

function mischen<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const x = r[i];
    r[i] = r[j];
    r[j] = x;
  }
  return r;
}

export function Lernen({ config, b, h, onZurueck }: Props) {
  const [spiel, setSpiel] = useState<Spiel | null>(null);
  const haus = Math.max(54, Math.min(90, Math.min(b, h) * 0.11));
  useEffect(() => () => sagenStoppen(), []);
  return (
    <div className="lernen">
      {spiel === 'wo' && <WoIst config={config} b={b} h={h} />}
      {spiel === 'zaehlen' && <Zaehlen config={config} b={b} h={h} />}
      {!spiel && <Auswahl config={config} b={b} h={h} onWahl={setSpiel} />}
      <NachHause
        groesse={haus}
        onZurueck={() => {
          sagenStoppen();
          if (spiel) setSpiel(null);
          else onZurueck();
        }}
      />
    </div>
  );
}

/** Zwei große Kacheln: Tiere finden oder Bienen zählen. */
function Auswahl({ config, b, h, onWahl }: { config: Config; b: number; h: number; onWahl: (s: Spiel) => void }) {
  const hoch = h > b * 1.2;
  const w = hoch ? Math.min(b * 0.62, h * 0.34) : Math.min(b * 0.36, h * 0.6);
  const kh = w * 1.08;
  const zwei = useMemo(() => {
    const m = config.tiere.filter((t) => englisch(t));
    const k = m.find((t) => t.art === 'katze') ?? m[0];
    const hd = m.find((t) => t.art === 'hund') ?? m[1];
    return [k, hd];
  }, [config.tiere]);
  const pos = (i: number) =>
    hoch
      ? { left: (b - w) / 2, top: h * 0.12 + i * (kh + h * 0.05) }
      : { left: b / 2 - w - b * 0.03 + i * (w + b * 0.06), top: (h - kh) / 2 + h * 0.03 };
  return (
    <>
      <div className="lern-kachel" style={{ ...pos(0), width: w, height: kh }} {...tipp(() => onWahl('wo'))}>
        <div className="lern-kachel-bild lern-zwei">
          <div className="lern-zwei-tier"><TierBild tier={zwei[0]} /></div>
          <div className="lern-zwei-tier"><TierBild tier={zwei[1]} /></div>
          <span className="lern-frage">?</span>
        </div>
        <div className="lern-kachel-name" style={{ fontSize: Math.max(16, w * 0.1) }}>
          Where is…?
        </div>
      </div>
      <div className="lern-kachel" style={{ ...pos(1), width: w, height: kh }} {...tipp(() => onWahl('zaehlen'))}>
        <div className="lern-kachel-bild lern-bienen">
          {[0, 1, 2].map((i) => (
            <Biene key={i} className="lern-mini-biene" />
          ))}
        </div>
        <div className="lern-kachel-name" style={{ fontSize: Math.max(16, w * 0.1) }}>
          1 · 2 · 3
        </div>
      </div>
    </>
  );
}

// ---------- Spiel 1: Where is the …? ----------

interface Runde {
  ziel: Tier;
  optionen: Tier[];
}

function WoIst({ config, b, h }: { config: Config; b: number; h: number }) {
  const e = config.einstellungen;
  const pool = useMemo(() => {
    const mitWort = config.tiere.filter((t) => englisch(t));
    const aktiv = mitWort.filter((t) => t.aktiv);
    return aktiv.length >= 4 ? aktiv : mitWort;
  }, [config.tiere]);
  const [stufe, setStufe] = useState(2); // so viele Tiere zur Auswahl (2 bis 4)
  const serie = useRef(0);
  const letztes = useRef('');
  const neueRunde = (anzahl: number): Runde => {
    const kandidaten = pool.filter((t) => t.id !== letztes.current);
    const ziel = kandidaten[Math.floor(Math.random() * kandidaten.length)] ?? pool[0];
    letztes.current = ziel.id;
    const andere = mischen(pool.filter((t) => t.id !== ziel.id)).slice(0, anzahl - 1);
    return { ziel, optionen: mischen([ziel, ...andere]) };
  };
  const [runde, setRunde] = useState<Runde>(() => neueRunde(2));
  const [richtig, setRichtig] = useState(false);
  const [falsch, setFalsch] = useState<string | null>(null);
  const [text, setText] = useState('');
  const timer = useRef<number[]>([]);

  useEffect(() => {
    tiereVorladen(pool);
    saetzeVorladen(pool.flatMap((t) => [S.wo(t).datei, S.ja(t).datei, S.das(t).datei]));
  }, [pool]);
  useEffect(() => () => timer.current.forEach(clearTimeout), []);
  const sag = (...saetze: Satz[]) => {
    setText(saetze.map((x) => x.text).join(' '));
    sage(saetze, e);
  };
  const frage = () => sag(S.wo(runde.ziel));
  useEffect(() => {
    const t = window.setTimeout(frage, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runde]);

  const antippen = (t: Tier) => {
    if (richtig) return;
    if (t.id === runde.ziel.id) {
      setRichtig(true);
      setFalsch(null);
      spieleTier(t, e);
      setText(S.ja(t).text);
      timer.current.push(window.setTimeout(() => sag(S.ja(t)), 1700));
      serie.current++;
      let neu = stufe;
      if (serie.current >= 3 && stufe < 4) {
        neu = stufe + 1;
        serie.current = 0;
        setStufe(neu);
      }
      timer.current.push(
        window.setTimeout(() => {
          setRichtig(false);
          setRunde(neueRunde(Math.min(neu, pool.length)));
        }, 4300),
      );
    } else {
      // Kein „falsch" – stattdessen sagen, welches Tier das ist
      serie.current = 0;
      setFalsch(t.id);
      timer.current.push(window.setTimeout(() => setFalsch(null), 700));
      sag(S.das(t), S.wo(runde.ziel));
    }
  };

  const n = runde.optionen.length;
  const hoch = h > b * 1.2;
  const spalten = hoch ? (n > 2 ? 2 : 1) : n;
  const zeilen = Math.ceil(n / spalten);
  const obenFrei = h * 0.2;
  const zelleB = (b * 0.9) / spalten;
  const zelleH = (h - obenFrei - h * 0.05) / zeilen;
  const g = Math.min(zelleB, zelleH) * 0.82;
  const knopf = Math.max(60, Math.min(110, Math.min(b, h) * 0.14));

  return (
    <>
      <div className="lern-sprecher" style={{ width: knopf, height: knopf, left: b * 0.04, top: h * 0.04 }} {...tipp(frage)}>
        <Svg markup={LAUTSPRECHER} viewBox="0 0 100 100" />
      </div>
      <div className="lern-text" style={{ left: b * 0.04 + knopf * 1.25, right: b * 0.04 + knopf * 1.1, top: h * 0.04, minHeight: knopf, fontSize: Math.max(17, Math.min(b, h) * 0.045) }}>
        <Biene className={'lern-biene' + (richtig ? ' jubelt' : '')} style={{ width: knopf * 0.9, height: knopf * 0.9 }} />
        <span>{text}</span>
      </div>
      {runde.optionen.map((t, i) => {
        const sp = i % spalten;
        const z = Math.floor(i / spalten);
        const x = b * 0.05 + sp * zelleB + (zelleB - g) / 2;
        const y = obenFrei + z * zelleH + (zelleH - g) / 2;
        const istZiel = t.id === runde.ziel.id;
        return (
          <div
            key={runde.ziel.id + t.id}
            className={
              'lern-tier' + (richtig && istZiel ? ' richtig' : '') + (richtig && !istZiel ? ' blass' : '') + (falsch === t.id ? ' wackelt' : '')
            }
            style={{ left: x, top: y, width: g, height: g }}
            {...tipp(() => antippen(t))}
          >
            <TierBild tier={t} />
            {richtig && istZiel && (
              <Svg markup={HAKEN} viewBox="0 0 100 100" className="haken" style={{ width: g * 0.3, height: g * 0.3, left: -g * 0.06, top: -g * 0.06 }} />
            )}
          </div>
        );
      })}
    </>
  );
}

// ---------- Spiel 2: Bienen zählen ----------

function Zaehlen({ config, b, h }: { config: Config; b: number; h: number }) {
  const e = config.einstellungen;
  const auchEnglisch = e.englisch !== false;
  const runden = useRef(0);
  // 4 bis 10 Bienen: erst bis 7, nach drei Runden bis 10
  const neueAnzahl = (vorher: number) => {
    const max = runden.current < 3 ? 7 : 10;
    let n = vorher;
    while (n === vorher) n = 4 + Math.floor(Math.random() * (max - 3));
    return n;
  };

  const [anzahl, setAnzahl] = useState(() => neueAnzahl(0));
  const [gezaehlt, setGezaehlt] = useState<number[]>([]); // Reihenfolge der angetippten Bienen
  const timer = useRef<number[]>([]);
  // Bienen leicht versetzt, damit es lebendig aussieht
  const versatz = useMemo(() => Array.from({ length: anzahl }, () => Math.random() - 0.5), [anzahl]);

  useEffect(() => () => timer.current.forEach(clearTimeout), []);
  useEffect(() => {
    saetzeVorladen([S.frageStart.datei, S.frage.datei, ...[1, 2, 3].map((n) => S.zahlDe(n).datei), ...[4, 5, 6, 7, 8, 9, 10].flatMap((n) => [S.zahlDe(n).datei, S.endeDe(n).datei, S.endeEn(n).datei])]);
  }, []);
  useEffect(() => {
    const t = window.setTimeout(() => sage([runden.current === 0 ? S.frageStart : S.frage], e), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anzahl]);

  const fertig = gezaehlt.length === anzahl;
  const antippen = (i: number) => {
    if (fertig || gezaehlt.indexOf(i) >= 0) return;
    const neu = [...gezaehlt, i];
    setGezaehlt(neu);
    const zahl = neu.length;
    if (zahl < anzahl) {
      sage([S.zahlDe(zahl)], e);
      return;
    }
    // Geschafft: „Drei Bienen!", auf Wunsch danach „Three bees!"
    sage(auchEnglisch ? [S.endeDe(zahl), S.endeEn(zahl)] : [S.endeDe(zahl)], e);
    runden.current++;
    timer.current.push(
      window.setTimeout(() => {
        setGezaehlt([]);
        setAnzahl((a) => neueAnzahl(a));
      }, 5000),
    );
  };

  const hoch = h > b * 1.2;
  // Bis 5 in einer Reihe, darüber zwei Reihen (hochkant: 2 bzw. 3 pro Reihe)
  const proZeile = hoch ? (anzahl <= 4 ? 2 : 3) : anzahl <= 5 ? anzahl : Math.ceil(anzahl / 2);
  const zeilen = Math.ceil(anzahl / proZeile);
  const zone = { top: h * 0.22, hoehe: h * 0.7 };
  const zelleB = (b * 0.9) / proZeile;
  const zelleH = zone.hoehe / zeilen;
  const g = Math.min(zelleB, zelleH, Math.min(b, h) * 0.4) * 0.78;
  const zahlGroesse = Math.min(b, h) * 0.16;

  return (
    <>
      <div className={'lern-zahl' + (fertig ? ' gross' : '')} style={{ fontSize: zahlGroesse, top: h * 0.03 }}>
        {gezaehlt.length > 0 ? gezaehlt.length : ''}
      </div>
      {Array.from({ length: anzahl }, (_, i) => {
        const sp = i % proZeile;
        const z = Math.floor(i / proZeile);
        const x = b * 0.05 + sp * zelleB + (zelleB - g) / 2;
        const y = zone.top + z * zelleH + (zelleH - g) / 2 + versatz[i] * zelleH * 0.12;
        const nr = gezaehlt.indexOf(i);
        return (
          <div
            key={anzahl + '-' + i}
            className={'lern-zaehlbiene' + (nr >= 0 ? ' gezaehlt' : '') + (fertig ? ' tanzt' : '')}
            style={{ left: x, top: y, width: g, height: g }}
            {...tipp(() => antippen(i))}
          >
            <Biene />
            {nr >= 0 && (
              <span className="lern-nummer" style={{ fontSize: g * 0.26, width: g * 0.36, height: g * 0.36, lineHeight: g * 0.36 + 'px' }}>
                {nr + 1}
              </span>
            )}
          </div>
        );
      })}
    </>
  );
}
