// Stand-in for the Salla store API, for looking at the theme without a Salla account.
// It serves the demo's sample perfumes on the few read-only addresses the theme asks for. It is NOT Salla:
// the real cart, checkout and offers can only be tested on a Salla demo store.
//
//   node tools/salla-preview/server.mjs
//   cd salla-theme && VITE_API_URL=http://localhost:9900/store/v1 VITE_STORE_DOMAIN=note.test pnpm dev
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE = process.env.SITE || 'http://localhost:5173';
const HERE = 'http://localhost:9900';
const read = (f) => readFileSync(path.join(root, f), 'utf8');
const PRODUCTS = new Function(`${read('js/products.js')};return PRODUCTS`)();
const manifest = JSON.parse(read('salla-theme/twilight.json'));

const ACCORDS = { fresh: 'منعش', citrus: 'حمضيات', floral: 'زهري', fruity: 'فاكهي', sweet: 'حلو', vanilla: 'فانيلا', amber: 'عنبري', woody: 'خشبي', musky: 'مسكي', powdery: 'بودري' };
const TAGS = Object.keys(ACCORDS);
const CATS = [
  { id: 11, ar: 'نسائي', en: 'Women' }, { id: 12, ar: 'رجالي', en: 'Men' }, { id: 13, ar: 'للجنسين', en: 'Unisex' },
  { id: 30, ar: 'زجاجات 30 مل', en: '30 ml bottles' }, { id: 50, ar: 'زجاجات 50 مل', en: '50 ml bottles' }, { id: 100, ar: 'زجاجات 100 مل', en: '100 ml bottles' },
];
const catOf = { Women: 11, Men: 12, Unisex: 13 };
const pic = (n) => ({ url: `${HERE}/img/${n}.webp`, alt: '', type: 'image', main: true });

function product(p, i, ar, size) {
  const at = [30, 50, 100].indexOf(size);
  const id = size ? size * 1000 + i : 1000 + i;
  const price = p.p[Math.max(at, 0)];
  return {
    id, name: (ar ? p.ar : p.name) + (size ? (ar ? ` ${size} مل` : ` ${size} ml`) : ''), subtitle: (ar ? 'مستوحى من ' : 'Inspired from ') + p.house,
    description: `<p>${ar ? p.dAr : p.d}</p>`, url: `${SITE}/${ar ? 'ar' : 'en'}/${p.slug}/p${id}`, type: 'product', status: 'sale',
    price, sale_price: null, regular_price: price, starting_price: size ? null : p.p[0], base_currency_price: { currency: 'QAR', amount: price }, currency: 'QAR',
    quantity: null, max_quantity: 10, image: pic(p.j), images: [pic(p.j), pic(`${p.j}-open`)].map((x, k) => ({ ...x, id: k + 1 })),
    tags: p.acc.filter((a) => TAGS.includes(a)).map((a) => ({ id: 700 + TAGS.indexOf(a), name: ar ? ACCORDS[a] : a, url: '#' })),
    options: size ? [] : [{ id: 1, name: ar ? 'الحجم' : 'Size', type: 'single-option', required: true, details: [30, 50, 100].map((s, k) => ({ id: 10 + k, name: ar ? `${s} مل` : `${s} ml`, additional_price: p.p[k] - p.p[0] })) }],
    category: { id: catOf[p.cat], name: '', url: `${SITE}/${ar ? 'ar' : 'en'}/x/c${catOf[p.cat]}` }, is_taxable: false, has_read_more: false, can_add_note: false, can_show_remained_quantity: false, can_upload_file: false,
    has_custom_form: false, has_metadata: false, has_options: !size, is_on_sale: false, is_available: true, is_out_of_stock: false, is_require_shipping: true, has_size_guide: false,
  };
}

function blocks(ar) {
  const L = (a, e) => (ar ? a : e);
  const cat = (id) => `${SITE}/${ar ? 'ar' : 'en'}/x/c${id}`;
  return [
    { path: 'note-hero', title: L('اعثر على نوتتك', 'Find your note'), text: L('عطور مستوحاة من أشهر الروائح في العالم', 'Perfumes inspired by the world’s best-known scents'),
      products: [1003, 1008, 1004, 1001, 1005, 1011, 1010, 1000], buttons: [{ label: L('نسائي', 'Women'), url: cat(11) }, { label: L('رجالي', 'Men'), url: cat(12) }] },
    { path: 'note-gift-boxes', title: L('صناديق الهدايا', 'Gift boxes'), text: L('اختر عطورك، والزجاجة الأقل سعرًا مجانًا.', 'Choose your perfumes. The cheapest bottle is free.'), button: L('كوّن صندوقك', 'Build your own box'), offer_active: true,
      boxes: [[5, 30], [3, 50], [3, 100]].map(([n, s]) => ({ title: L(`${n} زجاجات ${s} مل`, `${n} × ${s} ml`), count: n, category: [{ value: s }] })), sets: [] },
    { path: 'featured-products', items: [{ name: L('الأكثر مبيعًا', 'Best sellers'), type: 'chosen_products', chosen_products: [1000, 1002, 1004, 1009] }, { name: L('وصل حديثًا', 'New in'), type: 'latest_products' }] },
    { path: 'note-categories', tiles: [['rose', 'نسائي', 'Women', 11], ['blue', 'رجالي', 'Men', 12], ['amber', 'للجنسين', 'Unisex', 13]].map(([j, a, e, id]) => ({ title: L(a, e), url: cat(id), image: pic(j).url, image_open: pic(`${j}-open`).url })) },
    { path: 'note-scents', title: L('أي الروائح تحب؟', 'Which scents do you love?'), text: L('اختر حتى ثلاث روائح وسنعرض لك العطر الأقرب.', 'Pick up to three and we’ll show you the closest perfume.'), scents: TAGS.map((a, i) => ({ label: L(ACCORDS[a], a[0].toUpperCase() + a.slice(1)), tag: [{ value: 700 + i }] })) },
  ].map((b, i) => ({ ...b, key: `k${i}`, position: i }));
}

