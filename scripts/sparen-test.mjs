// Prüft die Rechen- und Sicherungsregeln des Sparhefts: npm run test:sparen
import assert from 'node:assert/strict';
import * as D from '../public/sparen/daten.js';
const eq = assert.deepEqual;

eq([D.zuCent('3,5'), D.zuCent('0,05'), D.zuCent('12'), D.zuCent('4.2'), D.zuCent('abc'), D.zuCent('')], [350, 5, 1200, 420, 0, 0]);
eq([D.euro(123456), D.euro(-5), D.euro(0)], ['1.234,56 €', '−0,05 €', '0,00 €']);
eq(D.stuecke(388), [200, 100, 50, 20, 10, 5, 2, 1]);
const teile = { sparen: 200, erlebnisse: 100, spenden: 50, spass: 150 };
for (let c = 0; c < 3000; c++) eq(Object.values(D.aufteilen(c, teile)).reduce((a, b) => a + b), c);
eq(D.aufteilen(500, teile), teile);

// Taschengeldtage, auch über Monatsende, Jahreswechsel und Zeitumstellung
eq(D.ersteFaelligkeit('woche', 1, '2026-12-31'), '2027-01-04');
eq(D.ersteFaelligkeit('woche', 4, '2026-12-31'), '2026-12-31');
eq(D.naechsteFaelligkeit('woche', '2027-03-22'), '2027-03-29');
eq(D.naechsteFaelligkeit('monat', '2026-12-28'), '2027-01-28');
eq(D.naechsteFaelligkeit('monat', '2027-01-28'), '2027-02-28');

const s = D.leer();
Object.assign(s, { name: 'Test', faellig: '2027-01-04', geld: { cent: 500, takt: 'woche', tag: 1, teile } });
eq([D.offeneTermine(s, '2027-01-03'), D.offeneTermine(s, '2027-01-04'), D.offeneTermine(s, '2027-01-18')], [0, 1, 3]);
const b = (id, topf, cent, datum, mehr = {}) => s.buchungen.push({ id, topf, cent, text: id, datum, zeit: s.buchungen.length, ...mehr });
b('a', 'sparen', 500, '2027-01-10', { gruppe: 'g' }); b('b', 'spass', 300, '2027-01-10', { gruppe: 'g' }); b('c', 'sparen', 200, '2027-01-02'); b('d', 'sparen', -600, '2027-01-11');
eq(D.zeilen(s, 'sparen').map((z) => z.stand), [100, 700, 200]);
eq(D.streichen(s, 'a'), false, 'kein Topf darf ins Minus');
eq(D.streichen(s, 'd'), true); eq(D.streichen(s, 'b'), true); eq(D.stand(s), 200); eq(D.zurueckholen(s, 'a'), true); eq(D.stand(s), 1000);
s.ziele.sparen = { titel: 'Rad', cent: 1500, bild: 'x' };
eq(D.nochOft(s, 'sparen'), 4);

// Sicherung hin und zurück; Kaputtes wird abgelehnt
D.bilder.set('x', 'data:image/jpeg;base64,AAAA');
const text = D.sicherungsText(s), r = D.sicherungLesen(text);
eq(r.heft, s); eq(r.bilder, [['x', 'data:image/jpeg;base64,AAAA']]);
assert.throws(() => D.sicherungLesen(text.slice(0, 300))); assert.throws(() => D.sicherungLesen('{"app":"bee-relax"}'));
for (const kaputt of [(x) => { x.buchungen[0].cent = 1.5; }, (x) => { x.buchungen[0].topf = 'xy'; }, (x) => { x.geld.tag = 9; }, (x) => { delete x.buchungen; }]) { const x = structuredClone(s); kaputt(x); assert.throws(() => D.pruefen(x)); }

const tage = []; for (let d = D.ausIso('2026-01-01'); tage.length < 400; d.setDate(d.getDate() + 1)) tage.push(D.iso(d));
const auf = D.aufzuheben(tage); assert(auf.has('2026-01-31') && auf.has(tage[399]) && auf.has(tage[370]) && !auf.has('2026-01-30'));
console.log('Sparheft: alle Prüfungen bestanden');
