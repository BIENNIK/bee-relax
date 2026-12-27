// Elternmodus: Startseite mit drei Bereichen und großem „Zurück"-Knopf.
import { useState } from 'react';
import { logoSvg } from '../svg/biene';
import { Pikto } from '../svg/Svg';
import { Einstellungen } from './Einstellungen';
import { Planen } from './Planen';
import { Routinen } from './Routinen';
import './eltern.css';

type Bereich = 'start' | 'planen' | 'routinen' | 'einstellungen';

const BEREICHE: { id: Exclude<Bereich, 'start'>; titel: string; text: string; symbol: string }[] = [
  { id: 'planen', titel: 'Heute/Morgen planen', text: 'Mama oder Papa? Ausnahmen, Pause, Karten zurücksetzen', symbol: 'sonnenaufgang' },
  { id: 'routinen', titel: 'Routinen bearbeiten', text: 'Schritte, Zeitfenster, Varianten, Wochenplan', symbol: 'buch' },
  { id: 'einstellungen', titel: 'Einstellungen', text: 'Fotos, Tiere, Ton, Wetter, Sicherung', symbol: 'kiste' },
];

const logo = logoSvg().replace('width="620" height="200"', 'class="logo"');

export function Eltern({ onZurueck }: { onZurueck: () => void }) {
  const [bereich, setBereich] = useState<Bereich>('start');
  const aktuell = BEREICHE.find((b) => b.id === bereich);
  return (
    <div className="eltern">
      <header className="eltern-kopf">
        {bereich === 'start' ? (
          <span dangerouslySetInnerHTML={{ __html: logo }} />
        ) : (
          <button type="button" className="knopf knopf-leise kopf-knopf" onClick={() => setBereich('start')}>
            ← Übersicht
          </button>
        )}
        {aktuell && <h1>{aktuell.titel}</h1>}
        <button type="button" className="knopf knopf-haupt gross kopf-knopf" onClick={onZurueck}>
          <span className="lang">Zurück zur Kinder-Ansicht</span>
          <span className="kurz">Zurück</span>
        </button>
      </header>
      <main key={bereich} className="eltern-inhalt scrollbar">
        {bereich === 'start' && (
          <div className="start-kacheln">
            {BEREICHE.map((b) => (
              <button key={b.id} type="button" className="kachel" onClick={() => setBereich(b.id)}>
                <Pikto id={b.symbol} className="kachel-symbol" />
                <span className="kachel-titel">{b.titel}</span>
                <span className="kachel-text">{b.text}</span>
              </button>
            ))}
          </div>
        )}
        {bereich === 'planen' && <Planen />}
        {bereich === 'routinen' && <Routinen />}
        {bereich === 'einstellungen' && <Einstellungen />}
        <p className="fusszeile">Alle Änderungen werden sofort gespeichert.</p>
      </main>
    </div>
  );
}
