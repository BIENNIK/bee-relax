// Texte, Figuren und Spielinhalte. Hier lässt sich alles leicht ändern oder ergänzen.
const svg = (s) => `<svg viewBox="0 0 120 120" aria-hidden="true">${s}</svg>`;

export const FIGUR = {
  sparen: svg(`<path d="M40 88h12v20a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4zM68 88h12v20a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="#d98f86"/>
<ellipse cx="60" cy="80" rx="33" ry="28" fill="#f7b9ae"/><path d="M60 108a33 28 0 0 0 33-28c0-6-2-11-5-15 1 22-18 34-44 34 5 6 10 9 16 9z" fill="#e9a096"/>
<path d="M28 34C20 22 20 12 24 8c10 2 20 8 24 16zM92 34c8-12 8-22 4-26-10 2-20 8-24 16z" fill="#e9a096"/><path d="M31 27c-3-6-4-10-3-13 5 2 10 6 12 10zM89 27c3-6 4-10 3-13-5 2-10 6-12 10z" fill="#c9756d"/>
<ellipse cx="60" cy="43" rx="34" ry="29" fill="#fbcabf"/><path d="M32 31a34 29 0 0 1 33-16c-14 1-25 8-29 20-2 4-6 1-4-4z" fill="#fde1d9"/>
<ellipse cx="60" cy="52" rx="15" ry="11" fill="#f0998d"/><ellipse cx="54.500" cy="52" rx="2.600" ry="4" fill="#8c423b"/><ellipse cx="65.500" cy="52" rx="2.600" ry="4" fill="#8c423b"/>
<circle cx="43" cy="39" r="4.500" fill="#3a1f1c"/><circle cx="77" cy="39" r="4.500" fill="#3a1f1c"/><circle cx="44.500" cy="37.500" r="1.500" fill="#fff"/><circle cx="78.500" cy="37.500" r="1.500" fill="#fff"/>
<path d="M32 66c16 10 40 10 56 0 4 3 4 9 1 12-18 9-40 9-58 0-3-3-3-9 1-12z" fill="#ffc928"/><path d="M31 78c18 9 40 9 58 0 1-1 2-3 2-5-20 9-42 9-62 0 0 2 1 4 2 5z" fill="#e5a50a"/><path d="M74 76l13-3 6 25-7-1-4 4-4-4z" fill="#f2b510"/>`),
  erlebnisse: svg(`<path d="M38 52C44 82 56 92 60 114M62 40c2 34 0 50-2 74M84 54C78 84 64 92 60 114" fill="none" stroke="#5d6b45" stroke-width="2"/>
${[[36, 36, 20, '#2196f3', '#1467b8', '#8fd0ff'], [84, 38, 20, '#ff8a1f', '#d35f00', '#ffcf94'], [60, 27, 22, '#e91e63', '#ad1457', '#ff9cc0'], [47, 62, 17, '#ffc928', '#dc9a00', '#fff0ad'], [74, 65, 16, '#8e5bd0', '#6334a0', '#d0b2f5']].map(([x, y, r, a, b, c]) => `<path d="M${x - 4} ${y + r * 1.18 + 4}l4-6 4 6z" fill="${b}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.16}" fill="${b}"/><ellipse cx="${x - r * 0.08}" cy="${y - r * 0.08}" rx="${r * 0.9}" ry="${r * 1.04}" fill="${a}"/><ellipse cx="${x - r * 0.4}" cy="${y - r * 0.5}" rx="${r * 0.2}" ry="${r * 0.32}" fill="${c}" transform="rotate(25 ${x - r * 0.4} ${y - r * 0.5})"/>`).join('')}`),
  spenden: svg(`<path d="M60 106C20 78 10 56 14 38c5-22 34-26 46-4 12-22 41-18 46 4 4 18-6 40-46 68z" fill="#c2185b"/><path d="M58 98C22 72 14 54 18 39c5-18 30-20 40 0 1 2 3 2 4 0 9-18 32-17 37-1 4 15-6 35-41 60z" fill="#f0467f"/><path d="M27 48c-3-12 6-20 15-18" fill="none" stroke="#ffb3cc" stroke-width="7" stroke-linecap="round"/>
<circle cx="47" cy="56" r="4" fill="#5b0a2b"/><circle cx="73" cy="56" r="4" fill="#5b0a2b"/><path d="M50 66c5 7 15 7 20 0" fill="none" stroke="#5b0a2b" stroke-width="4" stroke-linecap="round"/>`),
  spass: svg(`<path d="M60 18L94 98c-20 12-48 12-68 0z" fill="#ff8a1f"/><path d="M60 18l34 80c-6 4-13 6-21 8z" fill="#e06a00"/>
<path d="M50 42l19 16 5 12-31-13zM36 74l49 21c-6 4-9 5-14 6L31 86z" fill="#fff3dc"/><circle cx="60" cy="34" r="4" fill="#2196f3"/><circle cx="57" cy="72" r="5" fill="#e91e63"/><circle cx="80" cy="80" r="5" fill="#2196f3"/><circle cx="42" cy="95" r="4.500" fill="#87b144"/>
<path d="M22 98c5-6 11-4 14 1 4-5 11-5 14 1 4-5 12-5 15 0 4-6 11-6 14 0 4-5 12-6 18-2 3 7-6 11-12 10-15 5-41 5-54 0-7 0-12-5-9-10z" fill="#ffc928"/><path d="M60 4l4 8 9-3-3 9 8 4-8 4 3 9-9-3-4 8-4-8-9 3 3-9-8-4 8-4-3-9 9 3z" fill="#e91e63"/>`),
};

