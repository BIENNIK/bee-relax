// Töne über die Web Audio API. Auf dem iPad muss der erste Ton durch einen Tipp entsperrt werden –
// das passiert automatisch beim ersten Tipp auf irgendetwas.
import { holeMedium } from '../daten/medien';
import type { Einstellungen, Tier } from '../daten/typen';

type Ctx = AudioContext;
let ctx: Ctx | null = null;
const puffer = new Map<string, AudioBuffer>();

function kontext(): Ctx | null {
  if (ctx) return ctx;
  const W = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const K = W.AudioContext || W.webkitAudioContext;
  if (!K) return null;
  // iPhone: ohne das schaltet der Lautlos-Schalter die Töne stumm (ab iOS 16.4)
  const sitzung = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (sitzung) {
    try {
      sitzung.type = 'playback';
    } catch {
      /* ältere Geräte: egal */
    }
  }
  ctx = new K();
  return ctx;
}

/** Bei jedem Tipp aufrufen: entsperrt den Ton auf iOS. */
export function tonEntsperren() {
  const c = kontext();
  if (!c) return;
  if (c.state !== 'running') c.resume().catch(() => undefined);
  // Ein stiller, winziger Ton entsperrt ältere iOS-Versionen zuverlässig.
  const b = c.createBuffer(1, 1, 22050);
  const q = c.createBufferSource();
  q.buffer = b;
  q.connect(c.destination);
  q.start(0);
}

function dekodieren(daten: ArrayBuffer): Promise<AudioBuffer> {
  const c = kontext();
  if (!c) return Promise.reject(new Error('kein Ton'));
  return new Promise((resolve, reject) => {
    // Callback-Form, weil ältere Safari-Versionen kein Promise zurückgeben
    const r = c.decodeAudioData(daten.slice(0), resolve, reject);
    if (r && typeof (r as Promise<AudioBuffer>).then === 'function') (r as Promise<AudioBuffer>).then(resolve, reject);
  });
}

async function tierPuffer(tier: Tier): Promise<AudioBuffer | null> {
  // Erst das eigene Geräusch, sonst das mitgelieferte (z. B. wenn der eigene Ton verloren ging).
  if (tier.tonId) {
    const b = await pufferLaden('idb:' + tier.tonId, async () => (await holeMedium(tier.tonId!))?.daten).catch(() => null);
    if (b) return b;
  }
  if (tier.tonDatei) {
    const datei = tier.tonDatei;
    return pufferLaden('datei:' + datei, async () => {
      const res = await fetch(import.meta.env.BASE_URL + datei);
      return res.ok ? res.arrayBuffer() : undefined;
    });
  }
  return null;
}

async function pufferLaden(key: string, laden: () => Promise<ArrayBuffer | undefined>): Promise<AudioBuffer | null> {
  const vorhanden = puffer.get(key);
  if (vorhanden) return vorhanden;
  const daten = await laden();
  if (!daten) return null;
  const b = await dekodieren(daten);
  puffer.set(key, b);
  return b;
}

/** Geräusche schon vorher laden, damit sie beim Tippen sofort kommen. */
export function tiereVorladen(tiere: Tier[]) {
  for (const t of tiere) tierPuffer(t).catch(() => undefined);
}

export function tonCacheLeeren() {
  puffer.clear();
}

/** Spielt einen beliebigen Puffer leise ab. */
function abspielen(b: AudioBuffer, lautstaerke: number) {
  const c = kontext();
  if (!c) return;
  const q = c.createBufferSource();
  const g = c.createGain();
  q.buffer = b;
  g.gain.value = lautstaerke;
  q.connect(g);
  g.connect(c.destination);
  q.start(0);
}

/** Das Tiergeräusch einmal abspielen. */
export async function spieleTier(tier: Tier | undefined, e: Einstellungen) {
  if (!tier || e.stumm) return;
  const laut = Math.max(0, Math.min(1, e.lautstaerke));
  try {
    const b = await tierPuffer(tier);
    if (b) {
      abspielen(b, laut * 0.8);
      return;
    }
  } catch {
    /* auf Platzhalterton zurückfallen */
  }
  platzhalterTon(tier.art ?? tier.id, laut);
}

// ---------- Platzhalter: kurze, weiche Töne, solange keine echten Geräusche da sind ----------

type Ton = [number, number, number, number?]; // Start (s), Dauer (s), Frequenz von, Frequenz bis
const MUSTER: Record<string, Ton[]> = {
  hund: [[0, 0.18, 520, 440], [0.28, 0.18, 520, 440]],
  katze: [[0, 0.6, 620, 480]],
  kuh: [[0, 0.9, 200, 160]],
  schaf: [[0, 0.7, 420, 400]],
  esel: [[0, 0.3, 620], [0.35, 0.4, 330], [0.85, 0.3, 620], [1.2, 0.4, 330]],
  pferd: [[0, 0.8, 760, 380]],
  huhn: [[0, 0.1, 900], [0.15, 0.1, 900], [0.3, 0.3, 1100, 800]],
};

function platzhalterTon(art: string, laut: number) {
  const c = kontext();
  if (!c) return;
  const muster = MUSTER[art] ?? [[0, 0.3, 523], [0.32, 0.3, 659], [0.64, 0.5, 784]];
  const t0 = c.currentTime + 0.02;
  for (const [start, dauer, f1, f2] of muster) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f1, t0 + start);
    if (f2) o.frequency.linearRampToValueAtTime(f2, t0 + start + dauer);
    if (art === 'schaf') {
      const lfo = c.createOscillator();
      const lg = c.createGain();
      lfo.frequency.value = 9;
      lg.gain.value = 18;
      lfo.connect(lg);
      lg.connect(o.frequency);
      lfo.start(t0 + start);
      lfo.stop(t0 + start + dauer);
    }
    g.gain.setValueAtTime(0.0001, t0 + start);
    g.gain.exponentialRampToValueAtTime(0.18 * laut + 0.0001, t0 + start + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dauer);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0 + start);
    o.stop(t0 + start + dauer + 0.05);
  }
}

/** Kurzer, leiser Klang zum Abschluss einer Routine. */
export function spieleAbschluss(e: Einstellungen) {
  if (e.stumm) return;
  platzhalterTon('abschluss', Math.max(0, Math.min(1, e.lautstaerke)) * 0.7);
}

/** Zum Testen im Elternmodus. */
export function spielePuffer(daten: ArrayBuffer, e: Einstellungen) {
  return dekodieren(daten).then((b) => abspielen(b, Math.max(0.05, e.lautstaerke)));
}
