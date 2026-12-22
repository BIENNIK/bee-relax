// Automatische Updates: Neue Versionen werden im Hintergrund geladen und eingespielt,
// sobald gerade niemand tippt (keine Belohnung läuft, kein Elternmodus offen).
// Einstellungen, Fotos und Töne liegen getrennt vom App-Code und bleiben erhalten.
import { registerSW } from 'virtual:pwa-register';

let updateBereit = false;
let beschaeftigt = false;
let einspielen: ((reload?: boolean) => Promise<void>) | null = null;

export function istBeschaeftigt() {
  return beschaeftigt;
}

export function updatesEinrichten() {
  if (!('serviceWorker' in navigator)) return;
  einspielen = registerSW({
    immediate: true,
    onNeedRefresh() {
      updateBereit = true;
      versucheUpdate();
    },
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      const pruefen = () => {
        if (navigator.onLine !== false) reg.update().catch(() => undefined);
      };
      // Beim Öffnen der App und danach stündlich nach einer neuen Version schauen
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') pruefen();
      });
      setInterval(pruefen, 60 * 60 * 1000);
    },
  });
}

export function setzeBeschaeftigt(b: boolean) {
  beschaeftigt = b;
  if (!b) setTimeout(versucheUpdate, 500);
}

export function versucheUpdate() {
  if (updateBereit && !beschaeftigt && einspielen) {
    updateBereit = false;
    einspielen(true);
  }
}
