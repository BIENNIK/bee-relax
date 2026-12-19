// Symbol-Bibliothek: Piktogramme nach Kategorien plus eigenes Foto.
import { useState } from 'react';
import { KATEGORIEN, PIKTOS } from '../svg/piktos';
import { ROUTINEN_SYMBOLE } from '../svg/szenen';
import { Pikto } from '../svg/Svg';
import { SchrittSymbol } from '../kind/Bilder';
import { dateiWaehlen } from './bilder';
import { Zuschnitt } from './Zuschnitt';
import { Dialog, Knopf } from './ui';

export function SymbolWahl({
  aktuell,
  mitRoutinenSymbolen,
  onWahl,
  onSchliessen,
}: {
  aktuell?: string;
  mitRoutinenSymbolen?: boolean;
  onWahl: (symbol: string, name: string) => void;
  onSchliessen: () => void;
}) {
  const [datei, setDatei] = useState<File | null>(null);

  if (datei) {
    return (
      <Zuschnitt
        datei={datei}
        rund={false}
        onFertig={(id) => onWahl('foto:' + id, '')}
        onAbbruch={() => setDatei(null)}
      />
    );
  }

  return (
    <Dialog titel="Symbol wählen" onSchliessen={onSchliessen}>
      <div className="knopf-reihe">
        <Knopf
          onClick={async () => {
            const f = await dateiWaehlen('image/*');
            if (f) setDatei(f);
          }}
        >
          📷 Eigenes Foto als Symbol
        </Knopf>
        {aktuell && aktuell.indexOf('foto:') === 0 && (
          <span className="symbol-aktuell">
            Aktuell: <SchrittSymbol symbol={aktuell} className="mini-symbol" />
          </span>
        )}
      </div>
      {mitRoutinenSymbolen && (
        <>
          <h3>Tageszeit</h3>
          <div className="symbol-gitter">
            {Object.keys(ROUTINEN_SYMBOLE).map((id) => (
              <button
                key={id}
                type="button"
                className={'symbol-feld' + (aktuell === id ? ' gewaehlt' : '')}
                onClick={() => onWahl(id, ROUTINEN_SYMBOLE[id].name)}
              >
                <Pikto id={id} />
                <span>{ROUTINEN_SYMBOLE[id].name}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {KATEGORIEN.map((k) => (
        <div key={k}>
          <h3>{k}</h3>
          <div className="symbol-gitter">
            {PIKTOS.filter((p) => p.kategorie === k).map((p) => (
              <button
                key={p.id}
                type="button"
                className={'symbol-feld' + (aktuell === p.id ? ' gewaehlt' : '')}
                onClick={() => onWahl(p.id, p.name)}
              >
                <Pikto id={p.id} />
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </Dialog>
  );
}
