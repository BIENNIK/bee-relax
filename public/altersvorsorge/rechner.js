// Rechenkern: Altersvorsorgedepot (Regeln ab 1.1.2027) gegen normalen ETF-Sparplan.
// Reine Funktionen ohne Bildschirm. Prüfung: npm run test:altersvorsorge
// Beträge in Euro, Sätze als Anteil (0.25 = 25 %).

export const REGELN = {
  stufe1: 360, satz1: 0.5, stufe2: 1800, satz2: 0.25, // Grundzulage
  mindest: 120, kindMax: 300, bonus: 200, bonusUnter: 25,
  vertragMax: 6840, fruehestens: 65, spaetestens: 70, planBis: 85,
  teilfreistellung: 0.3, vorabFaktor: 0.7,
};

export const STANDARD = {
  alter: 37, rente: 67, beitrag: 150, steuerHeute: 0.3, steuerAlter: 0.25,
  rendite: 0.062, kostenAV: 0.002, kostenETF: 0.002,
  kinder: 0, kinderJahre: 18, pauschbetrag: 0, kirche: 0, basiszins: 0.032,
  modus: 'einmal', planBis: 85, renditeRente: 0.04,
};

const monatszins = (r) => Math.pow(1 + r, 1 / 12) - 1;

// Abgeltungsteuer inkl. Soli und ggf. Kirchensteuer (k = 0, 0.08 oder 0.09)
export const abgeltung = (k) => (1 + 0.055 + k) / (4 + k);

export function zulagen(eigenJahr, kinder) {
  const R = REGELN;
  if (eigenJahr < R.mindest) return { grund: 0, kind: 0 };
  return {
    grund: Math.min(eigenJahr, R.stufe1) * R.satz1 + Math.max(0, Math.min(eigenJahr, R.stufe2) - R.stufe1) * R.satz2,
    kind: kinder * Math.min(eigenJahr, R.kindMax),
  };
}

// Günstigerprüfung: Der Steuervorteil zählt nur, soweit er die Zulagen übersteigt.
export function erstattung(eigenJahr, zulage, satz) {
  return Math.max(0, (Math.min(eigenJahr, REGELN.stufe2) + zulage) * satz - zulage);
}

// Einkommensteuertarif 2026, § 32a EStG
export function einkommensteuer(zvE) {
  const x = Math.max(0, zvE);
  if (x <= 12348) return 0;
  if (x < 17800) { const y = (x - 12348) / 10000; return (914.51 * y + 1400) * y; }
  if (x < 69879) { const z = (x - 17799) / 10000; return (173.1 * z + 2397) * z + 1034.87; }
  if (x < 277826) return 0.42 * x - 11135.63;
  return 0.45 * x - 19470.38;
}
export const tarif = (zvE, paar) => (paar ? 2 * einkommensteuer(zvE / 2) : einkommensteuer(zvE));

// Steuersatz auf einen Betrag, der zu einem Einkommen hinzukommt (negativ: abgezogen wird)
export function satzAuf(zvE, betrag, paar, kirche) {
  if (!betrag) return 0;
  return ((tarif(zvE + betrag, paar) - tarif(zvE, paar)) / betrag) * (1 + kirche);
}

const rate = (kapital, i, n) => (Math.abs(i) < 1e-9 ? kapital / n : (kapital * i) / (1 - Math.pow(1 + i, -n)));

// Interner Zinsfuß p. a.: monatliche Einzahlungen (je Jahr gleich) gegen einen Endwert
function zinsfuss(monatlich, ende) {
  const wert = (r) => { const i = monatszins(r); let v = 0; for (const m of monatlich) for (let k = 0; k < 12; k++) v = v * (1 + i) + m; return v; };
  let a = -0.5, b = 1;
  for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (wert(m) < ende) a = m; else b = m; }
  return (a + b) / 2;
}

