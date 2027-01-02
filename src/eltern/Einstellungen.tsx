// Einstellungen: Personen, Tiere, Belohnung, Ton, Wetter, Sicherung.
import { useState } from 'react';
import { datumKey } from '../daten/logik';
import { dateiLesen, holeMedium, loescheMedium } from '../daten/medien';
import { exportieren, importieren } from '../daten/sicherung';
import { aendereConfig, useConfig } from '../daten/speicher';
import { neueId } from '../daten/start';
import type { Einstellungen as E, Tier } from '../daten/typen';
import { PersonFoto, TierBild } from '../kind/Bilder';
import { useJetzt } from '../technik/hooks';
import { satz } from '../daten/englisch';
import { sage, spracheInfo } from '../technik/sprache';
import { spieleAbschluss, spielePuffer, spieleTier, starteLied, tonCacheLeeren, tonInfo, tonPruefen } from '../technik/ton';
import { useWetter, wetterBild, wetterPruefen } from '../wetter/wetter';
import { aufnahmeStarten, bildLaden, bildSpeichern, dateiWaehlen, tonSpeichern, type Aufnahme } from './bilder';
import { Zuschnitt } from './Zuschnitt';
import { Abschnitt, Hinweis, Knopf, Schalter, TextFeld } from './ui';

const setzeE = (fn: (e: E) => void) => aendereConfig((c) => fn(c.einstellungen));

export function Einstellungen() {
  return (
    <div>
      <Personen />
      <Tiere />
      <BelohnungUndTon />
      <WetterEinstellungen />
      <Sicherung />
    </div>
  );
}

function Personen() {
  const config = useConfig();
  const [zuschnitt, setZuschnitt] = useState<{ personId: string; datei: File } | null>(null);
  return (
    <Abschnitt titel="Mama, Papa & Co.">
      <Hinweis>Foto antippen, um ein neues aufzunehmen oder aus der Mediathek zu wählen. Es wird rund zugeschnitten.</Hinweis>
      <div className="karten-gitter">
        {config.personen.map((p) => (
          <div key={p.id} className="eintrag">
            <button
              type="button"
              className="foto-knopf"
              onClick={async () => {
                const f = await dateiWaehlen('image/*');
                if (f) setZuschnitt({ personId: p.id, datei: f });
              }}
            >
              <PersonFoto person={p} groesse={110} />
              <span>Foto ändern</span>
            </button>
            <TextFeld wert={p.name} onChange={(w) => aendereConfig((c) => (c.personen.find((x) => x.id === p.id)!.name = w || p.name))} />
            {config.personen.length > 1 && (
              <Knopf
                klein
                art="gefahr"
                onClick={() => {
                  if (!window.confirm(`${p.name} entfernen?`)) return;
                  if (p.fotoId) loescheMedium(p.fotoId);
                  aendereConfig((c) => (c.personen = c.personen.filter((x) => x.id !== p.id)));
                }}
              >
                Entfernen
              </Knopf>
            )}
          </div>
        ))}
        <button
          type="button"
          className="eintrag neu"
          onClick={() => aendereConfig((c) => c.personen.push({ id: neueId('p'), name: 'Neue Person', platzhalter: 'neutral' }))}
        >
          + Person
        </button>
      </div>
      {zuschnitt && (
        <Zuschnitt
          datei={zuschnitt.datei}
          rund
          onAbbruch={() => setZuschnitt(null)}
          onFertig={(id) => {
            const alt = config.personen.find((x) => x.id === zuschnitt.personId)?.fotoId;
            if (alt) loescheMedium(alt);
            aendereConfig((c) => (c.personen.find((x) => x.id === zuschnitt.personId)!.fotoId = id));
            setZuschnitt(null);
          }}
        />
      )}
    </Abschnitt>
  );
}

