<p align="center"><img src="public/icons/logo.svg" alt="bee-relax" width="420"></p>

# bee-relax – das Routine-Board für Kleine

Eine Web-App (PWA) für ein iPad im Querformat: Das Kind sieht die Schritte der aktuellen Routine
(Morgen, Mittag, Abend) als große Bildkarten, tippt erledigte Karten an und bekommt ein Tier zu sehen und zu hören.
Kein Konto, kein Server: Alles bleibt auf dem iPad. Nur das Wetter braucht Internet.

---

## 1. Einmalig auf dem Windows-PC einrichten

1. **Node.js** installieren: <https://nodejs.org> → Version „LTS" herunterladen → Installer mit allen Standard-Einstellungen durchklicken.
2. **Git** installieren: <https://git-scm.com/download/win> → Installer mit Standard-Einstellungen durchklicken.
3. Optional, aber angenehm: **Visual Studio Code** als Editor: <https://code.visualstudio.com>.
4. Prüfen: Startmenü → „Eingabeaufforderung" (oder „PowerShell") öffnen und eingeben:
   ```
   node -v
   git -v
   ```
   Beide sollten eine Versionsnummer zeigen.
5. Git einmal sagen, wer du bist (Name und E-Mail erscheinen nur in deinem eigenen Repository):
   ```
   git config --global user.name "Dein Name"
   git config --global user.email "deine@email.de"
   ```

## 2. Projekt holen und lokal starten

```
cd %USERPROFILE%\Documents
git clone https://github.com/BIENNIK/bee-relax.git
cd bee-relax
npm install
npm run dev
```

Dann im Browser <http://localhost:5173> öffnen. Änderungen am Code erscheinen sofort.
Beenden mit `Strg + C` in der Eingabeaufforderung.

> Tipp: Zum Ausprobieren auf dem iPad im WLAN `npm run dev -- --host` starten und die angezeigte
> „Network"-Adresse in Safari öffnen. Offline-Funktion und „Zum Home-Bildschirm" klappen aber nur mit der
> veröffentlichten HTTPS-Adresse (Schritt 4).

## 3. Lizenzfreie Tierfotos und Tiergeräusche laden (einmalig)

```
npm run tiere
```

Das Skript sucht auf Wikimedia Commons für Esel, Pferd, Hund, Kuh, Schaf, Katze und Huhn je ein Foto und ein
Geräusch – **ausschließlich Dateien mit Public-Domain- oder CC0-Lizenz** – und legt sie in `public/tiere/` ab.
Die Nachweise stehen danach in `public/tiere/QUELLEN.md`. Bitte die Bilder einmal kurz ansehen:

- Gefällt dir ein Bild/Ton nicht: die Datei (z. B. `public/tiere/kuh.jpg`) löschen und `npm run tiere` erneut
  starten – dann wird das nächste passende genommen.
- Eigene Fotos/Töne gehen jederzeit auch direkt auf dem iPad im Elternmodus (bleiben nur auf dem iPad).
- Weitere lizenzfreie Quellen: <https://commons.wikimedia.org> (Filter „Public Domain"/„CC0"),
  <https://pixabay.com> (Pixabay-Lizenz), <https://freesound.org> (Filter „Creative Commons 0").
  Eigene Dateien als `public/tiere/<tier>.jpg` bzw. `.mp3` ablegen und in `src/daten/tiere-dateien.json` eintragen.

Ohne diesen Schritt zeigt die App gezeichnete Tiere und spielt weiche Platzhaltertöne – funktioniert also auch so.

## 4. Kostenlos veröffentlichen (GitHub Pages, HTTPS)

Einmalig:

1. Auf GitHub dein Repository `bee-relax` öffnen → **Settings** → links **Pages**.
2. Bei **Build and deployment → Source** „**GitHub Actions**" auswählen.

Danach (und bei jeder Änderung) in der Eingabeaufforderung im Projektordner:

```
git add .
git commit -m "Kurz beschreiben, was sich geändert hat"
git push
```

Auf GitHub unter **Actions** siehst du, wie die App gebaut wird (ca. 1 Minute, grüner Haken = fertig).
Die App ist dann erreichbar unter:

**https://BIENNIK.github.io/bee-relax/**

## 5. Änderungen neu veröffentlichen – und was das iPad damit macht

Einfach wieder `git add .` → `git commit -m "…"` → `git push`.

Das iPad holt sich die neue Version **beim nächsten Öffnen automatisch** (und zusätzlich einmal pro Stunde),
und zwar erst, wenn gerade niemand tippt. Einstellungen, Fotos und Töne bleiben dabei erhalten, denn sie liegen
getrennt vom App-Code im Speicher des iPads.

