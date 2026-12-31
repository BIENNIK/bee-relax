// Regeln und Speicherung des Sparhefts. Alle Beträge sind ganze Cent, nie Kommazahlen.
export const TOEPFE = ['sparen', 'erlebnisse', 'spenden', 'spass'];

// ---------- Datum ----------
const zwei = (n) => String(n).padStart(2, '0');
export const iso = (d = new Date()) => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
export const ausIso = (s) => { const [j, m, t] = s.split('-').map(Number); return new Date(j, m - 1, t, 12); };
export const tageZwischen = (a, b) => Math.round((ausIso(b) - ausIso(a)) / 864e5);

/** Erster Taschengeldtag ab (einschließlich) dem angegebenen Tag. tag: 0–6 (So–Sa) oder 1–28. */
export function ersteFaelligkeit(takt, tag, ab = iso()) {
  const d = ausIso(ab);
  while ((takt === 'woche' ? d.getDay() : d.getDate()) !== tag) d.setDate(d.getDate() + 1);
  return iso(d);
}
export function naechsteFaelligkeit(takt, datum) {
  const d = ausIso(datum);
  if (takt === 'woche') d.setDate(d.getDate() + 7); else d.setMonth(d.getMonth() + 1);
  return iso(d);
}
export function offeneTermine(s, heute = iso()) {
  let n = 0;
  if (!s.faellig || !s.geld.cent) return 0;
  for (let f = s.faellig; f <= heute && n < 500; f = naechsteFaelligkeit(s.geld.takt, f)) n++;
  return n;
}

// ---------- Geld ----------
export const euro = (c) => (c < 0 ? '−' : '') + Math.floor(Math.abs(c) / 100).toLocaleString('de-DE') + ',' + zwei(Math.abs(c) % 100) + ' €';
/** "3,5" → 350; ungültig → 0 */
export function zuCent(t) {
  const m = /^(\d{0,5})(?:[,.](\d{0,2}))?$/.exec(String(t).trim());
  return m ? Number(m[1] || 0) * 100 + Number((m[2] || '').padEnd(2, '0')) : 0;
}
const STUECKE = [20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
/** Betrag in Scheine und Münzen zerlegen, größte zuerst. */
export function stuecke(cent) {
  const r = [];
  for (const w of STUECKE) while (cent >= w && r.length < 60) { r.push(w); cent -= w; }
  return r;
}
/** Betrag im gewohnten Verhältnis aufteilen. Was beim Runden übrig bleibt, geht ins Sparen. */
export function aufteilen(cent, teile) {
  const summe = TOEPFE.reduce((a, t) => a + (teile[t] || 0), 0);
  const r = { sparen: 0, erlebnisse: 0, spenden: 0, spass: 0 };
  if (!summe) return { ...r, sparen: cent };
  const stufe = cent % 10 ? 1 : 10;
  let rest = cent;
  for (const t of TOEPFE) { r[t] = Math.floor((cent * (teile[t] || 0)) / summe / stufe) * stufe; rest -= r[t]; }
  r.sparen += rest;
  return r;
}

// ---------- Heft ----------
export const leer = () => ({
  app: 'sparheft', v: 1, rev: 0, geaendert: 0, name: '', start: '',
  geld: { cent: 0, takt: 'woche', tag: 1, teile: { sparen: 0, erlebnisse: 0, spenden: 0, spass: 0 } },
  faellig: '', ziele: {}, buchungen: [], wuensche: [], sticker: 6, sterne: 0, ton: true,
  sicherung: { zeit: 0, anzahl: 0, rev: 0 },
});
export const gueltige = (s, topf) => s.buchungen.filter((b) => !b.weg && (!topf || b.topf === topf));
export const stand = (s, topf) => gueltige(s, topf).reduce((a, b) => a + b.cent, 0);
/** Zeilen wie im Papierheft, mit laufendem „Mein Stand", neueste zuerst. */
export function zeilen(s, topf) {
  let st = 0;
  return gueltige(s, topf)
    .sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : a.zeit - b.zeit))
    .map((b) => ({ ...b, stand: (st += b.cent) })).reverse();
}
/** Wie oft muss noch Taschengeld kommen, bis das Ziel erreicht ist? null = nicht absehbar */
export function nochOft(s, topf, istStand = stand(s, topf)) {
  const z = s.ziele[topf], teil = s.geld.teile[topf];
  if (!z) return null;
  if (istStand >= z.cent) return 0;
  return teil ? Math.ceil((z.cent - istStand) / teil) : null;
}
/** Ganze Gruppe (Taschengeld, Umfüllen) oder einzelne Zeile durchstreichen. Gibt false, wenn ein Topf ins Minus käme. */
export function streichen(s, id) {
  const b = s.buchungen.find((x) => x.id === id);
  if (!b) return false;
  const alle = s.buchungen.filter((x) => !x.weg && (x === b || (b.gruppe && x.gruppe === b.gruppe)));
  for (const t of TOEPFE) if (stand(s, t) - alle.filter((x) => x.topf === t).reduce((a, x) => a + x.cent, 0) < 0) return false;
  const jetzt = Date.now();
  alle.forEach((x) => { x.weg = jetzt; });
  const i = s.wuensche.findIndex((w) => w.buchung === id);
  if (i >= 0) {
    const [w] = s.wuensche.splice(i, 1);
    if (!s.ziele[w.topf]) s.ziele[w.topf] = { titel: w.titel, cent: w.ziel, bild: w.bild };
  }
  return true;
}
export function zurueckholen(s, id) {
  const b = s.buchungen.find((x) => x.id === id);
  if (!b || !b.weg) return false;
  const alle = s.buchungen.filter((x) => x === b || (b.gruppe && x.gruppe === b.gruppe && x.weg === b.weg));
  for (const t of TOEPFE) if (stand(s, t) + alle.filter((x) => x.topf === t).reduce((a, x) => a + x.cent, 0) < 0) return false;
  alle.forEach((x) => { delete x.weg; });
  return true;
}

