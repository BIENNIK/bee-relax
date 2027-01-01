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
  ctx = new K();
  return ctx;
}

// iPhone: Solange der Lautlos-Schalter an ist, sind Web-Audio-Töne stumm. Spielt aber ein (stilles)
// <audio>-Element, behandelt iOS die Seite als Medienwiedergabe – dann sind die Töne zu hören.
let stille: HTMLAudioElement | null = null;
function stilleAbspielen() {
  try {
    if (!stille) {
      stille = document.createElement('audio');
      stille.setAttribute('x-webkit-airplay', 'deny');
      stille.setAttribute('playsinline', '');
      stille.preload = 'auto';
      stille.loop = true;
      stille.src = import.meta.env.BASE_URL + 'stille.mp3';
    }
    if (stille.paused) {
      const r = stille.play();
      if (r && typeof r.catch === 'function') r.catch(() => undefined);
    }
  } catch {
    /* egal: dann eben ohne */
  }
}

/** Bei jedem Tipp aufrufen: entsperrt den Ton auf iOS. */
export function tonEntsperren() {
  stilleAbspielen();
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

// Vorab geladene Rohdaten (nur heruntergeladen, noch nicht dekodiert)
const roh = new Map<string, Promise<ArrayBuffer | undefined>>();

async function pufferLaden(key: string, laden: () => Promise<ArrayBuffer | undefined>): Promise<AudioBuffer | null> {
  const vorhanden = puffer.get(key);
  if (vorhanden) return vorhanden;
  const daten = await (roh.get(key) ?? laden());
  if (!daten) return null;
  const b = await dekodieren(daten);
  puffer.set(key, b);
  return b;
}

/** Geräusche schon vorher laden, damit sie beim Tippen sofort kommen. */
// Nur die Dateien holen – die Ton-Maschine startet erst mit dem ersten Tipp (wichtig fürs iPhone).
export function tiereVorladen(tiere: Tier[]) {
  for (const t of tiere) {
    if (t.tonDatei && !roh.has('datei:' + t.tonDatei)) {
      const datei = t.tonDatei;
      roh.set(
        'datei:' + datei,
        fetch(import.meta.env.BASE_URL + datei)
          .then((r) => (r.ok ? r.arrayBuffer() : undefined))
          .catch(() => undefined),
      );
    }
  }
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

// ---------- Zahnputzlied: eine eigene, fröhliche Spieluhr-Melodie (läuft in Schleife) ----------

type Note = [number, number]; // MIDI-Tonhöhe (0 = Pause), Dauer in Schlägen
const LIED: Note[] = [
  [67, 1], [64, 1], [67, 1], [64, 1], [72, 1], [71, 1], [69, 2],
  [65, 1], [69, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 2],
  [64, 0.5], [64, 0.5], [67, 1], [67, 0.5], [67, 0.5], [72, 1], [71, 1], [69, 1], [67, 2],
  [65, 1], [64, 1], [62, 1], [67, 1], [60, 3], [0, 1],
  [72, 1], [72, 1], [71, 1], [69, 1], [67, 1], [64, 1], [67, 2],
  [69, 1], [69, 1], [67, 1], [65, 1], [64, 1], [62, 1], [64, 2],
  [60, 1], [64, 1], [67, 1], [72, 1], [71, 1], [67, 1], [69, 2],
  [67, 1], [65, 1], [64, 1], [62, 1], [60, 3], [0, 1],
];
// Begleitung: ein tiefer Ton pro Takt (4 Schläge)
const BASS = [48, 53, 48, 43, 48, 53, 48, 43, 48, 53, 45, 43, 48, 53, 43, 48];
const SCHLAG = 60 / 132; // Sekunden pro Schlag

function spieluhrTon(c: AudioContext, ziel: AudioNode, midi: number, t: number, dauer: number, laut: number) {
  const f = 440 * Math.pow(2, (midi - 69) / 12);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(laut, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.35, dauer * 1.1));
  g.connect(ziel);
  for (const [mult, anteil] of [[1, 1], [2, 0.25], [3, 0.08]]) {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = f * mult;
    const og = c.createGain();
    og.gain.value = anteil;
    o.connect(og);
    og.connect(g);
    o.start(t);
    o.stop(t + Math.max(0.4, dauer * 1.2));
  }
}

/** Prüft, ob sich eine Tondatei abspielen lässt. */
export function tonPruefen(daten: ArrayBuffer): Promise<boolean> {
  return dekodieren(daten).then(
    () => true,
    () => false,
  );
}

/** Startet das Zahnputzlied (eigenes Lied in Schleife, sonst Spieluhr). Gibt eine Stopp-Funktion zurück. */
export function starteLied(e: Einstellungen): () => void {
  const c = kontext();
  if (!c || e.stumm) return () => undefined;
  let gestoppt = false;
  let stopp: () => void = () => undefined;
  if (c.state !== 'running') c.resume().catch(() => undefined);
  // Eigenes Lied (nur auf diesem Gerät) oder das mitgelieferte Zahnputzlied
  const laden: Promise<ArrayBuffer | undefined> = e.zahnLiedId
    ? holeMedium(e.zahnLiedId).then((m) => m?.daten)
    : fetch(import.meta.env.BASE_URL + 'zahnputzlied.mp3').then((r) => (r.ok ? r.arrayBuffer() : undefined));
  laden
    .then((d) => (d ? dekodieren(d) : Promise.reject(new Error('fehlt'))))
    .then((b) => {
      if (gestoppt) return;
      const g = c.createGain();
      g.gain.value = Math.max(0.05, Math.min(1, e.lautstaerke));
      g.connect(c.destination);
      const q = c.createBufferSource();
      q.buffer = b;
      q.loop = true;
      q.connect(g);
      q.start(0);
      stopp = () => {
        const t = c.currentTime;
        g.gain.setValueAtTime(g.gain.value, t);
        g.gain.linearRampToValueAtTime(0, t + 0.4);
        window.setTimeout(() => {
          try {
            q.stop();
          } catch {
            /* schon gestoppt */
          }
          g.disconnect();
        }, 500);
      };
    })
    .catch(() => {
      // Lied nicht lesbar: Spieluhr-Melodie spielen
      if (!gestoppt) stopp = spieluhr(c, e);
    });
  return () => {
    gestoppt = true;
    stopp();
  };
}

function spieluhr(c: AudioContext, e: Einstellungen): () => void {
  if (c.state !== 'running') c.resume().catch(() => undefined);
  const haupt = c.createGain();
  haupt.gain.value = Math.max(0.05, Math.min(1, e.lautstaerke)) * 0.45;
  haupt.connect(c.destination);
  let index = 0;
  let schlag = 0; // Schläge seit Liedanfang (über Wiederholungen hinweg)
  const start = c.currentTime + 0.1;
  let naechsterBass = 0;
  const planen = () => {
    const bis = c.currentTime + 0.4;
    while (start + schlag * SCHLAG < bis) {
      const [midi, dauer] = LIED[index];
      const t = start + schlag * SCHLAG;
      if (midi) spieluhrTon(c, haupt, midi, t, dauer * SCHLAG, 0.5);
      while (naechsterBass * 4 <= schlag) {
        const takt = naechsterBass % BASS.length;
        spieluhrTon(c, haupt, BASS[takt], start + naechsterBass * 4 * SCHLAG, 4 * SCHLAG, 0.22);
        naechsterBass++;
      }
      schlag += dauer;
      index = (index + 1) % LIED.length;
      if (index === 0) naechsterBass = Math.ceil(schlag / 4); // Takte bleiben im Lied-Raster
    }
  };
  planen();
  const takt = window.setInterval(planen, 100);
  return () => {
    window.clearInterval(takt);
    const jetzt = c.currentTime;
    haupt.gain.cancelScheduledValues(jetzt);
    haupt.gain.setValueAtTime(haupt.gain.value, jetzt);
    haupt.gain.linearRampToValueAtTime(0, jetzt + 0.3);
    window.setTimeout(() => haupt.disconnect(), 500);
  };
}

/** Für den Ton-Check im Elternmodus */
export function tonInfo(): string {
  const c = kontext();
  if (!c) return 'Ton-Maschine: nicht vorhanden';
  return `Ton-Maschine: ${c.state === 'running' ? 'läuft' : c.state}, Stilles Audio: ${stille ? (stille.paused ? 'pausiert' : 'spielt') : 'nicht gestartet'}`;
}

// ---------- Gesprochene Sätze als Tondateien (public/sprache/…) ----------

let satzNr = 0;
let laufendeQuelle: AudioBufferSourceNode | null = null;

function dateiPuffer(datei: string) {
  return pufferLaden('datei:' + datei, async () => {
    const res = await fetch(import.meta.env.BASE_URL + datei);
    return res.ok ? res.arrayBuffer() : undefined;
  });
}

/** Lädt Satzdateien schon mal vor (nur herunterladen, die Ton-Maschine startet erst beim Tipp). */
export function saetzeVorladen(dateien: string[]) {
  for (const datei of dateien) {
    if (!roh.has('datei:' + datei))
      roh.set(
        'datei:' + datei,
        fetch(import.meta.env.BASE_URL + datei)
          .then((r) => (r.ok ? r.arrayBuffer() : undefined))
          .catch(() => undefined),
      );
  }
}

/**
 * Spielt Satzdateien nacheinander ab. Ein neuer Aufruf bricht den vorigen ab.
 * Ergebnis: true, wenn alles abgespielt wurde; false, wenn eine Datei fehlte.
 */
export async function spieleSaetze(dateien: string[], e: Einstellungen): Promise<boolean> {
  const nr = ++satzNr;
  if (laufendeQuelle) {
    try {
      laufendeQuelle.stop();
    } catch {
      /* schon zu Ende */
    }
    laufendeQuelle = null;
  }
  const c = kontext();
  if (!c) return false;
  if (e.stumm) return true;
  if (c.state !== 'running') c.resume().catch(() => undefined);
  let puffer: AudioBuffer[];
  try {
    puffer = await Promise.all(dateien.map((d) => dateiPuffer(d).then((b) => b ?? Promise.reject(new Error(d)))));
  } catch {
    return false;
  }
  const laut = Math.max(0.1, Math.min(1, e.lautstaerke * 1.5));
  for (const b of puffer) {
    if (nr !== satzNr) return true;
    await new Promise<void>((fertig) => {
      const q = c.createBufferSource();
      const g = c.createGain();
      q.buffer = b;
      g.gain.value = laut;
      q.connect(g);
      g.connect(c.destination);
      q.onended = () => fertig();
      laufendeQuelle = q;
      q.start(0);
      // Sicherheitsnetz, falls onended auf alten Geräten ausbleibt
      window.setTimeout(fertig, b.duration * 1000 + 300);
    });
  }
  if (nr === satzNr) laufendeQuelle = null;
  return true;
}

export function saetzeStoppen() {
  satzNr++;
  if (laufendeQuelle) {
    try {
      laufendeQuelle.stop();
    } catch {
      /* egal */
    }
    laufendeQuelle = null;
  }
}
