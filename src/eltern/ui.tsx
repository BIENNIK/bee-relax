// Einfache Bedienelemente für den Elternmodus.
import type React from 'react';
import { useEffect, useState } from 'react';

export function Knopf({
  children,
  onClick,
  art = 'normal',
  klein,
  disabled,
  titel,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  art?: 'normal' | 'haupt' | 'leise' | 'gefahr';
  klein?: boolean;
  disabled?: boolean;
  titel?: string;
}) {
  return (
    <button
      type="button"
      className={'knopf knopf-' + art + (klein ? ' klein' : '')}
      onClick={onClick}
      disabled={disabled}
      title={titel}
    >
      {children}
    </button>
  );
}

export function Schalter({ an, onChange, label }: { an: boolean; onChange: (an: boolean) => void; label: string }) {
  return (
    <label className="schalter-zeile" onClick={() => onChange(!an)}>
      <span>{label}</span>
      <span className={'schalter' + (an ? ' an' : '')}>
        <span className="schalter-knopf" />
      </span>
    </label>
  );
}

export function Abschnitt({ titel, children, rechts }: { titel: string; children: React.ReactNode; rechts?: React.ReactNode }) {
  return (
    <section className="abschnitt">
      <div className="abschnitt-kopf">
        <h2>{titel}</h2>
        {rechts}
      </div>
      {children}
    </section>
  );
}

export function Hinweis({ children }: { children: React.ReactNode }) {
  return <p className="hinweis">{children}</p>;
}

/** Ein Fenster über dem Elternmodus (nur dort, nie in der Kinder-Ansicht). */
export function Dialog({ titel, children, onSchliessen }: { titel: string; children: React.ReactNode; onSchliessen: () => void }) {
  return (
    <div className="dialog-hintergrund" onClick={onSchliessen}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-kopf">
          <h2>{titel}</h2>
          <Knopf art="leise" onClick={onSchliessen}>
            Schließen
          </Knopf>
        </div>
        <div className="dialog-inhalt scrollbar">{children}</div>
      </div>
    </div>
  );
}

/** Texteingabe, die erst beim Verlassen speichert (kein Speichern-Knopf nötig). */
export function TextFeld({
  wert,
  onChange,
  platzhalter,
  typ = 'text',
  breite,
}: {
  wert: string;
  onChange: (w: string) => void;
  platzhalter?: string;
  typ?: string;
  breite?: number;
}) {
  const [lokal, setLokal] = useState(wert);
  useEffect(() => setLokal(wert), [wert]);
  return (
    <input
      className="textfeld"
      type={typ}
      value={lokal}
      placeholder={platzhalter}
      style={breite ? { width: breite } : undefined}
      onChange={(e) => {
        setLokal(e.target.value);
        if (typ === 'time') onChange(e.target.value);
      }}
      onBlur={() => lokal !== wert && onChange(lokal)}
      onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
    />
  );
}

export const WOCHENTAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
export const WOCHENTAGE_LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
/** Anzeige-Reihenfolge Montag … Sonntag */
export const WOCHE = [1, 2, 3, 4, 5, 6, 0];