export function rechne(e) {
  const R = REGELN;
  const jahre = Math.max(1, Math.round(e.rente - e.alter));
  const rAV = e.rendite - e.kostenAV, rETF = e.rendite - e.kostenETF;
  const iAV = monatszins(rAV), iETF = monatszins(rETF);
  const eigen = e.beitrag * 12;
  const gefoerdert = Math.min(eigen, R.stufe2), extra = eigen - gefoerdert;
  const s = abgeltung(e.kirche), frei = 1 - R.teilfreistellung;

  let G = 0, U = 0; // Depot: geförderter und ungeförderter Teil
  let V = 0, B = 0; // ETF: Wert und versteuerte Basis (Einzahlungen + Vorabpauschalen)
  let sumZulage = 0, sumErstattung = 0, sumNetto = 0, vorabSteuer = 0, vorab = 0, restPausch = e.pauschbetrag;
  const netto = [], verlauf = [];
  for (let j = 0; j < jahre; j++) {
    const z = zulagen(eigen, j < e.kinderJahre ? e.kinder : 0);
    const zul = z.grund + z.kind;
    const bonus = j === 0 && e.alter < R.bonusUnter && eigen >= R.mindest ? R.bonus : 0;
    const er = erstattung(eigen, zul, e.steuerHeute);
    const monat = (eigen - er) / 12;
    netto.push(monat);
    sumZulage += zul + bonus; sumErstattung += er; sumNetto += monat * 12;

    // Anfang Januar: Steuer auf die Vorabpauschale des Vorjahres, bezahlt durch Verkauf von Anteilen
    restPausch = e.pauschbetrag;
    if (vorab > 0) {
      const pflichtig = vorab * frei;
      const steuer = Math.max(0, pflichtig - restPausch) * s;
      restPausch = Math.max(0, restPausch - pflichtig);
      B += vorab;
      if (steuer > 0) {
        const gewinnAnteil = Math.max(0, (V - B) / V);
        const verkauf = steuer / (1 - gewinnAnteil * frei * s);
        B *= 1 - verkauf / V; V -= verkauf; vorabSteuer += verkauf;
      }
    }
    const start = V;
    let ertragBasis = start * e.basiszins * R.vorabFaktor;
    for (let m = 0; m < 12; m++) {
      G = G * (1 + iAV) + gefoerdert / 12;
      U = U * (1 + iAV) + extra / 12;
      V = V * (1 + iETF) + monat; B += monat;
      ertragBasis += (monat * e.basiszins * R.vorabFaktor * (11 - m)) / 12;
    }
    G += zul + bonus; // Zulage kommt einmal im Jahr
    vorab = Math.max(0, Math.min(ertragBasis, V - start - monat * 12));
    verlauf.push({ alter: e.alter + j + 1, av: G + U, etf: V });
  }
  const C = extra * jahre;
  // Ungeförderter Teil: nur der Gewinn zählt, zur Hälfte ab 62 Jahren und 12 Jahren Laufzeit
  const h = e.rente >= 62 && jahre >= 12 ? 0.5 : 1;

  // Auszahlung über den Plan
  const n = Math.max(1, e.planBis - e.rente) * 12;
  const jAV = monatszins(e.renditeRente - e.kostenAV), jETF = monatszins(e.renditeRente - e.kostenETF);
  const rG = rate(G, jAV, n), rU = rate(U, jAV, n);
  const planPflichtigJahr = 12 * (rG + h * Math.max(0, rU - C / n));

  let brutto, pflichtig, etfNetto, etfBrutto;
  if (e.modus === 'plan') {
    brutto = rG + rU; pflichtig = planPflichtigJahr / 12;
    etfBrutto = rate(V, jETF, n);
    let v = V, b = B, steuer = 0;
    for (let j = 0; j < n / 12; j++) {
      let gewinn = 0;
      for (let m = 0; m < 12; m++) {
        v *= 1 + jETF;
        const teil = Math.min(1, etfBrutto / v);
        gewinn += (v - b) * teil; b *= 1 - teil; v -= etfBrutto;
      }
      steuer += Math.max(0, gewinn * frei - e.pauschbetrag) * s;
    }
    etfNetto = etfBrutto - steuer / n;
  } else {
    brutto = G + U; pflichtig = G + h * Math.max(0, U - C);
    etfBrutto = V;
    etfNetto = V - Math.max(0, (V - B) * frei - restPausch) * s;
  }
  const avNetto = (t) => brutto - pflichtig * t;
  // Für die Rendite zählt immer das Vermögen bei Rentenbeginn nach Steuern
  const eEinmal = e.modus === 'plan' ? rechne({ ...e, modus: 'einmal' }) : null;
  const avEnde = eEinmal ? eEinmal.avJetzt : avNetto(e.steuerAlter);
  const etfEnde = eEinmal ? eEinmal.etfNetto : etfNetto;
  return {
    jahre, brutto, pflichtig, etfBrutto, etfNetto, avNetto, avJetzt: avNetto(e.steuerAlter),
    vorteil: avNetto(e.steuerAlter) - etfNetto,
    kipp: (brutto - etfNetto) / pflichtig,
    kapitalAV: G + U, kapitalETF: V, planPflichtigJahr,
    sumEigen: eigen * jahre, sumZulage, sumErstattung, sumNetto, vorabSteuer,
    nettoMonat: netto[0], zulageJahr1: zulagen(eigen, e.kinder), erstattungJahr1: erstattung(eigen, zulagen(eigen, e.kinder).grund + zulagen(eigen, e.kinder).kind, e.steuerHeute),
    avEnde, etfEnde,
    rendAV: eEinmal ? eEinmal.rendAV : zinsfuss(netto, avEnde), rendETF: eEinmal ? eEinmal.rendETF : zinsfuss(netto, etfEnde),
    verlauf, extra,
  };
}
