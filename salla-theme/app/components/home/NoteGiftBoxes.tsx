import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { giftBoxes, type GiftBlockData } from '../../lib/giftBox';
import { pickerIds } from '../../lib/pickers';
import { ProductCard } from '../product';
import { GiftBoxArt } from '../note/GiftBoxArt';

/**
 * Gift boxes on the home page: a tile per box size that opens the box builder, then the merchant's
 * ready-made sets. A ready-made set is a Salla product group, so Salla holds its price.
 */
export function NoteGiftBoxes({ data }: { data: GiftBlockData }) {
  const { t } = useTranslation();
  const boxes = giftBoxes(data);
  const setIds = pickerIds(data.sets);
  const { data: sets } = useQuery({
    ...product.queries.list({ source: 'selected', sourceValue: setIds, perPage: Math.max(setIds.length, 1) }),
    enabled: setIds.length > 0,
  });
  if (!boxes.length && !setIds.length) return null;

  return (
    <div className="container note-gifts">
      <div className="note-top">
        <div>
          {data.title && <h2>{data.title}</h2>}
          {data.text && <p>{data.text}</p>}
        </div>
        {boxes.length > 0 && (
          <Link to="/gift-box" className="note-btn note-btn--line">
            {data.button || t('note.gift.build', 'Build your own box')}
          </Link>
        )}
      </div>
      {boxes.length > 0 && (
        <div className="note-gifts__boxes">
          {boxes.map((box, i) => (
            <Link key={box.categoryId} to={`/gift-box?box=${i + 1}`} className="note-gifts__box">
              <span className="note-tile">
                {data.offer_active && <span className="note-badge">{t('note.gift.one_free', 'One bottle free')}</span>}
                <GiftBoxArt picks={[]} count={box.count} />
              </span>
              <h3>{box.title}</h3>
            </Link>
          ))}
        </div>
      )}
      {!!sets?.items.length && (
        <div className="s-products-list-wrapper s-products-list-vertical-cards note-gifts__sets">
          {sets.items.map((p) => (
            <ProductCard key={p.id} product={p} layout="vertical" />
          ))}
        </div>
      )}
    </div>
  );
}
