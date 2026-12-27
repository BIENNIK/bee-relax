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
};

export function englisch(t: Tier | undefined): string | undefined {
  return t?.art ? WOERTER[t.art] : undefined;
}

export const ZAHLEN_DE = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];
export const ZAHLEN_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
