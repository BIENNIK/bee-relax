// Heute/Morgen planen: Wer ist dran? Ausnahmen nur für diesen Tag. Routine von Hand schalten.
import { useState } from 'react';
import {
  aktiveRoutine,
  datumKey,
  morgenVon,
  naechsterFensterStart,
  personFuer,
  schritteFuer,
  varianteFuer,
  zKey,
} from '../daten/logik';
import { aendereConfig, aendereTag, useConfig, useTag } from '../daten/speicher';
import { neueId } from '../daten/start';
import type { Routine, Schritt } from '../daten/typen';
import { PersonFoto, SchrittSymbol } from '../kind/Bilder';
import { Pikto } from '../svg/Svg';
import { useJetzt } from '../technik/hooks';
import { SymbolWahl } from './SymbolWahl';
import { Abschnitt, Hinweis, Knopf, WOCHENTAGE_LANG } from './ui';

const uhr = (ts: number) => {
  const d = new Date(ts);
  return `${d.getHours()}:${d.getMinutes() < 10 ? '0' : ''}${d.getMinutes()}`;
};

export function Planen() {
  const config = useConfig();
  const jetzt = useJetzt();
  const [welcher, setWelcher] = useState<'heute' | 'morgen'>('heute');
  const datum = welcher === 'heute' ? jetzt : morgenVon(jetzt);
  const key = datumKey(datum);
  const tag = useTag(key);
  const heuteTag = useTag(datumKey(jetzt));
  const aktiv = aktiveRoutine(config, heuteTag, jetzt);
  const manuell = heuteTag.manuell && jetzt.getTime() < heuteTag.manuell.bis ? heuteTag.manuell : undefined;
  const bis = naechsterFensterStart(config, jetzt);

  const setzeManuell = (m: { modus: 'routine' | 'pause'; routineId?: string } | null) =>
    aendereTag(datumKey(jetzt), (t) => {
      if (m) t.manuell = { ...m, bis };
      else delete t.manuell;
    });

  return (
    <div>
      <div className="umschalter">
        <button type="button" className={welcher === 'heute' ? 'an' : ''} onClick={() => setWelcher('heute')}>
          Heute ({WOCHENTAGE_LANG[jetzt.getDay()]})
        </button>
        <button type="button" className={welcher === 'morgen' ? 'an' : ''} onClick={() => setWelcher('morgen')}>
          Morgen ({WOCHENTAGE_LANG[morgenVon(jetzt).getDay()]})
        </button>
      </div>

      {welcher === 'heute' && (
        <Abschnitt titel="Was sieht das Kind gerade?">
          <p>
            Jetzt: <b>{aktiv ? aktiv.name : 'Pause (schlafende Biene)'}</b>
            {manuell ? ` – von Hand gewählt bis ${uhr(manuell.bis)} Uhr` : ' – automatisch nach Uhrzeit'}
          </p>
          <div className="knopf-reihe">
            {config.routinen.map((r) => (
              <Knopf
                key={r.id}
                art={manuell?.modus === 'routine' && manuell.routineId === r.id ? 'haupt' : 'normal'}
                onClick={() => setzeManuell({ modus: 'routine', routineId: r.id })}
              >
                {r.name} zeigen
              </Knopf>
            ))}
            <Knopf art={manuell?.modus === 'pause' ? 'haupt' : 'normal'} onClick={() => setzeManuell({ modus: 'pause' })}>
              Alles pausieren
            </Knopf>
            {manuell && (
              <Knopf art="leise" onClick={() => setzeManuell(null)}>
                Wieder automatisch
              </Knopf>
            )}
          </div>
          <Hinweis>Von Hand gewählt gilt bis zum Beginn des nächsten Zeitfensters ({uhr(bis)} Uhr).</Hinweis>
        </Abschnitt>
      )}

      {config.routinen.map((r) => (
        <RoutinePlan key={r.id + key} routine={r} datum={datum} istHeute={welcher === 'heute'} tagKey={key} tag={tag} />
      ))}
    </div>
  );
}

