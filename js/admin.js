// Preview admin panel (#admin): choose and order the best sellers and the new perfumes.
// There is no server yet, so choices are kept in this browser only. The lists in products.js are the starting point for everyone.
const LISTS = { best: BEST_SELLERS, new: NEW_IN };
const LISTS_START = { best: [...BEST_SELLERS], new: [...NEW_IN] };
const setList = (k, slugs) => LISTS[k].splice(0, Infinity, ...slugs);
try {
  const saved = JSON.parse(localStorage.getItem('note-lists') || '{}');
  for (const k in LISTS) if (Array.isArray(saved[k])) setList(k, [...new Set(saved[k])].filter(s => PRODUCTS.some(p => p.slug === s)));
} catch {}

const adminUi = ui => {
  const $ = id => document.getElementById(id);
  let k = 'best';
  const note = t => { $('aNote').textContent = t; };
  const draw = () => {
    const on = LISTS[k], row = (s, i) => {
      const p = ui.get(s), b = (act, text, label, off) => `<button data-act="${act}" data-s="${s}" aria-label="${L(label)}: ${ui.nm(p)}"${off ? ' disabled' : ''}>${text}</button>`;
      return `<li>${ui.img(p.j, '')}<div><h3>${i >= 0 ? `${i + 1}. ` : ''}${ui.nm(p)}</h3><p class="mute">${ui.by(p)}</p></div><div class="aBtns">${i >= 0
        ? b('up', '↑', 'Move up', i === 0) + b('down', '↓', 'Move down', i === on.length - 1) + b('off', L('Remove'), 'Remove')
        : b('on', L('Add'), 'Add')}</div></li>`;
    };
    $('aTabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    $('aOnT').textContent = `${L('Shown in the store')} (${on.length})`;
    $('aOn').innerHTML = on.map(row).join('') || `<li class="mute">${L('Nothing chosen yet. Add perfumes from the list.')}</li>`;
    $('aOff').innerHTML = PRODUCTS.filter(p => !on.includes(p.slug)).map(p => row(p.slug, -1)).join('');
  };
  const save = text => {
    let ok = true;
    try { localStorage.setItem('note-lists', JSON.stringify(LISTS)); } catch { ok = false; }
    draw(); note(L(ok ? text : 'This browser could not save the change.'));
  };
  $('aTabs').onclick = e => { const b = e.target.closest('button'); if (b) { k = b.dataset.k; note(''); draw(); } };
  $('aLists').onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const { act, s } = b.dataset, on = LISTS[k], i = on.indexOf(s);
    if (act === 'on') on.push(s);
    else if (act === 'off') on.splice(i, 1);
    else on.splice(i + (act === 'up' ? -1 : 1), 0, on.splice(i, 1)[0]);
    save('Saved on this device.');
    // Keep keyboard focus next to where the person was.
    const same = $('aLists').querySelector(`[data-act="${act}"][data-s="${s}"]:enabled`) || $('aLists').querySelector(`[data-s="${s}"]:enabled`);
    same?.focus({ preventScroll: act === 'on' || act === 'off' });
  };
  $('aReset').onclick = () => { setList(k, LISTS_START[k]); save('The sample list is back.'); };
  return draw;
};
