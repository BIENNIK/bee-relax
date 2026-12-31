import * as D from './daten.js';
import { FIGUR, FRAGEN_BRAUCHEN, FRAGEN_TOPF, SPIELE, STICKER, TOPF, WAREN, WOFUER, WOHER, ZIELE } from './inhalte.js';

const { TOEPFE, euro } = D;
const $ = (q) => document.querySelector(q);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const klon = (x) => JSON.parse(JSON.stringify(x));
const zufall = (l) => l[Math.floor(Math.random() * l.length)];
const mischen = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const kurz = (d) => D.ausIso(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric', year: '2-digit' });
const lang = (d) => D.ausIso(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

let S = null; // das Heft
let V = 'start'; // aktuelle Ansicht
let T = 'sparen'; // offener Topf
let F = {}; // Formular der Ansicht
let G = null; // laufendes Spiel
let M = null; // Malfläche
let elternOffen = false, spaeter = false, frisch = 0;

// ---------- Ändern und Speichern ----------
async function sichernLokal() {
  const ok = await D.schreiben(S);
  $('#warnung').hidden = ok;
  $('#warnung').textContent = ok ? '' : 'Achtung: Das iPhone kann gerade nichts speichern. Bitte hol Mama oder Papa.';
}
function aendern(fn) {
  if (D.lokaleRev() > S.rev) { location.reload(); return false; } // in einem anderen Fenster weitergeschrieben
  const vorher = klon(S);
  if (fn(S) === false) { S = vorher; return false; }
  S.rev = vorher.rev + 1; S.geaendert = Date.now();
  sichernLokal();
  return vorher;
}
let uhr;
function melden(text, vorher) {
  const rev = S && S.rev;
  $('#meldung').innerHTML = `<div><span>${esc(text)}</span>${vorher ? '<button>Rückgängig</button>' : ''}</div>`;
  if (vorher) $('#meldung button').onclick = () => {
    $('#meldung').innerHTML = '';
    if (S.rev !== rev) return;
    if (aendern((s) => { const r = s.rev; Object.keys(s).forEach((k) => delete s[k]); Object.assign(s, klon(vorher), { rev: r }); })) { zeigen(); melden('Zurückgenommen'); }
  };
  clearTimeout(uhr); uhr = setTimeout(() => { $('#meldung').innerHTML = ''; }, vorher ? 8000 : 4000);
}

// ---------- Töne ----------
let ac;
function klang(toene = [1320, 1760]) {
  if (S && !S.ton) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    toene.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.08;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.32);
    });
  } catch { /* ohne Ton geht es auch */ }
}
const jubel = () => klang([660, 830, 990, 1320]);
function party() {
  jubel();
  const p = document.createElement('div'); p.className = 'party';
  p.innerHTML = Array.from({ length: 50 }, () => `<i style="left:${Math.random() * 100}%;background:${zufall(['#2196f3', '#87b144', '#e91e63', '#ff8a1f', '#ffc928'])};animation-delay:${Math.random() * 0.8}s"></i>`).join('');
  document.body.append(p); setTimeout(() => p.remove(), 3600);
}

// ---------- Bausteine ----------
const wert = (w) => (w >= 500 ? `${w / 100} €` : w >= 100 ? `${w / 100} €` : `${w} c`);
const muenze = (w, k = '') => `<span class="m ${w >= 500 ? 's' : ''} m${w} ${k}">${wert(w)}</span>`;
const fig = (t) => `<div class="fig">${FIGUR[t]}</div>`;
const kopf = (titel, ziel, klasse = '', mehr = '') => `<header class="kopf ${klasse}"><div class="z"><button class="zurueck" data-a="geh" data-v="${ziel}">Zurück</button></div>${titel ? `<h1>${titel}</h1>` : ''}${mehr}</header>`;
const chips = (liste, feld, akt) => `<div class="chips">${liste.map(([w, n]) => `<button data-a="setze" data-f="${feld}" data-w="${esc(w)}" aria-pressed="${String(w) === String(akt)}">${esc(n)}</button>`).join('')}</div>`;
const tasten = () => `<div class="tasten">${['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].map((k) => `<button data-a="taste" data-w="${k}" ${k === '⌫' ? 'aria-label="Löschen"' : ''}>${k}</button>`).join('')}</div>`;
const anzeige = () => `<p class="anzeige zahl" id="anzeige">${F.t ? esc(F.t) : '<i>0</i>'} €</p>`;
const bild = (z, t) => (z && z.bild && D.bilder.has(z.bild) ? `<img class="bild" src="${D.bilder.get(z.bild)}" alt="">` : `<div class="bild">${FIGUR[t]}</div>`);
const mal = (n) => (n === 1 ? 'noch 1 Mal Taschengeld' : `noch ${n} Mal Taschengeld`);

