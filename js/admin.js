// Preview admin panel (#admin): add, edit and hide perfumes, and choose and order the best sellers and the new ones.
// There is no server yet, so changes are kept in this browser only. products.js is the starting point for everyone.
const SAMPLE = PRODUCTS.map(p => ({ ...p }));
const LISTS_START = { best: [...BEST_SELLERS], new: [...NEW_IN] };
const LISTS = { best: [...BEST_SELLERS], new: [...NEW_IN] };
const LIQUIDS = ['pale', 'yellow', 'amber', 'rose', 'blue', 'smoke'];
// Main accords given to a perfume added here, by scent family.
const START_ACC = { floral: ['floral', 'white floral'], fresh: ['fresh', 'citrus'], sweet: ['sweet', 'fruity'], woody: ['woody'], amber: ['amber', 'warm spicy'], musky: ['musky', 'powdery'] };
let goods = SAMPLE.map(p => ({ ...p })); // every perfume, hidden ones (off: true) included

// Put the current choices into the arrays the store reads. Hidden perfumes are simply not there.
const applyAdmin = () => {
  PRODUCTS.splice(0, Infinity, ...goods.filter(p => !p.off));
  const seen = s => PRODUCTS.some(p => p.slug === s);
  BEST_SELLERS.splice(0, Infinity, ...LISTS.best.filter(seen));
  NEW_IN.splice(0, Infinity, ...LISTS.new.filter(seen));
};
try {
  const fits = p => p && ['slug', 'name', 'ar', 'house'].every(k => typeof p[k] === 'string' && p[k]) && ['Women', 'Men', 'Unisex'].includes(p.cat) && START_ACC[p.fam] && LIQUIDS.includes(p.j)
    && p.p?.length === 3 && p.p.every(n => n > 0) && p.acc?.length > 0;
  const changed = JSON.parse(localStorage.getItem('note-products') || '[]').filter(fits);
  goods = SAMPLE.map(p => changed.find(c => c.slug === p.slug) || { ...p }).concat(changed.filter(c => !SAMPLE.some(p => p.slug === c.slug)));
  if (goods.every(p => p.off)) goods = SAMPLE.map(p => ({ ...p }));
  const saved = JSON.parse(localStorage.getItem('note-lists') || '{}');
  for (const k in LISTS) if (Array.isArray(saved[k])) LISTS[k] = [...new Set(saved[k])].filter(s => goods.some(p => p.slug === s));
} catch {}
applyAdmin();

