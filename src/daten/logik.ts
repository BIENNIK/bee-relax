// Welche Routine gilt jetzt, welche Schritte, wer ist dran, welches Tier.
import type { Config, Person, Routine, Schritt, Tagesdaten, Tier, Variante } from './typen';

const zwei = (n: number) => (n < 10 ? '0' + n : '' + n);

export function datumKey(d: Date): string {
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
}

export function morgenVon(d: Date): Date {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12);
  return m;
}

export function minuten(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function minutenVon(d: Date) {
  return d.getHours() * 60 + d.getMinutes();
}

export function imFenster(r: Routine, d: Date): boolean {
  const a = minuten(r.start);
  const e = minuten(r.ende);
  const j = minutenVon(d);
  return a <= e ? j >= a && j < e : j >= a || j < e;
}

/** Zeitpunkt, an dem das nächste Zeitfenster (irgendeiner Routine) beginnt. */
export function naechsterFensterStart(config: Config, d: Date): number {
  let best = Infinity;
  for (const r of config.routinen) {
    const a = minuten(r.start);
    for (let tagOffset = 0; tagOffset <= 1; tagOffset++) {
      const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + tagOffset, Math.floor(a / 60), a % 60);
      if (t.getTime() > d.getTime() && t.getTime() < best) best = t.getTime();
    }
  }
  if (best === Infinity) best = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
  return best;
}

export function aktiveRoutine(config: Config, tag: Tagesdaten, jetzt: Date): Routine | null {
  const m = tag.manuell;
  if (m && jetzt.getTime() < m.bis) {
    if (m.modus === 'pause') return null;
    const r = config.routinen.find((x) => x.id === m.routineId);
    if (r) return r;
  }
  return config.routinen.find((r) => imFenster(r, jetzt)) ?? null;
}

/** Welche Routine der Startbildschirm hervorhebt: die gerade aktive, sonst die als Nächstes beginnende. */
export function vorgeschlageneRoutine(config: Config, tag: Tagesdaten, jetzt: Date): Routine | null {
  const aktiv = aktiveRoutine(config, tag, jetzt);
  if (aktiv) return aktiv;
  const j = minutenVon(jetzt);
  let beste: Routine | null = null;
  let abstand = Infinity;
  for (const r of config.routinen) {
    const d = (minuten(r.start) - j + 1440) % 1440;
    if (d < abstand) {
      abstand = d;
      beste = r;
    }
  }
  return beste;
}

export function varianteFuer(config: Config, routine: Routine, datum: Date): Variante {
  const id = config.wochenplan[routine.id]?.[datum.getDay()];
  return routine.varianten.find((v) => v.id === id) ?? routine.varianten[0];
}

export function schritteFuer(config: Config, routine: Routine, tag: Tagesdaten, datum: Date): Schritt[] {
  const ausnahme = tag.ausnahmen[routine.id];
  if (ausnahme) return ausnahme;
  const v = varianteFuer(config, routine, datum);
  if (v.schritte.length) return v.schritte;
  // Variante für heute ist leer (z. B. nur "Alltag" befüllt): eine Variante mit Karten nehmen
  return routine.varianten.find((x) => x.schritte.length)?.schritte ?? [];
}

export const zKey = (routineId: string, schrittId: string) => `${routineId}/${schrittId}`;

/** Wer ist für diesen Schritt dran? Tageswahl > Standard je Wochentag > abwechselnd. */
export function personFuer(
  config: Config,
  tag: Tagesdaten,
  routineId: string,
  schrittId: string,
  index: number,
  datum: Date,
): Person | undefined {
  const k = zKey(routineId, schrittId);
  const id = tag.zuteilung[k] ?? config.zuteilung[datum.getDay()]?.[k];
  const p = config.personen.find((x) => x.id === id);
  if (p) return p;
  return config.personen.length ? config.personen[index % config.personen.length] : undefined;
}

// ---------- Tiere: täglich zufällig gemischt, aber den ganzen Tag gleich ----------

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function zufall(seed: number) {
  let a = seed || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function tierZuordnung(
  config: Config,
  routineId: string,
  schritte: Schritt[],
  datum: string,
  mischung = 0,
): Record<string, Tier | undefined> {
  const pool = config.tiere.filter((t) => t.aktiv);
  const r = zufall(hash(datum + '|' + routineId + (mischung ? '|' + mischung : '')));
  const gemischt = pool.slice();
  for (let i = gemischt.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const x = gemischt[i];
    gemischt[i] = gemischt[j];
    gemischt[j] = x;
  }
  // Nach ID sortiert zuordnen, damit Umsortieren das Tier einer Karte nicht ändert.
  const ids = schritte.map((s) => s.id).sort();
  const ergebnis: Record<string, Tier | undefined> = {};
  ids.forEach((id, i) => {
    ergebnis[id] = gemischt.length ? gemischt[i % gemischt.length] : undefined;
  });
  return ergebnis;
}