function Tiere() {
  const config = useConfig();
  const [aufnahme, setAufnahme] = useState<{ tierId: string; a: Aufnahme } | null>(null);
  const [fehler, setFehler] = useState('');
  const e = config.einstellungen;

  const setzeTier = (id: string, fn: (t: Tier) => void) =>
    aendereConfig((c) => {
      const t = c.tiere.find((x) => x.id === id);
      if (t) fn(t);
    });

  const neuesTonSetzen = (t: Tier, tonId: string) => {
    if (t.tonId) loescheMedium(t.tonId);
    tonCacheLeeren();
    setzeTier(t.id, (x) => (x.tonId = tonId));
  };

  return (
    <Abschnitt titel="Tiere hinter den Karten">
      <Hinweis>
        Jeden Tag wird neu gemischt, welches Tier hinter welcher Karte steckt. Nur angehakte Tiere sind dabei. Eigene Fotos und
        Töne bleiben nur auf diesem iPad.
      </Hinweis>
      {fehler && <p className="fehler-text">{fehler}</p>}
      <div className="karten-gitter">
        {config.tiere.map((t) => (
          <div key={t.id} className={'eintrag tier' + (t.aktiv ? '' : ' aus')}>
            <button
              type="button"
              className="tier-vorschau"
              title="Foto ändern"
              onClick={async () => {
                const f = await dateiWaehlen('image/*');
                if (!f) return;
                const img = await bildLaden(f);
                const id = await bildSpeichern(img, { max: 1000 });
                if (t.bildId) loescheMedium(t.bildId);
                setzeTier(t.id, (x) => (x.bildId = id));
              }}
            >
              <TierBild tier={t} />
            </button>
            <TextFeld wert={t.name} onChange={(w) => setzeTier(t.id, (x) => (x.name = w || t.name))} />
            <Schalter label="Dabei" an={t.aktiv} onChange={(an) => setzeTier(t.id, (x) => (x.aktiv = an))} />
            <div className="knopf-reihe eng">
              <Knopf klein onClick={() => spieleTier(t, { ...e, stumm: false, lautstaerke: Math.max(0.3, e.lautstaerke) })}>
                ▶ Anhören
              </Knopf>
              <Knopf
                klein
                art="leise"
                onClick={async () => {
                  const f = await dateiWaehlen('audio/*');
                  if (!f) return;
                  try {
                    const id = await tonSpeichern(f);
                    const m = await holeMedium(id);
                    await spielePuffer(m!.daten, e);
                    neuesTonSetzen(t, id);
                    setFehler('');
                  } catch {
                    setFehler('Diese Tondatei kann das iPad nicht abspielen. Am besten MP3 oder M4A verwenden.');
                  }
                }}
              >
                Ton wählen
              </Knopf>
              {aufnahme?.tierId === t.id ? (
                <Knopf
                  klein
                  art="gefahr"
                  onClick={async () => {
                    const blob = await aufnahme.a.stopp();
                    setAufnahme(null);
                    const id = await tonSpeichern(blob, 'audio/wav');
                    neuesTonSetzen(t, id);
                  }}
                >
                  ■ Stopp
                </Knopf>
              ) : (
                <Knopf
                  klein
                  art="leise"
                  disabled={!!aufnahme}
                  onClick={async () => {
                    try {
                      setAufnahme({ tierId: t.id, a: await aufnahmeStarten() });
                      setFehler('');
                    } catch {
                      setFehler('Mikrofon nicht verfügbar. Bitte in den iPad-Einstellungen erlauben oder eine Tondatei wählen.');
                    }
                  }}
                >
                  ● Aufnehmen
                </Knopf>
              )}
              {(t.bildId || t.tonId) && (
                <Knopf
                  klein
                  art="leise"
                  onClick={() => {
                    if (t.bildId) loescheMedium(t.bildId);
                    if (t.tonId) loescheMedium(t.tonId);
                    tonCacheLeeren();
                    setzeTier(t.id, (x) => {
                      delete x.bildId;
                      delete x.tonId;
                    });
                  }}
                >
                  Eigenes entfernen
                </Knopf>
              )}
              {!t.art && !t.bildDatei && (
                <Knopf klein art="gefahr" onClick={() => aendereConfig((c) => (c.tiere = c.tiere.filter((x) => x.id !== t.id)))}>
                  Löschen
                </Knopf>
              )}
            </div>
          </div>
        ))}
        <button
          type="button"
          className="eintrag neu"
          onClick={() => aendereConfig((c) => c.tiere.push({ id: neueId('t'), name: 'Neues Tier', aktiv: true }))}
        >
          + Tier
        </button>
      </div>
    </Abschnitt>
  );
}

