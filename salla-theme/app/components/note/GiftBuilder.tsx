import { useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { bottlePrice, giftBoxes, giftLines, giftTotals, type GiftBlockData } from '../../lib/giftBox';
import { Bottle } from './Bottle';
import { GiftBoxArt } from './GiftBoxArt';

type Status = 'idle' | 'adding' | 'added' | 'failed';

/** The page where the shopper fills a gift box. A box holds one size: changing the box empties it. */
export function GiftBuilder({ block, initialBox = 0 }: { block: GiftBlockData | undefined; initialBox?: number }) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const boxes = giftBoxes(block);
  const [at, setAt] = useState(boxes[initialBox] ? initialBox : 0);
  const [picks, setPicks] = useState<Product[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const box = boxes[at];

  const list = useInfiniteQuery({
    queryKey: ['note-gift', box?.categoryId],
    enabled: !!box,
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) =>
      product.list({ source: 'categories', sourceValue: [box.categoryId], perPage: 32, cursor: pageParam, signal }),
    getNextPageParam: (page) => page.next || null,
  });

  if (!box) {
    return <p className="note-gift__empty">{t('note.gift.soon', 'Gift boxes will be available soon.')}</p>;
  }

  const bottles = (list.data?.pages ?? []).flatMap((p) => p.items);
  const { full, due, freeIndex } = giftTotals(picks.map(bottlePrice), box.count);
  const left = box.count - picks.length;
  const offer = !!block?.offer_active;
  const busy = status === 'adding';

  const change = (next: Product[]) => {
    setStatus('idle');
    setPicks(next);
  };

  const addBox = async () => {
    const cart = window.salla?.cart;
    if (!cart || left > 0 || busy) return;
    setStatus('adding');
    let rest = giftLines(picks);
    try {
      // One after another: the cart is one order on the server, and parallel adds can overwrite each other.
      while (rest.length) {
        await cart.addItem(rest[0]);
        rest = rest.slice(1);
      }
      setPicks([]);
      setStatus('added');
    } catch {
      // Keep only what is not in the cart yet, so nothing is added twice.
      const byId = new Map(picks.map((p) => [Number(p.id), p]));
      setPicks(rest.flatMap(({ id, quantity }) => Array<Product>(quantity).fill(byId.get(id) as Product)));
      setStatus('failed');
    }
  };

  return (
    <div className="note-gift">
      <div className="note-gift__side">
        <div className="note-seg" role="group" aria-label={t('note.gift.size', 'Box size')}>
          {boxes.map((b, i) => (
            <button
              key={b.categoryId}
              type="button"
              aria-pressed={i === at}
              disabled={busy}
              onClick={() => {
                if (i === at) return;
                setAt(i);
                change([]);
              }}
            >
              {b.title}
            </button>
          ))}
        </div>
        <div className="note-tile">
          <GiftBoxArt picks={picks} count={box.count} />
        </div>
        <ul className="note-gift__picked">
          {picks.map((p, i) => (
            <li key={`${p.id}-${i}`}>
              <button
                type="button"
                disabled={busy}
                aria-label={`${t('note.gift.remove', 'Remove')} ${p.name}`}
                onClick={() => change(picks.filter((_, k) => k !== i))}
              >
                {p.name}
                {offer && i === freeIndex && <b>{t('note.gift.free', 'Free')}</b>}
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="note-gift__bar">
          <div>
            <p role="status">
              {t('note.gift.chosen', 'Chosen')}: {picks.length} / {box.count}
            </p>
            {picks.length > 0 && (
              <p className="note-gift__price">
                <b>{format(offer ? due : full)}</b> {offer && due < full && <s>{format(full)}</s>}
              </p>
            )}
          </div>
          <button type="button" className="note-btn" disabled={left > 0 || busy} onClick={addBox}>
            {busy ? t('note.gift.adding', 'Adding…') : t('note.gift.add_box', 'Add the box to cart')}
          </button>
        </div>
        <div role="status">
          {status === 'added' && (
            <p className="note-gift__done">
              {t('note.gift.added', 'Your box is in the cart.')}{' '}
              <Link to="/cart" className="note-link">
                {t('note.gift.view_cart', 'View cart')}
              </Link>
            </p>
          )}
          {status === 'failed' && (
            <p className="note-gift__done">
              {t('note.gift.failed', 'These bottles were not added. Remove or replace them, or check your cart.')}{' '}
              <Link to="/cart" className="note-link">
                {t('note.gift.view_cart', 'View cart')}
              </Link>
            </p>
          )}
        </div>
      </div>
      <div>
        <ul className="note-gift__list" aria-busy={list.isPending}>
          {bottles.map((p) => {
            const times = picks.filter((x) => x.id === p.id).length;
            const out = p.is_out_of_stock || !p.is_available;
            return (
              <li key={p.id}>
                <Bottle product={p} width={120} />
                <div>
                  <h3>{p.name}</h3>
                  {p.subtitle && <p className="note-mute">{p.subtitle}</p>}
                  <p>{format(bottlePrice(p))}</p>
                </div>
                <button
                  type="button"
                  disabled={!left || out || busy}
                  aria-label={`${t('note.gift.add', 'Add')}: ${p.name}`}
                  onClick={() => change([...picks, p])}
                >
                  {out ? t('pages.products.out_of_stock', 'Out of stock') : t('note.gift.add', 'Add')}
                  {times > 0 && ` (${times})`}
                </button>
              </li>
            );
          })}
        </ul>
        {list.isPending && <p className="note-mute">{t('note.loading', 'Loading…')}</p>}
        {(list.isError || (list.isSuccess && !bottles.length)) && (
          <p className="note-mute">{t('note.gift.no_bottles', 'No bottles to show in this size right now.')}</p>
        )}
        {list.hasNextPage && (
          <button type="button" className="note-btn note-btn--line" disabled={list.isFetchingNextPage} onClick={() => list.fetchNextPage()}>
            {t('note.gift.more', 'Show more perfumes')}
          </button>
        )}
      </div>
    </div>
  );
}
