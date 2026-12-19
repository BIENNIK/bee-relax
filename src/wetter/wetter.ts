// Wetter von Open-Meteo (kostenlos, ohne API-Schlüssel). Wird einmal am Tag geladen und gespeichert.
import { useEffect, useSyncExternalStore } from 'react';
import { datumKey } from '../daten/logik';
import type { Einstellungen } from '../daten/typen';

export type WetterSymbol = 'sonne' | 'sonne-wolke' | 'wolke' | 'regen' | 'schnee';

export interface WetterStand {
  datum: string;
  geladen: number;
  lat: number;
  lon: number;
  /** Stundenwerte von 7 bis 19 Uhr */
  temp: number[];
  regen: number[]; // Regenwahrscheinlichkeit in %
  code: number[]; // WMO-Wettercode
  wolken: number[]; // Bewölkung in %
}

const KEY = 'bienchen.wetter';
let stand: WetterStand | null = (() => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
})();
const hoerer = new Set<() => void>();
let letzterVersuch = 0;

function setzen(s: WetterStand) {
  stand = s;
  localStorage.setItem(KEY, JSON.stringify(s));
  hoerer.forEach((h) => h());
}

/** Für Tests und Vorschau: Wetter von Hand setzen. */
export function wetterSetzen(s: WetterStand) {
  setzen(s);
}

export function holeWetter() {
  return stand;
}

async function laden(e: Einstellungen, jetzt: Date) {
  const { lat, lon } = e.ort;
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=' +
    lat +
    '&longitude=' +
    lon +
    '&hourly=temperature_2m,precipitation_probability,weather_code,cloud_cover&timezone=auto&forecast_days=1';
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Wetter: ' + res.status);
  const j = await res.json();
  const h = j.hourly;
  const temp: number[] = [];
  const regen: number[] = [];
  const code: number[] = [];
  const wolken: number[] = [];
  for (let i = 0; i < h.time.length; i++) {
    const stunde = Number(String(h.time[i]).slice(11, 13));
    if (stunde >= 7 && stunde <= 19) {
      temp.push(h.temperature_2m[i]);
      regen.push(h.precipitation_probability[i] ?? 0);
      code.push(h.weather_code[i] ?? 0);
      wolken.push(h.cloud_cover[i] ?? 0);
    }
  }
  setzen({ datum: datumKey(jetzt), geladen: Date.now(), lat, lon, temp, regen, code, wolken });
}

/** Lädt das Wetter, wenn für heute (oder den eingestellten Ort) noch nichts da ist. */
export function wetterPruefen(e: Einstellungen, jetzt: Date, erzwingen = false) {
  const heute = datumKey(jetzt);
  const passt = stand && stand.datum === heute && stand.lat === e.ort.lat && stand.lon === e.ort.lon;
  if (passt && !erzwingen) return Promise.resolve();
  if (!erzwingen && Date.now() - letzterVersuch < 10 * 60 * 1000) return Promise.resolve();
  if (!erzwingen && stand && stand.datum !== heute && jetzt.getHours() < 5) return Promise.resolve();
  letzterVersuch = Date.now();
  return laden(e, jetzt).catch(() => undefined); // ohne Internet: letzten Stand behalten
}

export function useWetter(e: Einstellungen, jetzt: Date): WetterStand | null {
  const s = useSyncExternalStore(
    (h) => {
      hoerer.add(h);
      return () => {
        hoerer.delete(h);
      };
    },
    () => stand,
  );
  const tick = Math.floor(jetzt.getTime() / 60000);
  useEffect(() => {
    wetterPruefen(e, jetzt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick, e.ort.lat, e.ort.lon]);
  return s;
}

// ---------- Wetter -> Bilder ----------

const SCHNEE = [71, 73, 75, 77, 85, 86];
const REGEN = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99];

export interface WetterBild {
  symbol: WetterSymbol;
  kleidung: string[];
  tmax: number;
  regenMax: number;
}

export function wetterBild(s: WetterStand, e: Einstellungen): WetterBild {
  const tmax = Math.max.apply(null, s.temp.length ? s.temp : [15]);
  const regenMax = Math.max.apply(null, s.regen.length ? s.regen : [0]);
  const wolkenSchnitt = s.wolken.reduce((a, b) => a + b, 0) / (s.wolken.length || 1);
  const nass = regenMax >= e.regenAb;
  const schnee = nass && s.code.some((c) => SCHNEE.indexOf(c) >= 0);
  const regen = nass && !schnee && (s.code.some((c) => REGEN.indexOf(c) >= 0) || regenMax >= e.regenAb);

  let symbol: WetterSymbol = 'sonne';
  if (schnee) symbol = 'schnee';
  else if (regen) symbol = 'regen';
  else if (wolkenSchnitt >= 70) symbol = 'wolke';
  else if (wolkenSchnitt >= 30) symbol = 'sonne-wolke';

  let kleidung: string[];
  // Höchstens drei Bilder – mehr kann ein Kleinkind nicht auf einen Blick erfassen.
  if (schnee) {
    kleidung = ['winterjacke', 'muetze', 'handschuhe'];
  } else if (tmax < e.kaltUnter) {
    kleidung = regen ? ['winterjacke', 'muetze', 'gummistiefel'] : ['winterjacke', 'muetze', 'handschuhe'];
  } else if (regen) {
    kleidung = ['regenjacke', 'gummistiefel'];
  } else if (tmax >= e.warmAb) {
    kleidung = ['kurzehose', 'sonnenhut'];
  } else {
    kleidung = ['jacke'];
  }
  return { symbol, kleidung, tmax, regenMax };
}