// ---------- Ansichten ----------
const ANSICHT = {
  installieren: () => `${`<header class="kopf"><div class="z"></div><h1>Zuerst auf den Home-Bildschirm</h1></header>`}
<div class="inhalt"><div style="width:130px;margin:auto">${FIGUR.sparen}</div><p>So bleibt alles sicher gespeichert, was dein Kind einträgt. In Safari selbst kann das iPhone Daten nach einiger Zeit löschen.</p>
<ol class="schritte"><li>Unten in Safari auf <b>Teilen</b> tippen (Quadrat mit Pfeil nach oben, eventuell hinter den drei Punkten).</li><li><b>Zum Home-Bildschirm</b> wählen und <b>Hinzufügen</b> tippen.</li><li>Safari schließen und das <b>Sparheft</b> über das neue Symbol öffnen.</li></ol>
<button class="link" data-a="geh" data-v="hallo">Nur kurz im Browser ausprobieren</button></div>`,

  kaputt: () => `<header class="kopf"><div class="z"></div><h1>Das Heft klemmt gerade</h1></header><div class="inhalt"><p>Die gespeicherten Daten konnten nicht gelesen werden. Es wurde nichts gelöscht. Schließe die App ganz und öffne sie noch einmal.</p>
<button class="knopf" data-a="neuladen">Noch einmal versuchen</button><button class="knopf hell" data-a="dateiwahl">Sicherungsdatei einspielen</button></div>`,

  hallo: () => `<header class="kopf"><div class="z"></div><h1>Mein buntes Sparheft</h1></header><div class="inhalt">
<div class="wahl" style="gap:4px">${TOEPFE.map((t) => `<div style="height:104px">${FIGUR[t]}</div>`).join('')}</div>
<label for="name">Dieses Sparheft gehört:<input class="txt" id="name" data-f="name" maxlength="30" autocomplete="off" placeholder="Dein Vorname" value="${esc(F.name || '')}"></label>
<button class="knopf" data-a="hallo2">Los geht’s</button>
<button class="link" data-a="dateiwahl">Ich habe schon eine Sicherung</button>${F.alt ? '<button class="link" data-a="geh" data-v="staende">Früheren Stand auf diesem iPhone holen</button>' : ''}</div>`,

  geld: () => `${kopf('Mein Taschengeld', F.neu ? 'hallo' : 'eltern')}<div class="inhalt">
<div class="gruppe">Wie oft bekommst du es?${chips([['woche', 'Jede Woche'], ['monat', 'Jeden Monat']], 'takt', F.takt)}</div>
<div class="gruppe">An welchem Tag?${F.takt === 'woche' ? chips([1, 2, 3, 4, 5, 6, 0].map((n) => [n, TAGE[n]]), 'tag', F.tag) : chips([1, 5, 10, 15, 20, 25, 28].map((n) => [n, `am ${n}.`]), 'tag', F.tag)}</div>
<div>${anzeige()}</div>${tasten()}<button class="knopf" data-a="geld2">Weiter</button>
${F.neu ? '<button class="link" data-a="ohneGeld">Ich bekomme kein festes Taschengeld</button>' : ''}</div>`,

  start: () => {
    const offen = D.offeneTermine(S), sich = D.sicherungNoetig(S) && !spaeter, neu = !S.buchungen.length;
    return `<header class="kopf start"><div class="z"><h1>Hallo ${esc(S.name)}!</h1><div style="text-align:right">Zusammen<br><b class="zahl">${euro(D.stand(S))}</b></div></div></header>
${offen ? `<section class="hinweis"><h2>${offen === 1 ? 'Heute gibt es Taschengeld!' : `Taschengeld ist noch ${offen} Mal offen`}</h2>${offen === 1 && S.faellig < D.iso() ? `<p>Es war am ${lang(S.faellig)} dran.</p>` : ''}<button class="knopf" data-a="taschengeld">${euro(S.geld.cent)} verteilen</button><button class="link" data-a="ausfall">Diesmal nicht bekommen</button></section>`
    : sich ? `<section class="hinweis ruhig"><h2>Zeit für eine Sicherung</h2><p>Hol Mama oder Papa, damit nichts verloren geht.</p><div class="paar"><button class="knopf" data-a="sichern">Jetzt sichern</button><button class="link" data-a="spaeter" style="flex:none;padding:0 12px">Später</button></div></section>` : ''}
<div class="felder">${TOEPFE.map((t) => {
    const st = D.stand(S, t), z = S.ziele[t], p = z ? Math.min(1, st / z.cent) : Math.min(0.5, st / 5000);
    return `<button class="feld ${t}" data-a="topf" data-w="${t}"><span class="pegel" style="height:${st ? 8 + p * 84 : 0}%"></span>${fig(t)}<h2>${TOPF[t].name}</h2><span class="zahl">${euro(st)}</span><small>${z ? (st >= z.cent ? `Geschafft: ${esc(z.titel)}` : `noch ${euro(z.cent - st)} für ${esc(z.titel)}`) : 'Was wünschst du dir?'}</small></button>`;
  }).join('')}</div>
<div class="holen"><button class="knopf hell" data-a="bekommen">${neu ? 'Schon Gespartes eintragen' : 'Geld bekommen'}</button></div>`;
  },

  topf: () => {
    const st = D.stand(S, T), z = S.ziele[T], n = D.nochOft(S, T), x = TOPF[T], zl = D.zeilen(S, T), st2 = D.stuecke(st);
    const neuAb = frisch ? D.stuecke(st).length - Math.min(3, st2.length) : 99;
    frisch = 0;
    return `<header class="kopf"><div class="z"><button class="zurueck" data-a="geh" data-v="start">Alle Töpfe</button></div>
<div class="topfkopf">${fig(T)}<div><h1>${x.name}</h1><p>${x.kurz}</p></div></div>
<div class="glas"><div class="deckel"></div><div class="bauch">${st2.length ? st2.map((w, i) => muenze(w, i >= neuAb ? 'neu' : '')).join('') : '<p class="leer">Noch leer. Hier hinein kommt dein Geld.</p>'}</div></div><p class="betrag zahl">${euro(st)}</p></header>
<div class="inhalt"><div class="paar"><button class="knopf" data-a="buchen" data-w="rein">Geld rein</button><button class="knopf hell" data-a="buchen" data-w="raus" ${st ? '' : 'disabled'}>Geld raus</button></div>
${z ? `<button class="zielkarte" data-a="ziel">${bild(z, T)}<span><small>${x.ziel}</small><h2>${esc(z.titel)}</h2><span class="balken" style="display:block"><i style="width:${Math.min(100, (st / z.cent) * 100)}%"></i></span><span>${st >= z.cent ? 'Du hast es geschafft!' : `<b class="zahl">${euro(z.cent - st)}</b> fehlen${n ? `, ${mal(n)}` : ''}`}</span></span></button>
${st >= z.cent ? `<button class="knopf" data-a="erfuellen">${x.fertig}!</button>` : ''}` : `<button class="zielkarte" data-a="ziel">${bild(null, T)}<span><h2>${x.ziel}</h2><span>Tippe hier und male deinen Wunsch.</span></span></button>`}
${zl.length ? `<table><thead><tr><th>Datum</th><th>Wofür?</th><th>+ / −</th><th>Stand</th></tr></thead><tbody>${zl.map((b) => `<tr>${[kurz(b.datum), esc(b.text), `<span class="zahl ${b.cent < 0 ? 'minus' : 'plus'}">${b.cent > 0 ? '+' : ''}${euro(b.cent).slice(0, -2)}</span>`, `<b class="zahl">${euro(b.stand).slice(0, -2)}</b>`].map((c, i) => `<td><button data-a="zeile" data-w="${esc(b.id)}" ${i ? 'tabindex="-1"' : ''}>${c}</button></td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
${st ? '<button class="link" data-a="buchen" data-w="um">In einen anderen Topf umfüllen</button>' : ''}<p class="spruch">${x.spruch}</p></div>`;
  },

  buchen: () => {
    const raus = F.art !== 'rein', liste = raus ? WOFUER[T] : WOHER.filter((w) => w !== 'Taschengeld');
    return `${kopf(F.id ? 'Eintrag ändern' : { rein: `In ${TOPF[T].name} hinein`, raus: F.wunsch ? TOPF[T].fertig : `Aus ${TOPF[T].name} heraus`, um: 'Umfüllen' }[F.art], 'topf')}<div class="inhalt">
<div>${anzeige()}<p class="klein" style="text-align:center">${raus ? `Im Topf: ${euro(D.stand(S, T))}` : ''}</p></div>${tasten()}<div class="folge" id="folge">${folge()}</div>
${F.art === 'um' ? `<div class="gruppe">In welchen Topf?${chips(TOEPFE.filter((t) => t !== T).map((t) => [t, TOPF[t].name]), 'nach', F.nach)}</div>`
    : `<label for="text">${raus ? 'Wofür?' : 'Woher?'}<input class="txt" id="text" data-f="text" maxlength="60" autocomplete="off" value="${esc(F.text)}"></label>${chips(liste.map((w) => [w, w]), 'text', F.text)}
<label for="datum">Wann?<input class="txt" id="datum" type="date" data-f="datum" max="${D.iso()}" value="${F.datum}"></label>`}
<button class="knopf" data-a="buchen2">${F.id ? 'Ändern' : raus ? (F.art === 'um' ? 'Umfüllen' : 'Ja, ausgeben') : 'Hineinlegen'}</button>
${F.id ? '<button class="link" data-a="weg">Eintrag löschen</button>' : ''}</div>`;
  },

  zeile: () => {
    const b = S.buchungen.find((x) => x.id === F.id), g = S.buchungen.filter((x) => !x.weg && x.gruppe === b.gruppe);
    return `${kopf(esc(b.text), 'topf')}<div class="inhalt"><p>${lang(b.datum)}</p>${g.map((x) => `<div class="reihe"><span>${TOPF[x.topf].name}</span><b class="zahl">${euro(x.cent)}</b></div>`).join('')}<p class="klein">Diese Einträge gehören zusammen. Beim Löschen verschwinden alle.</p><button class="knopf hell" data-a="weg">Löschen</button></div>`;
  },

  bekommen: () => `${kopf('Geld bekommen', 'start')}<div class="inhalt"><div>${anzeige()}</div>${tasten()}<label for="text">Woher?<input class="txt" id="text" data-f="text" maxlength="60" autocomplete="off" value="${esc(F.text)}"></label>${chips(WOHER.map((w) => [w, w]), 'text', F.text)}<button class="knopf" data-a="bekommen2">Auf die Töpfe verteilen</button></div>`,

  verteilen: () => {
    const rest = F.cent - TOEPFE.reduce((a, t) => a + F.teile[t], 0), w = passend(rest);
    const werte = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1].filter((x) => x <= rest && (x >= 10 || rest % 10));
    return `${kopf(rest ? `Noch ${euro(rest)} verteilen` : 'Alles verteilt!', F.plan ? 'geld' : F.geplant ? 'start' : 'bekommen', '', `<p>${F.plan ? 'So teilst du dein Taschengeld jedes Mal auf.' : 'Wähle eine Münze und tippe auf einen Topf.'}</p>${rest ? `<div class="beutel">${werte.map((x) => `<button data-a="waehle" data-w="${x}" aria-pressed="${x === w}">${muenze(x)}</button>`).join('')}</div>` : ''}`)}
<div class="inhalt" style="padding-top:20px"><div class="schalen">${TOEPFE.map((t) => `<div class="schale ${t}"><button class="rein" data-a="hinein" data-w="${t}">${fig(t)}<b>${TOPF[t].name}</b><span class="zahl">${euro(F.teile[t])}</span></button><button class="raus" data-a="heraus" data-w="${t}" style="visibility:${F.teile[t] ? 'visible' : 'hidden'}" aria-label="${TOPF[t].name} leeren">leeren</button></div>`).join('')}</div>
${rest === F.cent && !F.plan && S.geld.cent ? '<button class="knopf hell" data-a="wieimmer">So wie immer</button>' : ''}${rest && F.plan && rest === F.cent ? '<button class="knopf hell" data-a="gleich">Gleich verteilen</button>' : ''}
<button class="knopf" data-a="verteilen2" ${rest ? 'disabled' : ''}>${F.plan ? 'So teile ich auf' : 'In die Töpfe legen'}</button></div>`;
  },

  ziel: () => `${kopf(TOPF[T].ziel, 'topf')}<div class="inhalt">
<label for="titel">Wie heißt es?<input class="txt" id="titel" data-f="titel" maxlength="40" autocomplete="off" placeholder="${TOPF[T].beispiel}" value="${esc(F.titel)}"></label>
<label for="kosten">Wie viel Geld brauchst du? (€)<input class="txt" id="kosten" data-f="t" inputmode="decimal" maxlength="8" autocomplete="off" placeholder="0,00" value="${esc(F.t)}"></label>
<div class="gruppe">Male ein Bild davon<canvas id="malen" width="640" height="480"></canvas>
<div class="farben" id="farben">${['#33210a', '#e53935', '#ff8a1f', '#ffc928', '#6ba52e', '#2196f3', '#8e5bd0', '#e91e63', '#a0633a', '#ffffff'].map((c, i) => `<button class="f" data-a="farbe" data-w="${c}" aria-pressed="${!i}" aria-label="Farbe ${i + 1}" style="background:${c}"></button>`).join('')}</div>
<div class="farben" id="stickers">${STICKER.slice(0, S.sticker).map((s) => `<button data-a="sticker" data-w="${s}" aria-pressed="false">${s}</button>`).join('')}</div>
<div class="chips"><button data-a="malzurueck">Zurücknehmen</button><button data-a="malleer">Neues Blatt</button><button data-a="fotowahl">Foto nehmen</button></div></div>
<button class="knopf" data-a="ziel2">Speichern</button>${S.ziele[T] ? '<button class="link" data-a="zielweg">Wunsch löschen</button>' : ''}</div>`,

  lernen: () => `<header class="kopf"><div class="z"></div><h1>Spielen und lernen</h1><p>Jede geschaffte Runde bringt einen neuen Sticker für deine Wunschbilder.</p></header><div class="inhalt"><div class="liste">${Object.entries(SPIELE).map(([k, s], i) => `<button class="karte ${TOEPFE[(i + 1) % 4]}" data-a="spiel" data-w="${k}">${fig(TOEPFE[(i + 1) % 4])}<span><h2>${s.name}</h2>${s.text}</span></button>`).join('')}</div>
<h2>Meine Sticker: ${Math.min(S.sticker, STICKER.length)} von ${STICKER.length}</h2><div class="stickerheft">${STICKER.map((s, i) => (i < S.sticker ? `<span>${s}</span>` : '<span class="zu">?</span>')).join('')}</div></div>`,

  spiel: () => {
    const f = G.frage, a = G.antwort;
    let mitte = '';
    if (G.nr >= 5) mitte = `<p class="frage">${G.richtig} von 5 gleich richtig!</p>${G.neu ? `<p style="font-size:96px;line-height:1;text-align:center">${G.neu}</p><p style="text-align:center">Dieser Sticker gehört jetzt dir. Du kannst ihn auf deine Wunschbilder kleben.</p>` : '<p style="text-align:center">Du hast schon alle Sticker gesammelt!</p>'}<button class="knopf" data-a="spiel" data-w="${G.art}">Noch eine Runde</button><button class="link" data-a="geh" data-v="lernen">Fertig</button>`;
    else if (G.art === 'zahlen') {
      const s = G.gelegt.reduce((x, y) => x + y, 0);
      mitte = `<p class="frage">${esc(f.name)}<br><span class="zahl">${euro(f.cent)}</span></p><div class="lege">${G.gelegt.length ? G.gelegt.map((w, i) => `<button data-a="nimm" data-w="${i}" ${a ? 'disabled style="opacity:1"' : ''}>${muenze(w)}</button>`).join('') : 'Tippe unten auf deine Münzen.'}</div>
<p style="text-align:center">Gelegt: <b class="zahl">${euro(s)}</b></p>${a ? '' : `<div class="lege" style="background:#fff;min-height:0;padding:0">${[200, 100, 50, 20, 10].map((w) => `<button data-a="lege" data-w="${w}">${muenze(w)}</button>`).join('')}</div><button class="knopf" data-a="bezahlen" ${s ? '' : 'disabled'}>Bezahlen</button>`}`;
    } else mitte = `<p class="frage">${esc(f.text)}</p>${a ? '' : `<div class="wahl">${f.wahl.map(([w, n, t]) => `<button class="${t || ''}" data-a="antwort" data-w="${w}">${t ? fig(t) : ''}${n}</button>`).join('')}</div>`}`;
    return `${kopf('', 'lernen', '', `<h2>${SPIELE[G.art].name}</h2><div class="punkte" style="margin-top:8px" aria-label="Aufgabe ${Math.min(5, G.nr + 1)} von 5">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < G.nr ? 'ja' : ''}"></i>`).join('')}</div>`)}<div class="inhalt">${mitte}${a && G.nr < 5 ? `<div class="antwort"><h2>${a.ok ? 'Richtig!' : 'Nicht ganz.'}</h2><p>${esc(a.text)}</p><button class="knopf" data-a="weiter">Weiter</button></div>` : ''}</div>`;
  },

  schatz: () => `<header class="kopf"><div class="z"></div><h1>Meine Schatzkiste</h1><p>Hier sammelst du alles, was du dir selbst zusammengespart hast.</p></header><div class="inhalt">${S.wuensche.length ? `<div class="schatz">${[...S.wuensche].reverse().map((w) => `<div class="${w.topf}">${bild(w, w.topf)}<h3 style="margin-top:8px">${esc(w.titel)}</h3><b class="zahl">${euro(w.cent)}</b><br><small>${TOPF[w.topf].fertig} am ${kurz(w.datum)}</small></div>`).join('')}</div>` : `<div style="width:170px;margin:16px auto 0">${FIGUR.spass}</div><p style="text-align:center">Noch ist die Kiste leer. Sobald du ein Ziel erreichst und dir den Wunsch erfüllst, landet dein Bild hier.</p>`}</div>`,

  tor: () => `<header class="kopf"><div class="z"></div><h1>Nur für Eltern</h1></header><div class="inhalt"><p class="frage" style="padding:0">Wie viel ist ${F.a} × ${F.b}?</p><label for="loes">Ergebnis<input class="txt" id="loes" data-f="t" inputmode="numeric" autocomplete="off" maxlength="4"></label><button class="knopf" data-a="tor2">Weiter</button></div>`,

  eltern: () => {
    const s = S.sicherung, neu = S.rev - s.rev, weg = S.buchungen.filter((b) => b.weg);
    return `<header class="kopf"><div class="z"></div><h1>Für Eltern</h1></header><div class="inhalt">
<section class="block"><h2>Sicherung</h2><p>${s.zeit ? `Letzte Sicherung: <b>${new Date(s.zeit).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}</b>${neu > 0 ? '. Seitdem hat sich etwas geändert.' : '. Alles ist gesichert.'}` : '<b>Noch nie gesichert.</b>'}</p>
<button class="knopf" data-a="sichern">Jetzt sichern</button><p class="klein">Wähle „In Dateien sichern“ und dort iCloud Drive, oder schicke dir die Datei selbst. Damit lässt sich alles auf jedem iPhone wiederherstellen.</p>
<button class="knopf hell" data-a="dateiwahl">Sicherung einspielen</button><button class="link" data-a="geh" data-v="staende">Frühere Tagesstände ansehen</button>
<p class="klein">Speicher 1: ${D.speicher.lokal ? 'in Ordnung' : 'Problem'} · Speicher 2: ${D.speicher.db ? 'in Ordnung' : 'Problem'}${standalone || !iphone ? '' : '<br><b>Die App läuft gerade in Safari. Bitte über das Symbol auf dem Home-Bildschirm öffnen.</b>'}<br>Bitte das App-Symbol nicht löschen: Damit löscht das iPhone auch die Daten. Vorher immer sichern.</p></section>
<section class="block"><h2>Taschengeld</h2><div class="reihe"><span>${S.geld.cent ? `${euro(S.geld.cent)} ${S.geld.takt === 'woche' ? `jeden ${TAGE[S.geld.tag]}` : `am ${S.geld.tag}. im Monat`}` : 'Kein festes Taschengeld'}</span><button class="link" data-a="geldAendern">Ändern</button></div></section>
<section class="block"><h2>Name und Ton</h2><label for="name2">Name<input class="txt" id="name2" data-f="name" maxlength="30" autocomplete="off" value="${esc(S.name)}"></label><button class="knopf hell" data-a="nameAendern">Namen speichern</button><div class="reihe"><span>Töne</span><button class="link" data-a="ton">${S.ton ? 'Ausschalten' : 'Einschalten'}</button></div></section>
<section class="block"><h2>Gelöschte Einträge</h2>${weg.length ? weg.sort((a, b) => b.weg - a.weg).slice(0, 50).map((b) => `<div class="reihe"><span>${kurz(b.datum)}, ${TOPF[b.topf].name}: ${esc(b.text)} <b class="zahl">${euro(b.cent)}</b></span><button class="link" data-a="hol" data-w="${esc(b.id)}">Zurückholen</button></div>`).join('') : '<p>Keine.</p>'}</section>
<section class="block"><button class="link" data-a="neuAnfangen">Heft leeren und neu anfangen</button></section></div>`;
  },

  staende: () => `${kopf('Frühere Tagesstände', S && S.name ? 'eltern' : 'hallo')}<div class="inhalt"><p>Die App merkt sich jeden Tag, an dem sich etwas ändert: die letzten 30 und dazu einen je Monat.</p>${(F.liste || []).map((t, i) => `<div class="reihe"><span><b>${lang(t.tag.slice(0, 10))}${esc(t.tag.slice(10, 16))}</b><br>${esc(t.heft.name)}, ${D.gueltige(t.heft).length} Einträge, <span class="zahl">${euro(D.stand(t.heft))}</span></span><button class="link" data-a="standHolen" data-w="${i}">Holen</button></div>`).join('') || '<p>Noch keine.</p>'}</div>`,
};
const passend = (rest) => (F.wahl <= rest ? F.wahl : [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1].find((x) => x <= rest) || 0);

/** Was passiert, wenn …? Hier lernt das Kind den Zusammenhang zwischen Ausgeben und Ziel. */
function folge() {
  const c = D.zuCent(F.t), alt = F.id ? S.buchungen.find((b) => b.id === F.id).cent : 0, st = D.stand(S, T), z = S.ziele[T];
  if (!c) return 'Tippe ein, wie viel Geld es ist.';
  const neu = st - alt + (F.art === 'rein' ? c : -c);
  if (neu < 0) return `So viel ist nicht im Topf. Es fehlen <b>${euro(-neu)}</b>. ${F.art === 'raus' ? 'Du kannst weiter sparen oder etwas Günstigeres suchen.' : ''}`;
  let t = `Danach sind <b>${euro(neu)}</b> im Topf.`;
  if (z && !F.wunsch && !F.id) {
    const a = D.nochOft(S, T), b = D.nochOft(S, T, neu);
    if (neu >= z.cent) t += ` Das reicht für dein Ziel: ${esc(z.titel)}!`;
    else if (F.art !== 'rein' && a !== null && b > a) t += ` Auf „${esc(z.titel)}“ wartest du dann ${b - a} Mal Taschengeld länger.`;
    else t += ` Bis „${esc(z.titel)}“ fehlen dann noch <b>${euro(z.cent - neu)}</b>.`;
  }
  return t;
}

const LEISTE = [['start', 'Töpfe', '<path d="M6 9h12M7 9c-3 3-3 11 1 12h8c4-1 4-9 1-12M7 5h10v4H7z"/>'], ['lernen', 'Spielen', '<path d="M12 3l2.600 5.700 6.200.7-4.600 4.200 1.300 6.100L12 16.600 6.500 19.700l1.300-6.100L3.200 9.400l6.200-.7z"/>'], ['schatz', 'Schatzkiste', '<path d="M4 11V9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M3 11h18v9H3zM10 11v4h4v-4"/>'], ['eltern', 'Eltern', '<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-5 3-7 7-7s7 2 7 7M16 4a4 4 0 0 1 0 7M18 14c3 1 4 3 4 7"/>']];
let letzte = '';
function zeigen(v = V) {
  V = v;
  const app = $('#app'), leiste = S && S.name && ['start', 'topf', 'lernen', 'schatz', 'eltern', 'tor'].includes(V);
  app.innerHTML = ANSICHT[V]();
  app.className = `${leiste ? 'mitleiste' : ''} ${['topf', 'buchen', 'ziel', 'zeile'].includes(V) ? T : ''}`;
  $('#leiste').hidden = !leiste;
  const wo = V === 'topf' ? 'start' : V === 'tor' ? 'eltern' : V;
  $('#leiste').innerHTML = LEISTE.map(([k, n, p]) => `<button data-a="geh" data-v="${k}" ${k === wo ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>${n}</button>`).join('');
  if (letzte !== V) { scrollTo(0, 0); $('#meldung').innerHTML = ''; document.querySelectorAll('.party').forEach((p) => p.remove()); }
  letzte = V;
  if (V === 'ziel') malenStart();
}

// ---------- Aktionen ----------
const formGeld = (neu) => { F = { ...F, neu, takt: S.geld.takt, tag: S.geld.tag, t: S.geld.cent ? euro(S.geld.cent).slice(0, -2).replace('.', '') : '' }; zeigen('geld'); };
const betragText = (c) => euro(c).slice(0, -2).replace(/\./g, '').replace(/,00$/, '');
const A = {
  async geh({ v }) {
    if (V === 'ziel' && M && M.neu && !confirm('Dein Bild ist noch nicht gespeichert. Wirklich zurück?')) return;
    if (v === 'eltern' && !elternOffen) { F = { a: 6 + Math.floor(Math.random() * 4), b: 12 + Math.floor(Math.random() * 7) }; return zeigen('tor'); }
    if (['start', 'lernen', 'schatz'].includes(v)) elternOffen = false;
    if (v === 'eltern') F = { name: S.name };
    if (v === 'staende') F = { ...F, liste: (await D.tagesstaende().catch(() => [])).filter((t) => t.heft && t.heft.name).reverse() };
    zeigen(v);
  },
  neuladen: () => location.reload(),
  setze({ f, w }, el) {
    F[f] = f === 'tag' ? Number(w) : w;
    if (f === 'takt') { F.tag = 1; return zeigen(); }
    el.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === el));
    if (f === 'text') $('#text').value = w;
  },
  taste({ w }) {
    const t = F.t || '';
    if (w === '⌫') F.t = t.slice(0, -1);
    else if (w === ',') { if (!t.includes(',')) F.t = (t || '0') + ','; }
    else if (!/,\d\d$/.test(t) && (t.includes(',') || t.length < 4)) F.t = t === '0' ? w : t + w;
    $('#anzeige').innerHTML = `${F.t ? esc(F.t) : '<i>0</i>'} €`;
    if ($('#folge')) $('#folge').innerHTML = folge();
  },
  // Einrichten
  hallo2() { const n = (F.name || '').trim(); if (!n) return melden('Schreib zuerst deinen Namen hinein.'); F.name = n; formGeld(true); },
  geld2() { const c = D.zuCent(F.t); if (!c) return melden('Tippe ein, wie viel Taschengeld es ist.'); F = { ...F, plan: true, cent: c, wahl: 100, teile: c === S.geld.cent ? { ...S.geld.teile } : { sparen: 0, erlebnisse: 0, spenden: 0, spass: 0 } }; zeigen('verteilen'); },
  ohneGeld() { F.cent = 0; F.teile = { sparen: 0, erlebnisse: 0, spenden: 0, spass: 0 }; planSpeichern(); },
  gleich() { F.teile = D.aufteilen(F.cent, { sparen: 1, erlebnisse: 1, spenden: 1, spass: 1 }); klang(); zeigen(); },
  geldAendern() { formGeld(false); },
  // Verteilen
  waehle({ w }) { F.wahl = Number(w); zeigen(); },
  hinein({ w }) {
    const rest = F.cent - TOEPFE.reduce((a, t) => a + F.teile[t], 0), m = passend(rest);
    if (!m) return melden('Es ist schon alles verteilt.');
    F.teile[w] += m; klang(); zeigen();
  },
  heraus({ w }) { F.teile[w] = 0; zeigen(); },
  wieimmer() { F.teile = D.aufteilen(F.cent, S.geld.teile); klang(); zeigen(); },
  taschengeld() { F = { cent: S.geld.cent, text: 'Taschengeld', geplant: true, wahl: 100, datum: S.faellig, teile: { ...S.geld.teile } }; zeigen('verteilen'); },
  ausfall() { const v = aendern((s) => { s.faellig = D.naechsteFaelligkeit(s.geld.takt, s.faellig); }); if (v) { zeigen(); melden('Übersprungen', v); } },
  bekommen() { F = { t: '', text: S.buchungen.length ? 'Geschenk' : 'Schon gespart' }; zeigen('bekommen'); },
  bekommen2() { const c = D.zuCent(F.t); if (!c) return melden('Tippe ein, wie viel Geld es ist.'); F = { ...F, cent: c, wahl: 100, datum: D.iso(), teile: { sparen: 0, erlebnisse: 0, spenden: 0, spass: 0 } }; zeigen('verteilen'); },
  verteilen2() {
    if (F.plan) return planSpeichern();
    const g = id(), text = (F.text || '').trim() || 'Geld bekommen';
    const v = aendern((s) => {
      for (const t of TOEPFE) if (F.teile[t]) s.buchungen.push({ id: id(), topf: t, cent: F.teile[t], text, datum: F.datum, zeit: Date.now(), gruppe: g });
      // Auch von Hand eingetragenes Taschengeld zählt, wenn es (fast) dran war.
      if (s.faellig && (F.geplant || (text === 'Taschengeld' && D.tageZwischen(D.iso(), s.faellig) <= 3))) s.faellig = D.naechsteFaelligkeit(s.geld.takt, s.faellig);
    });
    if (!v) return;
    const geschafft = TOEPFE.some((t) => S.ziele[t] && D.stand(S, t) >= S.ziele[t].cent && D.stand(v, t) < S.ziele[t].cent);
    zeigen('start'); if (geschafft) party(); else jubel(); melden(geschafft ? 'Du hast ein Ziel erreicht!' : `${euro(F.cent)} liegen jetzt in deinen Töpfen`, v);
  },
  // Topf
  topf({ w }) { T = w; zeigen('topf'); },
  buchen({ w }) { F = { art: w, t: '', text: '', datum: D.iso(), nach: TOEPFE.find((t) => t !== T) }; zeigen('buchen'); },
  erfuellen() { const z = S.ziele[T]; F = { art: 'raus', wunsch: true, t: betragText(z.cent), text: z.titel, datum: D.iso() }; zeigen('buchen'); },
  zeile({ w }) {
    const b = S.buchungen.find((x) => x.id === w);
    if (b.gruppe) { F = { id: w }; return zeigen('zeile'); }
    F = { id: w, art: b.cent > 0 ? 'rein' : 'raus', t: betragText(Math.abs(b.cent)), text: b.text, datum: b.datum }; zeigen('buchen');
  },
  buchen2() {
    const c = D.zuCent(F.t), text = (F.text || '').trim(), raus = F.art !== 'rein';
    if (!c) return melden('Tippe ein, wie viel Geld es ist.');
    if (F.art !== 'um' && !text) return melden(raus ? 'Schreib dazu, wofür das Geld ist.' : 'Schreib dazu, woher das Geld kommt.');
    const datum = /^\d{4}-\d\d-\d\d$/.test(F.datum) && F.datum <= D.iso() ? F.datum : D.iso(), topf = T;
    let minus = false;
    const v = aendern((s) => {
      const zeit = Date.now();
      if (F.id) { const b = s.buchungen.find((x) => x.id === F.id); Object.assign(b, { cent: raus ? -c : c, text, datum }); const w = s.wuensche.find((x) => x.buchung === F.id); if (w) { w.cent = c; w.datum = datum; } }
      else if (F.art === 'um') { const g = id(); s.buchungen.push({ id: id(), topf, cent: -c, text: `Umgefüllt zu ${TOPF[F.nach].name}`, datum, zeit, gruppe: g }, { id: id(), topf: F.nach, cent: c, text: `Umgefüllt aus ${TOPF[topf].name}`, datum, zeit, gruppe: g }); }
      else {
        const b = { id: id(), topf, cent: raus ? -c : c, text, datum, zeit }; s.buchungen.push(b);
        if (F.wunsch) { const z = s.ziele[topf]; s.wuensche.push({ topf, titel: z.titel, cent: c, ziel: z.cent, bild: z.bild, datum, buchung: b.id }); delete s.ziele[topf]; }
      }
      minus = D.stand(s, topf) < 0;
      return !minus;
    });
    if (!v) return minus && melden('So viel Geld ist nicht im Topf.');
    const z = S.ziele[topf], da = z && D.stand(S, topf) >= z.cent && D.stand(v, topf) < z.cent;
    if (F.wunsch) { zeigen('schatz'); party(); return melden('Den Wunsch hast du dir selbst erfüllt!', v); }
    frisch = raus ? 0 : 1; zeigen('topf'); if (da) party(); else klang(raus ? [880, 660] : undefined);
    melden(da ? 'Du hast dein Ziel erreicht!' : F.id ? 'Geändert' : raus ? `${euro(c)} herausgenommen` : `${euro(c)} hineingelegt`, v);
  },
  weg() { const v = aendern((s) => D.streichen(s, F.id)); if (!v) return melden('Das geht nicht: Ein Topf wäre dann im Minus.'); zeigen('topf'); melden('Eintrag gelöscht', v); },
  // Ziel und Malen
  ziel() { const z = S.ziele[T]; F = { titel: z ? z.titel : '', t: z ? betragText(z.cent) : '' }; zeigen('ziel'); },
  farbe({ w }, el) { M.farbe = w; M.sticker = null; malWahl(el); },
  sticker({ w }, el) { M.sticker = w; malWahl(el); },
  malzurueck() { if (M.alt.length) M.c.putImageData(M.alt.pop(), 0, 0); },
  malleer() { malMerken(); M.c.fillStyle = '#fff'; M.c.fillRect(0, 0, 640, 480); },
  fotowahl() { $('#foto').value = ''; $('#foto').click(); },
  async ziel2() {
    const titel = (F.titel || '').trim(), cent = D.zuCent(F.t), alt = S.ziele[T];
    if (!titel) return melden('Schreib auf, was du dir wünschst.');
    if (!cent) return melden('Schreib auf, wie viel es kostet, zum Beispiel 12,50.');
    let b = alt ? alt.bild : null;
    if (M.neu) { b = id(); try { await D.bildSpeichern(b, M.el.toDataURL('image/jpeg', 0.82)); } catch { return melden('Das Bild konnte nicht gespeichert werden. Versuch es noch einmal.'); } }
    if (aendern((s) => { s.ziele[T] = { titel, cent, bild: b }; })) { M = null; zeigen('topf'); klang(); melden('Dein Ziel steht!'); }
  },
  zielweg() { const v = aendern((s) => { delete s.ziele[T]; }); if (v) { M = null; zeigen('topf'); melden('Wunsch gelöscht. Dein Geld bleibt im Topf.', v); } },
  // Spielen
  spiel({ w }) { G = { art: w, nr: 0, richtig: 0, vorrat: aufgaben(w) }; frage(); zeigen('spiel'); },
  antwort({ w }) { const f = G.frage; antworten(f.gut.includes(w), f.gut.includes(w) ? f.weil : f.sonst || f.weil); },
  lege({ w }) { if (G.gelegt.length < 14) G.gelegt.push(Number(w)); klang([1500]); zeigen(); },
  nimm({ w }) { G.gelegt.splice(Number(w), 1); zeigen(); },
  bezahlen() {
    const d = G.gelegt.reduce((a, b) => a + b, 0) - G.frage.cent;
    if (d) { G.fehler = true; klang([330, 260]); return melden(d > 0 ? `Das sind ${euro(d)} zu viel. Nimm etwas weg.` : `Es fehlen noch ${euro(-d)}.`); }
    antworten(!G.fehler, G.fehler ? 'Jetzt stimmt der Preis genau.' : 'Genau passend bezahlt.', true);
  },
  weiter() {
    G.nr++; G.antwort = null;
    if (G.nr < 5) frage();
    else { G.neu = STICKER[S.sticker]; aendern((s) => { s.sterne++; if (s.sticker < STICKER.length) s.sticker++; }); party(); }
    zeigen(); scrollTo(0, 0);
  },
  // Eltern
  tor2() { if (Number(F.t) !== F.a * F.b) { $('#loes').value = ''; F.t = ''; return melden('Das stimmt nicht.'); } elternOffen = true; A.geh({ v: 'eltern' }); },
  nameAendern() { const n = (F.name || '').trim(); if (n && aendern((s) => { s.name = n; })) { zeigen(); melden('Name gespeichert'); } },
  ton() { if (aendern((s) => { s.ton = !s.ton; })) { zeigen(); klang(); } },
  hol({ w }) { const v = aendern((s) => D.zurueckholen(s, w)); if (!v) return melden('Das geht nicht: Ein Topf wäre dann im Minus.'); zeigen(); melden('Eintrag ist wieder da', v); },
  spaeter() { spaeter = true; zeigen(); },
  sichern,
  dateiwahl() { $('#datei').value = ''; $('#datei').click(); },
  standHolen({ w }) { let h; try { h = D.pruefen(F.liste[w].heft); } catch (e) { return melden(e.message); } einspielen(h, []); },
  async neuAnfangen() {
    if (!confirm('Wirklich alle Töpfe, Ziele und Einträge leeren? Der heutige Stand bleibt unter „Frühere Tagesstände“ erhalten.')) return;
    try { await D.vorherMerken(S); } catch { return melden('Der Stand konnte nicht gemerkt werden. Es wurde nichts geleert.'); }
    if (aendern((s) => { const r = s.rev; Object.keys(s).forEach((k) => delete s[k]); Object.assign(s, D.leer(), { rev: r }); })) { elternOffen = false; F = { alt: true }; zeigen('hallo'); }
  },
};
function planSpeichern() {
  const neu = F.neu;
  const ok = aendern((s) => {
    if (neu) { s.name = F.name; s.start = D.iso(); }
    const gleich = s.faellig && s.geld.takt === F.takt && s.geld.tag === F.tag;
    s.geld = { cent: F.cent, takt: F.takt, tag: F.tag, teile: { ...F.teile } };
    if (!F.cent) s.faellig = ''; else if (!gleich) s.faellig = D.ersteFaelligkeit(F.takt, F.tag);
  });
  if (!ok) return;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (neu) { zeigen('start'); party(); } else { F = { name: S.name }; zeigen('eltern'); melden('Taschengeld gespeichert'); }
}

