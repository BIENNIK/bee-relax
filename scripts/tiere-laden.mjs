// Lädt lizenzfreie Tierfotos und Tiergeräusche von Wikimedia Commons.
// Es werden NUR Dateien genommen, die als Public Domain oder CC0 gekennzeichnet sind.
// Aufruf:  npm run tiere            (lädt fehlende Tiere)
//          npm run tiere -- --neu   (lädt alle Tiere neu, auch vorhandene)
//
// Ergebnis: public/tiere/<tier>.jpg, public/tiere/<tier>.mp3,
//           public/tiere/QUELLEN.md (Nachweis jeder Datei) und src/daten/tiere-dateien.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const TIERE = [
  { id: 'esel', name: 'Esel', foto: ['Equus asinus donkey head portrait', 'donkey portrait'], ton: ['donkey bray', 'Equus asinus sound'] },
  { id: 'pferd', name: 'Pferd', foto: ['horse head portrait', 'horse portrait'], ton: ['horse neigh', 'horse whinny'] },
  { id: 'hund', name: 'Hund', foto: ['dog portrait', 'puppy portrait'], ton: ['dog bark', 'dog barking'] },
  { id: 'kuh', name: 'Kuh', foto: ['cow head portrait', 'Holstein cow portrait'], ton: ['cow moo', 'cattle mooing'] },
  { id: 'schaf', name: 'Schaf', foto: ['sheep portrait', 'lamb portrait'], ton: ['sheep bleat', 'sheep baa'] },
  { id: 'katze', name: 'Katze', foto: ['cat portrait', 'kitten portrait'], ton: ['cat meow', 'cat meowing'] },
  { id: 'huhn', name: 'Huhn', foto: ['chicken hen portrait', 'hen portrait'], ton: ['chicken clucking', 'hen cackle'] },
];

const API = 'https://commons.wikimedia.org/w/api.php';
const UA = { 'User-Agent': 'bee-relax-family-app/1.0 (one-time download of public domain animal media)' };
const ORDNER = 'public/tiere';
const neu = process.argv.includes('--neu');
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(params) {
  const url = API + '?' + new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  for (let versuch = 1; versuch <= 5; versuch++) {
    const res = await fetch(url, { headers: UA });
    if (res.status === 429 || res.status >= 500) {
      console.log(`  … Wikimedia bittet um Pause, warte ${versuch * 15} s`);
      await warte(versuch * 15000);
      continue;
    }
    const j = await res.json();
    if (j.error) {
      if (String(j.error.code).includes('busy')) {
        await warte(versuch * 10000);
        continue;
      }
      throw new Error(j.error.info);
    }
    return j;
  }
  throw new Error('Wikimedia antwortet gerade nicht. Bitte später noch einmal versuchen.');
}

function frei(lizenz) {
  const l = (lizenz || '').toLowerCase();
  return l.includes('public domain') || l.includes('cc0') || l === 'pd' || l.startsWith('pd-') || l.startsWith('pd ');
}

const ohneHtml = (s) => (s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

async function suche(begriff, typ) {
  const j = await api({
    action: 'query',
    generator: 'search',
    gsrsearch: `${begriff} filetype:${typ}`,
    gsrnamespace: '6',
    gsrlimit: '40',
    prop: 'imageinfo|videoinfo',
    iiprop: 'url|size|extmetadata|mime',
    iiurlwidth: '1000',
    viprop: 'url|size|derivatives|mime|extmetadata',
  });
  const seiten = (j.query && j.query.pages) || [];
  seiten.sort((a, b) => (a.index || 0) - (b.index || 0));
  return seiten
    .map((p) => {
      const info = (p.imageinfo || p.videoinfo || [])[0] || {};
      const vi = (p.videoinfo || [])[0] || {};
      const m = info.extmetadata || {};
      return {
        titel: p.title,
        lizenz: m.LicenseShortName ? m.LicenseShortName.value : '',
        autor: ohneHtml(m.Artist ? m.Artist.value : 'unbekannt'),
        seite: info.descriptionurl,
        url: info.url,
        thumb: info.thumburl,
        breite: info.width,
        hoehe: info.height,
        mime: info.mime,
        dauer: info.duration || vi.duration,
        ableitungen: vi.derivatives || [],
      };
    })
    .filter((x) => frei(x.lizenz));
}

async function laden(url, ziel) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error('Download fehlgeschlagen: ' + res.status);
  writeFileSync(ziel, Buffer.from(await res.arrayBuffer()));
}

// Schon einmal genommene Dateien merken: Wer ein Bild löscht und neu lädt, bekommt das nächste.
const bisher = (tier, art) => ((quellen[tier.id] || {})[art + 'Bisher'] || []);

