// Obst und Gemüse für das Englischspiel (120 x 120), im selben Stil wie die Tiere.
import { F, KONTUR } from './farben';

const K = F.kontur;
const bild = (hinter: string, inhalt: string) =>
  `<rect width="120" height="120" fill="${hinter}"/><g ${KONTUR}>${inhalt}</g>`;
const glanz = (x: number, y: number, r = 6) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.6}" fill="#fff" opacity="0.55" stroke="none" transform="rotate(-30 ${x} ${y})"/>`;
const blatt = (x: number, y: number, dreh = 0, farbe: string = F.blatt) =>
  `<path d="M${x} ${y} Q${x + 14} ${y - 16} ${x + 28} ${y - 6} Q${x + 14} ${y + 6} ${x} ${y} Z" fill="${farbe}" transform="rotate(${dreh} ${x} ${y})"/>`;

export const ESSEN_BILDER: Record<string, string> = {
  apfel: bild(
    '#FDEBE6',
    `<path d="M60 38 Q40 24 26 42 Q12 64 28 88 Q42 108 60 98 Q78 108 92 88 Q108 64 94 42 Q80 24 60 38 Z" fill="${F.rot}"/>
     <path d="M60 38 Q60 26 66 18" fill="none" stroke-width="5"/>${blatt(64, 26, -20)}${glanz(40, 56, 8)}`,
  ),
  banane: bild(
    '#FFF6D8',
    `<path d="M22 40 Q26 96 96 92 Q104 90 100 84 Q48 82 38 36 Q34 28 28 30 Q20 32 22 40 Z" fill="${F.honigSatt}"/>
     <path d="M30 44 Q40 80 90 86" fill="none" stroke="#E0A526" stroke-width="3"/>
     <path d="M24 32 L22 24 L30 24 Z" fill="#8A5A3B" stroke-width="3"/>`,
  ),
  erdbeere: bild(
    '#FDE7EC',
    `<path d="M60 40 Q20 36 28 66 Q36 96 60 106 Q84 96 92 66 Q100 36 60 40 Z" fill="${F.rot}"/>
     <path d="M40 40 L48 28 L56 38 L62 24 L68 38 L76 28 L82 42 Q60 50 40 40 Z" fill="${F.blatt}"/>
     ${[[46, 60], [62, 58], [76, 62], [52, 76], [70, 78], [60, 92], [42, 72], [80, 74]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="${F.honigHell}" stroke="none"/>`).join('')}`,
  ),
  birne: bild(
    '#EEF6DA',
    `<path d="M60 26 Q46 28 46 48 Q46 58 38 68 Q26 86 38 100 Q60 116 82 100 Q94 86 82 68 Q74 58 74 48 Q74 28 60 26 Z" fill="#B7D45A"/>
     <path d="M60 26 Q60 18 64 12" fill="none" stroke-width="5"/>${blatt(62, 18, -10)}${glanz(46, 80, 7)}`,
  ),
  kirsche: bild(
    '#FDEBE6',
    `<path d="M44 76 Q50 40 74 22 Q80 44 80 74" fill="none" stroke="#5C8A3A" stroke-width="5"/>${blatt(74, 22, 10)}
     <circle cx="42" cy="84" r="18" fill="#C7303E"/><circle cx="80" cy="84" r="18" fill="#C7303E"/>${glanz(36, 78, 5)}${glanz(74, 78, 5)}`,
  ),
  trauben: bild(
    '#F0EAF8',
    `<path d="M60 30 Q60 20 66 14" fill="none" stroke-width="5"/>${blatt(64, 22, -15)}
     ${[[46, 40], [62, 38], [78, 42], [38, 56], [54, 56], [70, 56], [86, 58], [46, 72], [62, 72], [78, 74], [54, 88], [70, 88], [62, 102]]
       .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#8E5DB8"/>`)
       .join('')}`,
  ),
  orange: bild(
    '#FFF0DC',
    `<circle cx="60" cy="66" r="38" fill="#F59B2E"/>
     ${[[48, 52], [70, 58], [56, 80], [78, 80], [40, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#D97F1A" stroke="none"/>`).join('')}
     ${blatt(60, 30, -20)}<path d="M58 30 Q58 26 60 24" fill="none" stroke-width="4"/>${glanz(44, 50, 7)}`,
  ),
  zitrone: bild(
    '#FFFBDC',
    `<path d="M20 64 Q22 38 60 34 Q98 38 100 64 Q98 90 60 94 Q22 90 20 64 Z" fill="#FBE34A"/>
     <path d="M20 64 L10 64 M100 64 L110 64" stroke-width="6"/>${glanz(44, 52, 7)}`,
  ),
  melone: bild(
    '#E8F6E2',
    `<path d="M12 44 H108 Q104 104 60 106 Q16 104 12 44 Z" fill="#3E9A4E"/>
     <path d="M20 44 H100 Q96 94 60 96 Q24 94 20 44 Z" fill="#F0596A" stroke-width="3"/>
     ${[[40, 58], [60, 62], [80, 58], [50, 76], [70, 76], [60, 88]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3.6" fill="${K}" stroke="none"/>`).join('')}`,
  ),
  ananas: bild(
    '#FFF4D8',
    `<path d="M60 34 L46 8 L58 22 L60 4 L64 22 L76 8 Z" fill="${F.blatt}"/>
     <ellipse cx="60" cy="74" rx="28" ry="36" fill="${F.honigSatt}"/>
     <path d="M38 56 L78 96 M34 76 L62 106 M46 42 L86 82 M82 56 L42 96 M86 76 L58 106 M74 42 L34 82" fill="none" stroke="#C98A3D" stroke-width="3"/>`,
  ),
  karotte: bild(
    '#FFF0DC',
    `<path d="M50 30 Q44 14 40 10 M60 30 Q60 12 62 6 M70 30 Q76 16 82 12" fill="none" stroke="${F.blatt}" stroke-width="7"/>
     <path d="M40 34 Q60 24 80 34 Q74 80 62 108 Q58 112 56 108 Q46 80 40 34 Z" fill="#F5862E"/>
     <path d="M48 52 L58 54 M64 66 L72 64 M52 80 L60 82" fill="none" stroke="#C95F14" stroke-width="3"/>`,
  ),
  tomate: bild(
    '#FDEBE6',
    `<ellipse cx="60" cy="70" rx="40" ry="34" fill="${F.rot}"/>
     <path d="M44 40 L54 44 L60 34 L66 44 L76 40 L70 50 Q60 54 50 50 Z" fill="${F.blatt}" stroke-width="4"/>${glanz(38, 60, 8)}`,
  ),
  gurke: bild(
    '#E8F6E2',
    `<path d="M24 86 Q14 76 24 66 L80 24 Q92 16 100 26 Q106 36 96 44 L40 88 Q32 94 24 86 Z" fill="#4E9C43"/>
     ${[[40, 70], [56, 58], [72, 46], [86, 34], [50, 74], [66, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#A7D88F" stroke="none"/>`).join('')}`,
  ),
  brokkoli: bild(
    '#E8F6E2',
    `<path d="M50 70 L46 106 H74 L70 70 Z" fill="#A8CF7C"/>
     <circle cx="40" cy="56" r="18" fill="#3E8E3A"/><circle cx="80" cy="56" r="18" fill="#3E8E3A"/>
     <circle cx="60" cy="40" r="20" fill="#3E8E3A"/><circle cx="60" cy="64" r="16" fill="#3E8E3A"/>`,
  ),
  kartoffel: bild(
    '#FBF1DF',
    `<path d="M22 64 Q20 40 48 36 Q72 30 92 44 Q106 58 98 78 Q88 98 58 96 Q26 94 22 64 Z" fill="#D6A764"/>
     ${[[44, 56], [70, 50], [82, 72], [54, 80], [36, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#A7783C" stroke="none"/>`).join('')}`,
  ),
  mais: bild(
    '#FFF6D8',
    `<path d="M60 20 Q84 30 82 70 Q80 100 60 108 Q40 100 38 70 Q36 30 60 20 Z" fill="${F.honigSatt}"/>
     <path d="M48 36 V96 M60 24 V104 M72 36 V96 M40 52 H80 M40 68 H80 M42 84 H78" fill="none" stroke="#E0A526" stroke-width="3"/>
     <path d="M40 60 Q26 90 52 110 Q36 86 48 64 Z M80 60 Q94 90 68 110 Q84 86 72 64 Z" fill="${F.blatt}"/>`,
  ),
  paprika: bild(
    '#FDEBE6',
    `<path d="M60 30 Q60 18 68 14" fill="none" stroke="#3E7A34" stroke-width="6"/>
     <path d="M60 36 Q36 26 28 48 Q22 76 38 98 Q48 110 60 100 Q72 110 82 98 Q98 76 92 48 Q84 26 60 36 Z" fill="${F.rot}"/>
     <path d="M60 40 Q56 70 60 100" fill="none" stroke="#B83A30" stroke-width="3"/>${glanz(42, 56, 7)}`,
  ),
  zwiebel: bild(
    '#F8ECDD',
    `<path d="M60 18 Q64 30 76 40 Q100 56 94 80 Q86 104 60 104 Q34 104 26 80 Q20 56 44 40 Q56 30 60 18 Z" fill="#D9934A"/>
     <path d="M60 24 Q50 60 60 102 M60 24 Q70 60 60 102 M44 42 Q34 72 52 102 M76 42 Q86 72 68 102" fill="none" stroke="#B36A2A" stroke-width="3"/>
     <path d="M54 104 L50 112 M60 104 V114 M66 104 L70 112" fill="none" stroke-width="3"/>`,
  ),
  pilz: bild(
    '#EEF6E8',
    `<path d="M46 64 L42 104 H78 L74 64 Z" fill="${F.creme}"/>
     <path d="M14 66 Q16 20 60 18 Q104 20 106 66 Z" fill="#B07A4F"/>
     ${glanz(40, 36, 8)}`,
  ),
  kuerbis: bild(
    '#FFF0DC',
    `<path d="M60 34 Q60 20 70 16" fill="none" stroke="#5C8A3A" stroke-width="6"/>
     <ellipse cx="38" cy="70" rx="24" ry="32" fill="#F08A24"/><ellipse cx="82" cy="70" rx="24" ry="32" fill="#F08A24"/>
     <ellipse cx="60" cy="70" rx="22" ry="34" fill="#F59B2E"/>`,
  ),
};

/** Reihenfolge und englische Wörter */
export const ESSEN: { id: string; de: string; en: string }[] = [
  { id: 'apfel', de: 'Apfel', en: 'apple' },
  { id: 'banane', de: 'Banane', en: 'banana' },
  { id: 'erdbeere', de: 'Erdbeere', en: 'strawberry' },
  { id: 'birne', de: 'Birne', en: 'pear' },
  { id: 'kirsche', de: 'Kirsche', en: 'cherry' },
  { id: 'trauben', de: 'Trauben', en: 'grapes' },
  { id: 'orange', de: 'Orange', en: 'orange' },
  { id: 'zitrone', de: 'Zitrone', en: 'lemon' },
  { id: 'melone', de: 'Melone', en: 'watermelon' },
  { id: 'ananas', de: 'Ananas', en: 'pineapple' },
  { id: 'karotte', de: 'Karotte', en: 'carrot' },
  { id: 'tomate', de: 'Tomate', en: 'tomato' },
  { id: 'gurke', de: 'Gurke', en: 'cucumber' },
  { id: 'brokkoli', de: 'Brokkoli', en: 'broccoli' },
  { id: 'kartoffel', de: 'Kartoffel', en: 'potato' },
  { id: 'mais', de: 'Mais', en: 'corn' },
  { id: 'paprika', de: 'Paprika', en: 'pepper' },
  { id: 'zwiebel', de: 'Zwiebel', en: 'onion' },
  { id: 'pilz', de: 'Pilz', en: 'mushroom' },
  { id: 'kuerbis', de: 'Kürbis', en: 'pumpkin' },
];
