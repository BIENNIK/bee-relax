// Wettersymbole, Routinen-Symbole, Stern, Platzhalter-Gesichter. Alle 120 x 120.
import { F, KONTUR } from './farben';

const K = F.kontur;

const sonne = (cx: number, cy: number, r: number) => {
  let strahlen = '';
  for (let i = 0; i < 8; i++) {
    strahlen += `<rect x="${cx - r * 0.22}" y="${cy - r * 2.05}" width="${r * 0.44}" height="${r * 0.78}" rx="${r * 0.22}" transform="rotate(${i * 45} ${cx} ${cy})" fill="${F.honigSatt}"/>`;
  }
  return `${strahlen}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${F.honigSatt}"/>`;
};
const wolke = (dx = 0, dy = 0, farbe: string = F.weiss) =>
  `<path transform="translate(${dx} ${dy})" d="M30 92 Q10 92 10 74 Q10 56 30 56 Q32 34 56 32 Q76 32 84 50 Q108 48 110 70 Q110 92 88 92 Z" fill="${farbe}"/>`;

export const WETTER: Record<string, string> = {
  sonne: sonne(60, 60, 26),
  'sonne-wolke': `${sonne(42, 40, 20)}${wolke(4, 12)}`,
  wolke: wolke(0, 0),
  regen: `${wolke(0, -18)}
    <path d="M36 92 Q42 102 38 112 M60 92 Q66 102 62 112 M84 92 Q90 102 86 112" fill="none" stroke="${F.himmel}" stroke-width="8"/>`,
  schnee: `${wolke(0, -20, F.himmelHell)}
    <g stroke="${F.himmel}" stroke-width="5">
      <path d="M36 88 V108 M27 93 L45 103 M27 103 L45 93"/>
      <path d="M66 92 V112 M57 97 L75 107 M57 107 L75 97"/>
      <path d="M94 86 V106 M85 91 L103 101 M85 101 L103 91"/>
    </g>`,
};

/** Symbole für Routinen (Morgen, Mittag, Abend …). */
export const ROUTINEN_SYMBOLE: Record<string, { name: string; svg: string }> = {
  sonnenaufgang: {
    name: 'Sonnenaufgang',
    svg: `${[-90, -45, 0, 45, 90]
      .map((w) => `<rect x="55" y="22" width="10" height="18" rx="5" transform="rotate(${w} 60 82)" fill="${F.honigSatt}"/>`)
      .join('')}
      <path d="M32 82 A28 28 0 0 1 88 82 Z" fill="${F.honigSatt}"/>
      <path d="M8 84 H112" fill="none"/>`,
  },
  sonne: { name: 'Sonne', svg: sonne(60, 60, 26) },
  mond: {
    name: 'Mond',
    svg: `<path d="M70 14 A46 46 0 1 0 106 78 A36 36 0 1 1 70 14 Z" fill="${F.honigHell}"/>
      <path d="M96 22 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" fill="${F.honigHell}" stroke-width="3"/>`,
  },
  stern: {
    name: 'Stern',
    svg: `<path d="M60 10 L74 42 L108 46 L82 68 L90 102 L60 84 L30 102 L38 68 L12 46 L46 42 Z" fill="${F.honigHell}"/>`,
  },
  wolke: { name: 'Wolke', svg: wolke() },
  regenbogen: {
    name: 'Regenbogen',
    svg: `<path d="M10 92 A50 50 0 0 1 110 92" fill="none" stroke="${F.rot}" stroke-width="12"/>
      <path d="M24 92 A36 36 0 0 1 96 92" fill="none" stroke="${F.honigSatt}" stroke-width="12"/>
      <path d="M38 92 A22 22 0 0 1 82 92" fill="none" stroke="${F.himmel}" stroke-width="12"/>`,
  },
};

export const STERN = `<path d="M60 8 L75 41 L111 45 L84 69 L92 104 L60 86 L28 104 L36 69 L9 45 L45 41 Z" fill="${F.honigSatt}" ${KONTUR} stroke-width="8"/>`;

/** Platzhalter-Gesichter, solange noch kein Foto hochgeladen ist. 100 x 100. */
export const GESICHTER: Record<string, string> = {
  mama: `<rect width="100" height="100" fill="${F.wange}"/>
    <path d="M18 100 V52 Q18 14 50 14 Q82 14 82 52 V100 Z" fill="#8A5A3B"/>
    <circle cx="50" cy="52" r="24" fill="${F.haut}" stroke="${K}" stroke-width="3"/>
    <path d="M26 46 Q34 24 52 28 Q70 26 76 46 Q60 36 42 40 Q32 42 26 46 Z" fill="#8A5A3B"/>
    <circle cx="42" cy="54" r="3" fill="${K}"/><circle cx="58" cy="54" r="3" fill="${K}"/>
    <path d="M42 63 Q50 70 58 63" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
    <path d="M24 100 Q26 80 50 80 Q74 80 76 100 Z" fill="${F.honigHell}" stroke="${K}" stroke-width="3"/>`,
  papa: `<rect width="100" height="100" fill="${F.himmel}"/>
    <path d="M24 100 Q26 78 50 78 Q74 78 76 100 Z" fill="${F.blatt}" stroke="${K}" stroke-width="3"/>
    <circle cx="50" cy="50" r="24" fill="${F.haut}" stroke="${K}" stroke-width="3"/>
    <path d="M26 46 Q24 22 50 22 Q76 22 74 46 Q66 34 50 34 Q34 34 26 46 Z" fill="#4A3426" stroke="${K}" stroke-width="3"/>
    <circle cx="42" cy="52" r="3" fill="${K}"/><circle cx="58" cy="52" r="3" fill="${K}"/>
    <path d="M42 61 Q50 68 58 61" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
  neutral: `<rect width="100" height="100" fill="${F.blatt}"/>
    <path d="M24 100 Q26 78 50 78 Q74 78 76 100 Z" fill="${F.honigHell}" stroke="${K}" stroke-width="3"/>
    <circle cx="50" cy="50" r="24" fill="${F.haut}" stroke="${K}" stroke-width="3"/>
    <circle cx="42" cy="52" r="3" fill="${K}"/><circle cx="58" cy="52" r="3" fill="${K}"/>
    <path d="M42 61 Q50 68 58 61" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
};
