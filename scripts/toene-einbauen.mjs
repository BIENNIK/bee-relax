// Baut Tiergeräusche aus dem Ordner "tiergeraeusche/" fest in die App ein.
// Erkennt das Tier am Dateinamen (deutsch oder englisch), wandelt mit ffmpeg in MP3 um,
// gleicht die Lautstärke an, kürzt auf etwa 3,5 Sekunden mit sanftem Ein- und Ausblenden
// und trägt die Datei in src/daten/tiere-dateien.json ein.
// Aufruf: node scripts/toene-einbauen.mjs   (braucht ffmpeg)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const QUELLE = 'tiergeraeusche';
const ZIEL = 'public/tiere';
const JSON_DATEI = 'src/daten/tiere-dateien.json';

// Tierart → Suchwörter im Dateinamen (das erste passende Tier gewinnt).
// Reihenfolge wichtig: "seelöwe/sealion" vor "löwe/lion".
export const ERKENNUNG = [
  ['seeloewe', ['sealion', 'seeloewe', 'seelöwe', 'robbe', 'seal']],
  ['loewe', ['lion', 'loewe', 'löwe']],
  ['esel', ['donkey', 'esel']],
  ['pferd', ['horse', 'pferd', 'pony']],
  ['hund', ['dog', 'hund', 'bark', 'puppy']],
  ['kuh', ['cow', 'kuh', 'moo']],
  ['schaf', ['sheep', 'schaf', 'lamb', 'lamm']],
  ['ziege', ['goat', 'ziege']],
  ['katze', ['cat', 'katze', 'kater', 'tomcat', 'meow', 'miau']],
  ['hahn', ['rooster', 'hahn']],
  ['huhn', ['chicken', 'hen', 'huhn']],
  ['ente', ['duck', 'ente', 'mallard']],
  ['schwein', ['pig', 'schwein', 'oink']],
  ['pinguin', ['penguin', 'pinguin']],
  ['giraffe', ['giraffe']],
  ['frosch', ['frog', 'frosch']],
  ['amsel', ['amsel', 'blackbird', 'vogel', 'bird']],
  ['elefant', ['elephant', 'elefant']],
  ['affe', ['monkey', 'affe']],
  ['eule', ['-owl', 'eule']],
  ['wolf', ['wolf']],
  ['biene', ['-bee', 'biene']],
  ['rabe', ['-crow', 'rabe', 'krähe']],
];

function erkenne(name) {
  const n = name.toLowerCase();
  for (const [art, woerter] of ERKENNUNG) if (woerter.some((w) => n.includes(w))) return art;
  return null;
}

if (!existsSync(QUELLE)) {
  console.error(`Ordner "${QUELLE}" fehlt.`);
  process.exit(1);
}
mkdirSync(ZIEL, { recursive: true });
const json = existsSync(JSON_DATEI) ? JSON.parse(readFileSync(JSON_DATEI, 'utf8')) : {};
const unbekannt = [];

for (const datei of readdirSync(QUELLE).sort()) {
  if (!/\.(mp3|m4a|wav|ogg|aac|flac|mp4|webm|opus)$/i.test(datei)) continue;
  const art = erkenne(datei);
  if (!art) {
    unbekannt.push(datei);
    continue;
  }
  const aus = join(ZIEL, `${art}.mp3`);
  // Stille am Anfang weg, auf 3,5 s kürzen, Ein-/Ausblenden, Lautheit angleichen, Mono 44,1 kHz
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', join(QUELLE, datei),
    '-af',
    'silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:3.5,asetpts=N/SR/TB,' +
      'afade=t=in:d=0.05,afade=t=out:st=3.0:d=0.5,loudnorm=I=-18:TP=-2:LRA=11',
    '-ac', '1', '-ar', '44100', '-b:a', '96k', aus,
  ]);
  json[art] = { ...(json[art] ?? {}), ton: `tiere/${art}.mp3` };
  console.log(`${datei}  →  ${art}`);
}

writeFileSync(JSON_DATEI, JSON.stringify(json, null, 2) + '\n');
if (unbekannt.length) console.log('Nicht erkannt (bitte umbenennen):', unbekannt.join(', '));
