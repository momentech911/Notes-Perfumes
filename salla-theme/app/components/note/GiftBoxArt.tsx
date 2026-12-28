import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { useStore } from '@salla.sa/twilight-theme-engine/hooks/useStore';
import { Bottle } from './Bottle';

/** The black NOTE box with its bottles standing in it; a dashed outline marks each empty place. */
export function GiftBoxArt({ picks, count }: { picks: Product[]; count: number }) {
  const { name } = useStore();
  return (
    <div className="note-box" data-count={count > 3 ? 'many' : 'few'} aria-hidden="true">
      <div className="note-box__in">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="note-box__place">
            {picks[i] ? <Bottle product={picks[i]} width={200} /> : <i />}
          </span>
        ))}
      </div>
      <div className="note-box__front">
        <span>{name}</span>
      </div>
    </div>
  );
}