function BelohnungUndTon() {
  const e = useConfig().einstellungen;
  return (
    <Abschnitt titel="Belohnung & Ton">
      <Schalter label="Tier-Belohnung zeigen" an={e.belohnungAn} onChange={(an) => setzeE((x) => (x.belohnungAn = an))} />
      <label className="regler-zeile">
        <span>Anzeigedauer: {e.belohnungSekunden} Sekunden</span>
        <input type="range" className="regler" min={3} max={12} step={1} value={e.belohnungSekunden}
          onChange={(ev) => setzeE((x) => (x.belohnungSekunden = Number(ev.target.value)))} />
      </label>
      <Schalter label="Wenn alles erledigt ist, von vorne beginnen" an={e.neustartSekunden > 0}
        onChange={(an) => setzeE((x) => (x.neustartSekunden = an ? 30 : 0))} />
      {e.neustartSekunden > 0 && (
        <label className="regler-zeile">
          <span>Neu starten nach: {e.neustartSekunden} Sekunden</span>
          <input type="range" className="regler" min={10} max={120} step={5} value={e.neustartSekunden}
            onChange={(ev) => setzeE((x) => (x.neustartSekunden = Number(ev.target.value)))} />
        </label>
      )}
      <Schalter label="Zahnputz-Timer beim Zähneputzen" an={e.zahnTimerSekunden > 0}
        onChange={(an) => setzeE((x) => (x.zahnTimerSekunden = an ? 120 : 0))} />
      {e.zahnTimerSekunden > 0 && (
        <>
          <label className="regler-zeile">
            <span>Putzzeit: {Math.floor(e.zahnTimerSekunden / 60)}:{String(e.zahnTimerSekunden % 60).padStart(2, '0')} Minuten</span>
            <input type="range" className="regler" min={30} max={180} step={15} value={e.zahnTimerSekunden}
              onChange={(ev) => setzeE((x) => (x.zahnTimerSekunden = Number(ev.target.value)))} />
          </label>
          <Schalter label="Zahnputzlied dazu spielen" an={e.zahnLied} onChange={(an) => setzeE((x) => (x.zahnLied = an))} />
          {e.zahnLied && <EigenesLied e={e} />}
          <Schalter
            label="Tiere auf Englisch sagen (nach dem Tiergeräusch)"
            an={e.englisch !== false}
            onChange={(an) => setzeE((x) => (x.englisch = an))}
          />
          <Schalter
            label="Kachel „Spielen“ auf dem Startbildschirm"
            an={e.lernen !== false}
            onChange={(an) => setzeE((x) => (x.lernen = an))}
          />
          <TonCheck e={e} />
          <Hinweis>
            „Spielen“ hat drei kurze Lernspiele: Tiere auf Englisch finden („Where is the dog?“), Obst & Gemüse auf Englisch und Bienen zählen. Die Stimme
            kommt von der Sprachausgabe des Geräts. Am meisten lernt Ihr Kind, wenn Sie mitspielen und die Wörter nachsprechen.
          </Hinweis>
        </>
      )}
      <Schalter label="Lautlos" an={e.stumm} onChange={(an) => setzeE((x) => (x.stumm = an))} />
      <label className="regler-zeile">
        <span>Lautstärke</span>
        <input type="range" className="regler" min={0.05} max={1} step={0.05} value={e.lautstaerke}
          onChange={(ev) => setzeE((x) => (x.lautstaerke = Number(ev.target.value)))} />
      </label>
      <Hinweis>Ohne Belohnung dreht sich die Karte nur um und wird grün. Beim Neustart kommen neue Tiere hinter die Karten.</Hinweis>
    </Abschnitt>
  );
}