export const TOPF = {
  sparen: { name: 'Sparen', kurz: 'Für große Wünsche, die etwas länger dauern.', ziel: 'Mein großes Sparziel', fertig: 'Wunsch erfüllt', spruch: 'Jede kleine Münze bringt dich deinem großen Ziel ein Stück näher!', beispiel: 'zum Beispiel ein Fahrrad' },
  erlebnisse: { name: 'Erlebnisse', kurz: 'Für Ausflüge, Kino, Eis oder tolle Abenteuer.', ziel: 'Mein nächstes Erlebnis', fertig: 'Erlebt', spruch: 'Die schönsten Schätze sind tolle Erinnerungen!', beispiel: 'zum Beispiel ins Kino gehen' },
  spenden: { name: 'Spenden', kurz: 'Um anderen Menschen oder Tieren zu helfen.', ziel: 'Dafür möchte ich spenden', fertig: 'Gespendet', spruch: 'Teilen macht die Welt ein großes Stück freundlicher!', beispiel: 'zum Beispiel für das Tierheim' },
  spass: { name: 'Spaß', kurz: 'Für kleine Wünsche, Spielsachen und mehr.', ziel: 'Das wünsche ich mir gerade', fertig: 'Wunsch erfüllt', spruch: 'Manchmal darf man sich auch eine kleine Freude gönnen!', beispiel: 'zum Beispiel ein Sammelheft' },
};
export const WOFUER = {
  sparen: ['Großer Wunsch', 'Fahrrad', 'Technik', 'Spielzeug'],
  erlebnisse: ['Eis', 'Kino', 'Schwimmbad', 'Zoo', 'Ausflug'],
  spenden: ['Tierheim', 'Menschen in Not', 'Natur', 'Schulaktion'],
  spass: ['Spielzeug', 'Süßes', 'Sticker', 'Buch', 'Zeitschrift'],
};
export const WOHER = ['Schon gespart', 'Geschenk', 'Selbst verdient', 'Taschengeld', 'Gefunden', 'Rückgeld'];

// Die ersten 6 gibt es sofort, jede geschaffte Spielrunde bringt einen neuen.
export const STICKER = ['⭐️', '❤️', '🌈', '☀️', '🍦', '⚽️', '🦄', '🚀', '🐶', '🎸', '🚲', '🦖', '🐱', '🎮', '🏰', '🐬', '🎨', '🛹', '🦊', '🎡', '🐼', '🍿', '🏆', '🪐', '🐝', '🎁', '🦋', '👑', '⛺️', '🐧'];

