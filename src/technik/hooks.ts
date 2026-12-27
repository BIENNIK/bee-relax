import { useEffect, useState } from 'react';
import type React from 'react';

/** Aktuelle Uhrzeit, aktualisiert alle 15 Sekunden und beim Zurückkehren in die App. */
export function useJetzt(): Date {
  const [jetzt, setJetzt] = useState(() => new Date());
  useEffect(() => {
    const t = () => setJetzt(new Date());
    const id = setInterval(t, 15000);
    const sicht = () => document.visibilityState === 'visible' && t();
    document.addEventListener('visibilitychange', sicht);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', sicht);
    };
  }, []);
  return jetzt;
}

export function useFenstergroesse() {
  const [g, setG] = useState({ b: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const messen = () => setG({ b: window.innerWidth, h: window.innerHeight });
    // Ältere iPads melden die neue Größe nach dem Drehen erst verzögert – daher mehrmals nachmessen.
    const timer: number[] = [];
    const f = () => {
      messen();
      timer.push(window.setTimeout(messen, 150), window.setTimeout(messen, 500), window.setTimeout(messen, 1000));
    };
    window.addEventListener('resize', f);
    window.addEventListener('orientationchange', f);
    document.addEventListener('visibilitychange', f);
    return () => {
      timer.forEach(clearTimeout);
      window.removeEventListener('resize', f);
      window.removeEventListener('orientationchange', f);
      document.removeEventListener('visibilitychange', f);
    };
  }, []);
  return g;
}

let letzteBeruehrung = 0;
let langerDruckZeit = 0;

/** Nach einem langen Druck (Elternmodus) soll das Loslassen keine Karte auslösen. */
export function langerDruckErkannt() {
  langerDruckZeit = Date.now();
}
let gesperrt = false;
/** Während eine Karte verschoben wird, zählt Loslassen nicht als Tipp. */
export function tippSperren(an: boolean) {
  if (an) gesperrt = true;
  else window.setTimeout(() => (gesperrt = false), 80);
}
/** Beim Wechsel in den Elternmodus und zurück: alle Sperren lösen. */
export function tippFreigeben() {
  gesperrt = false;
}
const nachLangemDruck = () => gesperrt || Date.now() - langerDruckZeit < 1500;

/**
 * Ein einfacher Tipp für die Kinder-Ansicht:
 * - sofortige sichtbare Rückmeldung (Klasse "gedrueckt")
 * - auch ein ungenauer oder leicht verrutschter Finger zählt
 * - kein Doppeltipp-Zoom, kein langes Drücken nötig
 */
export function tipp(aktion: (el: HTMLElement) => void) {
  return {
    onTouchStart(e: React.TouchEvent<HTMLElement>) {
      const el = e.currentTarget;
      const t = e.touches[0];
      el.dataset.x = String(t.clientX);
      el.dataset.y = String(t.clientY);
      el.classList.add('gedrueckt');
    },
    onTouchEnd(e: React.TouchEvent<HTMLElement>) {
      const el = e.currentTarget;
      e.preventDefault();
      letzteBeruehrung = Date.now();
      el.classList.remove('gedrueckt');
      const t = e.changedTouches[0];
      const dx = t.clientX - Number(el.dataset.x || t.clientX);
      const dy = t.clientY - Number(el.dataset.y || t.clientY);
      if (nachLangemDruck()) return;
      if (Math.abs(dx) < 90 && Math.abs(dy) < 90) aktion(el);
    },
    onTouchCancel(e: React.TouchEvent<HTMLElement>) {
      e.currentTarget.classList.remove('gedrueckt');
    },
    onClick(e: React.MouseEvent<HTMLElement>) {
      if (Date.now() - letzteBeruehrung < 800 || nachLangemDruck()) return;
      aktion(e.currentTarget);
    },
  };
}
