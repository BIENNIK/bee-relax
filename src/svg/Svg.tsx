import { memo } from 'react';
import { KONTUR } from './farben';
import { piktoSvg } from './piktos';
import { bieneSvg } from './biene';
import { ROUTINEN_SYMBOLE, WETTER } from './szenen';

interface Props {
  markup: string;
  viewBox?: string;
  className?: string;
  style?: React.CSSProperties;
  fuellen?: boolean;
}

/** Zeigt selbst gezeichnetes SVG-Markup an. */
export const Svg = memo(function Svg({ markup, viewBox = '0 0 120 120', className, style, fuellen }: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      className={className}
      style={style}
      aria-hidden="true"
      preserveAspectRatio={fuellen ? 'xMidYMid slice' : undefined}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
});

/** Piktogramm aus der Bibliothek (mit Konturen). */
export function Pikto({ id, className, style }: { id: string; className?: string; style?: React.CSSProperties }) {
  const inhalt = piktoSvg(id) ?? ROUTINEN_SYMBOLE[id]?.svg ?? WETTER[id];
  if (!inhalt) return null;
  return <Svg markup={`<g ${KONTUR}>${inhalt}</g>`} className={className} style={style} />;
}

export const Biene = memo(function Biene({
  schlaf,
  className,
  style,
}: {
  schlaf?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  return <Svg markup={bieneSvg({ schlaf })} viewBox="0 0 200 200" className={className} style={style} />;
});