const settings = Object.fromEntries(manifest.settings.filter((s) => s.type !== 'static').map((s) => [s.id, s.format === 'dropdown-list' ? s.selected?.[0]?.value : s.value]));

const answers = {
  'store/settings': (ar) => ({
    store: { id: 1, name: 'NOTE', username: 'note', description: ar ? 'عطور للنساء والرجال في قطر' : 'Perfumes for women and men in Qatar', logo: `${HERE}/logo.svg`, icon: `${HERE}/logo.svg`, url: `${SITE}/${ar ? 'ar' : 'en'}/`, country: 'QA', store_country: 'QA', ray: 50, features: [], contacts: { whatsapp: '+97477201771', mobile: '+97477201771' }, social: {}, apps: {}, scope: null,
      settings: { auth: { email_allowed: true, mobile_allowed: true, is_email_required: false }, cart: { apply_coupon_enabled: true }, product: { total_sold_enabled: 0, filters: {} }, category: { testimonial_enabled: false }, arabic_numbers_enabled: false, is_multilingual: true, currencies_enabled: false, rating_enabled: false, payments: [] } },
    theme: { name: 'note', mode: 'live', is_rtl: ar, color: { primary: '#000000', text: '#000000', reverse_primary: '#ffffff', reverse_text: '#ffffff', is_dark: true }, settings, translations_hash: 'x' },
    languages: { ar: { name: 'العربية', code: 'ar', iso_code: 'ar', is_rtl: true, country_code: 'sa', url: '' }, en: { name: 'English', code: 'en', iso_code: 'en', is_rtl: false, country_code: 'us', url: '' } },
    currencies: { QAR: { code: 'QAR', name: ar ? 'ريال قطري' : 'Qatari Riyal', symbol: ar ? 'ر.ق' : 'QAR', amount: 1, country_code: 'qa' } },
    user: { type: 'guest', language_code: ar ? 'ar' : 'en', currency_code: 'QAR', country_code: 'QA' },
  }),
  'component/list': (ar, q) => (q.get('hooks') || q.get('show_in') ? [] : blocks(ar)),
  'menus/header': (ar) => [...CATS.slice(0, 3).map((c) => ({ id: c.id, title: ar ? c.ar : c.en, url: `${SITE}/${ar ? 'ar' : 'en'}/x/c${c.id}`, children: [] })), { id: 'g', title: ar ? 'صناديق الهدايا' : 'Gift boxes', url: `${SITE}/${ar ? 'ar' : 'en'}/gift-box`, children: [] }],
  'menus/footer': () => [],
  advertisements: () => [],
  'apps/snippets': () => [],
  'apps/snippets/settings': () => ({}),
  categories: (ar) => CATS.map((c) => ({ id: c.id, id_: c.id, name: ar ? c.ar : c.en, url: `${SITE}/${ar ? 'ar' : 'en'}/x/c${c.id}` })),
  products: (ar, q) => {
    const source = q.get('source');
    const ids = q.getAll('source_value[]').concat(q.getAll('source_value')).map(Number);
    const all = PRODUCTS.map((p, i) => product(p, i, ar));
    if (source === 'selected') return ids.map((id) => all.find((p) => p.id === id)).filter(Boolean);
    if (source === 'tags') return all.filter((p) => p.tags.some((t) => ids.includes(t.id)));
    if (source === 'categories') return [30, 50, 100].includes(ids[0]) ? PRODUCTS.map((p, i) => product(p, i, ar, ids[0])) : all.filter((p) => ids.includes(p.category.id));
    return all.slice(-8).reverse();
  },
};

const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 593 187">${read('index.html').match(/<path id="lg"[^>]*>/)[0]}</svg>`;

createServer((req, res) => {
  const url = new URL(req.url, HERE);
  res.setHeader('access-control-allow-origin', req.headers.origin || '*');
  res.setHeader('access-control-allow-headers', req.headers['access-control-request-headers'] || '*');
  res.setHeader('access-control-allow-credentials', 'true');
  if (req.method === 'OPTIONS') return res.end();
  const img = url.pathname.match(/^\/img\/([a-z-]+\.webp)$/);
  if (img) return res.setHeader('content-type', 'image/webp').end(readFileSync(path.join(root, 'img', img[1])));
  if (url.pathname === '/logo.svg') return res.setHeader('content-type', 'image/svg+xml').end(logo);
  const name = url.pathname.replace(/^\/store\/v1\//, '');
  const ar = !/^en/.test(req.headers['accept-language'] || 'ar');
  const one = name.match(/^(products|categories)\/(\d+)(\/details)?$/);
  let data = answers[name]?.(ar, url.searchParams);
  if (one) data = one[1] === 'categories' ? answers.categories(ar).find((c) => c.id === +one[2]) : product(PRODUCTS[one[2] % 1000], one[2] % 1000, ar, +one[2] >= 30000 ? Math.floor(one[2] / 1000) : undefined);
  if (data === undefined) console.log('not served:', req.method, url.pathname + url.search);
  res.statusCode = data === undefined ? 404 : 200;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ status: res.statusCode, success: data !== undefined, data: data ?? null, ...(name === 'products' ? { cursor: { current: 1, next: null, previous: null } } : {}) }));
}).listen(9900, () => console.log(`Sample store API on ${HERE}`));
