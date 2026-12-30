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
  let pos = 0, target = 0, frame = 0, last = 0, shown = -1, spread = 1, playing = !calm.matches, timer;
  const mod = i => ((i % n) + n) % n;
  const side = () => isAr() ? -1 : 1; // in Arabic the next bottle comes from the left
  const build = () => {
    slides = chosen.map(ui.get).filter(Boolean); if (!slides.length) slides = PRODUCTS.slice(0, 8);
    n = slides.length;
    stage.innerHTML = slides.map((p, i) => `<a href="#${p.slug}" data-i="${i}" draggable="false" tabindex="-1" aria-hidden="true">${ui.img(p.j, '', i ? '' : 'fetchpriority="high"')}</a>`).join('');
    dots.innerHTML = slides.map((p, i) => `<button data-i="${i}"></button>`).join('');
    items = [...stage.children]; marks = [...dots.children];
  };
  build();

  const describe = () => {
    const i = mod(Math.round(target)), p = slides[i];
    marks.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    if (shown === i) return;
    shown = i;
    $('capName').textContent = ui.nm(p);
    // The accord line changes shape and colour in place, together with the bottle.
    const line = $('capLine'), w = ui.weights(p); line.style.setProperty('--liq', ui.liq(p));
    if (!line.children.length) line.innerHTML = '<i></i>'.repeat(3);
    [...line.children].forEach((s, k) => s.style.setProperty('--w', w[k] || 0));
    $('capAcc').innerHTML = w.map((x, k) => `<span style="--w:${x}">${ui.Cap(p.acc[k])}</span>`).join(' ');
    $('capBy').textContent = ui.by(p);
    $('capPrice').textContent = L('From') + ' ' + money(p.p[0]);
    $('capName').href = '#' + p.slug;
    if (!calm.matches) $('cap').animate([{ opacity: 0, transform: `translateX(${dir * side() * 10}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
  };
  const place = () => {
    const gap = width() * spread;
    items.forEach((a, i) => {
      const d = mod(i - pos + n / 2) - n / 2, far = Math.abs(d), s = 1 - .3 * Math.min(far, 1) - .05 * Math.max(far - 1, 0);
      a.style.transform = `translateX(-50%) translateX(${d * gap * side()}px) scale(${s})`;
      a.style.opacity = Math.max(0, Math.min(1, 4 - far));
      a.style.visibility = far > 3.95 ? 'hidden' : '';
      a.style.zIndex = 9 - Math.round(far);
    });
  };
  const width = () => stage.clientHeight * (innerWidth > 760 ? .56 : .5); // distance between two bottles
  // A pause button or reduced motion stops the slider. Anything else (pointer over it, keyboard focus, a finger down, hidden tab) only holds it.
  // After an arrow, a swipe or a dot it waits IDLE and carries on in the direction the shopper chose.
  const DWELL = 4500, IDLE = 6000, AUTO = 7, USER = 11;
  let dir = 1, until = 0, vel = 0, w = USER; const holds = new Set();
  const tick = t => {
    const dt = Math.min(t - last, 50) / 1000; last = t;
    const x = pos - target, a = vel + w * x, k = Math.exp(-w * dt);
    pos = target + (x + a * dt) * k; vel = (vel - w * a * dt) * k;
    if (calm.matches || Math.abs(target - pos) < .002 && Math.abs(vel) < .02) { pos = target; vel = 0; }
    place();
    frame = pos === target ? 0 : requestAnimationFrame(tick);
  };
  const go = (to, speed = USER) => { target = to; w = speed; describe(); if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const nearest = i => { const d = mod(i - target); return target + (d > n / 2 || d === n / 2 && dir < 0 ? d - n : d); };
  const say = () => { $('capSay').textContent = `${ui.nm(slides[mod(target)])}، ${mod(target) + 1} / ${n}`.replace('،', isAr() ? '،' : ','); };

  const arm = ms => { clearTimeout(timer); if (playing && !holds.size) timer = setTimeout(() => { if (!document.querySelector('dialog[open]')) go(Math.round(target) + dir, AUTO); arm(DWELL); }, ms); };
  const hold = (why, on) => { if (on === holds.has(why)) return; holds[on ? 'add' : 'delete'](why); arm(Math.max(DWELL, until - performance.now())); };
  const setPlay = on => { playing = on; $('play').classList.toggle('off', !on); $('play').setAttribute('aria-label', L(on ? 'Pause slider' : 'Play slider')); arm(DWELL); };
  const user = (to, from = target) => { dir = Math.sign(to - from) || dir; until = performance.now() + IDLE; holds.delete('hover'); go(to); say(); arm(IDLE); };
  $('prev').onclick = () => user(Math.round(target) - 1);
  $('next').onclick = () => user(Math.round(target) + 1);
  $('play').onclick = () => setPlay(!playing);
  dots.onclick = e => { const b = e.target.closest('button'); if (b) user(nearest(+b.dataset.i)); };
  const hero = $('slider');
  for (const el of [stage, $('cap')]) {
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold('hover', true); });
    el.addEventListener('pointerleave', () => hold('hover', false));
  }
  hero.addEventListener('focusin', e => hold('focus', e.target.id !== 'play' && e.target.matches(':focus-visible')));
  hero.addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) hold('focus', false); });
  document.addEventListener('visibilitychange', () => hold('tab', document.hidden));
  calm.addEventListener('change', () => { if (calm.matches) setPlay(false); });
  hero.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); user(Math.round(target) + k * side()); } });
  new IntersectionObserver(e => { hold('screen', !e.at(-1).isIntersecting); }, { threshold: .3 }).observe(stage);

  let drag = null, dragged = false;
  const step = () => width() * side();
  stage.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    cancelAnimationFrame(frame); frame = 0; vel = 0; dragged = false; hold('press', true);
    drag = { x: e.clientX, y: e.clientY, from: pos, start: Math.round(target), pts: [] };
  });
  stage.addEventListener('pointermove', e => {
    if (!drag || !e.isPrimary) return;
    if (e.pointerType === 'mouse' && !e.buttons) return drop(e); // released outside the ring
    if (!dragged) {
      const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y);
      if (Math.max(dx, dy) < 7) return;
      if (dy > dx) return drop(e);
      dragged = true; drag.x = e.clientX; stage.setPointerCapture(e.pointerId); stage.classList.add('drag');
    }
    drag.pts.push([e.timeStamp, e.clientX]); while (e.timeStamp - drag.pts[0][0] > 100) drag.pts.shift();
    pos = drag.from - (e.clientX - drag.x) / step(); target = Math.round(pos); place(); describe();
  });
  const drop = e => {
    if (!drag) return;
    const d = drag, a = d.pts[0], b = d.pts.at(-1); drag = null; stage.classList.remove('drag'); hold('press', false);
    if (!dragged) return go(d.start);
    const v = e.type === 'pointerup' && b[0] > a[0] && e.timeStamp - b[0] < 80 ? -(b[1] - a[1]) / (b[0] - a[0]) : 0;
    vel = Math.max(-8, Math.min(8, v * 1000 / step()));
    const s = Math.sign(vel);
    user(Math.abs(v) < .3 ? Math.round(pos) : s > 0 ? Math.ceil(pos - .15) : Math.floor(pos + .15), d.start);
    setTimeout(() => { dragged = false; });
  };
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);
  stage.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    if (dragged) { e.preventDefault(); dragged = false; return; }
    if (+a.dataset.i !== mod(target)) { e.preventDefault(); user(nearest(+a.dataset.i)); }
  });
  new ResizeObserver(place).observe(stage);
  // On the first view the bottles open out from the middle, once.
  if (!calm.matches && !scrollY) {
    let t0; const open = t => { t0 ??= t; const k = Math.min(1, (t - t0) / 900); spread = 1 - .22 * (1 - k) ** 3; if (!frame) place(); if (k < 1) requestAnimationFrame(open); };
    spread = .78; requestAnimationFrame(open);
  }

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
<ul class="acc">${top.map(({ a, i }) => `<li class="${picks.includes(a) ? 'hit' : ''}" style="--liq:${ui.liq(p)}">${ui.Cap(a)}<i style="width:${Math.round(100 - i * 58 / Math.max(p.acc.length - 1, 4))}%"></i></li>`).join('')}</ul>
<div class="mGo"><a class="btn" href="#${p.slug}">${L('View perfume')}</a>${rest.length ? `<p>${L('Similar matches:')} ${rest.slice(0, 2).map(r => `<a href="#${r.p.slug}">${ui.nm(r.p)}</a>`).join(isAr() ? '، ' : ', ')}</p>` : ''}</div></div>`;
  };
  $('chips').onclick = e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return;
    const at = picks.indexOf(a);
    if (at >= 0) picks.splice(at, 1); else { if (picks.length === 3) picks.shift(); picks.push(a); }
    find();
    const r = rank()[0]; $('matchSay').textContent = r ? `${L('Your closest match')}: ${ui.nm(r.p)}` : L('Pick a scent to see your match.');
  };

  // The bars grow when the finder is first seen, not while it is still far down the page.
  new IntersectionObserver((e, o) => { if (e.at(-1).isIntersecting) { $('match').classList.add('seen'); o.disconnect(); } }, { threshold: .35 }).observe($('match'));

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
