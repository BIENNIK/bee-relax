// Hilfen für Fotos und Töne im Elternmodus.
import { dateiLesen, speichereMedium } from '../daten/medien';
import { neueId } from '../daten/start';

/** Bild verkleinern und als JPEG speichern. Ausschnitt optional (für runde/quadratische Fotos). */
export function bildSpeichern(
  img: HTMLImageElement,
  opts: { max: number; ausschnitt?: { x: number; y: number; g: number } },
): Promise<string> {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  if (opts.ausschnitt) {
    c.width = c.height = opts.max;
    const a = opts.ausschnitt;
    ctx.drawImage(img, a.x, a.y, a.g, a.g, 0, 0, opts.max, opts.max);
  } else {
    const f = Math.min(1, opts.max / Math.max(img.naturalWidth, img.naturalHeight));
    c.width = Math.round(img.naturalWidth * f);
    c.height = Math.round(img.naturalHeight * f);
    ctx.drawImage(img, 0, 0, c.width, c.height);
  }
  return new Promise((resolve, reject) => {
    c.toBlob(
      (blob) => {
        if (!blob) return reject(new Error('Bild konnte nicht gespeichert werden'));
        dateiLesen(blob)
          .then((daten) => {
            const id = neueId('bild');
            return speichereMedium({ id, mime: 'image/jpeg', daten }).then(() => resolve(id));
          })
          .catch(reject);
      },
      'image/jpeg',
      0.86,
    );
  });
}

export function bildLaden(datei: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(datei);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Bild konnte nicht gelesen werden'));
    img.src = url;
  });
}

export async function tonSpeichern(datei: Blob, mime?: string): Promise<string> {
  const daten = await dateiLesen(datei);
  const id = neueId('ton');
  await speichereMedium({ id, mime: mime || datei.type || 'audio/mpeg', daten });
  return id;
}

/** Datei-Auswahl öffnen (Kamera oder Mediathek auf dem iPad). */
export function dateiWaehlen(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.style.display = 'none';
    input.onchange = () => {
      resolve(input.files && input.files[0] ? input.files[0] : null);
      input.remove();
    };
    document.body.appendChild(input);
    input.click();
  });
}

// ---------- Ton aufnehmen (funktioniert auch auf älteren iPads: WAV per Web Audio) ----------

export interface Aufnahme {
  stopp: () => Promise<Blob>;
}

export async function aufnahmeStarten(): Promise<Aufnahme> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const W = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const ctx = new (W.AudioContext || W.webkitAudioContext)!();
  const quelle = ctx.createMediaStreamSource(stream);
  const proz = ctx.createScriptProcessor(4096, 1, 1);
  const teile: Float32Array[] = [];
  proz.onaudioprocess = (e) => teile.push(new Float32Array(e.inputBuffer.getChannelData(0)));
  quelle.connect(proz);
  proz.connect(ctx.destination);
  return {
    stopp: async () => {
      proz.disconnect();
      quelle.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      const rate = ctx.sampleRate;
      ctx.close().catch(() => undefined);
      return wav(teile, rate);
    },
  };
}

function wav(teile: Float32Array[], rate: number): Blob {
  let laenge = 0;
  teile.forEach((t) => (laenge += t.length));
  const daten = new Float32Array(laenge);
  let o = 0;
  teile.forEach((t) => {
    daten.set(t, o);
    o += t.length;
  });
  // Stille am Anfang und Ende abschneiden
  let start = 0;
  let ende = daten.length;
  while (start < ende && Math.abs(daten[start]) < 0.02) start++;
  while (ende > start && Math.abs(daten[ende - 1]) < 0.02) ende--;
  start = Math.max(0, start - rate * 0.05);
  ende = Math.min(daten.length, ende + rate * 0.1);
  const s = daten.subarray(start, ende);
  const buf = new ArrayBuffer(44 + s.length * 2);
  const v = new DataView(buf);
  const str = (p: number, t: string) => {
    for (let i = 0; i < t.length; i++) v.setUint8(p + i, t.charCodeAt(i));
  };
  str(0, 'RIFF');
  v.setUint32(4, 36 + s.length * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, s.length * 2, true);
  for (let i = 0; i < s.length; i++) {
    const x = Math.max(-1, Math.min(1, s[i]));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}
