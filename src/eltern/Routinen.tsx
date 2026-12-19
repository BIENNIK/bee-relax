// Routinen bearbeiten: Schritte, Symbol, Zeitfenster, Varianten, Wochenplan – mit Live-Vorschau.
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useState } from 'react';
import { datumKey, varianteFuer } from '../daten/logik';
import { aendereConfig, aendereTag, useConfig } from '../daten/speicher';
import { neueId } from '../daten/start';
import type { Config, Routine, Schritt, Stimmung } from '../daten/typen';
import { SchrittSymbol } from '../kind/Bilder';
import { Tafel } from '../kind/KinderAnsicht';
import { Pikto } from '../svg/Svg';
import { holeWetter } from '../wetter/wetter';
import { SymbolWahl } from './SymbolWahl';
import { Abschnitt, Hinweis, Knopf, Schalter, TextFeld, WOCHE, WOCHENTAGE } from './ui';

const STIMMUNGEN: { id: Stimmung; name: string }[] = [
  { id: 'morgen', name: 'Morgen (warmes Gelb)' },
  { id: 'mittag', name: 'Tag (hell, Himmelblau)' },
  { id: 'abend', name: 'Abend (Lavendel)' },
];

export function Routinen() {
  const config = useConfig();
  const [routineId, setRoutineId] = useState(config.routinen[0]?.id);
  const [ansicht, setAnsicht] = useState<'routine' | 'woche'>('routine');
  const routine = config.routinen.find((r) => r.id === routineId) ?? config.routinen[0];

  const neueRoutine = () => {
    const id = neueId('r');
    aendereConfig((c) => {
      c.routinen.push({
        id,
        name: 'Neue Routine',
        symbol: 'stern',
        stimmung: 'mittag',
        start: '15:00',
        ende: '16:00',
        varianten: [
          { id: id + '-alltag', name: 'Alltag', schritte: [] },
          { id: id + '-wochenende', name: 'Wochenende', schritte: [] },
        ],
      });
      c.wochenplan[id] = {};
      for (let t = 0; t < 7; t++) c.wochenplan[id][t] = t === 0 || t === 6 ? id + '-wochenende' : id + '-alltag';
    });
    setRoutineId(id);
    setAnsicht('routine');
  };

  return (
    <div>
      <div className="umschalter">
        {config.routinen.map((r) => (
          <button
            key={r.id}
            type="button"
            className={ansicht === 'routine' && r.id === routine?.id ? 'an' : ''}
            onClick={() => {
              setRoutineId(r.id);
              setAnsicht('routine');
            }}
          >
            <Pikto id={r.symbol} className="mini-symbol" /> {r.name}
          </button>
        ))}
        <button type="button" className={ansicht === 'woche' ? 'an' : ''} onClick={() => setAnsicht('woche')}>
          📅 Wochenplan
        </button>
        <button type="button" onClick={neueRoutine}>
          + Neue Routine
        </button>
      </div>
      {ansicht === 'woche' ? <Wochenplan /> : routine ? <RoutineEditor key={routine.id} routine={routine} /> : null}
    </div>
  );
}

