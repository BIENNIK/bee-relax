// Die Biene: App-Icon und Maskottchen. Format 200 x 200.
import { F } from './farben';

let zaehler = 0;

export function bieneSvg(opts: { schlaf?: boolean; entspannt?: boolean } = {}): string {
  const id = `bk${++zaehler}`;
  const K = F.kontur;
  const augen = opts.entspannt
    ? `<path d="M57 113 Q66 102 75 113 M85 113 Q94 102 103 113" fill="none" stroke-width="6.5"/>`
    : opts.schlaf
    ? `<path d="M56 112 Q66 120 76 112 M84 112 Q94 120 104 112" fill="none" stroke-width="6"/>`
    : `<circle cx="66" cy="110" r="9" fill="${K}" stroke="none"/>
       <circle cx="94" cy="110" r="9" fill="${K}" stroke="none"/>
       <circle cx="69" cy="106" r="3.2" fill="#fff" stroke="none"/>
       <circle cx="97" cy="106" r="3.2" fill="#fff" stroke="none"/>`;
  const mund = opts.entspannt
    ? `<path d="M70 130 Q80 139 90 130" fill="none" stroke-width="6"/>`
    : opts.schlaf
    ? `<path d="M74 134 Q80 138 86 134" fill="none" stroke-width="5"/>`
    : `<path d="M68 130 Q80 142 92 130" fill="none" stroke-width="6"/>`;
  return `
  <g stroke="${K}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M78 70 Q70 40 52 32" fill="none"/>
    <path d="M100 66 Q106 38 126 30" fill="none"/>
    <circle cx="50" cy="31" r="8" fill="${K}"/>
    <circle cx="128" cy="29" r="8" fill="${K}"/>
    <g class="fluegel">
      <ellipse cx="112" cy="62" rx="26" ry="36" transform="rotate(-25 112 62)" fill="#EAF6FD"/>
      <ellipse cx="148" cy="74" rx="22" ry="30" transform="rotate(22 148 74)" fill="#EAF6FD"/>
    </g>
    <path d="M160 114 L186 110 L164 132 Z" fill="${K}"/>
    <clipPath id="${id}"><ellipse cx="100" cy="120" rx="64" ry="52"/></clipPath>
    <ellipse cx="100" cy="120" rx="64" ry="52" fill="${F.honigSatt}"/>
    <g clip-path="url(#${id})" stroke="none" fill="${K}">
      <rect x="116" y="60" width="17" height="120"/>
      <rect x="146" y="60" width="17" height="120"/>
    </g>
    <ellipse cx="100" cy="120" rx="64" ry="52" fill="none"/>
    <ellipse cx="56" cy="128" rx="9" ry="6" fill="${F.wange}" stroke="none"/>
    <ellipse cx="104" cy="128" rx="9" ry="6" fill="${F.wange}" stroke="none"/>
    ${augen}
    ${mund}
  </g>`;
}

/** App-Icon „bee-relax" (512 x 512): entspannte Biene in weichem Honigschein. */
export function iconSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="schein" cx="50%" cy="54%" r="50%">
      <stop offset="0%" stop-color="#FFE9A6"/>
      <stop offset="62%" stop-color="${F.honigHell}"/>
      <stop offset="100%" stop-color="${F.honig}"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#schein)"/>
  <circle cx="256" cy="276" r="196" fill="#FFF3C8" opacity="0.55"/>
  <path d="M96 404 Q96 352 150 352 Q164 316 210 318 Q240 290 284 304 Q326 290 352 326 Q414 322 418 372 Q420 412 380 414 L132 414 Q96 414 96 404 Z" fill="#FFFDF6" stroke="${F.kontur}" stroke-width="12" stroke-linejoin="round"/>
  <g transform="translate(72 52) scale(1.84) rotate(-6 100 120)">${bieneSvg({ entspannt: true })}</g>
</svg>`;
}

/** Logo mit Schriftzug für README und Elternmodus. */
export function logoSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 200" width="620" height="200">
  <circle cx="100" cy="104" r="88" fill="${F.honigHell}"/>
  <g transform="translate(8 6) scale(0.92) rotate(-6 100 120)">${bieneSvg({ entspannt: true })}</g>
  <text x="212" y="128" font-family="'Arial Rounded MT Bold','Nunito','Varela Round',-apple-system,sans-serif" font-size="84" font-weight="800" fill="${F.kontur}" letter-spacing="-1">bee<tspan fill="${F.honig}">-</tspan>relax</text>
</svg>`;
}
