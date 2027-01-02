// Startbelegung beim allerersten Öffnen.
import type { Config, Routine, Schritt, Tier } from './typen';
// Wird von „npm run tiere" geschrieben: mitgelieferte Fotos/Töne in public/tiere/
import TIER_DATEIEN from './tiere-dateien.json';

/** Mitgelieferte Dateien an die Start-Tiere hängen (auch nach Updates). */
export function mitgelieferteDateien(tiere: Tier[]): Tier[] {
  const d = TIER_DATEIEN as Record<string, { bild?: string; ton?: string }>;
  return tiere.map((t) => {
    const f = t.art ? d[t.art] : undefined;
    return f ? { ...t, bildDatei: f.bild, tonDatei: f.ton } : t;
  });
}

export function neueId(prefix = 'x'): string {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

const s = (id: string, symbol: string, titel: string): Schritt => ({ id, symbol, titel });

function routine(
  id: string,
  name: string,
  symbol: string,
  stimmung: Routine['stimmung'],
  start: string,
  ende: string,
  schritte: Schritt[],
): Routine {
  const kopie = () => schritte.map((x) => ({ ...x }));
  return {
    id,
    name,
    symbol,
    stimmung,
    start,
    ende,
    varianten: [
      { id: `${id}-alltag`, name: 'Alltag', schritte: kopie() },
      { id: `${id}-wochenende`, name: 'Wochenende', schritte: kopie() },
    ],
  };
}

export const START_TIERE: Tier[] = [
  { id: 'esel', name: 'Esel', art: 'esel', aktiv: true },
  { id: 'pferd', name: 'Pferd', art: 'pferd', aktiv: true },
  { id: 'hund', name: 'Hund', art: 'hund', aktiv: true },
  { id: 'kuh', name: 'Kuh', art: 'kuh', aktiv: true },
  { id: 'schaf', name: 'Schaf', art: 'schaf', aktiv: true },
  { id: 'katze', name: 'Katze', art: 'katze', aktiv: true },
  { id: 'huhn', name: 'Huhn', art: 'huhn', aktiv: true },
  { id: 'ente', name: 'Ente', art: 'ente', aktiv: true },
  { id: 'ziege', name: 'Ziege', art: 'ziege', aktiv: true },
  { id: 'schwein', name: 'Schwein', art: 'schwein', aktiv: true },
  { id: 'loewe', name: 'Löwe', art: 'loewe', aktiv: true },
  { id: 'giraffe', name: 'Giraffe', art: 'giraffe', aktiv: true },
  { id: 'pinguin', name: 'Pinguin', art: 'pinguin', aktiv: true },
  { id: 'seeloewe', name: 'Seelöwe', art: 'seeloewe', aktiv: true },
  { id: 'frosch', name: 'Frosch', art: 'frosch', aktiv: true },
  { id: 'amsel', name: 'Amsel', art: 'amsel', aktiv: true },
  { id: 'hahn', name: 'Hahn', art: 'hahn', aktiv: true },
  { id: 'elefant', name: 'Elefant', art: 'elefant', aktiv: true },
  { id: 'affe', name: 'Affe', art: 'affe', aktiv: true },
  { id: 'eule', name: 'Eule', art: 'eule', aktiv: true },
  { id: 'wolf', name: 'Wolf', art: 'wolf', aktiv: true },
  { id: 'biene', name: 'Biene', art: 'biene', aktiv: true },
  { id: 'rabe', name: 'Rabe', art: 'rabe', aktiv: true },
];

/** Version der Grundeinstellungen. Steigt, wenn neue mitgelieferte Tiere dazukommen. */
export const CONFIG_VERSION = 4;

export function startConfig(): Config {
  const routinen = [
    routine('morgen', 'Morgen', 'sonnenaufgang', 'morgen', '06:00', '10:00', [
      s('m1', 'zahnbuerste', 'Zähneputzen'),
      s('m2', 'hose', 'Anziehen'),
      s('m3', 'fruehstueck', 'Frühstück'),
    ]),
    routine('mittag', 'Mittag', 'sonne', 'mittag', '11:30', '14:30', [
      s('t1', 'haende', 'Händewaschen'),
      s('t2', 'teller', 'Mittagessen'),
      s('t3', 'sofa', 'Ausruhen'),
    ]),
    routine('abend', 'Abend', 'mond', 'abend', '17:30', '20:30', [
      s('a1', 'teller', 'Abendessen'),
      s('a2', 'schlafanzug', 'Schlafanzug'),
      s('a3', 'zahnbuerste', 'Zähneputzen'),
      s('a6', 'waschlappen', 'Waschen'),
      s('a4', 'buch', 'Buch'),
      s('a5', 'bett', 'Bett'),
    ]),
  ];

  // Wochenplan: Mo–Fr Alltag, Sa+So Wochenende
  const wochenplan: Config['wochenplan'] = {};
  for (const r of routinen) {
    wochenplan[r.id] = {};
    for (let tag = 0; tag < 7; tag++) {
      wochenplan[r.id][tag] = tag === 0 || tag === 6 ? `${r.id}-wochenende` : `${r.id}-alltag`;
    }
  }

  return {
    version: CONFIG_VERSION,
    routinen,
    personen: [
      { id: 'mama', name: 'Mama', platzhalter: 'mama' },
      { id: 'papa', name: 'Papa', platzhalter: 'papa' },
    ],
    wochenplan,
    zuteilung: {},
    tiere: mitgelieferteDateien(START_TIERE),
    einstellungen: {
      stumm: false,
      lautstaerke: 0.5,
      belohnungAn: true,
      belohnungSekunden: 7,
      neustartSekunden: 30,
      zahnTimerSekunden: 120,
      zahnLied: true,
      ort: { name: 'Brüggen', lat: 51.24, lon: 6.18 },
      kaltUnter: 8,
      warmAb: 22,
      regenAb: 50,
    },
  };
}
