// Export/Import der kompletten Konfiguration inkl. Fotos und Töne als eine Datei.
import { alleMedien, alleMedienLoeschen, speichereMedium } from './medien';
import { alleTage, ersetzeConfig, holeConfig, setzeTage } from './speicher';
import type { Config, Tagesdaten } from './typen';

interface Sicherung {
  app: 'bee-relax';
  version: 1;
  erstellt: string;
  config: Config;
  tage: Tagesdaten[];
  medien: { id: string; mime: string; base64: string }[];
}

function zuBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let s = '';
  const block = 0x8000;
  for (let i = 0; i < bytes.length; i += block) {
    s += String.fromCharCode.apply(null, Array.prototype.slice.call(bytes.subarray(i, i + block)) as number[]);
  }
  return btoa(s);
}

function ausBase64(b64: string): ArrayBuffer {
  const s = atob(b64);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes.buffer;
}

export async function exportieren(): Promise<void> {
  const medien = await alleMedien();
  const daten: Sicherung = {
    app: 'bee-relax',
    version: 1,
    erstellt: new Date().toISOString(),
    config: holeConfig(),
    tage: alleTage(),
    medien: medien.map((m) => ({ id: m.id, mime: m.mime, base64: zuBase64(m.daten) })),
  };
  const d = new Date();
  const name = `bee-relax-sicherung-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}.json`;
  const blob = new Blob([JSON.stringify(daten)], { type: 'application/json' });

  // Auf dem iPad: Teilen-Menü („In Dateien sichern"), sonst normaler Download
  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
  try {
    const datei = new File([blob], name, { type: 'application/json' });
    if (nav.canShare && nav.canShare({ files: [datei] })) {
      await navigator.share({ files: [datei], title: name });
      return;
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 2000);
}

export async function importieren(text: string): Promise<void> {
  const d = JSON.parse(text) as Sicherung;
  if (!d || d.app !== 'bee-relax' || !d.config || !d.config.routinen) throw new Error('Das ist keine bee-relax-Sicherung.');
  await alleMedienLoeschen();
  for (const m of d.medien || []) await speichereMedium({ id: m.id, mime: m.mime, daten: ausBase64(m.base64) });
  ersetzeConfig(d.config);
  setzeTage(d.tage || []);
}