function WetterEinstellungen() {
  const config = useConfig();
  const e = config.einstellungen;
  const jetzt = useJetzt();
  const stand = useWetter(e, jetzt);
  const [suche, setSuche] = useState('');
  const [treffer, setTreffer] = useState<{ name: string; admin1?: string; latitude: number; longitude: number }[]>([]);
  const [meldung, setMeldung] = useState('');
  const bild = stand ? wetterBild(stand, e) : null;

  const suchen = async () => {
    setMeldung('');
    try {
      const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=5&language=de&name=' + encodeURIComponent(suche));
      const j = await r.json();
      setTreffer(j.results || []);
      if (!j.results) setMeldung('Nichts gefunden.');
    } catch {
      setMeldung('Suche geht nur mit Internet.');
    }
  };

  return (
    <Abschnitt titel="Wetter">
      <p>
        Ort: <b>{e.ort.name}</b> ({e.ort.lat.toFixed(2)}, {e.ort.lon.toFixed(2)})
        {stand && (
          <>
            {' '}– Stand {stand.datum === datumKey(jetzt) ? 'heute' : stand.datum}, {new Date(stand.geladen).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr
          </>
        )}
      </p>
      {bild && (
        <p>
          Heute bis {Math.round(bild.tmax)} °C, Regen bis {Math.round(bild.regenMax)} %.
        </p>
      )}
      <div className="knopf-reihe">
        <TextFeld wert={suche} onChange={setSuche} platzhalter="Anderen Ort suchen …" />
        <Knopf onClick={suchen}>Suchen</Knopf>
        <Knopf art="leise" onClick={() => wetterPruefen(e, new Date(), true)}>
          Wetter jetzt neu laden
        </Knopf>
      </div>
      {meldung && <Hinweis>{meldung}</Hinweis>}
      {treffer.length > 0 && (
        <div className="knopf-reihe">
          {treffer.map((t) => (
            <Knopf
              key={t.latitude + ',' + t.longitude}
              art="leise"
              onClick={() => {
                setzeE((x) => (x.ort = { name: t.name, lat: Math.round(t.latitude * 100) / 100, lon: Math.round(t.longitude * 100) / 100 }));
                setTreffer([]);
              }}
            >
              {t.name}
              {t.admin1 ? ` (${t.admin1})` : ''}
            </Knopf>
          ))}
        </div>
      )}
      <div className="formular">
        <label>
          Kalt unter (°C) – Winterjacke, Mütze, Handschuhe
          <TextFeld typ="number" wert={String(e.kaltUnter)} onChange={(w) => setzeE((x) => (x.kaltUnter = Number(w)))} breite={90} />
        </label>
        <label>
          Warm ab (°C) – kurze Hose, Sonnenhut
          <TextFeld typ="number" wert={String(e.warmAb)} onChange={(w) => setzeE((x) => (x.warmAb = Number(w)))} breite={90} />
        </label>
        <label>
          Regen ab (% Wahrscheinlichkeit) – Regenjacke, Gummistiefel
          <TextFeld typ="number" wert={String(e.regenAb)} onChange={(w) => setzeE((x) => (x.regenAb = Number(w)))} breite={90} />
        </label>
      </div>
      <Hinweis>Es zählt die höchste Temperatur zwischen 7 und 19 Uhr. Daten: Open-Meteo.com (kostenlos, ohne Anmeldung).</Hinweis>
    </Abschnitt>
  );
}

function Sicherung() {
  const [meldung, setMeldung] = useState('');
  return (
    <Abschnitt titel="Sicherung">
      <Hinweis>
        Alles wird sofort auf diesem iPad gespeichert. Mit „Exportieren" bekommst du eine Datei mit allen Einstellungen, Fotos und Tönen –
        z. B. in iCloud Drive ablegen. „Importieren" stellt alles daraus wieder her (ersetzt den aktuellen Stand).
      </Hinweis>
      <div className="knopf-reihe">
        <Knopf
          art="haupt"
          onClick={() =>
            exportieren()
              .then(() => setMeldung('Sicherung erstellt.'))
              .catch((er) => setMeldung('Fehler: ' + er.message))
          }
        >
          Exportieren
        </Knopf>
        <Knopf
          onClick={async () => {
            const f = await dateiWaehlen('application/json,.json');
            if (!f) return;
            if (!window.confirm('Aktuellen Stand durch die Sicherung ersetzen?')) return;
            try {
              await importieren(new TextDecoder('utf-8').decode(await dateiLesen(f)));
              tonCacheLeeren();
              setMeldung('Sicherung wiederhergestellt.');
            } catch (er) {
              setMeldung('Fehler: ' + (er as Error).message);
            }
          }}
        >
          Importieren
        </Knopf>
      </div>
      {meldung && <p className="etikett gruen">{meldung}</p>}
      <Hinweis>Version {__APP_VERSION__}</Hinweis>
    </Abschnitt>
  );
}

/** Eigenes Zahnputzlied wählen: bleibt nur auf diesem Gerät gespeichert. */
function EigenesLied({ e }: { e: E }) {
  const [laeuft, setLaeuft] = useState<(() => void) | null>(null);
  const [fehler, setFehler] = useState('');
  const waehlen = async () => {
    setFehler('');
    const f = await dateiWaehlen('audio/*,.mp3,.m4a,.wav,.aac');
    if (!f) return;
    const id = await tonSpeichern(f);
    const m = await holeMedium(id);
    if (!m || !(await tonPruefen(m.daten))) {
      loescheMedium(id);
      setFehler('Diese Datei lässt sich leider nicht abspielen. Am besten eine MP3-Datei nehmen.');
      return;
    }
    if (e.zahnLiedId) loescheMedium(e.zahnLiedId);
    setzeE((x) => (x.zahnLiedId = id));
  };
  const probe = () => {
    if (laeuft) {
      laeuft();
      setLaeuft(null);
      return;
    }
    const stopp = starteLied({ ...e, stumm: false });
    setLaeuft(() => stopp);
    window.setTimeout(() => {
      stopp();
      setLaeuft(null);
    }, 15000);
  };
  return (
    <div>
      <div className="knopf-reihe">
        <Knopf onClick={waehlen}>{e.zahnLiedId ? 'Anderes Lied wählen' : 'Eigenes Lied wählen'}</Knopf>
        <Knopf art="leise" onClick={probe}>{laeuft ? 'Stopp' : 'Probehören'}</Knopf>
        {e.zahnLiedId && (
          <Knopf
            art="leise"
            onClick={() => {
              if (e.zahnLiedId) loescheMedium(e.zahnLiedId);
              setzeE((x) => delete x.zahnLiedId);
            }}
          >
            Eingebautes Lied nehmen
          </Knopf>
        )}
      </div>
      {fehler && <Hinweis>{fehler}</Hinweis>}
      <Hinweis>
        {e.zahnLiedId ? 'Ein eigenes Lied ist gewählt.' : 'Gerade läuft das eingebaute Zahnputzlied (ZZB).'} Ein eigenes Lied
        bleibt nur auf diesem Gerät, es wird nirgends veröffentlicht. Es läuft in Schleife, solange der Timer läuft.
      </Hinweis>
    </div>
  );
}

/** Ton-Check: drei Tests, um herauszufinden, welcher Ton auf diesem Gerät fehlt. */
function TonCheck({ e }: { e: E }) {
  const [info, setInfo] = useState('');
  const zeigen = () => setInfo(tonInfo() + ' · ' + spracheInfo());
  return (
    <div>
      <div className="knopf-reihe">
        <Knopf art="leise" onClick={() => { spieleAbschluss({ ...e, stumm: false }); zeigen(); }}>Test 1: Klang</Knopf>
        <Knopf art="leise" onClick={() => { spieleTier({ id: 'hund', name: 'Hund', art: 'hund', tonDatei: 'tiere/hund.mp3', aktiv: true }, { ...e, stumm: false }); zeigen(); }}>Test 2: Hund</Knopf>
        <Knopf art="leise" onClick={() => { sage([satz.wo({ id: 'hund', name: 'Hund', art: 'hund', aktiv: true })], { ...e, stumm: false }); zeigen(); }}>Test 3: Stimme</Knopf>
      </div>
      {info && <Hinweis>{info}</Hinweis>}
    </div>
  );
}
