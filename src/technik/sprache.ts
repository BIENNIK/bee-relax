// Gesprochene Wörter über die eingebaute Sprachausgabe des Geräts (funktioniert ohne Internet).
import type { Einstellungen } from '../daten/typen';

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
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = stimme(lang);
    if (v) u.voice = v;
    u.rate = 0.85; // etwas langsamer, für kleine Ohren
    u.pitch = 1.1;
    u.volume = Math.max(0.3, Math.min(1, e.lautstaerke * 1.6));
    if (danach) u.onend = () => danach();
    s.speak(u);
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
