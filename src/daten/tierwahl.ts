// Welches Tier kommt als Nächstes? Wie aus einem Beutel: Erst wenn alle eingeschalteten Tiere
// einmal dran waren, kommt eines wieder. Der Verlauf bleibt auf dem Gerät gespeichert.
import type { Config, Tier } from './typen';

const KEY = 'bienchen.tierVerlauf';

function verlauf(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Zieht das nächste Tier. `besetzt`: Tiere, die gerade schon auf anderen Karten liegen. */
export function naechstesTier(config: Config, besetzt: string[]): Tier | undefined {
  const pool = config.tiere.filter((t) => t.aktiv);
  if (!pool.length) return undefined;
  const v = verlauf().filter((id) => pool.some((t) => t.id === id));
  // Zuletzt gezeigte Tiere sperren – es bleiben immer zwei zur Wahl, damit es nicht vorhersehbar wird
  const gesperrt = new Set(v.slice(-Math.max(1, pool.length - 2)));
  let auswahl = pool.filter((t) => !gesperrt.has(t.id) && besetzt.indexOf(t.id) < 0);
  if (!auswahl.length) auswahl = pool.filter((t) => besetzt.indexOf(t.id) < 0);
  if (!auswahl.length) auswahl = pool;
  const tier = auswahl[Math.floor(Math.random() * auswahl.length)];
  try {
    localStorage.setItem(KEY, JSON.stringify([...v, tier.id].slice(-50)));
  } catch {
    /* Speicher voll: egal */
  }
  return tier;
}
