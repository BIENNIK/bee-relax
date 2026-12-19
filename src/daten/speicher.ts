// Einstellungen und Tagesdaten in localStorage. Jede Änderung wird sofort gespeichert.
import { useSyncExternalStore } from 'react';
import { CONFIG_VERSION, START_TIERE, mitgelieferteDateien, startConfig } from './start';
import type { Config, Tagesdaten } from './typen';

const CONFIG_KEY = 'bienchen.config';
const TAG_PREFIX = 'bienchen.tag.';

const klon = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

function ladeConfig(): Config {
  const basis = startConfig();
  try {
    const roh = localStorage.getItem(CONFIG_KEY);
    if (!roh) return basis;
    const gespeichert = JSON.parse(roh) as Partial<Config>;
    // Einmalig: neu mitgelieferte Tiere zu einer älteren Einstellung hinzufügen.
    if ((gespeichert.version ?? 1) < CONFIG_VERSION && gespeichert.tiere) {
      const da = new Set(gespeichert.tiere.map((t) => t.art ?? t.id));
      gespeichert.tiere = [...gespeichert.tiere, ...START_TIERE.filter((t) => !da.has(t.art ?? t.id))];
      gespeichert.version = CONFIG_VERSION;
    }
    // Neue Felder aus späteren Versionen ergänzen, ohne Gespeichertes zu überschreiben.
    return {
      ...basis,
      ...gespeichert,
      tiere: mitgelieferteDateien(gespeichert.tiere ?? basis.tiere),
      einstellungen: { ...basis.einstellungen, ...(gespeichert.einstellungen ?? {}) },
    } as Config;
  } catch {
    return basis;
  }
}

let config: Config = ladeConfig();
const tage = new Map<string, Tagesdaten>();
const hoerer = new Set<() => void>();
let stand = 0;

function melden() {
  stand++;
  hoerer.forEach((h) => h());
}

function abonnieren(h: () => void) {
  hoerer.add(h);
  return () => {
    hoerer.delete(h);
  };
}

function schreibe(key: string, wert: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(wert));
  } catch (e) {
    console.warn('Speichern fehlgeschlagen', e);
  }
}

// ---------- Konfiguration ----------

export function holeConfig(): Config {
  return config;
}

export function aendereConfig(fn: (c: Config) => void) {
  const neu = klon(config);
  fn(neu);
  config = neu;
  schreibe(CONFIG_KEY, config);
  melden();
}

export function ersetzeConfig(neu: Config) {
  config = neu;
  schreibe(CONFIG_KEY, config);
  melden();
}

export function useConfig(): Config {
  return useSyncExternalStore(abonnieren, () => config);
}

// ---------- Tagesdaten ----------

function leererTag(datum: string): Tagesdaten {
  return { datum, erledigt: {}, zuteilung: {}, ausnahmen: {} };
}

export function holeTag(datum: string): Tagesdaten {
  let t = tage.get(datum);
  if (!t) {
    try {
      const roh = localStorage.getItem(TAG_PREFIX + datum);
      t = roh ? { ...leererTag(datum), ...JSON.parse(roh) } : leererTag(datum);
    } catch {
      t = leererTag(datum);
    }
    tage.set(datum, t!);
  }
  return t!;
}

export function aendereTag(datum: string, fn: (t: Tagesdaten) => void) {
  const neu = klon(holeTag(datum));
  fn(neu);
  tage.set(datum, neu);
  schreibe(TAG_PREFIX + datum, neu);
  melden();
}

export function useTag(datum: string): Tagesdaten {
  return useSyncExternalStore(abonnieren, () => holeTag(datum));
}

/** Alte Tage (älter als gestern) aufräumen. */
export function alteTageLoeschen(heute: string) {
  const weg: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.indexOf(TAG_PREFIX) === 0 && k.slice(TAG_PREFIX.length) < heute) weg.push(k);
  }
  weg.forEach((k) => localStorage.removeItem(k));
}

/** Für Export: alle gespeicherten Tagesdaten (heute und später). */
export function alleTage(): Tagesdaten[] {
  const liste: Tagesdaten[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.indexOf(TAG_PREFIX) === 0) liste.push(holeTag(k.slice(TAG_PREFIX.length)));
  }
  return liste;
}

export function setzeTage(liste: Tagesdaten[]) {
  for (const t of liste) {
    tage.set(t.datum, t);
    schreibe(TAG_PREFIX + t.datum, t);
  }
  melden();
}

export function useStand() {
  return useSyncExternalStore(abonnieren, () => stand);
}