function RoutineEditor({ routine: r }: { routine: Routine }) {
  const config = useConfig();
  // Mit der Variante öffnen, die heute in der Kinder-Ansicht läuft
  const heuteId = varianteFuer(config, r, new Date()).id;
  const [varianteId, setVarianteId] = useState(heuteId);
  const [symbolFuer, setSymbolFuer] = useState<string | 'routine' | 'neu' | null>(null);
  const variante = r.varianten.find((v) => v.id === varianteId) ?? r.varianten[0];

  const aendere = (fn: (r: Routine) => void) =>
    aendereConfig((c) => {
      const x = c.routinen.find((y) => y.id === r.id);
      if (x) fn(x);
    });
  // Standard: eine Änderung gilt für alle Varianten (Alltag + Wochenende), damit nichts „verschwindet“.
  const [fuerAlle, setFuerAlle] = useState(true);
  const aendereSchritte = (fn: (l: Schritt[]) => void) => {
    aendere((x) => {
      const v = x.varianten.find((y) => y.id === variante.id);
      if (!v) return;
      fn(v.schritte);
      if (fuerAlle) for (const w of x.varianten) if (w !== v) w.schritte = JSON.parse(JSON.stringify(v.schritte));
    });
    // Eine Tages-Ausnahme (aus „Heute/Morgen planen“) würde die Änderung verdecken – also entfernen.
    const heute = new Date();
    for (const d of [heute, new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() + 1)])
      aendereTag(datumKey(d), (t) => {
        delete t.ausnahmen[r.id];
      });
  };

  const sensoren = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );
  const ziehenEnde = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    aendereSchritte((l) => {
      const von = l.findIndex((s) => s.id === e.active.id);
      const nach = l.findIndex((s) => s.id === e.over!.id);
      const neu = arrayMove(l, von, nach);
      l.splice(0, l.length, ...neu);
    });
  };

  const neueVariante = () => {
    const id = neueId('v');
    aendere((x) => x.varianten.push({ id, name: 'Neue Variante', schritte: JSON.parse(JSON.stringify(variante.schritte)) }));
    setVarianteId(id);
  };
  const varianteLoeschen = () => {
    if (r.varianten.length <= 1) return;
    const rest = r.varianten.find((v) => v.id !== variante.id)!;
    aendereConfig((c) => {
      const x = c.routinen.find((y) => y.id === r.id)!;
      x.varianten = x.varianten.filter((v) => v.id !== variante.id);
      const plan = c.wochenplan[r.id] || {};
      for (let t = 0; t < 7; t++) if (plan[t] === variante.id) plan[t] = rest.id;
    });
    setVarianteId(rest.id);
  };
  const routineLoeschen = () => {
    if (!window.confirm(`Routine „${r.name}" wirklich löschen?`)) return;
    aendereConfig((c) => {
      c.routinen = c.routinen.filter((x) => x.id !== r.id);
      delete c.wochenplan[r.id];
    });
  };

  // Vorschau: genau diese Variante, nichts erledigt
  const vorschauConfig: Config = {
    ...config,
    wochenplan: { ...config.wochenplan, [r.id]: { 0: variante.id, 1: variante.id, 2: variante.id, 3: variante.id, 4: variante.id, 5: variante.id, 6: variante.id } },
  };
  const heute = new Date();

  return (
    <div>
      <Abschnitt titel="So sieht es das Kind" rechts={<span className="etikett">Live-Vorschau: {variante.name}</span>}>
        <div className={'vorschau kind stimmung-' + r.stimmung}>
          <Tafel
            config={vorschauConfig}
            routine={r}
            tag={{ datum: 'vorschau', erledigt: {}, zuteilung: {}, ausnahmen: {} }}
            jetzt={heute}
            datum={datumKey(heute)}
            wetter={holeWetter()}
            vorschau={{ b: 640, h: 480 }}
          />
        </div>
      </Abschnitt>

      <Abschnitt titel="Routine">
        <div className="formular">
          <label>
            Name
            <TextFeld wert={r.name} onChange={(w) => aendere((x) => (x.name = w || x.name))} />
          </label>
          <label>
            Symbol
            <button type="button" className="symbol-knopf" onClick={() => setSymbolFuer('routine')}>
              <Pikto id={r.symbol} />
            </button>
          </label>
          <label>
            Zeitfenster von
            <TextFeld typ="time" wert={r.start} onChange={(w) => w && aendere((x) => (x.start = w))} />
          </label>
          <label>
            bis
            <TextFeld typ="time" wert={r.ende} onChange={(w) => w && aendere((x) => (x.ende = w))} />
          </label>
          <label>
            Hintergrund
            <select value={r.stimmung} onChange={(e) => aendere((x) => (x.stimmung = e.target.value as Stimmung))}>
              {STIMMUNGEN.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Hinweis>Überschneiden sich Zeitfenster, gilt die Routine, die weiter oben in der Liste steht.</Hinweis>
      </Abschnitt>

      <Abschnitt
        titel="Schritte"
        rechts={
          <div className="umschalter klein">
            {r.varianten.map((v) => (
              <button key={v.id} type="button" className={v.id === variante.id ? 'an' : ''} onClick={() => setVarianteId(v.id)}>
                {v.name}
                {v.id === heuteId ? ' (heute)' : ''}
              </button>
            ))}
            <button type="button" onClick={neueVariante}>
              + Variante
            </button>
          </div>
        }
      >
        <div className="formular">
          <label>
            Name der Variante
            <TextFeld
              wert={variante.name}
              onChange={(w) => aendere((x) => (x.varianten.find((v) => v.id === variante.id)!.name = w || variante.name))}
            />
          </label>
        </div>
        {r.varianten.length > 1 && (
          <Schalter
            label={`Änderungen für alle Varianten übernehmen (${r.varianten.map((v) => v.name).join(' + ')})`}
            an={fuerAlle}
            onChange={setFuerAlle}
          />
        )}
        <Hinweis>Karten zum Umsortieren kurz festhalten und ziehen. Höchstens 5 Schritte – weniger ist für Kleine besser.</Hinweis>
        <DndContext sensors={sensoren} collisionDetection={closestCenter} onDragEnd={ziehenEnde}>
          <SortableContext items={variante.schritte.map((s) => s.id)} strategy={horizontalListSortingStrategy}>
            <div className="schritt-reihe">
              {variante.schritte.map((s, i) => (
                <SchrittKarte
                  key={s.id}
                  schritt={s}
                  onSymbol={() => setSymbolFuer(s.id)}
                  onTitel={(t) => aendereSchritte((l) => (l[i].titel = t))}
                  onBesonders={() => aendereSchritte((l) => (l[i].besonders = !l[i].besonders))}
                  onLoeschen={() => aendereSchritte((l) => l.splice(i, 1))}
                />
              ))}
              {variante.schritte.length < 5 && (
                <button type="button" className="schritt-neu" onClick={() => setSymbolFuer('neu')}>
                  + Schritt
                </button>
              )}
            </div>
          </SortableContext>
        </DndContext>
        <div className="knopf-reihe">
          {r.varianten.length > 1 && (
            <Knopf art="leise" onClick={varianteLoeschen}>
              Variante „{variante.name}" löschen
            </Knopf>
          )}
          <Knopf art="gefahr" onClick={routineLoeschen}>
            Routine löschen
          </Knopf>
        </div>
      </Abschnitt>

      {symbolFuer && (
        <SymbolWahl
          mitRoutinenSymbolen={symbolFuer === 'routine'}
          aktuell={
            symbolFuer === 'routine' ? r.symbol : symbolFuer === 'neu' ? undefined : variante.schritte.find((s) => s.id === symbolFuer)?.symbol
          }
          onSchliessen={() => setSymbolFuer(null)}
          onWahl={(symbol, name) => {
            if (symbolFuer === 'routine') aendere((x) => (x.symbol = symbol));
            else if (symbolFuer === 'neu') aendereSchritte((l) => l.push({ id: neueId('s'), symbol, titel: name || 'Eigenes Foto' }));
            else
              aendereSchritte((l) => {
                const s = l.find((x) => x.id === symbolFuer);
                if (s) {
                  s.symbol = symbol;
                  if (name) s.titel = name;
                }
              });
            setSymbolFuer(null);
          }}
        />
      )}
    </div>
  );
}