async function fotoFuer(tier) {
  for (const begriff of tier.foto) {
    const treffer = (await suche(begriff, 'bitmap')).filter(
      (x) =>
        /jpeg|png/.test(x.mime) &&
        x.breite >= 800 &&
        x.hoehe >= 600 &&
        x.breite / x.hoehe < 1.8 &&
        bisher(tier, 'foto').indexOf(x.titel) < 0,
    );
    if (treffer.length) {
      const t = treffer[0];
      await laden(t.thumb || t.url, `${ORDNER}/${tier.id}.jpg`);
      return t;
    }
    await warte(1500);
  }
  return null;
}

async function tonFuer(tier) {
  for (const begriff of tier.ton) {
    const treffer = (await suche(begriff, 'audio')).filter(
      (x) => (!x.dauer || x.dauer <= 12) && bisher(tier, 'ton').indexOf(x.titel) < 0,
    );
    for (const t of treffer) {
      // Das iPad spielt MP3 sicher ab. Commons bietet zu jeder Tondatei eine MP3-Fassung an.
      const mp3 = t.ableitungen.find((d) => /mp3|mpeg/.test(d.type || '') || /\.mp3$/.test(d.src || ''));
      const url = mp3 ? mp3.src : /mpeg|mp3|wav/.test(t.mime) ? t.url : null;
      if (!url) continue;
      await laden(url, `${ORDNER}/${tier.id}.mp3`);
      return t;
    }
    await warte(1500);
  }
  return null;
}

mkdirSync(ORDNER, { recursive: true });
const DATEIEN_JSON = 'src/daten/tiere-dateien.json';
const dateien = existsSync(DATEIEN_JSON) ? JSON.parse(readFileSync(DATEIEN_JSON, 'utf8')) : {};
const QUELLEN_JSON = `${ORDNER}/quellen.json`;
const quellen = existsSync(QUELLEN_JSON) ? JSON.parse(readFileSync(QUELLEN_JSON, 'utf8')) : {};

for (const tier of TIERE) {
  console.log(`\n${tier.name}`);
  dateien[tier.id] = dateien[tier.id] || {};
  quellen[tier.id] = quellen[tier.id] || {};
  try {
    if (neu || !existsSync(`${ORDNER}/${tier.id}.jpg`)) {
      const f = await fotoFuer(tier);
      if (f) {
        dateien[tier.id].bild = `tiere/${tier.id}.jpg`;
        quellen[tier.id].foto = f;
        quellen[tier.id].fotoBisher = bisher(tier, 'foto').concat(f.titel);
        console.log(`  ✓ Foto: ${f.titel} (${f.lizenz})`);
      } else console.log('  – kein passendes freies Foto gefunden (Platzhalter bleibt)');
    } else console.log('  = Foto schon vorhanden');
    await warte(1500);
    if (neu || !existsSync(`${ORDNER}/${tier.id}.mp3`)) {
      const t = await tonFuer(tier);
      if (t) {
        dateien[tier.id].ton = `tiere/${tier.id}.mp3`;
        quellen[tier.id].ton = t;
        quellen[tier.id].tonBisher = bisher(tier, 'ton').concat(t.titel);
        console.log(`  ✓ Ton: ${t.titel} (${t.lizenz})`);
      } else console.log('  – kein passender freier Ton gefunden (Platzhalterton bleibt)');
    } else console.log('  = Ton schon vorhanden');
  } catch (e) {
    console.log('  ! ' + e.message);
  }
  await warte(1500);
}

writeFileSync(DATEIEN_JSON, JSON.stringify(dateien, null, 2) + '\n');
writeFileSync(QUELLEN_JSON, JSON.stringify(quellen, null, 2) + '\n');

let md = '# Quellen der Tierfotos und Tiergeräusche\n\nAlle Dateien stammen von Wikimedia Commons und sind als Public Domain oder CC0 gekennzeichnet.\n\n';
md += '| Tier | Art | Datei | Urheber | Lizenz |\n|---|---|---|---|---|\n';
for (const tier of TIERE) {
  for (const art of ['foto', 'ton']) {
    const q = (quellen[tier.id] || {})[art];
    if (!q) continue;
    md += `| ${tier.name} | ${art === 'foto' ? 'Foto' : 'Ton'} | [${q.titel}](${q.seite}) | ${q.autor.slice(0, 60)} | ${q.lizenz} |\n`;
  }
}
writeFileSync(`${ORDNER}/QUELLEN.md`, md);
console.log(`\nFertig. Nachweise in ${ORDNER}/QUELLEN.md – bitte einmal kurz durchsehen.`);
console.log('Gefällt dir ein Bild nicht: Datei löschen und „npm run tiere" erneut starten, oder im Elternmodus ein eigenes Foto wählen.');