**Wichtig:** Die Adresse der App darf sich nie ändern (Repository nicht umbenennen, GitHub-Namen nicht ändern).
Eine neue Adresse wäre für das iPad eine neue App mit leerem Speicher. Für den Notfall gibt es Export/Import (Schritt 7).

## 6. iPad einrichten

1. In **Safari** die App-Adresse öffnen (siehe oben).
2. **Teilen-Symbol** (Quadrat mit Pfeil) → **Zum Home-Bildschirm** → „Hinzufügen". Ab jetzt nur noch über das
   bee-relax-Symbol auf dem Home-Bildschirm öffnen (Vollbild, offline).
3. Einmal mit Internet öffnen und kurz warten – danach läuft alles offline (außer neues Wetter).
4. **Startbildschirm:** Die App startet mit je einer Kachel für Morgen, Mittag und Abend. Die passende leuchtet (die Biene sitzt darauf); antippen öffnet die Karten. Das Haus oben rechts führt zurück, ebenso 3 Minuten ohne Berührung oder 30 Sekunden nachdem alles erledigt ist.
5. **Elternmodus:** **irgendwo 3 Sekunden** mit einem Finger gedrückt halten (ohne zu wackeln) und die Rechenaufgabe lösen.
   Dort Fotos von Mama und Papa hinzufügen, Zeiten prüfen usw.
5. **Bildschirm wach halten:** Die App hält den Bildschirm selbst wach. Am zuverlässigsten ist zusätzlich:
   Einstellungen → **Anzeige & Helligkeit** → **Automatische Sperre** → **Nie** (iPad am Ladekabel lassen).
6. **Geführter Zugriff** (das Kind kann die App nicht verlassen):
   - Einstellungen → **Bedienungshilfen** → **Geführter Zugriff** → einschalten.
   - **Code-Einstellungen** → Code festlegen. Unter „Automatische Sperre" (falls vorhanden) **Nie** wählen.
   - bee-relax öffnen → **dreimal** die Home-Taste (bzw. die obere Taste bei iPads ohne Home-Taste) drücken →
     **Starten**. Beenden: wieder dreimal drücken → Code eingeben → „Beenden".
   - Der Elternmodus funktioniert auch im Geführten Zugriff.
7. Kein Ton? Lautstärke am iPad hochdrehen, Stummschalter/Kontrollzentrum prüfen und im Elternmodus
   „Lautlos" ausschalten. Der erste Ton kommt erst nach dem ersten Tipp (iPad-Regel).

## 7. Sicherung

Elternmodus → Einstellungen → **Exportieren** erstellt eine Datei mit *allem* (Routinen, Pläne, Fotos, Töne).
Auf dem iPad „In Dateien sichern" wählen (z. B. iCloud Drive). Mit **Importieren** wird alles wiederhergestellt.
Am besten nach größeren Änderungen einmal exportieren.

## 8. So ist das Projekt aufgebaut

```
src/
  kind/      Kinder-Ansicht: Karten, Biene, Belohnung, Wetter, Pause, Eltern-Zugang
  eltern/    Elternmodus: Planen, Routinen-Editor, Einstellungen, Symbol-Bibliothek, Foto-Zuschnitt
  svg/       Alle selbst gezeichneten Bilder: Biene, 37 Piktogramme, Wetter, Platzhalter-Tiere
  daten/     Datenmodell, Speicherung (localStorage + IndexedDB), Logik, Export/Import
  wetter/    Open-Meteo-Abfrage und Regeln „Wetter → Kleidung"
  technik/   Ton, Bildschirm wach halten, Schutz vor Zoom/Markieren, automatische Updates
public/      Icons, Tierdateien, kleines Video für „wach halten" auf alten iPads
scripts/     tiere-laden.mjs (Tierfotos/-töne), icons.mjs (Icons aus der Biene erzeugen)
```

Nützliche Befehle:

| Befehl | Wofür |
|---|---|
| `npm run dev` | lokal starten und ausprobieren |
| `npm run build` | Testweise bauen (macht GitHub sonst automatisch) |
| `npm run tiere` | Tierfotos/-töne laden |
| `npm run icons` | Icons neu erzeugen, wenn die Biene geändert wurde (braucht einmalig `npm i -D playwright` und `npx playwright install chromium`) |

## 9. Gut zu wissen

- **Ältere iPads:** gebaut für iOS 12 und neuer. Ton aufnehmen direkt in der Home-Bildschirm-App geht ab iOS 13.4;
  sonst eine Tondatei wählen.
