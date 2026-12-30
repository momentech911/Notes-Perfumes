// Gift boxes: ready-made sets on the home page and a page where the shopper fills a box.
// ui holds helpers shared by store.js: img, nm (name), by (Inspired by ...), get, addBox (puts a box in the bag).
// A box is one bottle size (z: 0 = 30 ml, 1 = 50 ml, 2 = 100 ml); sizes are never mixed. GIFT.boxes[z] says how many bottles it holds.
const giftCosts = (z, items) => items.map(s => PRODUCTS.find(p => p.slug === s).p[z]);
const giftFull = (z, items) => giftCosts(z, items).reduce((t, c) => t + c, 0);
const giftPrice = (z, items) => giftFull(z, items) - (items.length === GIFT.boxes[z] ? Math.min(...giftCosts(z, items)) : 0);
const giftSize = z => `${GIFT.boxes[z]} ${L(['small bottles', 'medium bottles', 'large bottles'][z])}${isAr() ? '،' : ','} ${size([30, 50, 100][z])}`;

const giftUi = ui => {
  const $ = id => document.getElementById(id);
  const names = items => items.map(s => ui.nm(ui.get(s))).join(isAr() ? '، ' : ', ');
  const prices = (z, items) => `<b>${money(giftPrice(z, items))}</b>` + (giftPrice(z, items) === giftFull(z, items) ? '' : ` <s class="mute"><span class="vh">${L('Bought separately:')} </span>${money(giftFull(z, items))}</s>`);
  const box = (items, n, x) => `<div class="gbox n${n}" aria-hidden="true"><div class="in">${Array.from({ length: n }, (_, i) => items[i]
    ? `<div>${ui.img(ui.get(items[i]).j, '', x)}</div>` : '<div class="gap"><i></i></div>').join('')}</div><div class="front"><svg><use href="#logo"/></svg></div></div>`;

  // ---- the page where a box is filled ----
  let z = 0, n = GIFT.boxes[0], picks = [], cat = '';
  const note = t => { $('gNote').textContent = t; };
  const fill = to => { // counts, price and the box itself
    const left = n - picks.length;
    $('gBox').innerHTML = box(picks, n, '');
    if (to >= 0 && !calm.matches) $('gBox').querySelectorAll('.in>div')[to]?.animate([{ transform: 'translateY(-46px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
    $('gSize').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.z === z));
    const costs = giftCosts(z, picks), free = left ? -1 : costs.indexOf(Math.min(...costs)); // the cheapest bottle is the free one
    $('gPicked').innerHTML = picks.map((s, i) => `<button data-rm="${i}" aria-label="${L('Remove')} ${ui.nm(ui.get(s))}">${ui.nm(ui.get(s))}${i === free ? ` <b>${L('Free')}</b>` : ''}<span aria-hidden="true">×</span></button>`).join('');
    $('gCount').textContent = isAr() ? `اخترت ${picks.length} من ${n}` : `${picks.length} of ${n} chosen`;
    $('gPrice').innerHTML = picks.length ? prices(z, picks) : '';
    $('gAdd').disabled = left > 0;
    $('gAdd').textContent = left ? (isAr() ? `اختر ${left === 1 ? 'عطرًا واحدًا' : left === 2 ? 'عطرين' : left + ' عطور'} لإكمال البوكس` : `Choose ${left} more`) : L('Add to bag');
    $('gList').querySelectorAll('[data-pick]').forEach(b => {
      const c = picks.filter(s => s === b.dataset.pick).length;
      b.disabled = !left; b.querySelector('span').textContent = c ? `${L('Add')} (${c})` : L('Add'); b.previousElementSibling.hidden = !c;
    });
  };
  const list = () => {
    $('gCats').innerHTML = ['', 'Women', 'Men', 'Unisex'].map(c => `<button data-c="${c}" aria-pressed="${c === cat}">${L(c || 'All')}</button>`).join('');
    $('gList').innerHTML = PRODUCTS.filter(p => !cat || p.cat === cat).map(p => `<li>${ui.img(p.j, '')}<div><h3>${ui.nm(p)}</h3><p class="mute">${ui.by(p)}</p></div><div class="gStep"><button data-less="${p.slug}" hidden aria-label="${L('Remove')}: ${ui.nm(p)}">−</button><button data-pick="${p.slug}" aria-label="${L('Add')}: ${ui.nm(p)}"><span></span></button></div></li>`).join('');
  };
  $('gSize').onclick = e => { const b = e.target.closest('button'); if (b) { z = +b.dataset.z; n = GIFT.boxes[z]; const cut = picks.length > n; picks = picks.slice(0, n); fill();
    note(cut ? (isAr() ? `أبقينا أول ${n} عطور، لأن هذا البوكس يتسع لـ ${n} زجاجات.` : `We kept your first ${n} perfumes. This box holds ${n} bottles.`) : ''); } };
  $('gCats').onclick = e => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; list(); fill(); $('gCats').querySelector('[aria-pressed=true]').focus(); } };
  $('gList').onclick = e => { const m = e.target.closest('[data-less]'); if (m) { picks.splice(picks.lastIndexOf(m.dataset.less), 1); note(''); fill(); if (m.hidden) m.nextElementSibling.focus(); return; }
    const b = e.target.closest('[data-pick]'); if (b && picks.length < n) { picks.push(b.dataset.pick); note(''); fill(picks.length - 1); if (b.disabled) $('gAdd').focus({ preventScroll: true }); } };
  $('gPicked').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { picks.splice(+b.dataset.rm, 1); fill(); ($('gPicked').querySelector('button') || $('gSize').querySelector('button')).focus(); } };
  $('gAdd').onclick = () => { if (picks.length === n) { ui.addBox(z, [...picks]); picks = []; fill(); } };

  // ---- ready-made sets ----
  $('gSets').addEventListener('click', e => {
    const b = e.target.closest('[data-box]'), c = e.target.closest('[data-edit]');
    if (b) { const g = GIFT.sets[b.dataset.box]; ui.addBox(g.size, [...g.items]); }
    if (c) { const g = GIFT.sets[c.dataset.edit]; z = g.size; n = GIFT.boxes[z]; picks = [...g.items]; fill(); }
  });

  // Redraw in the current language.
  return () => {
    picks = picks.filter(ui.get); // a perfume hidden in the admin panel
    $('gSets').innerHTML = GIFT.sets.map((g, i) => !g.items.every(ui.get) ? '' : `<article><div class="gTile">${box(g.items, g.items.length)}${i ? '' : `<span class="badge">${L('One bottle free')}</span>`}</div>
<h3>${L(g.name)}</h3><p>${giftSize(g.size)}</p><p class="mute">${names(g.items)}</p>
<div class="gPay"><span>${prices(g.size, g.items)}</span></div><div class="gAct"><button class="btn" data-box="${i}" aria-label="${L('Add to bag')}: ${L(g.name)}، ${giftSize(g.size)}">${L('Add to bag')}</button><a class="link" href="#gift-box" data-edit="${i}">${L('Change perfumes')}</a></div></article>`).join('');
    $('gSize').innerHTML = GIFT.boxes.map((k, i) => `<button data-z="${i}"><b>${L(['Small', 'Medium', 'Large'][i])}</b><span>${k} × ${size([30, 50, 100][i])}</span></button>`).join('');
    list(); fill();
  };
};
