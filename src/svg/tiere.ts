// Gezeichnete Platzhalter-Tiere (120 x 120), bis echte Fotos da sind.
import { F, KONTUR } from './farben';

const K = F.kontur;
const augen = (y = 56, dx = 14, cx = 60) =>
  `<circle cx="${cx - dx}" cy="${y}" r="5" fill="${K}" stroke="none"/><circle cx="${cx + dx}" cy="${y}" r="5" fill="${K}" stroke="none"/>
   <circle cx="${cx - dx + 1.6}" cy="${y - 1.6}" r="1.6" fill="#fff" stroke="none"/><circle cx="${cx + dx + 1.6}" cy="${y - 1.6}" r="1.6" fill="#fff" stroke="none"/>`;

const tier = (hinter: string, inhalt: string) =>
  `<rect width="120" height="120" fill="${hinter}"/><g ${KONTUR}>${inhalt}</g>`;

export const TIER_BILDER: Record<string, string> = {
  esel: tier(
    '#DDEFD9',
    `<path d="M40 44 Q26 8 34 4 Q46 8 50 40 Z" fill="#9C948C"/>
     <path d="M80 44 Q94 8 86 4 Q74 8 70 40 Z" fill="#9C948C"/>
     <path d="M34 4 Q40 12 46 34 M86 4 Q80 12 74 34" fill="none" stroke="${F.wange}" stroke-width="4"/>
     <path d="M38 50 Q38 30 60 30 Q82 30 82 50 V84 H38 Z" fill="#9C948C"/>
     <ellipse cx="60" cy="90" rx="26" ry="20" fill="#E4DED6"/>
     <circle cx="52" cy="90" r="3" fill="${K}" stroke="none"/><circle cx="68" cy="90" r="3" fill="${K}" stroke="none"/>
     ${augen(56, 11)}`,
  ),
  pferd: tier(
    '#FCE7C8',
    `<path d="M44 22 L40 6 L54 18 Z M76 22 L80 6 L66 18 Z" fill="#A8683A"/>
     <path d="M40 40 Q40 16 60 16 Q80 16 80 40 L76 86 H44 Z" fill="#A8683A"/>
     <path d="M48 16 Q60 4 72 16 Q66 22 60 30 Q54 22 48 16 Z" fill="#4A3426"/>
     <ellipse cx="60" cy="92" rx="22" ry="18" fill="#D9A97E"/>
     <circle cx="53" cy="94" r="3" fill="${K}" stroke="none"/><circle cx="67" cy="94" r="3" fill="${K}" stroke="none"/>
     <path d="M56 40 L60 30 L64 40 Z" fill="${F.weiss}" stroke-width="3"/>
     ${augen(54, 12)}`,
  ),
  hund: tier(
    '#E6F4FC',
    `<path d="M30 36 Q14 40 16 70 Q20 84 32 76 Z" fill="#8A5A3B"/>
     <path d="M90 36 Q106 40 104 70 Q100 84 88 76 Z" fill="#8A5A3B"/>
     <circle cx="60" cy="62" r="34" fill="#E3B47F"/>
     <ellipse cx="60" cy="80" rx="18" ry="13" fill="${F.creme}"/>
     <ellipse cx="60" cy="74" rx="7" ry="5" fill="${K}" stroke="none"/>
     <path d="M60 79 V86 M52 86 Q60 92 68 86" fill="none" stroke-width="3.5"/>
     <path d="M56 88 Q60 100 64 88" fill="${F.wange}" stroke-width="3"/>
     ${augen(56, 13)}`,
  ),
  kuh: tier(
    '#DDEFD9',
    `<path d="M34 34 Q22 22 26 12 Q36 18 42 30 Z M86 34 Q98 22 94 12 Q84 18 78 30 Z" fill="${F.holzHell}"/>
     <ellipse cx="22" cy="48" rx="14" ry="8" fill="${F.weiss}" transform="rotate(20 22 48)"/>
     <ellipse cx="98" cy="48" rx="14" ry="8" fill="${F.weiss}" transform="rotate(-20 98 48)"/>
     <path d="M34 52 Q34 28 60 28 Q86 28 86 52 V80 H34 Z" fill="${F.weiss}"/>
     <path d="M64 30 Q80 30 84 44 Q72 50 66 42 Z" fill="${K}" stroke="none"/>
     <ellipse cx="60" cy="88" rx="28" ry="19" fill="#F5B3B0"/>
     <ellipse cx="50" cy="88" rx="4" ry="5" fill="${K}" stroke="none"/><ellipse cx="70" cy="88" rx="4" ry="5" fill="${K}" stroke="none"/>
     ${augen(56, 13)}`,
  ),
  schaf: tier(
    '#E9E4F5',
    `<g fill="${F.weiss}">
       <circle cx="34" cy="44" r="16"/><circle cx="60" cy="34" r="18"/><circle cx="86" cy="44" r="16"/>
       <circle cx="28" cy="70" r="15"/><circle cx="92" cy="70" r="15"/><circle cx="40" cy="92" r="15"/><circle cx="80" cy="92" r="15"/>
     </g>
     <path d="M28 52 Q12 56 14 64 Q24 66 36 60 Z M92 52 Q108 56 106 64 Q96 66 84 60 Z" fill="#4A3426"/>
     <path d="M42 54 Q42 40 60 40 Q78 40 78 54 V82 Q78 98 60 98 Q42 98 42 82 Z" fill="#4A3426"/>
     <circle cx="52" cy="60" r="5" fill="${F.weiss}" stroke="none"/><circle cx="68" cy="60" r="5" fill="${F.weiss}" stroke="none"/>
     <circle cx="52" cy="61" r="2.6" fill="${K}" stroke="none"/><circle cx="68" cy="61" r="2.6" fill="${K}" stroke="none"/>
     <path d="M54 84 Q60 89 66 84" fill="none" stroke="${F.weiss}" stroke-width="3"/>
     <circle cx="60" cy="38" r="10" fill="${F.weiss}"/>`,
  ),
  katze: tier(
    '#FCE7C8',
    `<path d="M28 50 L30 14 L54 32 Z M92 50 L90 14 L66 32 Z" fill="#F2A65A"/>
     <path d="M34 42 L35 24 L46 33 Z M86 42 L85 24 L74 33 Z" fill="${F.wange}" stroke="none"/>
     <ellipse cx="60" cy="64" rx="38" ry="34" fill="#F2A65A"/>
     <path d="M60 32 V44 M50 34 L52 44 M70 34 L68 44" fill="none" stroke-width="4"/>
     <path d="M55 72 L65 72 L60 78 Z" fill="${F.wange}" stroke-width="3"/>
     <path d="M60 78 Q54 86 48 82 M60 78 Q66 86 72 82" fill="none" stroke-width="3"/>
     <path d="M24 70 H44 M26 80 L44 76 M96 70 H76 M94 80 L76 76" fill="none" stroke-width="2.5"/>
     ${augen(60, 15)}`,
  ),
  huhn: tier(
    '#E6F4FC',
    `<path d="M48 28 Q46 12 56 14 Q58 4 66 10 Q76 6 74 22 Z" fill="${F.rot}"/>
     <ellipse cx="60" cy="66" rx="36" ry="40" fill="${F.weiss}"/>
     <path d="M54 62 L72 68 L54 76 Z" fill="${F.honigSatt}" stroke-width="4" transform="translate(-4 4)"/>
     <path d="M56 80 Q54 92 60 94 Q66 92 62 80 Z" fill="${F.rot}" stroke-width="3"/>
     ${augen(54, 14)}`,
  ),
};

export const TIER_ARTEN = Object.keys(TIER_BILDER);
