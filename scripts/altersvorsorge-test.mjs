// Prüft den Rechenkern gegen die Beispielzahlen, mit denen er abgeglichen wurde.
import { STANDARD, rechne, zulagen, erstattung, einkommensteuer, abgeltung } from '../public/altersvorsorge/rechner.js';
let fehler = 0;
const pruefe = (name, ist, soll, tol) => {
  const ok = Math.abs(ist - soll) <= tol;
  if (!ok) fehler++;
  console.log(`${ok ? 'ok  ' : 'FEHL'} ${name}: ${ist.toFixed(3)} (Soll ${soll} ± ${tol})`);
};
const r = (x) => rechne({ ...STANDARD, ...x });
pruefe('Grundzulage bei 1.800 €', zulagen(1800, 0).grund, 540, 0);
pruefe('Grundzulage bei 360 €', zulagen(360, 0).grund, 180, 0);
pruefe('Grundzulage unter 120 €', zulagen(119, 1).grund, 0, 0);
pruefe('Kinderzulage 2 Kinder bei 300 €', zulagen(300, 2).kind, 600, 0);
pruefe('Erstattung 30 %', erstattung(1800, 540, 0.3), 162, 0.01);
pruefe('Erstattung 42 %', erstattung(1800, 540, 0.42), 442.8, 0.01);
pruefe('Netto im Monat 30 %', r({}).nettoMonat, 136.5, 0.01);
pruefe('Netto im Monat 42 %', r({ steuerHeute: 0.42 }).nettoMonat, 113.1, 0.01);
pruefe('Depot nach 30 Jahren', r({}).brutto, 189000, 500);
pruefe('ETF nach Steuern', r({}).etfNetto, 114000, 500);
pruefe('Vorteil bei 25 %', r({}).vorteil, 28000, 500);
pruefe('Kipppunkt', r({}).kipp * 100, 40, 0.6);
pruefe('Kipppunkt 42 % heute', r({ steuerHeute: 0.42 }).kipp * 100, 50, 0.6);
pruefe('Kipppunkt 1 Punkt Mehrkosten', r({ kostenAV: 0.012 }).kipp * 100, 28, 0.6);
pruefe('Kipppunkt mit Sparerpauschbetrag', r({ pauschbetrag: 1000 }).kipp * 100, 35, 0.6);
pruefe('Vorabpauschale frei bis', 1000 / (0.7 * 0.7 * 0.032), 64000, 500);
pruefe('Abgeltungsteuer', abgeltung(0) * 100, 26.375, 0.0001);
pruefe('Abgeltungsteuer mit 9 % Kirche', abgeltung(0.09) * 100, 27.995, 0.001);
for (const g of [17799, 69878, 277825]) pruefe(`Tarif stetig bei ${g}`, einkommensteuer(g + 1) - einkommensteuer(g), 0.35, 0.2);
for (const x of [{}, { modus: 'plan' }, { beitrag: 400 }, { kinder: 2 }, { alter: 20 }]) {
  const q = r(x); pruefe(`Am Kipppunkt gleich viel ${JSON.stringify(x)}`, q.avNetto(q.kipp) - q.etfNetto, 0, 0.01);
}
const p = r({ modus: 'plan' }); console.log('Plan:', p.brutto, p.etfNetto, p.kipp, 'Rendite', p.rendAV, p.rendETF);
process.exit(fehler ? 1 : 0);
