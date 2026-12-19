// Kleine Bausteine: Symbol einer Karte, Tierbild, Personenfoto.
import { useMedienUrl } from '../daten/medien';
import type { Person, Tier } from '../daten/typen';
import { Pikto, Svg } from '../svg/Svg';
import { GESICHTER } from '../svg/szenen';
import { TIER_BILDER } from '../svg/tiere';

export function SchrittSymbol({ symbol, className }: { symbol: string; className?: string }) {
  const fotoId = symbol.indexOf('foto:') === 0 ? symbol.slice(5) : undefined;
  const url = useMedienUrl(fotoId);
  if (fotoId) {
    return url ? <img className={'foto-symbol ' + (className ?? '')} src={url} alt="" draggable={false} /> : null;
  }
  return <Pikto id={symbol} className={className} />;
}

export function TierBild({ tier, className }: { tier?: Tier; className?: string }) {
  const url = useMedienUrl(tier?.bildId);
  const quelle = url ?? (tier?.bildDatei ? import.meta.env.BASE_URL + tier.bildDatei : undefined);
  if (quelle) return <img className={'tierfoto ' + (className ?? '')} src={quelle} alt="" draggable={false} />;
  const art = tier?.art && TIER_BILDER[tier.art] ? tier.art : 'hund';
  return <Svg markup={TIER_BILDER[art]} className={'tierfoto ' + (className ?? '')} fuellen />;
}

export function PersonFoto({ person, groesse, className }: { person?: Person; groesse: number; className?: string }) {
  const url = useMedienUrl(person?.fotoId);
  const stil = { width: groesse, height: groesse };
  return (
    <div className={'personfoto ' + (className ?? '')} style={stil}>
      {url ? (
        <img src={url} alt="" draggable={false} />
      ) : (
        <Svg markup={GESICHTER[person?.platzhalter ?? 'neutral']} viewBox="0 0 100 100" />
      )}
    </div>
  );
}
