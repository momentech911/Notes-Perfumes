// Gift boxes: ready-made sets on the home page and a page where the shopper fills a box.
// ui holds helpers shared by store.js: img, nm (name), by (Inspired by ...), get, addBox (puts a box in the bag).
const giftCosts = items => items.map(s => PRODUCTS.find(p => p.slug === s).p[GIFT.boxes[items.room || items.length].size]);
const giftFull = items => giftCosts(items).reduce((t, c) => t + c, 0);
const giftPrice = items => giftFull(items) - (items.length === (items.room || items.length) ? Math.min(...giftCosts(items)) : 0);
const giftSize = n => n === 5
  ? (isAr() ? '5 زجاجات صغيرة، ' : '5 small bottles, ') + size([30, 50, 100][GIFT.boxes[5].size])
  : (isAr() ? '3 زجاجات كبيرة، ' : '3 large bottles, ') + size([30, 50, 100][GIFT.boxes[3].size]);

const giftUi = ui => {
  const $ = id => document.getElementById(id);
  const names = items => items.map(s => ui.nm(ui.get(s))).join(isAr() ? '، ' : ', ');
  const prices = items => `<b>${money(giftPrice(items))}</b>` + (giftPrice(items) === giftFull(items) ? '' : ` <s class="mute"><span class="vh">${L('Bought separately:')} </span>${money(giftFull(items))}</s>`);
  const box = (items, n, x) => `<div class="gbox n${n}" aria-hidden="true"><div class="in">${Array.from({ length: n }, (_, i) => items[i]
    ? `<div>${ui.img(ui.get(items[i]).j, '', x)}</div>` : '<div class="gap"><i></i></div>').join('')}</div><div class="front"><svg><use href="#logo"/></svg></div></div>`;

  // ---- the page where a box is filled ----
  let n = 5, picks = [], cat = '';
  const fill = to => { // counts, price and the box itself
    const left = n - picks.length;
    picks.room = n;
    $('gBox').innerHTML = box(picks, n, '');
    if (to >= 0 && !calm.matches) $('gBox').querySelectorAll('.in>div')[to]?.animate([{ transform: 'translateY(-46px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
    $('gSize').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n));
    const costs = giftCosts(picks), free = left ? -1 : costs.indexOf(Math.min(...costs)); // the cheapest bottle is the free one
    $('gPicked').innerHTML = picks.map((s, i) => `<button data-rm="${i}" aria-label="${L('Remove')} ${ui.nm(ui.get(s))}">${ui.nm(ui.get(s))}${i === free ? ` <b>${L('Free')}</b>` : ''}<span aria-hidden="true">×</span></button>`).join('');
    $('gCount').textContent = isAr() ? `اخترت ${picks.length} من ${n}` : `${picks.length} of ${n} chosen`;
    $('gPrice').innerHTML = picks.length ? prices(picks) : '';
    $('gAdd').disabled = left > 0;
    $('gAdd').textContent = left ? (isAr() ? `اختر ${left === 1 ? 'عطرًا واحدًا' : left === 2 ? 'عطرين' : left + ' عطور'} لإكمال البوكس` : `Choose ${left} more`) : L('Add to bag');
    $('gList').querySelectorAll('[data-pick]').forEach(b => {
      const c = picks.filter(s => s === b.dataset.pick).length;
      b.disabled = !left; b.querySelector('span').textContent = c ? `${L('Add')} (${c})` : L('Add');
    });
  };
  const list = () => {
    $('gCats').innerHTML = ['', 'Women', 'Men', 'Unisex'].map(c => `<button data-c="${c}" aria-pressed="${c === cat}">${L(c || 'All')}</button>`).join('');
    $('gList').innerHTML = PRODUCTS.filter(p => !cat || p.cat === cat).map(p => `<li>${ui.img(p.j, '')}<div><h3>${ui.nm(p)}</h3><p class="mute">${ui.by(p)}</p></div><button data-pick="${p.slug}" aria-label="${L('Add')}: ${ui.nm(p)}"><span></span></button></li>`).join('');
  };
  $('gSize').onclick = e => { const b = e.target.closest('button'); if (b) { n = +b.dataset.n; picks = picks.slice(0, n); fill(); } };
  $('gCats').onclick = e => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; list(); fill(); $('gCats').querySelector('[aria-pressed=true]').focus(); } };
  $('gList').onclick = e => { const b = e.target.closest('[data-pick]'); if (b && picks.length < n) { picks.push(b.dataset.pick); fill(picks.length - 1); if (b.disabled) $('gAdd').focus({ preventScroll: true }); } };
  $('gPicked').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { picks.splice(+b.dataset.rm, 1); fill(); ($('gPicked').querySelector('button') || $('gSize').querySelector('button')).focus(); } };
  $('gAdd').onclick = () => { if (picks.length === n) { ui.addBox([...picks]); picks = []; fill(); } };

  // ---- ready-made sets ----
  $('gSets').addEventListener('click', e => {
    const b = e.target.closest('[data-box]'), c = e.target.closest('[data-edit]');
    if (b) ui.addBox([...GIFT.sets[b.dataset.box].items]);
    if (c) { picks = [...GIFT.sets[c.dataset.edit].items]; n = picks.length; fill(); }
  });

  // Redraw in the current language.
  return () => {
    $('gSets').innerHTML = GIFT.sets.map((g, i) => `<article><div class="gTile">${box(g.items, g.items.length)}<span class="badge">${L('One bottle free')}</span></div>
<h3>${L(g.name)}</h3><p>${giftSize(g.items.length)}</p><p class="mute">${names(g.items)}</p>
<div class="gPay"><span>${prices(g.items)}</span></div><div class="gAct"><button class="btn" data-box="${i}" aria-label="${L('Add to bag')}: ${L(g.name)}، ${giftSize(g.items.length)}">${L('Add to bag')}</button><a class="link" href="#gift-box" data-edit="${i}">${L('Change perfumes')}</a></div></article>`).join('');
    $('gSize').innerHTML = [5, 3].map(k => `<button data-n="${k}">${giftSize(k)}</button>`).join('');
    list(); fill();
  };
};
