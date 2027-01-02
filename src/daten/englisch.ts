// Englische Wörter für die Tiere (nach dem gezeichneten Tier, nicht nach dem Namen).
import type { Tier } from './typen';

const WOERTER: Record<string, string> = {
  esel: 'donkey',
  pferd: 'horse',
  hund: 'dog',
  kuh: 'cow',
  schaf: 'sheep',
  katze: 'cat',
  huhn: 'chicken',
  ente: 'duck',
  ziege: 'goat',
  schwein: 'pig',
  loewe: 'lion',
  giraffe: 'giraffe',
  pinguin: 'penguin',
  seeloewe: 'sea lion',
  frosch: 'frog',
  amsel: 'bird',
  hahn: 'rooster',
  elefant: 'elephant',
  affe: 'monkey',
  eule: 'owl',
  wolf: 'wolf',
  biene: 'bee',
  rabe: 'crow',
};

export function englisch(t: Tier | undefined): string | undefined {
  return t?.art ? WOERTER[t.art] : undefined;
}

export const ZAHLEN_DE = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
export const ZAHLEN_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

// Fertige Aufnahmen in public/sprache/ (erzeugt mit frei nutzbaren Stimmen, CC0)
const S = 'sprache/';
const A = (t: Tier) => t.art ?? '';
const mehrzahl = (en: string) => /s$/.test(en) && en !== 'bus';
/** Sätze zu einem beliebigen Lernwort (Schlüssel = Dateiname, en = englisches Wort) */
export const satzWort = {
  wo: (key: string, en: string) => ({ datei: `${S}en/wo-${key}.mp3`, text: mehrzahl(en) ? `Where are the ${en}?` : `Where is the ${en}?`, lang: 'en-US' as const }),
  ja: (key: string, en: string) => ({ datei: `${S}en/ja-${key}.mp3`, text: `Yes! The ${en}!`, lang: 'en-US' as const }),
  das: (key: string, en: string) => ({ datei: `${S}en/das-${key}.mp3`, text: mehrzahl(en) ? `Those are the ${en}.` : `That is the ${en}.`, lang: 'en-US' as const }),
};
export const satz = {
  wo: (t: Tier) => satzWort.wo(A(t), englisch(t) ?? ''),
  ja: (t: Tier) => satzWort.ja(A(t), englisch(t) ?? ''),
  das: (t: Tier) => satzWort.das(A(t), englisch(t) ?? ''),
  wort: (t: Tier) => ({ datei: `${S}en/wort-${A(t)}.mp3`, text: `${englisch(t)}!`, lang: 'en-US' as const }),
  zahlDe: (n: number) => ({ datei: `${S}de/zahl-${n}.mp3`, text: ZAHLEN_DE[n], lang: 'de-DE' as const }),
  endeDe: (n: number) => ({
    datei: `${S}de/ende-${n}.mp3`,
    text: n === 1 ? 'Eine Biene!' : ZAHLEN_DE[n].charAt(0).toUpperCase() + ZAHLEN_DE[n].slice(1) + ' Bienen!',
    lang: 'de-DE' as const,
  }),
  endeEn: (n: number) => ({ datei: `${S}en/zahl-${n}.mp3`, text: n === 1 ? 'One bee!' : `${ZAHLEN_EN[n]} bees!`, lang: 'en-US' as const }),
  frageStart: { datei: `${S}de/frage-start.mp3`, text: 'Wie viele Bienen sind das? Tipp sie an!', lang: 'de-DE' as const },
  frage: { datei: `${S}de/frage.mp3`, text: 'Wie viele Bienen?', lang: 'de-DE' as const },
};