export const SPIELE = {
  topf: { name: 'Welcher Topf passt?', text: 'Ordne Wünsche deinen Töpfen zu.' },
  zahlen: { name: 'Genau bezahlen', text: 'Lege Münzen, bis der Preis stimmt.' },
  brauchen: { name: 'Brauchen oder wünschen?', text: 'Was ist wichtig, was ist schön?' },
  warten: { name: 'Wie lange sparen?', text: 'Rechne aus, wann es reicht.' },
};
// [Text, passende Töpfe, Erklärung]
export const FRAGEN_TOPF = [
  ['Ein neues Fahrrad für 180 €', ['sparen'], 'Das kostet viel. Dafür sparst du über längere Zeit.'],
  ['Eine Kugel Eis mit Freunden', ['erlebnisse', 'spass'], 'Eis essen ist ein kleines Erlebnis und macht Spaß. Beides passt.'],
  ['Futter für Tiere im Tierheim', ['spenden'], 'Damit hilfst du Tieren, die niemanden haben.'],
  ['Ein Päckchen Sammelkarten', ['spass'], 'Ein kleiner Wunsch für zwischendurch.'],
  ['Ein Ausflug in den Kletterpark', ['erlebnisse'], 'Daran erinnerst du dich noch lange.'],
  ['Ein großes Bauset für 90 €', ['sparen'], 'Ein großer Wunsch braucht Geduld.'],
  ['Eine Spende für Kinder in Not', ['spenden'], 'Teilen hilft Menschen, die weniger haben.'],
  ['Kino mit Popcorn', ['erlebnisse'], 'Kino ist ein Erlebnis, auf das du dich freuen kannst.'],
  ['Ein Comic am Kiosk', ['spass'], 'Eine kleine Freude, die du dir gleich gönnen kannst.'],
  ['Bäume pflanzen lassen', ['spenden'], 'Das hilft der Natur und uns allen.'],
  ['Eine eigene Gitarre', ['sparen'], 'Gute Instrumente kosten viel. Sparen lohnt sich.'],
  ['Ein Tag im Schwimmbad', ['erlebnisse'], 'Ein schöner Tag ist auch etwas wert.'],
  ['Ein Flummi für 1 €', ['spass'], 'Klein, günstig und lustig: ein Fall für den Spaß-Topf.'],
];
// [Text, 'b' brauchen | 'w' wünschen, Erklärung]
export const FRAGEN_BRAUCHEN = [
  ['Warme Winterschuhe', 'b', 'Ohne warme Schuhe wird es im Winter kalt.'],
  ['Schuhe, die beim Laufen blinken', 'w', 'Schuhe brauchst du. Dass sie blinken, ist ein Wunsch.'],
  ['Wasser zum Trinken', 'b', 'Jeder Mensch muss trinken.'],
  ['Limonade', 'w', 'Lecker, aber gegen Durst reicht Wasser.'],
  ['Ein Heft für die Schule', 'b', 'Damit lernst du, also brauchst du es.'],
  ['Das fünfte Kuscheltier', 'w', 'Kuschelig, aber eher ein Wunsch.'],
  ['Zahnpasta', 'b', 'Sie hält deine Zähne gesund.'],
  ['Ein Videospiel', 'w', 'Macht Spaß, ist aber ein Wunsch.'],
  ['Mittagessen', 'b', 'Essen gibt dir Kraft.'],
  ['Gummibärchen', 'w', 'Ein süßer Wunsch.'],
  ['Medizin, wenn du krank bist', 'b', 'Sie hilft dir, gesund zu werden.'],
  ['Eine zweite Sonnenbrille', 'w', 'Eine reicht zum Schutz. Die zweite ist ein Wunsch.'],
  ['Ein Fahrradhelm', 'b', 'Er schützt deinen Kopf.'],
];
export const WAREN = [['Radiergummi', 90], ['Brezel', 110], ['Apfel', 60], ['Kugel Eis', 180], ['Stickertüte', 130], ['Bleistift', 70], ['Postkarte', 150], ['Kakao', 240], ['Comic', 390], ['Seifenblasen', 220], ['Ball', 460], ['Zeitschrift', 370], ['Armband', 280], ['Kartenspiel', 650]];
export const ZIELE = [['Skateboard', [24, 30, 36, 40]], ['Kinobesuch', [10, 12, 15]], ['Rucksack', [20, 25, 28]], ['Fußball', [15, 18, 20]], ['Brettspiel', [16, 20, 24]], ['Kopfhörer', [18, 21, 30]]];