function RoutinePlan({
  routine: r,
  datum,
  istHeute,
  tagKey,
  tag,
}: {
  routine: Routine;
  datum: Date;
  istHeute: boolean;
  tagKey: string;
  tag: ReturnType<typeof useTag>;
}) {
  const config = useConfig();
  const [symbolFuer, setSymbolFuer] = useState<string | 'neu' | null>(null);
  const schritte = schritteFuer(config, r, tag, datum);
  const variante = varianteFuer(config, r, datum);
  const ausnahme = !!tag.ausnahmen[r.id];
  const erledigt = tag.erledigt[r.id] ?? [];
  const wt = datum.getDay();

  const aendereSchritte = (fn: (liste: Schritt[]) => void) =>
    aendereTag(tagKey, (t) => {
      const liste: Schritt[] = t.ausnahmen[r.id] ?? JSON.parse(JSON.stringify(variante.schritte));
      fn(liste);
      t.ausnahmen[r.id] = liste;
    });

  const personWechseln = (s: Schritt, i: number) => {
    const jetzt = personFuer(config, tag, r.id, s.id, i, datum);
    const idx = config.personen.findIndex((p) => p.id === jetzt?.id);
    const naechste = config.personen[(idx + 1) % config.personen.length];
    aendereTag(tagKey, (t) => {
      t.zuteilung[zKey(r.id, s.id)] = naechste.id;
    });
  };

  const alsStandard = () =>
    aendereConfig((c) => {
      const z = (c.zuteilung[wt] = c.zuteilung[wt] || {});
      schritte.forEach((s, i) => {
        const p = personFuer(config, tag, r.id, s.id, i, datum);
        if (p) z[zKey(r.id, s.id)] = p.id;
      });
    });

  return (
    <Abschnitt
      titel={`${r.name} (${r.start}–${r.ende})`}
      rechts={<span className="etikett">{ausnahme ? 'Ausnahme nur für diesen Tag' : `Normalplan: ${variante.name}`}</span>}
    >
      <div className="plan-liste">
        {schritte.map((s, i) => {
          const p = personFuer(config, tag, r.id, s.id, i, datum);
          const fertig = erledigt.indexOf(s.id) >= 0;
          return (
            <div key={s.id} className={'plan-zeile' + (s.besonders ? ' besonders' : '')}>
              <button type="button" className="plan-symbol" onClick={() => setSymbolFuer(s.id)} title="Schritt tauschen">
                <SchrittSymbol symbol={s.symbol} />
              </button>
              <span className="plan-titel">
                {s.titel}
                {fertig && <span className="etikett gruen">erledigt</span>}
              </span>
              <button type="button" className="person-knopf" onClick={() => personWechseln(s, i)}>
                <PersonFoto person={p} groesse={54} />
                <span>{p?.name}</span>
              </button>
              <div className="plan-aktionen">
                <Knopf klein art={s.besonders ? 'haupt' : 'leise'} titel="Heute etwas Besonderes"
                  onClick={() => aendereSchritte((l) => (l[i].besonders = !l[i].besonders))}>
                  ★
                </Knopf>
                <Knopf klein art="leise" disabled={i === 0} titel="Nach vorne"
                  onClick={() => aendereSchritte((l) => l.splice(i - 1, 0, l.splice(i, 1)[0]))}>
                  ←
                </Knopf>
                <Knopf klein art="leise" disabled={i === schritte.length - 1} titel="Nach hinten"
                  onClick={() => aendereSchritte((l) => l.splice(i + 1, 0, l.splice(i, 1)[0]))}>
                  →
                </Knopf>
                <Knopf klein art="leise" titel="Heute weglassen" onClick={() => aendereSchritte((l) => l.splice(i, 1))}>
                  Weglassen
                </Knopf>
                {istHeute && fertig && (
                  <Knopf klein art="gefahr"
                    onClick={() => aendereTag(tagKey, (t) => { t.erledigt[r.id] = (t.erledigt[r.id] || []).filter((x) => x !== s.id); })}>
                    Zurücksetzen
                  </Knopf>
                )}
              </div>
            </div>
          );
        })}
        {schritte.length === 0 && <Hinweis>Keine Schritte – das Kind sieht in dieser Zeit die schlafende Biene.</Hinweis>}
      </div>
      <div className="knopf-reihe">
        <Knopf onClick={alsStandard}>Mama/Papa als Standard für jeden {WOCHENTAGE_LANG[wt]} merken</Knopf>
        <Knopf art="leise" disabled={schritte.length >= 6} onClick={() => setSymbolFuer('neu')}>
          + Schritt nur für diesen Tag
        </Knopf>
        {ausnahme && (
          <Knopf art="leise" onClick={() => aendereTag(tagKey, (t) => { delete t.ausnahmen[r.id]; })}>
            Normalplan wiederherstellen
          </Knopf>
        )}
        {istHeute && erledigt.length > 0 && (
          <Knopf art="gefahr" onClick={() => aendereTag(tagKey, (t) => {
            t.erledigt[r.id] = [];
            // Beim Zurücksetzen kommen neue Tiere hinter die Karten
            t.mischung = { ...(t.mischung || {}), [r.id]: ((t.mischung || {})[r.id] || 0) + 1 };
          })}>
            Alle Karten zurücksetzen
          </Knopf>
        )}
      </div>
      {symbolFuer && (
        <SymbolWahl
          aktuell={symbolFuer === 'neu' ? undefined : schritte.find((s) => s.id === symbolFuer)?.symbol}
          onSchliessen={() => setSymbolFuer(null)}
          onWahl={(symbol, name) => {
            aendereSchritte((l) => {
              if (symbolFuer === 'neu') l.push({ id: neueId('s'), symbol, titel: name || 'Eigenes Foto' });
              else {
                const s = l.find((x) => x.id === symbolFuer);
                if (s) {
                  s.symbol = symbol;
                  if (name) s.titel = name;
                }
              }
            });
            setSymbolFuer(null);
          }}
        />
      )}
    </Abschnitt>
  );
}

export function MiniSymbol({ id }: { id: string }) {
  return <Pikto id={id} className="mini-symbol" />;
}
