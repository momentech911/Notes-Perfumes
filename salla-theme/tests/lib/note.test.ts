import { describe, it, expect } from 'vitest';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { bottlePrice, findGiftBlock, giftBoxes, giftLines, giftTotals } from '../../app/lib/giftBox';
import { pickerIds } from '../../app/lib/pickers';
import { rankMatches } from '../../app/lib/scentMatch';
import { whatsappUrl } from '../../app/lib/whatsapp';
import { ringOffset } from '../../app/components/home/NoteHero';

const bottle = (id: number, price: number, sale?: number) =>
  ({ id, price, sale_price: sale ?? null, is_on_sale: sale !== undefined }) as unknown as Product;

describe('gift boxes', () => {
  it('reads the boxes that have a category and a count', () => {
    const boxes = [
      { title: '30', count: '5', category: [{ value: 30 }] },
      { title: 'no category', count: 3 },
      { title: 'one bottle', count: 1, category: 50 },
    ];
    expect(giftBoxes({ boxes })).toEqual([{ title: '30', count: 5, categoryId: 30 }]);
    expect(giftBoxes(undefined)).toEqual([]);
  });

  it('finds the block with or without the home. prefix', () => {
    expect(findGiftBlock([{ path: 'x' }, { path: 'home.note-gift-boxes' }])?.path).toBe('home.note-gift-boxes');
    expect(findGiftBlock([{ path: 'note-gift-boxes' }])).toBeDefined();
    expect(findGiftBlock([{ path: 'x' }])).toBeUndefined();
  });

  it('frees the cheapest bottle only when the box is full', () => {
    expect(giftTotals([30, 45], 3)).toEqual({ full: 75, due: 75, freeIndex: -1 });
    expect(giftTotals([45, 30, 35], 3)).toEqual({ full: 110, due: 80, freeIndex: 1 });
    expect(giftTotals([], 3).due).toBe(0);
  });

  it('uses the sale price', () => {
    expect(bottlePrice(bottle(1, 45, 20))).toBe(20);
    expect(bottlePrice(bottle(1, 45))).toBe(45);
  });

  it('adds the cheapest bottle last and joins repeats', () => {
    expect(giftLines([bottle(1, 30), bottle(2, 45), bottle(3, 35), bottle(2, 45)])).toEqual([
      { id: 2, quantity: 2 },
      { id: 3, quantity: 1 },
      { id: 1, quantity: 1 },
    ]);
  });
});

describe('pickerIds', () => {
  it('reads every shape the store sends', () => {
    expect(pickerIds([{ value: 3 }, { id: '4' }, 5, 'x'])).toEqual([3, 4, 5]);
    expect(pickerIds({ source_value: [7] })).toEqual([7]);
    expect(pickerIds(9)).toEqual([9]);
    expect(pickerIds(null)).toEqual([]);
  });
});

describe('rankMatches', () => {
  it('puts the perfume with most chosen scents first', () => {
    const [a, b, c] = [{ id: 1 }, { id: 2 }, { id: 3 }];
    expect(rankMatches([[a, b], [c, b]]).map((m) => [m.item.id, m.hits])).toEqual([[2, 2], [1, 1], [3, 1]]);
  });
});

describe('whatsappUrl', () => {
  it('takes a number or a link', () => {
    expect(whatsappUrl('+974 7720 1771')).toBe('https://wa.me/97477201771');
    expect(whatsappUrl('0097477201771')).toBe('https://wa.me/97477201771');
    expect(whatsappUrl('https://wa.me/1')).toBe('https://wa.me/1');
    expect(whatsappUrl('javascript:alert(1)')).toBe('');
    expect(whatsappUrl(null)).toBe('');
  });
});

describe('ringOffset', () => {
  it('goes the short way round', () => {
    expect([0, 1, 2, 3, 4].map((i) => ringOffset(i, 0, 5))).toEqual([0, 1, 2, -2, -1]);
  });
});
