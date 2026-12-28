// Home page interactions: the perfume slider, the scent finder and the category tiles.
// ui holds the small helpers that store.js shares: img, nm (name), by (Inspired by ...), Cap, get.
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const homeUi = ui => {
  const $ = id => document.getElementById(id);

  // ---- slider: bottles sit on an endless ring, the middle one is described underneath ----
  // Hidden perfumes are left out; if all of these are hidden, the first ones in the shop are shown.
  const chosen = ['athenais', 'cool-water', 'baccarat-rouge-540', 'valaya', 'black-opium', 'delina', 'oud-wood', 'bombshell'];
  let slides, n, items, marks;
  const stage = $('ring'), dots = $('dots');
  let pos = 0, target = 0, frame = 0, last = 0, shown = -1, playing = !calm.matches, held = false, onScreen = true, timer;
  const mod = i => ((i % n) + n) % n;
  const side = () => isAr() ? -1 : 1; // in Arabic the next bottle comes from the left
  const build = () => {
    slides = chosen.map(ui.get).filter(Boolean); if (!slides.length) slides = PRODUCTS.slice(0, 8);
    n = slides.length;
    stage.innerHTML = slides.map((p, i) => `<a href="#${p.slug}" data-i="${i}" draggable="false">${ui.img(p.j, '', i ? '' : 'fetchpriority="high"')}</a>`).join('');
    dots.innerHTML = slides.map((p, i) => `<button data-i="${i}"></button>`).join('');
    items = [...stage.children]; marks = [...dots.children];
  };
  build();

  const describe = () => {
    const i = mod(Math.round(target)), p = slides[i];
    marks.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    items.forEach((a, k) => { a.tabIndex = k === i ? 0 : -1; a.setAttribute('aria-hidden', k !== i); });
    if (shown === i) return;
    shown = i;
    $('capName').textContent = ui.nm(p);
    $('capBy').textContent = ui.by(p);
    $('capPrice').textContent = L('From') + ' ' + money(p.p[0]);
    $('capLink').href = '#' + p.slug;
    if (!calm.matches) $('cap').animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  };
  const place = () => {
    const gap = stage.clientHeight * .5;
    items.forEach((a, i) => {
      const d = mod(i - pos + n / 2) - n / 2, far = Math.abs(d), s = 1 - .24 * Math.min(far, 1) - .05 * Math.max(far - 1, 0);
      a.style.transform = `translateX(-50%) translateX(${d * gap * side()}px) scale(${s})`;
      a.style.opacity = Math.max(0, Math.min(1, 4 - far));
      a.style.visibility = far > 3.95 ? 'hidden' : '';
      a.style.zIndex = 9 - Math.round(far);
    });
  };
  const tick = t => {
    const dt = Math.min(t - last, 50); last = t;
    pos += (target - pos) * (1 - Math.exp(-dt / 130));
    if (calm.matches || Math.abs(target - pos) < .002) pos = target;
    place();
    frame = pos === target ? 0 : requestAnimationFrame(tick);
  };
  const go = to => { target = to; describe(); if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const nearest = i => { const d = mod(i - target); return target + (d > n / 2 ? d - n : d); };
  const say = () => { $('capSay').textContent = `${ui.nm(slides[mod(target)])}، ${mod(target) + 1} / ${n}`.replace('،', isAr() ? '،' : ','); };

  // It moves by itself until someone takes over, and never while it is off screen or being pointed at.
  const schedule = () => { clearInterval(timer); if (playing) timer = setInterval(() => { if (!held && onScreen && !document.hidden && !document.querySelector('dialog[open]')) go(target + 1); }, 4200); };
  const setPlay = on => { playing = on; $('play').classList.toggle('off', !on); $('play').setAttribute('aria-label', L(on ? 'Pause slider' : 'Play slider')); schedule(); };
  const user = to => { setPlay(false); go(to); say(); };
  $('prev').onclick = () => user(Math.round(target) - 1);
  $('next').onclick = () => user(Math.round(target) + 1);
  $('play').onclick = () => setPlay(!playing);
  dots.onclick = e => { const b = e.target.closest('button'); if (b) user(nearest(+b.dataset.i)); };
  const hero = $('slider');
  hero.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') held = true; });
  hero.addEventListener('pointerleave', () => { held = false; });
  hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) held = true; });
  hero.addEventListener('focusout', () => { held = false; });
  hero.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); user(Math.round(target) + k * side()); if (stage.contains(document.activeElement)) items[mod(target)].focus({ preventScroll: true }); } });
  new IntersectionObserver(e => { onScreen = e.at(-1).isIntersecting; }, { threshold: .3 }).observe(stage);

  let drag = null, dragged = false;
  stage.addEventListener('pointerdown', e => { if (e.button) return; dragged = false; drag = { x: e.clientX, from: pos, lx: e.clientX, lt: e.timeStamp, v: 0 }; });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!dragged) { if (Math.abs(dx) < 7) return; dragged = true; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); setPlay(false); cancelAnimationFrame(frame); frame = 0; }
    const dt = e.timeStamp - drag.lt; if (dt > 0) drag.v = .6 * drag.v + .4 * (e.clientX - drag.lx) / dt;
    drag.lx = e.clientX; drag.lt = e.timeStamp;
    const step = stage.clientHeight * .5 * side();
    pos = drag.from - dx / step; target = Math.round(pos); place(); describe();
  });
  const drop = () => {
    if (drag && dragged) { const step = stage.clientHeight * .5 * side(); user(Math.round(pos - Math.max(-1, Math.min(1, drag.v * 160 / step)))); }
    drag = null; stage.classList.remove('drag');
  };
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);
  stage.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (dragged) { e.preventDefault(); dragged = false; return; }
    if (+a.dataset.i !== mod(target)) { e.preventDefault(); user(nearest(+a.dataset.i)); }
  });
  new ResizeObserver(place).observe(stage);

  // ---- scent finder: pick up to three accords, see the closest perfume ----
  const picks = ['musky', 'citrus'];
  const choices = ['fresh', 'citrus', 'floral', 'white floral', 'fruity', 'sweet', 'vanilla', 'amber', 'woody', 'musky', 'powdery', 'warm spicy'];
  const rank = () => PRODUCTS.map(p => { const at = picks.map(a => p.acc.indexOf(a)).filter(i => i >= 0); return { p, hits: at.length, score: at.length * 10 - at.reduce((s, i) => s + i, 0) }; })
    .filter(r => r.hits).sort((a, b) => b.score - a.score || a.p.i - b.p.i);
  const find = () => {
    $('chips').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', picks.includes(b.dataset.a)));
    const [best, ...rest] = rank(), box = $('match');
    if (!best) { box.innerHTML = `<p class="none2">${L('Pick a scent to see your match.')}</p>`; return; }
    const p = best.p, len = Math.min(p.acc.length, 6);
    // Always show the chosen accords, even when they sit low in the list.
    const top = p.acc.map((a, i) => ({ a, i })).filter(({ a, i }) => i < len || picks.includes(a)).slice(0, 7);
    box.innerHTML = `<a class="mPic" href="#${p.slug}" tabindex="-1" aria-hidden="true">${ui.img(p.j + '-open', '')}</a><div><p class="mute">${L('Your closest match')}</p><h3>${ui.nm(p)}</h3><p class="mute">${ui.by(p)}</p>
<ul class="acc">${top.map(({ a, i }) => `<li class="${picks.includes(a) ? 'hit' : ''}">${ui.Cap(a)}<i style="width:${Math.round(100 - i * 58 / Math.max(p.acc.length - 1, 4))}%"></i></li>`).join('')}</ul>
<div class="mGo"><a class="btn" href="#${p.slug}">${L('View perfume')}</a>${rest.length ? `<p>${L('Also close:')} ${rest.slice(0, 2).map(r => `<a href="#${r.p.slug}">${ui.nm(r.p)}</a>`).join(isAr() ? '، ' : ', ')}</p>` : ''}</div></div>`;
  };
  $('chips').onclick = e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return;
    const at = picks.indexOf(a);
    if (at >= 0) picks.splice(at, 1); else { if (picks.length === 3) picks.shift(); picks.push(a); }
    find();
    const r = rank()[0]; $('matchSay').textContent = r ? `${L('Your closest match')}: ${ui.nm(r.p)}` : L('Pick a scent to see your match.');
  };

  // ---- category tiles: the cap comes off on hover, or on touch screens when the tile reaches the middle ----
  if (matchMedia('(hover:none)').matches) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '-42% 0px -42% 0px' });
    document.querySelectorAll('.cats a').forEach(a => io.observe(a));
  }

  // Redraw in the current language.
  return rebuild => {
    if (rebuild) build();
    shown = -1; describe(); place(); setPlay(playing);
    marks.forEach((b, i) => b.setAttribute('aria-label', ui.nm(slides[i])));
    $('chips').innerHTML = choices.map(a => `<button data-a="${a}">${ui.Cap(a)}</button>`).join('');
    find();
  };
};