- **Zeitfenster:** Morgen 6:00–10:00, Mittag 11:30–14:30, Abend 17:30–20:30 (im Elternmodus änderbar).
  Außerhalb schläft die Biene. „Von Hand gewählt" gilt bis zum nächsten Zeitfenster.
- **Spielen & Lernen:** Kachel „Spielen“ auf dem Startbildschirm mit drei kurzen Spielen: „Where is the …?“
  mit 23 Tieren oder 20× Obst & Gemüse (2 bis 4 Bilder zur Auswahl je nach Treffsicherheit) und Bienen zählen (4 bis 10).
  Neue Wortgruppen: Bilder in `src/svg/`, Wörter in einer Liste wie `ESSEN` in `src/svg/essen.ts`, Aufnahmen in `public/sprache/en/`.
  Nach jedem Tiergeräusch sagt die App das englische Wort. Stimme: Sprachausgabe des Geräts, ohne Internet.
- **Tageswechsel** um Mitternacht: Erledigt-Status, Tagesausnahmen und Tageszuteilung gelten nur für ihren Tag.
- **Lizenzen:** Alle Piktogramme, die Biene und die Platzhalter-Tiere sind für dieses Projekt selbst gezeichnet.
  Tierfotos/-töne: siehe `public/tiere/QUELLEN.md`. Wetterdaten: [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0).
  Sprachaufnahmen: siehe `public/sprache/QUELLEN.md` (CC0).
  Zahnputzlied (`public/zahnputzlied.mp3`): Zahnputzsong der ZZB, [zzb.de](https://www.zzb.de) – laut Projektinhaber GEMA-frei.

## Extra: Wichtel-Greifer

Kleines Losspiel zum Wichteln, unabhängig vom Routine-Board: `public/wichteln/`, veröffentlicht unter
<https://BIENNIK.github.io/bee-relax/wichteln/>. Auf dem iPhone in Safari öffnen → Teilen → „Zum Home-Bildschirm".
Die Namen stehen in `public/wichteln/index.html` in der Zeile `const NAMES`. Bei Änderungen an der Seite in
`sw.js` die Nummer im Cache-Namen erhöhen.

## Extra: Kipppunkt-Rechner Altersvorsorge

Vergleicht das Altersvorsorgedepot (ab 2027) mit einem normalen ETF-Sparplan, unabhängig vom Routine-Board:
`public/altersvorsorge/`, veröffentlicht unter <https://BIENNIK.github.io/bee-relax/altersvorsorge/>.
Auf dem iPhone in Safari öffnen → Teilen → „Zum Home-Bildschirm". Alle Eingaben bleiben auf dem Gerät.
Die Rechenregeln stehen in `rechner.js`, geprüft mit `npm run test:altersvorsorge`. Bei Änderungen an der Seite in
`sw.js` die Nummer im Cache-Namen erhöhen.

## Extra: Mein buntes Sparheft

Taschengeld auf vier Töpfe verteilen (Sparen, Erlebnisse, Spenden, Spaß), Ziele malen, Ein- und Ausgaben eintragen und
spielerisch den Umgang mit Geld üben. Unabhängig vom Routine-Board: `public/sparen/`, veröffentlicht unter
<https://BIENNIK.github.io/bee-relax/sparen/>.

**Einrichten:** auf dem iPhone in Safari öffnen → Teilen → „Zum Home-Bildschirm" → über das neue Symbol öffnen und erst
dort loslegen. Safari und das Symbol haben getrennte Speicher.

**So bleiben die Daten erhalten:**

- Jede Änderung liegt sofort doppelt auf dem iPhone (localStorage und IndexedDB). Ist eine Kopie weg oder beschädigt,
  repariert die andere sie beim nächsten Start.
- Dazu ein Stand je Tag: die letzten 30 und einer je Monat (Eltern → „Frühere Tagesstände").
- Gelöschte Einträge lassen sich im Elternbereich zurückholen.
- **Gegen Verlust des iPhones oder Löschen des App-Symbols hilft nur die Sicherungsdatei:** Eltern → „Jetzt sichern" →
  „In Dateien sichern" → iCloud Drive. Die App erinnert daran (nach den ersten Einträgen, dann etwa alle zwei Wochen).
  „Sicherung einspielen" stellt alles samt Bildern auf jedem Gerät wieder her.
- Die Adresse der App darf sich nicht ändern (siehe Schritt 5).

Name, Beträge und Bilder verlassen das iPhone nur mit der Sicherungsdatei. Fragen, Sticker und Texte stehen in
`inhalte.js`, Rechen- und Speicherregeln in `daten.js`, geprüft mit `npm run test:sparen`. Bei Änderungen in `sw.js` die
Nummer im Cache-Namen erhöhen. Schrift: Grandstander (SIL Open Font License 1.1).
