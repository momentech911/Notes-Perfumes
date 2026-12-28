import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { blockLinkUrl } from '../../lib/blockLink';

interface Tile {
  title?: string;
  url?: string;
  url__type?: string;
  image?: string;
  image_open?: string;
}

/** Category tiles. The bottle's cap comes off on hover when the merchant adds a second photo. */
export function NoteCategories({ data }: { data: { tiles?: Tile[]; [key: string]: unknown } }) {
  const tiles = (data.tiles ?? []).filter((tile) => tile.title);
  if (!tiles.length) return null;
  const src = (url: string) => getCdnImageUrl(url, { width: 440 }) ?? url;
  return (
    <div className="note-cats">
      {tiles.map((tile, i) => (
        <Link key={i} to={blockLinkUrl(tile) ?? '#'} className="note-cats__tile">
          <h2>{tile.title}</h2>
          {tile.image && <img src={src(tile.image)} alt="" loading="lazy" decoding="async" data-swap={tile.image_open ? '' : undefined} />}
          {tile.image && tile.image_open && (
            <img src={src(tile.image_open)} alt="" loading="lazy" decoding="async" className="is-open" />
          )}
        </Link>
      ))}
    </div>
  );
}