function SchrittKarte({
  schritt: s,
  onSymbol,
  onTitel,
  onBesonders,
  onLoeschen,
}: {
  schritt: Schritt;
  onSymbol: () => void;
  onTitel: (t: string) => void;
  onBesonders: () => void;
  onLoeschen: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: s.id });
  const stil = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 5 : undefined };
  return (
    <div ref={setNodeRef} style={stil} className={'schritt-karte' + (isDragging ? ' zieht' : '') + (s.besonders ? ' besonders' : '')}>
      <div className="dnd-griff" {...attributes} {...listeners} title="Ziehen zum Umsortieren">
        ⠿ ziehen
      </div>
      <button type="button" className="schritt-symbol" onClick={onSymbol} title="Symbol wählen">
        <SchrittSymbol symbol={s.symbol} />
      </button>
      <TextFeld wert={s.titel} onChange={(t) => onTitel(t || s.titel)} />
      <div className="knopf-reihe eng">
        <Knopf klein art={s.besonders ? 'haupt' : 'leise'} onClick={onBesonders} titel="Immer besonders (Stern-Rahmen)">
          ★
        </Knopf>
        <Knopf klein art="gefahr" onClick={onLoeschen}>
          Entfernen
        </Knopf>
      </div>
    </div>
  );
}

function Wochenplan() {
  const config = useConfig();
  return (
    <Abschnitt titel="Wochenplan: Welche Variante gilt an welchem Tag?">
      <Hinweis>Auf ein Feld tippen, um zur nächsten Variante zu wechseln.</Hinweis>
      <table className="wochen-tabelle">
        <thead>
          <tr>
            <th />
            {WOCHE.map((t) => (
              <th key={t}>{WOCHENTAGE[t]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {config.routinen.map((r) => (
            <tr key={r.id}>
              <th>
                <Pikto id={r.symbol} className="mini-symbol" /> {r.name}
              </th>
              {WOCHE.map((t) => {
                const vid = config.wochenplan[r.id]?.[t];
                const v = r.varianten.find((x) => x.id === vid) ?? r.varianten[0];
                return (
                  <td key={t}>
                    <button
                      type="button"
                      className={'wochen-feld' + (v.name === 'Wochenende' ? ' we' : '')}
                      onClick={() =>
                        aendereConfig((c) => {
                          const idx = r.varianten.findIndex((x) => x.id === v.id);
                          const naechste = r.varianten[(idx + 1) % r.varianten.length];
                          c.wochenplan[r.id] = c.wochenplan[r.id] || {};
                          c.wochenplan[r.id][t] = naechste.id;
                        })
                      }
                    >
                      {v.name}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Abschnitt>
  );
}