// ---------- Spiele ----------
const NAMEN = (t) => ({ w: t, n: TOPF[t].name });
function aufgaben(art) {
  if (art === 'topf') return mischen(FRAGEN_TOPF).map(([text, gut, weil]) => ({ text, gut, weil, sonst: `Besser passt ${gut.map((t) => NAMEN(t).n).join(' oder ')}. ${weil}`, wahl: TOEPFE.map((t) => [t, TOPF[t].name, t]) }));
  if (art === 'brauchen') return mischen(FRAGEN_BRAUCHEN).map(([text, g, weil]) => ({ text, gut: [g], weil, wahl: [['b', 'Brauche ich', 'sparen'], ['w', 'Wünsche ich mir', 'spass']] }));
  if (art === 'zahlen') return mischen(WAREN).slice(0, 5).sort((a, b) => a[1] - b[1]).map(([name, cent]) => ({ name, cent }));
  return mischen(ZIELE).slice(0, 5).map(([name, preise]) => {
    const p = zufall(preise), je = zufall([2, 3, 4, 5]), n = Math.ceil(p / je), wahl = mischen([n, n + 1 + Math.floor(Math.random() * 2), n > 3 ? n - 2 : n + 4]);
    return { text: `${name}: ${p} €. Du sparst jede Woche ${je} €. Wie viele Wochen brauchst du?`, gut: [String(n)], weil: `${n} Wochen mal ${je} € sind ${n * je} €. ${n * je > p ? `Das reicht, und ${n * je - p} € bleiben übrig.` : 'Das passt genau.'}`, wahl: wahl.map((x) => [String(x), `${x} Wochen`]) };
  });
}
function frage() { G.frage = G.vorrat[G.nr]; G.antwort = null; G.gelegt = []; G.fehler = false; }
function antworten(ok, text, immerOk) { if (ok) G.richtig++; G.antwort = { ok: ok || immerOk, text }; if (ok || immerOk) jubel(); else klang([330, 260]); zeigen(); }

