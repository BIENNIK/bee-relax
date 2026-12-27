import { useEffect, useState } from 'react';
import { alteTageLoeschen } from './daten/speicher';
import { datumKey } from './daten/logik';
import { Eltern } from './eltern/Eltern';
import { Tor } from './eltern/Tor';
import { KinderAnsicht } from './kind/KinderAnsicht';
import { setzeBeschaeftigt } from './technik/update';
import { tippFreigeben } from './technik/hooks';

type Modus = 'kind' | 'tor' | 'eltern';

export function App() {
  const [modus, setModus] = useState<Modus>('kind');

  useEffect(() => {
    alteTageLoeschen(datumKey(new Date(Date.now() - 24 * 3600 * 1000)));
  }, []);

  useEffect(() => {
    setzeBeschaeftigt(modus !== 'kind');
    if (modus === 'kind') tippFreigeben();
  }, [modus]);

  return (
    <>
      {modus !== 'eltern' && <KinderAnsicht onEltern={() => setModus('tor')} />}
      {modus === 'tor' && <Tor onOk={() => setModus('eltern')} onAbbruch={() => setModus('kind')} />}
      {modus === 'eltern' && <Eltern onZurueck={() => setModus('kind')} />}
    </>
  );
}
