// Symbol-Bibliothek: einfache, flächige Piktogramme mit dicken Konturen.
// Alle haben das Format 120 x 120 und einen Gegenstand pro Bild.
import { F } from './farben';

export type Kategorie =
  | 'Hygiene'
  | 'Gesundheit'
  | 'Kleidung'
  | 'Essen'
  | 'Rausgehen'
  | 'Schlafen'
  | 'Spielen'
  | 'Aufräumen';

export interface Pikto {
  id: string;
  name: string;
  kategorie: Kategorie;
  svg: string; // Inhalt innerhalb von <svg viewBox="0 0 120 120">
}

const K = F.kontur;

const p = (id: string, name: string, kategorie: Kategorie, svg: string): Pikto => ({
  id,
  name,
  kategorie,
  svg,
});

// Wiederverwendbare Grundformen
const oberteil = (farbe: string) =>
  `<path d="M42 16 Q60 28 78 16 L100 26 L112 92 L94 92 L86 46 L86 108 L34 108 L34 46 L26 92 L8 92 L20 26 Z" fill="${farbe}"/>`;
const tropfen = (x: number, y: number, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -12 Q9 0 9 5 A9 9 0 0 1 -9 5 Q-9 0 0 -12 Z" fill="${F.himmel}"/>`;

export const PIKTOS: Pikto[] = [
  // ---------- Hygiene ----------
  p(
    'zahnbuerste',
    'Zähneputzen',
    'Hygiene',
    `<g transform="rotate(-32 60 62)">
      <rect x="6" y="62" width="80" height="16" rx="8" fill="${F.himmel}"/>
      <rect x="74" y="56" width="36" height="24" rx="9" fill="${F.himmel}"/>
      <rect x="78" y="34" width="28" height="22" rx="4" fill="${F.weiss}"/>
      <path d="M86 38v14M94 38v14M101 38v14" fill="none" stroke-width="3"/>
      <path d="M76 34 Q76 20 88 22 Q94 14 102 20 Q112 22 108 34 Z" fill="${F.himmelHell}"/>
    </g>`,
  ),
  p(
    'haende',
    'Händewaschen',
    'Hygiene',
    `<rect x="14" y="58" width="13" height="38" rx="6.5" transform="rotate(-38 20 78)" fill="${F.haut}"/>
     <rect x="36" y="30" width="13" height="44" rx="6.5" fill="${F.haut}"/>
     <rect x="50" y="22" width="13" height="50" rx="6.5" fill="${F.haut}"/>
     <rect x="64" y="25" width="13" height="48" rx="6.5" fill="${F.haut}"/>
     <rect x="78" y="34" width="12" height="40" rx="6" fill="${F.haut}"/>
     <rect x="32" y="56" width="60" height="56" rx="22" fill="${F.haut}"/>
     ${tropfen(104, 30)}${tropfen(18, 30)}${tropfen(106, 64, 0.8)}
     <circle cx="18" cy="104" r="7" fill="${F.himmelHell}"/><circle cx="104" cy="102" r="9" fill="${F.himmelHell}"/>`,
  ),
  p(
    'toilette',
    'Toilette',
    'Hygiene',
    `<rect x="72" y="12" width="34" height="48" rx="7" fill="${F.weiss}"/>
     <path d="M18 60 H104 V64 Q104 96 74 98 V110 H44 V98 Q18 94 18 64 Z" fill="${F.weiss}"/>
     <rect x="12" y="52" width="80" height="12" rx="6" fill="${F.himmel}"/>
     <path d="M80 22h12" fill="none"/>`,
  ),
  p(
    'badewanne',
    'Baden',
    'Hygiene',
    `<circle cx="40" cy="44" r="11" fill="${F.himmelHell}"/>
     <circle cx="60" cy="34" r="14" fill="${F.himmelHell}"/>
     <circle cx="80" cy="44" r="10" fill="${F.himmelHell}"/>
     <path d="M12 62 H108 V70 Q108 98 80 98 H40 Q12 98 12 70 Z" fill="${F.weiss}"/>
     <rect x="6" y="54" width="108" height="12" rx="6" fill="${F.himmel}"/>
     <circle cx="32" cy="106" r="6" fill="${F.himmel}"/><circle cx="88" cy="106" r="6" fill="${F.himmel}"/>`,
  ),
  p(
    'buerste',
    'Haare bürsten',
    'Hygiene',
    `<rect x="70" y="56" width="18" height="56" rx="9" transform="rotate(-45 79 84)" fill="${F.koralle}"/>
     <ellipse cx="48" cy="46" rx="34" ry="30" fill="${F.koralle}"/>
     <ellipse cx="48" cy="46" rx="22" ry="18" fill="${F.holzHell}"/>
     <g fill="${K}" stroke="none">
       <circle cx="38" cy="40" r="3"/><circle cx="48" cy="36" r="3"/><circle cx="58" cy="40" r="3"/>
       <circle cx="38" cy="52" r="3"/><circle cx="48" cy="48" r="3"/><circle cx="58" cy="52" r="3"/>
       <circle cx="48" cy="58" r="3"/>
     </g>`,
  ),

  p(
    'waschlappen',
    'Waschlappen',
    'Hygiene',
    `<g transform="rotate(-8 60 64)">
      <rect x="18" y="22" width="80" height="84" rx="10" fill="${F.himmelHell}"/>
      <rect x="18" y="22" width="80" height="84" rx="10" fill="none" stroke="${F.himmel}" stroke-width="5" transform="translate(0 0)" style="stroke-dasharray:6 6"/>
      <rect x="18" y="22" width="80" height="84" rx="10" fill="none"/>
      <path d="M18 84 H98" fill="none" stroke="${F.himmel}" stroke-width="8"/>
      <path d="M18 94 H98" fill="none" stroke="${F.himmel}" stroke-width="4"/>
      <path d="M54 22 Q58 8 66 12 Q72 16 66 22" fill="none" stroke-width="4"/>
    </g>
    <circle cx="96" cy="26" r="9" fill="${F.weiss}"/><circle cx="108" cy="42" r="6" fill="${F.weiss}"/><circle cx="88" cy="10" r="5" fill="${F.weiss}"/>
    ${tropfen(14, 104, 0.8)}`,
  ),

  // ---------- Gesundheit ----------
  p(
    'nasenspray',
    'Nasenspray',
    'Gesundheit',
    `<path d="M52 8 Q60 2 68 8 L70 36 H50 Z" fill="${F.weiss}"/>
     <rect x="44" y="34" width="32" height="12" rx="4" fill="${F.himmel}"/>
     <rect x="30" y="46" width="60" height="64" rx="14" fill="${F.himmelHell}"/>
     <rect x="30" y="66" width="60" height="26" fill="${F.weiss}" stroke-width="4"/>
     <path d="M60 71 V87 M52 79 H68" fill="none" stroke="${F.rot}" stroke-width="5" stroke-linecap="round"/>
     <path d="M78 14 l10 -6 M80 22 h12 M78 30 l10 6" fill="none" stroke="${F.himmel}" stroke-width="4" stroke-linecap="round"/>`,
  ),
  p(
    'hustensaft',
    'Hustensaft',
    'Gesundheit',
    `<rect x="18" y="10" width="26" height="12" rx="3" fill="${F.koralle}"/>
     <rect x="21" y="22" width="20" height="10" fill="#B5652E"/>
     <path d="M21 32 Q8 40 8 56 V106 Q8 112 14 112 H48 Q54 112 54 106 V56 Q54 40 41 32 Z" fill="#B5652E"/>
     <rect x="8" y="64" width="46" height="26" fill="${F.weiss}" stroke-width="4"/>
     <path d="M31 69 V85 M23 77 H39" fill="none" stroke="${F.rot}" stroke-width="5" stroke-linecap="round"/>
     <path d="M62 96 L92 66" fill="none" stroke-width="8" stroke-linecap="round"/>
     <path d="M62 96 L92 66" fill="none" stroke="${F.grau}" stroke-width="4" stroke-linecap="round"/>
     <ellipse cx="100" cy="58" rx="16" ry="11" transform="rotate(-45 100 58)" fill="${F.grau}"/>
     <ellipse cx="100" cy="58" rx="9" ry="5" transform="rotate(-45 100 58)" fill="${F.koralle}" stroke-width="3"/>`,
  ),

  // ---------- Kleidung ----------
  p(
    'hose',
    'Hose',
    'Kleidung',
    `<path d="M32 14 H88 L96 108 H68 L60 50 L52 108 H24 Z" fill="${F.himmel}"/>
     <path d="M32 28 H88 M60 28 V50" fill="none"/>
     <path d="M40 28 Q42 40 32 42 M80 28 Q78 40 88 42" fill="none" stroke-width="4"/>`,
  ),
  p('tshirt', 'T-Shirt', 'Kleidung', `
    <path d="M42 16 Q60 28 78 16 L108 32 L98 56 L86 50 V108 H34 V50 L22 56 L12 32 Z" fill="${F.koralle}"/>
    <path d="M44 17 Q60 34 76 17" fill="none"/>`),
  p('pullover', 'Pullover', 'Kleidung', `
    ${oberteil(F.blatt)}
    <path d="M44 17 Q60 32 76 17" fill="none"/>
    <path d="M10 82 H28 M92 82 H110 M34 96 H86" fill="none"/>`),
  p('socken', 'Socken', 'Kleidung', `
    <path d="M46 12 H78 V68 Q78 80 70 88 L52 104 Q40 114 28 104 Q18 92 30 80 L46 66 Z" fill="${F.lavendel}"/>
    <path d="M46 26 H78" fill="none"/>
    <path d="M36 74 Q48 82 46 96" fill="none" stroke-width="4"/>`),
  p('schuhe', 'Schuhe', 'Kleidung', `
    <path d="M14 86 V62 Q14 38 34 32 L50 52 Q62 58 84 60 Q108 64 108 84 V86 Z" fill="${F.koralle}"/>
    <rect x="10" y="84" width="102" height="14" rx="7" fill="${F.weiss}"/>
    <path d="M42 48 L52 42 M50 56 L60 50" fill="none"/>`),
  p('jacke', 'Jacke', 'Kleidung', `
    <path d="M36 26 Q36 6 60 6 Q84 6 84 26 Z" fill="#E07B53"/>
    ${oberteil('#E07B53')}
    <path d="M60 24 V108" fill="none"/>
    <path d="M42 70 H52 M68 70 H78" fill="none"/>`),
  p('muetze', 'Mütze', 'Kleidung', `
    <circle cx="60" cy="22" r="12" fill="${F.honigHell}"/>
    <path d="M20 84 Q20 30 60 30 Q100 30 100 84 Z" fill="${F.koralle}"/>
    <rect x="14" y="78" width="92" height="24" rx="10" fill="${F.honigHell}"/>`),
  p('handschuhe', 'Handschuhe', 'Kleidung', `
    <path d="M42 74 Q20 70 20 52 Q22 40 34 46 L44 56" fill="${F.himmel}"/>
    <path d="M40 98 V50 Q40 20 64 20 Q88 20 88 46 V98 Z" fill="${F.himmel}"/>
    <rect x="36" y="92" width="56" height="20" rx="7" fill="${F.weiss}"/>`),
  p('regenjacke', 'Regenjacke', 'Kleidung', `
    <path d="M36 26 Q36 6 60 6 Q84 6 84 26 Z" fill="#FFD23F"/>
    ${oberteil('#FFD23F')}
    <path d="M60 24 V108" fill="none"/>
    <path d="M42 70 H52 M68 70 H78" fill="none"/>`),
  p('gummistiefel', 'Gummistiefel', 'Kleidung', `
    <path d="M38 16 H72 V74 Q94 78 104 90 Q108 98 106 106 H38 Z" fill="${F.blatt}"/>
    <rect x="34" y="10" width="42" height="14" rx="5" fill="${F.blatt}"/>
    <path d="M38 98 H106" fill="none"/>`),
  p('winterjacke', 'Winterjacke', 'Kleidung', `
    <path d="M34 28 Q34 4 60 4 Q86 4 86 28 Z" fill="${F.weiss}"/>
    ${oberteil('#4E9AD8')}
    <path d="M60 24 V108 M34 62 H86 M34 84 H86 M14 62 H30 M90 62 H106" fill="none"/>`),
  p('kurzehose', 'Kurze Hose', 'Kleidung', `
    <path d="M28 24 H92 L102 80 H68 L60 46 L52 80 H18 Z" fill="${F.blatt}"/>
    <path d="M28 38 H92" fill="none"/>`),
  p('sonnenhut', 'Sonnenhut', 'Kleidung', `
    <ellipse cx="60" cy="78" rx="54" ry="18" fill="${F.honigHell}"/>
    <path d="M32 78 Q32 30 60 30 Q88 30 88 78 Z" fill="${F.honigHell}"/>
    <path d="M33 60 Q60 70 87 60 L88 72 Q60 82 32 72 Z" fill="${F.koralle}"/>`),
  p('schlafanzug', 'Schlafanzug', 'Kleidung', `
    ${oberteil(F.lavendel)}
    <path d="M44 17 Q60 32 76 17" fill="none"/>
    <path d="M52 52 A12 12 0 1 0 64 66 A9 9 0 1 1 52 52 Z" fill="${F.honigHell}" stroke-width="3"/>
    <circle cx="70" cy="88" r="4" fill="${F.weiss}" stroke-width="3"/>
    <circle cx="48" cy="86" r="3" fill="${F.weiss}" stroke-width="3"/>`),

  // ---------- Essen ----------
  p('teller', 'Essen', 'Essen', `
    <rect x="8" y="46" width="10" height="64" rx="5" fill="${F.grau}"/>
    <path d="M6 16 V40 Q6 48 13 48 Q20 48 20 40 V16" fill="${F.grau}"/>
    <path d="M13 16 V36" fill="none" stroke-width="3"/>
    <path d="M104 14 Q116 36 106 60 V110 H98 V14 Z" fill="${F.grau}"/>
    <circle cx="60" cy="62" r="38" fill="${F.weiss}"/>
    <circle cx="60" cy="62" r="24" fill="${F.creme}" stroke-width="4"/>`),
  p('fruehstueck', 'Frühstück', 'Essen', `
    <rect x="72" y="4" width="12" height="54" rx="6" transform="rotate(35 78 31)" fill="${F.grau}"/>
    <circle cx="34" cy="54" r="10" fill="${F.honigHell}"/>
    <circle cx="52" cy="48" r="11" fill="${F.honigHell}"/>
    <circle cx="72" cy="52" r="10" fill="${F.honigHell}"/>
    <circle cx="88" cy="54" r="8" fill="${F.honigHell}"/>
    <path d="M12 58 H108 Q104 106 60 106 Q16 106 12 58 Z" fill="${F.koralle}"/>`),
  p('becher', 'Trinken', 'Essen', `
    <path d="M84 48 Q104 48 102 66 Q100 84 80 82" fill="none" stroke-width="8"/>
    <path d="M28 26 H88 L80 108 H36 Z" fill="${F.himmel}"/>
    <path d="M30 40 H86 L85 52 H31 Z" fill="${F.weiss}"/>`),
  p('apfel', 'Apfel', 'Essen', `
    <path d="M60 36 Q62 20 70 12" fill="none"/>
    <path d="M66 26 Q80 10 96 18 Q84 34 66 26 Z" fill="${F.blatt}"/>
    <path d="M60 38 Q40 24 24 42 Q8 64 24 92 Q38 114 60 102 Q82 114 96 92 Q112 64 96 42 Q80 24 60 38 Z" fill="${F.rot}"/>
    <path d="M34 56 Q30 66 34 76" fill="none" stroke="${F.weiss}" stroke-width="6"/>`),
  p('brot', 'Brot', 'Essen', `
    <path d="M22 54 Q6 16 60 16 Q114 16 98 54 V106 H22 Z" fill="#D9A055"/>
    <path d="M32 58 Q20 28 60 28 Q100 28 88 58 V96 H32 Z" fill="${F.holzHell}" stroke="none"/>`),

  // ---------- Rausgehen ----------
  p('tuer', 'Rausgehen', 'Rausgehen', `
    <rect x="28" y="8" width="64" height="104" rx="8" fill="#E07B53"/>
    <rect x="40" y="22" width="40" height="30" rx="5" fill="${F.himmelHell}"/>
    <rect x="40" y="62" width="40" height="38" rx="5" fill="none" stroke-width="4"/>
    <circle cx="82" cy="66" r="6" fill="${F.honigHell}"/>`),
  p('rucksack', 'Rucksack', 'Rausgehen', `
    <path d="M46 30 Q46 10 60 10 Q74 10 74 30" fill="none"/>
    <rect x="24" y="28" width="72" height="82" rx="22" fill="${F.blatt}"/>
    <rect x="36" y="68" width="48" height="32" rx="10" fill="${F.honigHell}"/>
    <path d="M44 80 H76" fill="none" stroke-width="4"/>`),
  p('auto', 'Auto', 'Rausgehen', `
    <path d="M10 84 V66 Q10 56 20 54 L34 50 L48 30 Q52 24 60 24 H84 Q92 24 96 32 L106 52 Q114 56 114 68 V84 Z" fill="${F.koralle}"/>
    <path d="M52 34 H70 V52 H40 Z" fill="${F.himmelHell}" stroke-width="4"/>
    <path d="M78 34 H86 Q90 34 92 38 L98 52 H78 Z" fill="${F.himmelHell}" stroke-width="4"/>
    <circle cx="34" cy="86" r="13" fill="${K}"/><circle cx="34" cy="86" r="5" fill="${F.weiss}" stroke="none"/>
    <circle cx="90" cy="86" r="13" fill="${K}"/><circle cx="90" cy="86" r="5" fill="${F.weiss}" stroke="none"/>`),
  p('haus', 'Nach Hause', 'Rausgehen', `
    <rect x="24" y="52" width="72" height="58" fill="${F.honigHell}"/>
    <path d="M10 58 L60 14 L110 58 Z" fill="#E07B53"/>
    <rect x="50" y="78" width="22" height="32" rx="3" fill="${F.holz}"/>
    <rect x="30" y="66" width="14" height="14" rx="2" fill="${F.himmelHell}" stroke-width="4"/>
    <rect x="78" y="66" width="14" height="14" rx="2" fill="${F.himmelHell}" stroke-width="4"/>`),
  p('baum', 'Spazieren', 'Rausgehen', `
    <rect x="52" y="64" width="16" height="46" rx="4" fill="${F.holz}"/>
    <circle cx="60" cy="44" r="34" fill="${F.blatt}"/>
    <circle cx="46" cy="40" r="5" fill="${F.rot}"/><circle cx="72" cy="52" r="5" fill="${F.rot}"/>
    <path d="M18 110 H102" fill="none"/>`),

  // ---------- Schlafen ----------
  p('bett', 'Bett', 'Schlafen', `
    <rect x="8" y="30" width="16" height="78" rx="5" fill="${F.holz}"/>
    <rect x="100" y="58" width="14" height="50" rx="5" fill="${F.holz}"/>
    <rect x="24" y="72" width="78" height="22" rx="4" fill="${F.weiss}"/>
    <ellipse cx="42" cy="64" rx="17" ry="10" fill="${F.weiss}"/>
    <path d="M52 60 H100 V94 H52 Q46 76 52 60 Z" fill="${F.himmel}"/>
    <path d="M14 22 A10 10 0 1 0 28 10 A8 8 0 1 1 14 22 Z" fill="${F.honigHell}" stroke-width="4"/>`),
  p('buch', 'Buch', 'Schlafen', `
    <path d="M6 30 V102 Q34 94 60 106 Q86 94 114 102 V30" fill="${F.koralle}"/>
    <path d="M60 32 Q38 18 12 24 V94 Q38 88 60 100 Z" fill="${F.weiss}"/>
    <path d="M60 32 Q82 18 108 24 V94 Q82 88 60 100 Z" fill="${F.weiss}"/>
    <circle cx="36" cy="52" r="10" fill="${F.honigHell}" stroke-width="4"/>
    <path d="M72 46 Q86 42 98 46 M72 60 Q86 56 98 60 M72 74 Q86 70 98 74 M24 76 Q36 72 48 78" fill="none" stroke-width="4"/>`),
  p('teddy', 'Kuscheltier', 'Schlafen', `
    <circle cx="32" cy="32" r="15" fill="${F.holz}"/><circle cx="88" cy="32" r="15" fill="${F.holz}"/>
    <circle cx="32" cy="32" r="6" fill="${F.holzHell}" stroke="none"/><circle cx="88" cy="32" r="6" fill="${F.holzHell}" stroke="none"/>
    <circle cx="60" cy="64" r="40" fill="${F.holz}"/>
    <ellipse cx="60" cy="78" rx="18" ry="14" fill="${F.holzHell}"/>
    <ellipse cx="60" cy="72" rx="6" ry="4" fill="${K}"/>
    <path d="M54 84 Q60 90 66 84" fill="none" stroke-width="4"/>
    <circle cx="44" cy="56" r="5" fill="${K}" stroke="none"/><circle cx="76" cy="56" r="5" fill="${K}" stroke="none"/>`),
  p('sofa', 'Ausruhen', 'Schlafen', `
    <rect x="20" y="30" width="80" height="44" rx="14" fill="${F.lavendel}"/>
    <rect x="16" y="66" width="88" height="26" rx="8" fill="${F.lavendel}"/>
    <rect x="4" y="52" width="22" height="48" rx="10" fill="${F.lavendel}"/>
    <rect x="94" y="52" width="22" height="48" rx="10" fill="${F.lavendel}"/>
    <rect x="34" y="44" width="28" height="22" rx="8" fill="${F.honigHell}" transform="rotate(-10 48 55)"/>
    <path d="M14 100 V110 M106 100 V110" fill="none"/>`),

  // ---------- Spielen ----------
  p('ball', 'Ball', 'Spielen', `
    <circle cx="60" cy="60" r="46" fill="${F.honigHell}"/>
    <path d="M60 14 Q30 60 60 106 Q44 60 60 14 Z" fill="${F.koralle}"/>
    <path d="M60 14 Q90 60 60 106 Q76 60 60 14 Z" fill="${F.himmel}"/>
    <circle cx="60" cy="60" r="46" fill="none"/>`),
  p('bauklotz', 'Bauen', 'Spielen', `
    <rect x="12" y="66" width="44" height="44" rx="4" fill="${F.himmel}"/>
    <rect x="64" y="66" width="44" height="44" rx="4" fill="${F.blatt}"/>
    <rect x="38" y="24" width="44" height="42" rx="4" fill="${F.koralle}"/>
    <path d="M38 24 L60 4 L82 24 Z" fill="${F.honigHell}"/>`),
  p('malen', 'Malen', 'Spielen', `
    <path d="M14 104 Q26 92 38 104 T62 104 T86 104 T110 104" fill="none" stroke="${F.koralle}" stroke-width="7"/>
    <g transform="rotate(-40 60 50)">
      <rect x="12" y="40" width="72" height="22" rx="4" fill="${F.blatt}"/>
      <path d="M84 40 L110 51 L84 62 Z" fill="${F.holzHell}"/>
      <path d="M102 47.5 L110 51 L102 54.5 Z" fill="${F.blatt}"/>
      <path d="M30 40 V62" fill="none" stroke-width="4"/>
    </g>`),

  // ---------- Aufräumen ----------
  p('kiste', 'Aufräumen', 'Aufräumen', `
    <circle cx="42" cy="44" r="16" fill="${F.koralle}"/>
    <rect x="62" y="26" width="28" height="28" rx="3" fill="${F.himmel}" transform="rotate(12 76 40)"/>
    <rect x="14" y="56" width="92" height="52" rx="6" fill="${F.holz}"/>
    <rect x="8" y="50" width="104" height="14" rx="5" fill="#D9A055"/>
    <path d="M50 84 H70" fill="none"/>`),
];

const NACH_ID = new Map(PIKTOS.map((x) => [x.id, x]));

export function piktoSvg(id: string): string | undefined {
  return NACH_ID.get(id)?.svg;
}

export function piktoName(id: string): string {
  return NACH_ID.get(id)?.name ?? id;
}

export const KATEGORIEN: Kategorie[] = [
  'Hygiene',
  'Gesundheit',
  'Kleidung',
  'Essen',
  'Rausgehen',
  'Schlafen',
  'Spielen',
  'Aufräumen',
];