// ui: img, nm (name), by (Inspired by ...), col (liquid colour name), FAM (scent families), refresh (rebuild the store after a change).
const adminUi = ui => {
  const $ = id => document.getElementById(id);
  let k = 'goods', editing = null, sure = false;
  const note = t => { $('aNote').textContent = t; };
  const button = (act, p, text, label, off) => `<button data-act="${act}" data-s="${p.slug}" aria-label="${L(label)}: ${ui.nm(p)}"${off ? ' disabled' : ''}>${text}</button>`;
  const row = (p, title, sub, buttons) => `<li${p.off ? ' class="off"' : ''}>${ui.img(p.j, '')}<div><h3>${title}</h3><p class="mute">${sub}</p></div><div class="aBtns">${buttons}</div></li>`;
  const draw = () => {
    sure = false; $('aReset').textContent = L('Back to the samples');
    $('aTabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    $('aLists').hidden = k === 'goods'; $('aGoods').hidden = k !== 'goods';
    if (k === 'goods') {
      $('aAll').innerHTML = goods.map(p => row(p, ui.nm(p) + (p.off ? ` <span class="mute">(${L('Hidden')})</span>` : ''), `${L(p.cat)}${isAr() ? '، ' : ', '}${p.p.join(' / ')} ${isAr() ? 'ر.ق' : 'QAR'}`,
        button('edit', p, L('Edit'), 'Edit') + (p.off ? button('show', p, L('Show'), 'Show') : button('hide', p, L('Hide'), 'Hide', PRODUCTS.length === 1)))).join('');
      return;
    }
    const on = LISTS[k].map(s => PRODUCTS.find(p => p.slug === s)).filter(Boolean);
    $('aOnT').textContent = `${L('Shown in the store')} (${on.length})`;
    $('aOn').innerHTML = on.map((p, i) => row(p, `${i + 1}. ${ui.nm(p)}`, ui.by(p), button('up', p, '↑', 'Move up', i === 0) + button('down', p, '↓', 'Move down', i === on.length - 1) + button('off', p, L('Remove'), 'Remove'))).join('')
      || `<li class="mute">${L('Nothing chosen yet. Add perfumes from the list.')}</li>`;
    $('aOff').innerHTML = PRODUCTS.filter(p => !on.includes(p)).map(p => row(p, ui.nm(p), ui.by(p), button('on', p, L('Add'), 'Add'))).join('');
  };
  const save = text => {
    let ok = true;
    try {
      localStorage.setItem('note-lists', JSON.stringify(LISTS));
      localStorage.setItem('note-products', JSON.stringify(goods.filter(p => JSON.stringify(p) !== JSON.stringify(SAMPLE.find(x => x.slug === p.slug)))));
    } catch { ok = false; }
    applyAdmin(); ui.refresh(); // redraws this panel too
    note(L(ok ? text : 'This browser could not save the change.'));
  };

  $('aTabs').onclick = e => { const b = e.target.closest('button'); if (b) { k = b.dataset.k; note(''); draw(); } };
  $('v-admin').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const { act, s } = b.dataset, p = goods.find(p => p.slug === s);
    if (act === 'edit' || act === 'new') return open(p);
    if (act === 'hide') p.off = true;
    else if (act === 'show') delete p.off;
    else {
      const on = LISTS[k], i = on.indexOf(s);
      if (act === 'on') on.push(s);
      else if (act === 'off') on.splice(i, 1);
      else { // swap with the next visible perfume in that direction
        const d = act === 'up' ? -1 : 1; let j = i + d;
        while (on[j] && !PRODUCTS.some(p => p.slug === on[j])) j += d;
        if (on[j]) [on[i], on[j]] = [on[j], on[i]];
      }
    }
    save('Saved on this device.');
    // Keep keyboard focus next to where the person was.
    const at = a => $('v-admin').querySelector(`div:not([hidden])>ul [data-act${a}][data-s="${s}"]:enabled`), next = { hide: 'show', show: 'hide' }[act] || act;
    (at(`="${next}"`) || at(''))?.focus({ preventScroll: act === 'on' || act === 'off' });
  });
  $('aReset').onclick = () => {
    if (!sure) { sure = true; $('aReset').textContent = L('Press again to undo your changes'); return; }
    if (k === 'goods') goods = SAMPLE.map(p => ({ ...p })); else LISTS[k] = [...LISTS_START[k]];
    save('The samples are back.');
  };

  // ---- form for a new or existing perfume ----
  const open = p => {
    editing = p || null;
    const pick = (id, all, now) => { $(id).innerHTML = all.map(([v, t]) => `<option value="${v}"${v === now ? ' selected' : ''}>${t}</option>`).join(''); };
    $('aeT').textContent = L(p ? 'Edit perfume' : 'Add a perfume');
    $('aeName').value = p?.name || ''; $('aeAr').value = p?.ar || ''; $('aeHouse').value = p?.house || '';
    $('aeHouses').innerHTML = [...new Set(goods.map(p => p.house))].sort().map(h => `<option value="${h}">`).join('');
    pick('aeCat', ['Women', 'Men', 'Unisex'].map(c => [c, L(c)]), p?.cat);
    pick('aeFam', Object.entries(ui.FAM).map(([f, t]) => [f, L(t)]), p?.fam);
    pick('aeJ', LIQUIDS.map(j => [j, ui.col(j)]), p?.j);
    [0, 1, 2].forEach(i => { $('aeP' + i).value = p ? p.p[i] : ''; });
    $('aEdit').showModal();
  };
  const clean = id => $(id).value.trim().replace(/[<>]/g, '').replace(/"/g, '”').replace(/'/g, '’');
  $('aeForm').onsubmit = e => {
    e.preventDefault();
    const v = { name: clean('aeName'), ar: clean('aeAr'), house: clean('aeHouse'), cat: $('aeCat').value, fam: $('aeFam').value, j: $('aeJ').value, p: [0, 1, 2].map(i => +$('aeP' + i).value) };
    if (editing) Object.assign(editing, v);
    else {
      // The link name must be new and must not clash with a page of the store.
      const base = 'perfume-' + (v.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'new');
      let slug = base, i = 2; while (goods.some(p => p.slug === slug)) slug = `${base}-${i++}`;
      goods.unshift({ slug, ...v, acc: [...START_ACC[v.fam]], d: '', dAr: '' });
    }
    $('aEdit').close();
    save('Saved on this device.');
  };
  return draw;
};
