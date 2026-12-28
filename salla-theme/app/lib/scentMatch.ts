/**
 * The perfumes closest to the chosen scents: most chosen scents first, then the one the lists rank higher.
 * `lists` holds the products of each chosen scent's tag.
 */
export function rankMatches<T extends { id: number | string }>(lists: T[][]): Array<{ item: T; hits: number }> {
  const found = new Map<string, { item: T; hits: number; place: number }>();
  for (const list of lists) {
    list.forEach((item, place) => {
      const known = found.get(String(item.id));
      if (known) {
        known.hits += 1;
        known.place += place;
      } else found.set(String(item.id), { item, hits: 1, place });
    });
  }
  return [...found.values()]
    .sort((a, b) => b.hits - a.hits || a.place - b.place)
    .map(({ item, hits }) => ({ item, hits }));
}
