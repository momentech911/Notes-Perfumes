import { useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import { pickerIds } from '../../lib/pickers';
import { rankMatches } from '../../lib/scentMatch';
import { Bottle } from '../note/Bottle';

const MOST = 3;

interface ScentsData {
  title?: string;
  text?: string;
  /** Each scent is a product tag in Salla, so a new perfume joins by getting its tags. */
  scents?: Array<{ label?: string; tag?: unknown }>;
  [key: string]: unknown;
}

/** Scent finder: the shopper picks up to three scents and sees the closest perfume. */
export function NoteScents({ data }: { data: ScentsData }) {
  const { t } = useTranslation();
  const scents = (data.scents ?? []).flatMap((s) => {
    const [tag] = pickerIds(s.tag);
    return s.label && tag ? [{ label: s.label, tag }] : [];
  });
  const [picks, setPicks] = useState<number[]>(() => scents.slice(0, 1).map((s) => s.tag));
  const lists = useQueries({
    queries: picks.map((tag) => product.queries.list({ source: 'tags', sourceValue: [tag], perPage: 32 })),
  });
  if (!scents.length) return null;

  const toggle = (tag: number) =>
    setPicks((now) => (now.includes(tag) ? now.filter((x) => x !== tag) : [...now, tag].slice(-MOST)));
  const loading = lists.some((q) => q.isPending);
  const [best, ...rest] = rankMatches(lists.map((q) => q.data?.items ?? []));

  return (
    <div className="note-scents">
      <div className="container note-scents__inner">
        <div>
          {data.title && <h2>{data.title}</h2>}
          {data.text && <p>{data.text}</p>}
          <div className="note-chips" role="group" aria-label={data.title}>
            {scents.map((s) => (
              <button key={s.tag} type="button" aria-pressed={picks.includes(s.tag)} onClick={() => toggle(s.tag)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="note-match" aria-live="polite" aria-busy={loading}>
          {best && !loading ? (
            <>
              <div className="note-match__pic">
                <Bottle key={best.item.id} product={best.item} />
              </div>
              <div>
                <p className="note-mute">{t('note.scents.closest', 'Your closest match')}</p>
                <h3>{best.item.name}</h3>
                {best.item.subtitle && <p className="note-mute">{best.item.subtitle}</p>}
                <p className="note-match__hits">
                  {scents
                    .filter((s, i) => picks.includes(s.tag) && scents.indexOf(s) === i)
                    .filter((s) => lists[picks.indexOf(s.tag)]?.data?.items.some((p) => p.id === best.item.id))
                    .map((s) => (
                      <span key={s.tag}>{s.label}</span>
                    ))}
                </p>
                <Link to={best.item.url} className="note-btn">
                  {t('note.view_perfume', 'View perfume')}
                </Link>
                {rest.length > 0 && (
                  <p className="note-match__also">
                    {t('note.scents.also', 'Also close:')}{' '}
                    {rest.slice(0, 2).map(({ item }) => (
                      <Link key={item.id} to={item.url} className="note-link">
                        {item.name}
                      </Link>
                    ))}
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="note-match__none">
              {loading
                ? t('note.loading', 'Loading…')
                : picks.length
                  ? t('note.scents.none', 'No perfume has these scents yet.')
                  : t('note.scents.pick', 'Pick a scent to see your match.')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
