import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { pickerIds } from './pickers';

/**
 * Gift boxes. The shopper fills a box with bottles of one size and the cheapest one is free.
 *
 * Salla owns the price: each box size is a Salla category holding that size's bottles as products,
 * with a "buy X, get Y" offer on the category (buy 4 get 1, or buy 2 get 1). The theme only helps the
 * shopper fill the box and puts the bottles in the cart; it never changes a price itself.
 */

/** One box size, as the merchant sets it in the gift-boxes home block. */
export interface GiftBox {
  title: string;
  /** Bottles in the box, the free one included. */
  count: number;
  /** The category that holds this size's bottles. */
  categoryId: number;
}

export interface GiftBlockData {
  path?: string;
  title?: string;
  text?: string;
  button?: string;
  boxes?: Array<{ title?: string; count?: number | string; category?: unknown }>;
  sets?: unknown;
  /** The merchant switches this on once the offers run in Salla; until then no saving is promised. */
  offer_active?: boolean;
  [key: string]: unknown;
}

export const GIFT_BLOCK = 'note-gift-boxes';

/** The boxes a shopper can fill: those with a category and at least two bottles. */
export function giftBoxes(data: GiftBlockData | undefined): GiftBox[] {
  return (data?.boxes ?? []).flatMap((box) => {
    const count = Math.floor(Number(box.count));
    const [categoryId] = pickerIds(box.category);
    if (!categoryId || !(count >= 2)) return [];
    return [{ title: box.title ?? '', count, categoryId }];
  });
}

/** The gift-boxes block among the home page's blocks (`home.` prefix or not). */
export function findGiftBlock(blocks: Array<{ path?: string }> | undefined): GiftBlockData | undefined {
  return blocks?.find((b) => b.path?.replace(/^home\./, '') === GIFT_BLOCK) as GiftBlockData | undefined;
}

/** What the shopper pays for one bottle now. */
export function bottlePrice(product: Pick<Product, 'price' | 'sale_price' | 'is_on_sale'>): number {
  const price = product.is_on_sale && product.sale_price ? product.sale_price : product.price;
  const n = Number(price);
  return Number.isFinite(n) ? n : 0;
}

/** The box's total, and the total with its cheapest bottle free once the box is full. */
export function giftTotals(prices: number[], count: number): { full: number; due: number; freeIndex: number } {
  const full = prices.reduce((sum, p) => sum + p, 0);
  if (!prices.length || prices.length < count) return { full, due: full, freeIndex: -1 };
  const least = Math.min(...prices);
  return { full, due: full - least, freeIndex: prices.indexOf(least) };
}

/**
 * The cart lines for a box: a perfume picked twice is one line of two, dearest first. The cheapest goes
 * in last, so an offer that discounts the bottle completing it lands on the right one.
 */
export function giftLines(picks: Product[]): Array<{ id: number; quantity: number }> {
  const lines = new Map<number, number>();
  for (const p of [...picks].sort((a, b) => bottlePrice(b) - bottlePrice(a))) {
    lines.set(Number(p.id), (lines.get(Number(p.id)) ?? 0) + 1);
  }
  return [...lines].map(([id, quantity]) => ({ id, quantity }));
}
