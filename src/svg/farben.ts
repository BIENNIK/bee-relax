// Gemeinsame Farbpalette für alle selbst gezeichneten Bilder.
// Honiggelb ist die Leitfarbe, dazu warme Cremetöne und wenige Akzente.
export const F = {
  kontur: '#3D2B1F', // dunkles Braun für alle Umrisse
  honig: '#F5B82E',
  honigHell: '#FFD873',
  honigSatt: '#FFC93C',
  creme: '#FFF6E3',
  weiss: '#FFFFFF',
  himmel: '#6FB7E9',
  himmelHell: '#E6F4FC',
  blatt: '#7BC67E',
  koralle: '#F08A6B',
  rot: '#E8584B',
  lavendel: '#A99BDB',
  holz: '#C98A3D',
  holzHell: '#F7DFA8',
  haut: '#F8C9A0',
  wange: '#F7A08A',
  grau: '#B9B2A8',
} as const;

/** Rahmen-Attribute, die jedes Piktogramm bekommt: dicke, runde Konturen. */
export const KONTUR = `stroke="${F.kontur}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
