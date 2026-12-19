// Berechnet Größe und Position aller Karten. Die Biene nutzt dieselben Zahlen,
// damit sie genau auf der Karte landet, die als Nächstes dran ist.

export interface KartenMass {
  x: number; // linke Kante des Platzes (Tippfläche)
  slot: number; // Breite des Platzes
  w: number; // Kartenbreite
  h: number; // Kartenhöhe
  foto: number; // Durchmesser Personenfoto
  top: number; // Oberkante der Karte
}

export interface Layout {
  karten: KartenMass[];
  reiheTop: number;
  reiheHoehe: number;
  biene: number; // Größe der Biene
}

export const GROESSER = 1.3; // Die aktuelle Karte ist 30 % größer

export function berechneLayout(b: number, h: number, n: number, aktuell: number): Layout {
  const rand = b * 0.025;
  const verfuegbar = b - 2 * rand;
  const einheit = verfuegbar / (n + (aktuell >= 0 ? GROESSER - 1 : 0));
  const reiheTop = h * 0.29;
  const reiheHoehe = h * 0.69;
  const karten: KartenMass[] = [];
  let x = rand;
  for (let i = 0; i < n; i++) {
    const faktor = i === aktuell ? GROESSER : 1;
    const slot = einheit * faktor;
    let w = Math.min(slot * 0.84, b * 0.235 * faktor);
    let kh = w * 1.28;
    let foto = w * 0.56;
    const maxH = reiheHoehe * 0.9 - foto * 0.5;
    if (kh > maxH) {
      kh = maxH;
      w = Math.min(w, kh / 1.05);
      foto = w * 0.56;
    }
    const top = reiheTop + (reiheHoehe - (kh + foto * 0.5)) / 2;
    karten.push({ x, slot, w, h: kh, foto, top });
    x += slot;
  }
  return { karten, reiheTop, reiheHoehe, biene: Math.min(b, h) * 0.13 };
}