/** Prüft fremde oder gelesene Daten streng. Wirft, wenn es kein heiles Sparheft ist. */
export function pruefen(x) {
  const ganz = Number.isSafeInteger, text = (t) => typeof t === 'string', tag = (t) => text(t) && /^\d{4}-\d\d-\d\d$/.test(t);
  const falsch = () => { throw new Error('Das ist keine heile Sparheft-Sicherung.'); };
  if (!x || x.app !== 'sparheft' || !ganz(x.rev) || !Array.isArray(x.buchungen) || !text(x.name) || !x.geld || !ganz(x.geld.cent)) falsch();
  if (x.v > 1) throw new Error('Diese Sicherung stammt aus einer neueren Version der App.');
  for (const b of x.buchungen) if (!b || !text(b.id) || !TOEPFE.includes(b.topf) || !ganz(b.cent) || !tag(b.datum) || !text(b.text)) falsch();
  if (x.faellig && !tag(x.faellig)) falsch();
  if (!['woche', 'monat'].includes(x.geld.takt) || !ganz(x.geld.tag) || (x.geld.takt === 'woche' ? x.geld.tag < 0 || x.geld.tag > 6 : x.geld.tag < 1 || x.geld.tag > 28)) falsch();
  for (const t of TOEPFE) if (!ganz(x.geld.teile && x.geld.teile[t])) falsch();
  for (const [t, z] of Object.entries(x.ziele || {})) if (z && (!TOEPFE.includes(t) || !text(z.titel) || !ganz(z.cent) || z.cent <= 0)) falsch();
  if (x.wuensche && !Array.isArray(x.wuensche)) falsch();
  for (const w of x.wuensche || []) if (!w || !TOEPFE.includes(w.topf) || !text(w.titel) || !ganz(w.cent) || !tag(w.datum)) falsch();
  const l = leer();
  return { ...l, ...x, ziele: x.ziele || {}, wuensche: x.wuensche || [], sicherung: { ...l.sicherung, ...x.sicherung } };
}

/** Welche Tagesstände bleiben: die letzten 30 und dazu der letzte jedes Monats. */
export function aufzuheben(tage) {
  const s = [...tage].sort();
  return new Set([...s.slice(-30), ...s.filter((t, i) => !s[i + 1] || s[i + 1].slice(0, 7) !== t.slice(0, 7))]);
}
export function sicherungNoetig(s, jetzt = Date.now()) {
  const neu = s.buchungen.length - s.sicherung.anzahl;
  if (!s.name || !s.buchungen.length) return false;
  if (!s.sicherung.zeit) return neu >= 8; // ein Taschengeld sind bis zu 4 Zeilen
  return neu >= 24 || (s.rev > s.sicherung.rev && jetzt - s.sicherung.zeit > 14 * 864e5);
}

// ---------- Speicher ----------
// Jede Änderung liegt doppelt auf dem Gerät: sofort in localStorage und in IndexedDB.
// Beim Start gewinnt der neuere heile Stand und repariert den anderen.
const KEY = 'sparheft.stand';
let verbindung = null;
function db() {
  if (!verbindung) {
    verbindung = new Promise((ok, nein) => {
      const r = indexedDB.open('sparheft', 1);
      const uhr = setTimeout(() => nein(new Error('IndexedDB antwortet nicht')), 5000);
      r.onupgradeneeded = () => ['heft', 'tage', 'bilder'].forEach((n) => r.result.createObjectStore(n));
      r.onsuccess = () => { clearTimeout(uhr); r.result.onclose = () => { verbindung = null; }; r.result.onversionchange = () => { r.result.close(); verbindung = null; }; ok(r.result); };
      r.onerror = () => { clearTimeout(uhr); nein(r.error); };
    });
    verbindung.catch(() => { verbindung = null; });
  }
  return verbindung;
}
// iOS trennt die Verbindung manchmal im Hintergrund: dann einmal neu verbinden.
async function tun(laden, art, fn, nochmal = true) {
  try {
    const d = await db();
    return await new Promise((ok, nein) => {
      const t = d.transaction(laden, art), r = fn(t.objectStore(laden));
      t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => nein(t.error || new Error('Abbruch'));
    });
  } catch (e) {
    verbindung = null;
    if (nochmal) return tun(laden, art, fn, false);
    throw e;
  }
}
export const speicher = { lokal: null, db: null };
export const bilder = new Map();

