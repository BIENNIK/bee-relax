// Datenmodell von Bienchen.

export type Stimmung = 'morgen' | 'mittag' | 'abend';

export interface Schritt {
  id: string;
  /** Piktogramm-ID aus der Bibliothek oder "foto:<medienId>" für ein eigenes Foto */
  symbol: string;
  titel: string;
  /** "Heute etwas Besonderes" – Karte bekommt einen Stern-Rahmen */
  besonders?: boolean;
}

export interface Variante {
  id: string;
  name: string; // z. B. "Alltag", "Wochenende"
  schritte: Schritt[];
}

export interface Routine {
  id: string;
  name: string;
  symbol: string;
  stimmung: Stimmung;
  start: string; // "06:00"
  ende: string; // "10:00"
  varianten: Variante[];
}

export interface Person {
  id: string;
  name: string;
  fotoId?: string; // Medien-ID in IndexedDB
  platzhalter: 'mama' | 'papa' | 'neutral';
}

export interface Tier {
  id: string;
  name: string;
  /** Schlüssel des gezeichneten Platzhalters (esel, pferd …) */
  art?: string;
  /** Eigenes Foto / eigener Ton in IndexedDB */
  bildId?: string;
  tonId?: string;
  /** Mitgelieferte Dateien im Ordner public/tiere/ */
  bildDatei?: string;
  tonDatei?: string;
  aktiv: boolean;
}

export interface Einstellungen {
  stumm: boolean;
  lautstaerke: number; // 0..1
  belohnungAn: boolean;
  belohnungSekunden: number;
  /** Sind alle Karten erledigt, nach so vielen Sekunden von vorne beginnen (0 = nie) */
  neustartSekunden: number;
  /** Zahnputz-Timer beim Zähneputzen (Sekunden, 0 = aus) */
  zahnTimerSekunden: number;
  /** Während des Timers das Zahnputzlied spielen */
  zahnLied: boolean;
  /** Eigenes Zahnputzlied (Datei im Gerätespeicher), sonst die Spieluhr-Melodie */
  zahnLiedId?: string;
  /** Nach dem Tiergeräusch das englische Wort sagen (Standard: an) */
  englisch?: boolean;
  /** Kachel „Spielen" mit Lernspielen auf dem Startbildschirm (Standard: an) */
  lernen?: boolean;
  ort: { name: string; lat: number; lon: number };
  kaltUnter: number; // °C
  warmAb: number; // °C
  regenAb: number; // % Regenwahrscheinlichkeit
}

export interface Config {
  version: number;
  routinen: Routine[];
  personen: Person[];
  /** routineId -> Wochentag (0 = Sonntag … 6 = Samstag) -> Varianten-ID */
  wochenplan: Record<string, Record<number, string>>;
  /** Standard-Zuteilung: Wochentag -> "routineId/schrittId" -> personId */
  zuteilung: Record<number, Record<string, string>>;
  tiere: Tier[];
  einstellungen: Einstellungen;
}

/** Alles, was nur für einen bestimmten Tag gilt. */
export interface Tagesdaten {
  datum: string; // "2026-12-19"
  /** routineId -> erledigte Schritt-IDs */
  erledigt: Record<string, string[]>;
  /** "routineId/schrittId" -> personId (überschreibt die Standard-Zuteilung) */
  zuteilung: Record<string, string>;
  /** routineId -> abweichende Schritte nur für diesen Tag */
  ausnahmen: Record<string, Schritt[]>;
  /** Von Hand gewählte Routine oder Pause, gilt bis "bis" (Zeitstempel) */
  /** routineId -> wie oft die Tiere neu gemischt wurden (beim Zurücksetzen aller Karten) */
  mischung?: Record<string, number>;
  /** routineId -> schrittId -> Tier, das beim Erledigen gezogen wurde */
  tiere?: Record<string, Record<string, string>>;
  manuell?: { modus: 'routine' | 'pause'; routineId?: string; bis: number };
}
