import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { blockLinkUrl } from '../../lib/blockLink';
import { heroProductsQuery, type HeroData } from '../../lib/firstBlockProducts';
import { pickerIds } from '../../lib/pickers';
import { bottlePrice } from '../../lib/giftBox';
import { Bottle } from '../note/Bottle';

const STEP_MS = 4500;
const SWIPE_PX = 40;

/** How far slide `i` sits from the middle one on an endless ring of `n`. */
export function ringOffset(i: number, active: number, n: number): number {
  const d = (((i - active) % n) + n) % n;
  return d > n / 2 ? d - n : d;
}

/** The hero: a short welcome, then the merchant's chosen perfumes standing in a row that slides. */
export function NoteHero({ data }: { data: HeroData }) {
  const { t, isRTL } = useTranslation();
  const { format } = useMoney();
  const { data: result } = useQuery({
    ...heroProductsQuery(data),
    enabled: pickerIds(data.products).length > 0,
  });
  const slides = result?.items ?? [];
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const link = useRef<HTMLSpanElement>(null);
  const held = useRef(false);
  const visible = useRef(true);
  const press = useRef<{ x: number; moved: boolean } | null>(null);

  const step = useCallback((by: number) => setActive((i) => (i + by + n) % n), [n]);
  /** A shopper's own move also stops the slider from moving by itself. */
  const move = (by: number) => {
    setPlaying(false);
    step(by);
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    if (!root.current) return;
    const io = new IntersectionObserver((e) => {
      visible.current = e[e.length - 1].isIntersecting;
    });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || n < 2) return;
    const timer = setInterval(() => {
      if (!held.current && visible.current && !document.hidden) step(1);
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [playing, n, step]);

  const onPointerUp = (e: PointerEvent) => {
    const from = press.current;
    if (!from) return;
    const dx = e.clientX - from.x;
    from.moved = Math.abs(dx) > SWIPE_PX;
    if (from.moved) move((dx < 0 ? 1 : -1) * (isRTL ? -1 : 1));
  };

  const current: Product | undefined = slides[active];
  const buttons = (data.buttons ?? []).filter((b) => b.label && blockLinkUrl(b));

  return (
    <div className="note-hero" ref={root}>
      <div className="container note-hero__say">
        <div>
          {data.title && <h2 className="note-hero__title">{data.title}</h2>}
          {data.text && <p>{data.text}</p>}
        </div>
        {buttons.length > 0 && (
          <div className="note-hero__go">
            {buttons.map((b, i) => (
              <Link key={i} to={blockLinkUrl(b) as string} className={`note-btn${i ? ' note-btn--line' : ''}`}>
                {b.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {current && (
        <section
          aria-roledescription="carousel"
          aria-label={t('note.hero.label', 'Featured perfumes')}
          onPointerEnter={(e) => (held.current = e.pointerType === 'mouse')}
          onPointerLeave={() => (held.current = false)}
          onFocus={() => (held.current = true)}
          onBlur={() => (held.current = false)}
        >
          <div
            // For the pointer only: the arrows and the link under the row do the same for everyone.
            className="note-ring"
            aria-hidden="true"
            onDragStart={(e) => e.preventDefault()}
            onPointerDown={(e) => (press.current = { x: e.clientX, moved: false })}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (press.current = null)}
          >
            {slides.map((p, i) => {
              const at = ringOffset(i, active, n);
              return (
                <div
                  key={p.id}
                  className="note-ring__slide"
                  data-far={Math.abs(at) > 3 ? '' : undefined}
                  style={{ '--at': at, '--far': Math.abs(at) } as CSSProperties}
                  onClick={() => {
                    if (press.current?.moved) return;
                    if (at) move(at);
                    else link.current?.querySelector('a')?.click();
                  }}
                >
                  <Bottle product={p} width={440} priority={i === 0} />
                </div>
              );
            })}
          </div>
          <div className="note-hero__under">
            <button type="button" className="note-arrow" aria-label={t('note.hero.prev', 'Previous perfume')} onClick={() => move(-1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" /></svg>
            </button>
            <div className="note-hero__cap" aria-live={playing ? 'off' : 'polite'}>
              <h3>{current.name}</h3>
              <p>
                {current.subtitle && <span>{current.subtitle}</span>}
                <b>
                  {current.starting_price ? `${t('note.from', 'From')} ` : ''}
                  {format(current.starting_price || bottlePrice(current))}
                </b>
              </p>
              <span ref={link}>
                <Link to={current.url} className="note-link">
                  {t('note.view_perfume', 'View perfume')}
                </Link>
              </span>
            </div>
            <button type="button" className="note-arrow" aria-label={t('note.hero.next', 'Next perfume')} onClick={() => move(1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" /></svg>
            </button>
            <button type="button" className="note-hero__play" onClick={() => setPlaying((p) => !p)}>
              {playing ? t('note.hero.pause', 'Pause') : t('note.hero.play', 'Play')}
              <span aria-hidden="true">
                {active + 1} / {n}
              </span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