function lokalLesen() {
  const roh = localStorage.getItem(KEY);
  if (!roh) return null;
  try { return pruefen(JSON.parse(roh)); } catch (e) {
    localStorage.setItem('sparheft.defekt', roh); // nie wegwerfen
    return null;
  }
}
export const lokaleRev = () => { try { return JSON.parse(localStorage.getItem(KEY)).rev || 0; } catch { return 0; } };

/** Gibt das Heft zurück oder null (noch nie benutzt). Wirft, wenn unklar ist, ob Daten da sind. */
export async function laden() {
  let a = null, b = null, fehler = null, spur = false;
  try { spur = localStorage.getItem(KEY) !== null; a = lokalLesen(); speicher.lokal = true; } catch (e) { speicher.lokal = false; fehler = e; }
  try {
    const roh = await tun('heft', 'readonly', (o) => o.get('stand'));
    if (roh) { spur = true; try { b = pruefen(roh); } catch { /* unten: Tagesstand */ } }
    if (!a && !b) {
      for (const t of (await tagesstaende()).reverse()) { spur = true; try { b = pruefen(t.heft); break; } catch { /* nächster */ } }
    }
    speicher.db = true;
  } catch (e) { speicher.db = false; fehler = e; }
  const s = a && b ? (b.rev > a.rev ? b : a) : a || b;
  if (!s) { if (fehler || spur) throw fehler || new Error('Gespeicherte Daten sind nicht lesbar.'); return null; }
  try {
    const k = await tun('bilder', 'readonly', (o) => o.getAllKeys()), v = await tun('bilder', 'readonly', (o) => o.getAll());
    k.forEach((id, i) => bilder.set(id, v[i]));
  } catch { /* Bilder fehlen, Geld ist da */ }
  await schreiben(s);
  return s;
}

/** Schreibt beide Kopien und den Tagesstand. true, wenn mindestens eine sicher liegt. */
export async function schreiben(s) {
  const kopie = JSON.stringify(s);
  try { localStorage.setItem(KEY, kopie); speicher.lokal = true; } catch { speicher.lokal = false; }
  try {
    const o = JSON.parse(kopie);
    await tun('heft', 'readwrite', (l) => l.put(o, 'stand'));
    if (o.name) await tun('tage', 'readwrite', (l) => l.put(o, iso()));
    speicher.db = true;
  } catch { speicher.db = false; }
  return speicher.lokal || speicher.db;
}
export async function tagesstaende() {
  const k = await tun('tage', 'readonly', (o) => o.getAllKeys()), v = await tun('tage', 'readonly', (o) => o.getAll());
  return k.map((tag, i) => ({ tag, heft: v[i] }));
}
export async function aufraeumen() {
  const tage = (await tagesstaende()).map((t) => t.tag), nur = tage.filter((t) => t.length === 10), bleibt = aufzuheben(nur);
  for (const t of nur) if (!bleibt.has(t)) await tun('tage', 'readwrite', (o) => o.delete(t));
}
/** Extra-Kopie, bevor etwas Großes passiert (Wiederherstellen, Neu anfangen). */
export const vorherMerken = (s) => tun('tage', 'readwrite', (o) => o.put(JSON.parse(JSON.stringify(s)), `${iso()} ${new Date().toTimeString().slice(0, 8)}`));

export async function bildSpeichern(id, url) {
  bilder.set(id, url);
  await tun('bilder', 'readwrite', (o) => o.put(url, id));
}

// ---------- Sicherungsdatei ----------
export function sicherungsText(s) {
  const ids = [...Object.values(s.ziele), ...s.wuensche].map((z) => z && z.bild).filter((i) => i && bilder.has(i));
  return JSON.stringify({
    app: 'sparheft-sicherung', erstellt: new Date().toISOString(),
    lesbar: { Name: s.name, ...Object.fromEntries(TOEPFE.map((t) => [t, euro(stand(s, t))])), Zusammen: euro(stand(s)) },
    heft: s, bilder: Object.fromEntries(ids.map((i) => [i, bilder.get(i)])),
  }, null, 1);
}
export function sicherungLesen(text) {
  let x;
  try { x = JSON.parse(text); } catch { throw new Error('Die Datei ist keine Sparheft-Sicherung oder beschädigt.'); }
  if (!x || x.app !== 'sparheft-sicherung') throw new Error('Die Datei ist keine Sparheft-Sicherung.');
  const b = Object.entries(x.bilder || {}).filter(([, u]) => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u));
  return { heft: pruefen(x.heft), bilder: b, erstellt: x.erstellt };
}
