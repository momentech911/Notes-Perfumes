/**
 * A dropdown value (`format: "dropdown-list"`) as the store may send it: a scalar, `{ value | key | id }`,
 * a list of those, or `{ source_value }`. Home blocks read theirs through these two helpers.
 */
export function pickerValue(raw: unknown): string {
  if (Array.isArray(raw)) return pickerValue(raw[0]);
  if (raw && typeof raw === 'object') {
    const o = raw as { value?: unknown; key?: unknown; id?: unknown };
    return pickerValue(o.value ?? o.key ?? o.id);
  }
  return raw === null || raw === undefined ? '' : String(raw);
}

/** The numeric ids (products, categories or tags) a dropdown value holds, in the merchant's order. */
export function pickerIds(raw: unknown): number[] {
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && 'source_value' in raw) {
    return pickerIds((raw as { source_value?: unknown }).source_value);
  }
  const list = Array.isArray(raw) ? raw : raw === null || raw === undefined || raw === '' ? [] : [raw];
  return list.map((x) => Number(pickerValue(x))).filter((id) => Number.isFinite(id) && id > 0);
}
