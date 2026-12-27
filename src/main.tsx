import { createRoot } from 'react-dom/client';
import { App } from './App';
import { dauerhaftAnfragen } from './daten/medien';
import { geraetEinrichten, wachHalten } from './technik/geraet';
import { spracheEntsperren } from './technik/sprache';
import { tonEntsperren } from './technik/ton';
import { updatesEinrichten } from './technik/update';
import './index.css';

geraetEinrichten();
updatesEinrichten();
dauerhaftAnfragen();

// Jeder Tipp entsperrt den Ton (iPad-Regel) und hält den Bildschirm wach.
const entsperren = () => {
  tonEntsperren();
  spracheEntsperren();
  wachHalten();
};
document.addEventListener('touchend', entsperren, true);
document.addEventListener('click', entsperren, true);

createRoot(document.getElementById('root')!).render(<App />);
