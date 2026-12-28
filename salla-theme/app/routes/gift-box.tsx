import { createFileRoute } from '@tanstack/react-router';
import { home } from '@salla.sa/twilight-theme-engine/api/home';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { GiftBuilder } from '../components/note/GiftBuilder';
import { findGiftBlock } from '../lib/giftBox';

/** The gift-box builder. It reads the boxes from the gift-boxes block the merchant set on the home page. */
export const Route = createFileRoute('/{-$locale}/gift-box')({
  validateSearch: (search: Record<string, unknown>): { box?: number } => {
    const box = Number(search.box);
    return Number.isInteger(box) && box > 0 ? { box } : {};
  },
  loader: async () => findGiftBlock(await home.components()) ?? null,
  head: ({ params }) => ({
    meta: [{ title: (params as { locale?: string }).locale === 'en' ? 'Build a gift box' : 'كوّن صندوق هدية' }],
  }),
  component: GiftBoxPage,
});

function GiftBoxPage() {
  const block = Route.useLoaderData() ?? undefined;
  const { box = 1 } = Route.useSearch();
  const { t } = useTranslation();
  return (
    <div className="container note-page">
      <h1>{t('note.gift.title', 'Build a gift box')}</h1>
      <p className="note-mute">
        {block?.offer_active
          ? t('note.gift.intro_free', 'Choose a box and fill it with the perfumes you like. The cheapest bottle is free.')
          : t('note.gift.intro', 'Choose a box and fill it with the perfumes you like.')}
      </p>
      <GiftBuilder key={box} block={block} initialBox={box - 1} />
    </div>
  );
}
