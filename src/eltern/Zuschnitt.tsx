// Foto zuschneiden: verschieben mit dem Finger, Größe mit dem Regler. Rund (Personen) oder eckig (Symbole).
import { useEffect, useRef, useState } from 'react';
import { bildLaden, bildSpeichern } from './bilder';
import { Dialog, Knopf } from './ui';

export function Zuschnitt({
  datei,
  rund,
  onFertig,
  onAbbruch,
}: {
  datei: File;
  rund: boolean;
  onFertig: (medienId: string) => void;
  onAbbruch: () => void;
}) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // Mittelpunkt-Verschiebung in Rahmen-Pixeln
  const start = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const RAHMEN = 300;

  useEffect(() => {
    bildLaden(datei).then(setImg).catch(onAbbruch);
  }, [datei, onAbbruch]);

  if (!img) return null;
  const basis = RAHMEN / Math.min(img.naturalWidth, img.naturalHeight); // Bild füllt den Rahmen
  const skala = basis * zoom;
  const bw = img.naturalWidth * skala;
  const bh = img.naturalHeight * skala;
  const grenzX = (bw - RAHMEN) / 2;
  const grenzY = (bh - RAHMEN) / 2;
  const px = Math.max(-grenzX, Math.min(grenzX, pos.x));
  const py = Math.max(-grenzY, Math.min(grenzY, pos.y));

  const bewegen = (x: number, y: number) => {
    if (!start.current) return;
    setPos({ x: start.current.px + x - start.current.x, y: start.current.py + y - start.current.y });
  };

  const speichern = async () => {
    const g = RAHMEN / skala;
    const cx = img.naturalWidth / 2 - px / skala;
    const cy = img.naturalHeight / 2 - py / skala;
    const id = await bildSpeichern(img, { max: 600, ausschnitt: { x: cx - g / 2, y: cy - g / 2, g } });
    onFertig(id);
  };

  return (
    <Dialog titel="Foto zuschneiden" onSchliessen={onAbbruch}>
      <div
        className={'zuschnitt-rahmen' + (rund ? ' rund' : '')}
        style={{ width: RAHMEN, height: RAHMEN }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current = { x: t.clientX, y: t.clientY, px, py };
        }}
        onTouchMove={(e) => bewegen(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={() => (start.current = null)}
        onMouseDown={(e) => (start.current = { x: e.clientX, y: e.clientY, px, py })}
        onMouseMove={(e) => bewegen(e.clientX, e.clientY)}
        onMouseUp={() => (start.current = null)}
        onMouseLeave={() => (start.current = null)}
      >
        <img
          src={img.src}
          alt=""
          draggable={false}
          style={{
            width: bw,
            height: bh,
            left: (RAHMEN - bw) / 2 + px,
            top: (RAHMEN - bh) / 2 + py,
          }}
        />
        <div className="zuschnitt-maske" />
      </div>
      <p className="hinweis">Mit dem Finger verschieben, mit dem Regler vergrößern.</p>
      <input
        type="range"
        className="regler"
        min={1}
        max={4}
        step={0.01}
        value={zoom}
        onChange={(e) => setZoom(Number(e.target.value))}
      />
      <div className="knopf-reihe">
        <Knopf art="haupt" onClick={speichern}>
          Übernehmen
        </Knopf>
        <Knopf art="leise" onClick={onAbbruch}>
          Abbrechen
        </Knopf>
      </div>
    </Dialog>
  );
}