// ---------- Malen ----------
function malenStart() {
  const el = $('#malen'), c = el.getContext('2d', { willReadFrequently: true }), z = S.ziele[T];
  M = { el, c, farbe: '#33210a', sticker: null, alt: [], neu: false };
  const m = M;
  c.fillStyle = '#fff'; c.fillRect(0, 0, 640, 480); c.lineCap = c.lineJoin = 'round';
  if (z && z.bild && D.bilder.has(z.bild)) { const i = new Image(); i.onload = () => { if (!m.neu) c.drawImage(i, 0, 0, 640, 480); }; i.src = D.bilder.get(z.bild); }
  const ort = (e) => { const r = el.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 640, ((e.clientY - r.top) / r.height) * 480]; };
  let von = null;
  el.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    e.preventDefault(); malMerken(); const [x, y] = ort(e);
    if (m.sticker) { c.font = '96px "Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(m.sticker, x, y); return klang([1500]); }
    try { el.setPointerCapture(e.pointerId); } catch { /* egal */ }
    von = [x, y]; strich(m, von, [x + 0.1, y]);
  };
  el.onpointermove = (e) => { if (!von || !e.isPrimary) return; const b = ort(e); strich(m, von, b); von = b; };
  el.onpointerup = el.onpointercancel = () => { von = null; };
}
function strich(m, a, b) { const c = m.c; c.strokeStyle = m.farbe; c.lineWidth = m.farbe === '#ffffff' ? 36 : 13; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
function malMerken() { M.neu = true; M.alt.push(M.c.getImageData(0, 0, 640, 480)); if (M.alt.length > 12) M.alt.shift(); }
function malWahl(el) { document.querySelectorAll('.farben button').forEach((b) => b.setAttribute('aria-pressed', b === el)); }
$('#foto').onchange = (e) => {
  const d = e.target.files[0]; if (!d || !M) return;
  const u = URL.createObjectURL(d), i = new Image();
  i.onload = () => { malMerken(); const f = Math.max(640 / i.width, 480 / i.height); M.c.drawImage(i, (640 - i.width * f) / 2, (480 - i.height * f) / 2, i.width * f, i.height * f); URL.revokeObjectURL(u); };
  i.onerror = () => { URL.revokeObjectURL(u); melden('Dieses Foto lässt sich nicht öffnen.'); };
  i.src = u;
};

// ---------- Sicherung ----------
async function sichern() {
  const rev = S.rev, anzahl = S.buchungen.length, text = D.sicherungsText(S), name = `sparheft-sicherung-${D.iso()}.json`;
  const datei = new File([text], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [datei] })) await navigator.share({ files: [datei] });
    else throw new Error('kein Teilen');
  } catch (e) {
    if (e.name === 'AbortError') return melden('Nicht gesichert.');
    const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  aendern((s) => { s.sicherung = { zeit: Date.now(), anzahl, rev: rev + 1 }; });
  zeigen(); melden('Sicherung erstellt');
}
$('#datei').onchange = async (e) => {
  const d = e.target.files[0]; if (!d) return;
  try { const x = D.sicherungLesen(await d.text()); await einspielen(x.heft, x.bilder); } catch (f) { melden(f.message); }
};
async function einspielen(heft, bilder) {
  const da = S && S.name ? `\n\nJetzt: ${S.name}, ${D.gueltige(S).length} Einträge, ${euro(D.stand(S))}. Dieser Stand bleibt unter „Frühere Tagesstände“ erhalten.` : '';
  if (!confirm(`Einspielen: ${heft.name}, ${D.gueltige(heft).length} Einträge, ${euro(D.stand(heft))}.${da}`)) return;
  try {
    if (S && S.name) await D.vorherMerken(S);
    for (const [k, u] of bilder) await D.bildSpeichern(k, u);
  } catch { return melden('Einspielen hat nicht geklappt. Es wurde nichts verändert.'); }
  const rev = Math.max(heft.rev, S ? S.rev : 0, D.lokaleRev()) + 1, gesichert = heft.rev <= heft.sicherung.rev;
  S = { ...klon(heft), rev };
  if (gesichert) S.sicherung.rev = rev;
  await sichernLokal(); elternOffen = false; zeigen('start'); melden('Alles ist wieder da!');
}

// ---------- Start ----------
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset, b); });
document.addEventListener('input', (e) => { const f = e.target.dataset.f; if (f) F[f] = e.target.value; });
addEventListener('storage', (e) => { if (e.key === 'sparheft.stand' && S && D.lokaleRev() > S.rev) location.reload(); });
document.addEventListener('visibilitychange', () => {
  if (!S) return;
  if (document.hidden) { if (!D.speicher.db) D.schreiben(S); return; }
  if (D.lokaleRev() > S.rev) return location.reload();
  if (V === 'start') zeigen(); // Taschengeldtag kann inzwischen da sein
});
(async () => {
  try { S = await D.laden(); } catch (e) { console.error(e); return zeigen('kaputt'); }
  if (S && S.name) { zeigen('start'); D.aufraeumen().catch(() => {}); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
  else {
    const alt = !!S; S = S || D.leer(); F = { alt };
    zeigen(iphone && !standalone ? 'installieren' : 'hallo');
  }
})();
if (/github\.io$|^localhost$/.test(location.hostname) && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
