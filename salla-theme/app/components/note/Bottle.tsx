import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { withImageFallback } from '../../lib/productImage';

/** A product's bottle on the block's own background. Decorative: the product's name is always beside it. */
export function Bottle({
  product,
  width = 400,
  priority = false,
}: {
  product: Pick<Product, 'image'>;
  width?: number;
  priority?: boolean;
}) {
  const url = withImageFallback(product).product.image?.url;
  if (!url) return null;
  return (
    <img
      src={getCdnImageUrl(url, { width }) ?? url}
      alt=""
      draggable={false}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
    />
  );
}
