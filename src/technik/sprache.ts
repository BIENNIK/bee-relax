// Gesprochene Wörter über die eingebaute Sprachausgabe des Geräts (funktioniert ohne Internet).
import type { Einstellungen } from '../daten/typen';
import { saetzeStoppen, spieleSaetze } from './ton';

function stimme(lang: string): SpeechSynthesisVoice | undefined {
  const alle = window.speechSynthesis.getVoices();
  const norm = (l: string) => l.replace('_', '-').toLowerCase();
  return (
    alle.find((v) => norm(v.lang) === lang.toLowerCase()) ?? alle.find((v) => norm(v.lang).indexOf(lang.slice(0, 2)) === 0)
  );
}

/** Spricht einen Text. `lang`: 'en-US' oder 'de-DE'. Unterbricht, was gerade gesprochen wird. */
export function sprich(text: string, lang: string, e: Einstellungen, danach?: () => void) {
  if (e.stumm || !('speechSynthesis' in window)) {
    if (danach) window.setTimeout(danach, 300);
    return;
  }
  try {
    const s = window.speechSynthesis;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = stimme(lang);
    if (v) u.voice = v;
    u.rate = 0.85; // etwas langsamer, für kleine Ohren
    u.pitch = 1.1;
    u.volume = Math.max(0.3, Math.min(1, e.lautstaerke * 1.6));
    if (danach) u.onend = () => danach();
    // Safari-Fehler: cancel() direkt vor speak() verschluckt den neuen Satz – daher kurz warten
    if (s.speaking || s.pending) {
      s.cancel();
      window.setTimeout(() => s.speak(u), 120);
    } else {
      if (s.paused) s.resume();
      s.speak(u);
    }
  } catch {
    /* ohne Sprachausgabe geht es auch */
  }
}

export function sprechenStoppen() {
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch {
    /* egal */
  }
}

let entsperrt = false;
/** iPhone/iPad: Die Sprachausgabe muss einmal direkt bei einem Tipp starten, sonst bleibt sie stumm. */
export function spracheEntsperren() {
  if (entsperrt || !('speechSynthesis' in window)) return;
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    window.speechSynthesis.speak(u);
    entsperrt = true;
  } catch {
    /* egal */
  }
}

/** Für den Ton-Check im Elternmodus */
export function spracheInfo(): string {
  if (!('speechSynthesis' in window)) return 'Sprachausgabe: nicht vorhanden';
  const v = window.speechSynthesis.getVoices();
  const en = v.filter((x) => x.lang.toLowerCase().replace('_', '-').indexOf('en') === 0).length;
  const de = v.filter((x) => x.lang.toLowerCase().replace('_', '-').indexOf('de') === 0).length;
  return `Sprachausgabe: vorhanden, Stimmen gesamt ${v.length} (Englisch ${en}, Deutsch ${de})`;
}

/** Ein Satz: fertige Tondatei (public/sprache/…) und zur Not der Text für die Sprachausgabe. */
export interface Satz {
  datei: string;
  text: string;
  lang: 'en-US' | 'de-DE';
}

/**
 * Sätze nacheinander sagen. Erst die mitgelieferten Aufnahmen (klappen auf iPhone/iPad zuverlässig),
 * nur wenn eine fehlt, die Sprachausgabe des Geräts.
 */
export function sage(saetze: Satz[], e: Einstellungen, danach?: () => void) {
  if (!saetze.length) return;
  sprechenStoppen();
  spieleSaetze(
    saetze.map((s) => s.datei),
    e,
  ).then((ok) => {
    if (ok) {
      if (danach) danach();
      return;
    }
    // Rückfall: Sprachausgabe, Satz für Satz
    const weiter = (i: number) => {
      if (i >= saetze.length) return danach && danach();
      sprich(saetze[i].text, saetze[i].lang, e, () => weiter(i + 1));
    };
    weiter(0);
  });
}

export function sagenStoppen() {
  saetzeStoppen();
  sprechenStoppen();
}
