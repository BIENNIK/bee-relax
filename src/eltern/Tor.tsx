// Eltern-Abfrage: eine einfache Rechenaufgabe mit zweistelligem Ergebnis.
// Ein Kind, das wahllos tippt, kommt so praktisch nie hinein.
import { useEffect, useMemo, useState } from 'react';

export function Tor({ onOk, onAbbruch }: { onOk: () => void; onAbbruch: () => void }) {
  const [a, b] = useMemo(() => {
    const x = 6 + Math.floor(Math.random() * 4); // 6..9
    const y = 5 + Math.floor(Math.random() * 5); // 5..9
    return [x, y];
  }, []);
  const [eingabe, setEingabe] = useState('');
  const [falsch, setFalsch] = useState(false);

  // Nach 20 Sekunden ohne Eingabe zurück zur Kinder-Ansicht
  useEffect(() => {
    const t = setTimeout(onAbbruch, 20000);
    return () => clearTimeout(t);
  }, [eingabe, onAbbruch]);

  const tippe = (z: string) => {
    const neu = (eingabe + z).slice(-2);
    setFalsch(false);
    setEingabe(neu);
    if (neu.length === 2) {
      if (Number(neu) === a + b) onOk();
      else {
        setFalsch(true);
        setTimeout(() => setEingabe(''), 600);
      }
    }
  };

  return (
    <div className="tor">
      <div className="tor-karte">
        <p className="tor-titel">Für Eltern</p>
        <p className="tor-aufgabe">
          {a} + {b} = <span className={'tor-eingabe' + (falsch ? ' falsch' : '')}>{eingabe || '?'}</span>
        </p>
        <div className="tor-tasten">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((z) => (
            <button key={z} type="button" className="tor-taste" onClick={() => tippe(z)}>
              {z}
            </button>
          ))}
        </div>
        <button type="button" className="knopf knopf-leise" onClick={onAbbruch}>
          Abbrechen
        </button>
      </div>
    </div>
  );
}
