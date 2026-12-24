/* Alomari Tech — site behaviour for the homepage, legal pages and 404 page. */
(() => {
  'use strict';

  const SUBMIT_URL = 'https://ltrtkzdszuvnmwppjxij.supabase.co/functions/v1/submit-lead';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Refreshing always starts at the top; going back returns to where the visitor was ---------- */
  try {
    history.scrollRestoration = 'manual';
    const nav = performance.getEntriesByType('navigation')[0]?.type;
    const y = nav === 'back_forward' ? history.state?.y || 0 : 0;
    const go = () => { const r = document.documentElement; r.style.scrollBehavior = 'auto'; scrollTo(0, y); r.style.scrollBehavior = ''; };
    if (!location.hash) {
      go();
      if (y) addEventListener('load', go, { once: true });
    }
    addEventListener('pagehide', () => { try { history.replaceState({ y: Math.round(scrollY) }, ''); } catch (e) { /* not essential */ } });
  } catch (e) { /* the browser keeps its own behaviour */ }

  /* ---------- Dates: examples and the copyright year always follow today ---------- */
  const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const say = (d, o) => new Intl.DateTimeFormat('en-AU', o).format(d);
  const nextMonday = (() => { const d = inDays(0); return inDays((8 - d.getDay()) % 7 || 7); })();
  $$('[data-date]').forEach((el) => { el.textContent = say(inDays(+el.dataset.date), { day: 'numeric', month: 'short', year: 'numeric' }); });
  $$('[data-year]').forEach((el) => { el.textContent = Math.max(2026, new Date().getFullYear()); });

  /* ---------- Header, menu and section highlight ---------- */
  const hd = $('#hd');
  const mb = $('#mb');
  const setMenu = (open) => {
    document.body.classList.toggle('open', open);
    if (mb) {
      mb.setAttribute('aria-expanded', String(open));
      mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  };
  const darkSections = $$('[data-dark]');
  const onScroll = () => {
    if (!hd) return;
    hd.classList.toggle('sc', scrollY > 8);
    const mid = 40;
    if (darkSections.length) hd.classList.toggle('dk', darkSections.some((s) => { const q = s.getBoundingClientRect(); return q.top <= mid && q.bottom > mid; }));
  };
  addEventListener('scroll', onScroll, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(onScroll).observe(document.body);
  onScroll();
  mb?.addEventListener('click', () => setMenu(!document.body.classList.contains('open')));
  $('#mm')?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 1060) setMenu(false); });

  /* ---------- Slim scrollbar for mouse users: quiet while reading, wider on hover, and it can be dragged ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const root = document.documentElement;
    const bar = document.createElement('div');
    bar.className = 'sbar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i>';
    document.body.appendChild(bar);
    const thumb = bar.firstChild;
    let size = 0, room = 0, idle = 0, grab = null;
    const place = () => { thumb.style.transform = `translateY(${(room * Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight))).toFixed(1)}px)`; };
    const measure = () => {
      const h = bar.clientHeight;
      const total = root.scrollHeight;
      bar.hidden = total <= innerHeight + 4;
      size = Math.max(44, h * innerHeight / total);
      room = h - size;
      thumb.style.height = size + 'px';
      place();
    };
    const wake = () => { bar.classList.add('on'); clearTimeout(idle); idle = setTimeout(() => { if (!grab) bar.classList.remove('on'); }, 900); };
    root.classList.add('slimbar');
    measure();
    addEventListener('scroll', () => { place(); wake(); }, { passive: true });
    addEventListener('resize', measure);
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
    const jump = (y) => { root.style.scrollBehavior = 'auto'; scrollTo(0, y); root.style.scrollBehavior = ''; };
    bar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const box = thumb.getBoundingClientRect();
      const inside = e.clientY >= box.top && e.clientY <= box.bottom;
      grab = { y: e.clientY, from: scrollY };
      if (!inside) { jump((e.clientY - bar.getBoundingClientRect().top - size / 2) / Math.max(1, room) * (root.scrollHeight - innerHeight)); grab.from = scrollY; }
      try { bar.setPointerCapture(e.pointerId); } catch (x) { /* dragging still works inside the bar */ }
      bar.classList.add('held', 'on');
    });
    bar.addEventListener('pointermove', (e) => { if (grab) jump(grab.from + (e.clientY - grab.y) / Math.max(1, room) * (root.scrollHeight - innerHeight)); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => bar.addEventListener(n, () => { grab = null; bar.classList.remove('held'); wake(); }));
  }

  const navLinks = $$('.nv a[href^="#"]');
  const ni = $('#ni');
  const moveIndicator = () => {
    if (!ni) return;
    const cur = $('.nv a.cur');
    if (!cur) { ni.style.opacity = 0; return; }
    ni.style.opacity = 1;
    ni.style.width = cur.offsetWidth + 'px';
    ni.style.transform = `translateX(${cur.offsetLeft}px)`;
  };
  if (navLinks.length) {
    const setCurrent = (id) => {
      navLinks.forEach((a) => a.classList.toggle('cur', a.hash === '#' + id));
      moveIndicator();
    };
    const sections = navLinks.map((a) => $(a.hash)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setCurrent(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach((s) => io.observe(s)); /* sections without a menu item clear the highlight */
    const first = sections[0];
    addEventListener('scroll', () => {
      if (first && scrollY < first.offsetTop - innerHeight * 0.5) setCurrent('');
    }, { passive: true });
    addEventListener('resize', moveIndicator);
  }


  /* ---------- Clean addresses: in-page links scroll without adding #section to the address ---------- */
  const scrollToId = (id, smooth = true) => {
    const behavior = smooth && !RM ? 'smooth' : 'auto';
    if (!id || id === 'top') { scrollTo({ top: 0, behavior }); return true; }
    const target = document.getElementById(id);
    if (!target) return false;
    target.scrollIntoView({ behavior, block: 'start' });
    if (id === 'main' || target.matches('main, section')) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    return true;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(a.href, location.href);
    const samePage = url.origin === location.origin && url.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '');
    if (!samePage) return;
    const id = decodeURIComponent(url.hash.slice(1));
    if (id && id !== 'top' && !document.getElementById(id)) return;
    e.preventDefault();
    setMenu(false);
    scrollToId(id);
  });
  /* Arriving with #section (from another page, a bookmark or a typed address): land on it, then tidy the address. */
  const handleHash = (smooth) => {
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + location.search);
    scrollToId(id, smooth);
  };
  addEventListener('hashchange', () => handleHash(true));
  if (location.hash) {
    const id = decodeURIComponent(location.hash.slice(1));
    const clean = () => history.replaceState(null, '', location.pathname + location.search);
    if (document.getElementById(id) || id === 'top') {
      requestAnimationFrame(() => { scrollToId(id, false); clean(); });
      addEventListener('load', () => scrollToId(id, false), { once: true });
    } else clean();
  }

  /* ---------- Reveals ----------
     Everything is visible by default. Only elements still below the screen are held back,
     and they start arriving just before they scroll into view, so nothing ever looks blank. */
  const splitWords = (el, step = 0.035) => {
    el.innerHTML = el.textContent.trim().split(/\s+/)
      .map((w, i) => `<span class="m"><span style="--d:${(i * step).toFixed(2)}s">${w}</span></span>`)
      .join(' ');
  };
  const h1 = $('#h1');
  if (h1) splitWords(h1, 0.035);
  $$('.head h2').forEach((h) => splitWords(h));
  $('.hero')?.classList.add('go');
  $$('[data-stagger]').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--d', `${(i * 0.07).toFixed(2)}s`)));
  const revealTargets = $$('.rv, .rc, .tl');
  const canWatch = 'IntersectionObserver' in window;
  if (!canWatch) revealTargets.forEach((el) => el.classList.add('in'));
  else {
    const below = revealTargets.map((el) => el.getBoundingClientRect().top > innerHeight * 0.96);
    revealTargets.forEach((el, i) => { if (below[i]) el.classList.add('pre'); });
    const rio = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      e.target.classList.remove('pre');
      e.target.classList.add('in');
      rio.unobserve(e.target);
    }), { rootMargin: '0px 0px -2% 0px' });
    revealTargets.forEach((el) => rio.observe(el));
    addEventListener('beforeprint', () => revealTargets.forEach((el) => { el.classList.remove('pre'); el.classList.add('in'); }));
  }

  /* ---------- Hero: email in, Alomari prepares, team approves ---------- */
  const hs = $('#hs');
  if (hs) {
    const rows = $$('#hsteps li');
    const msg = $('#msg');
    const apv = $('#apv');
    const cur = $('#cz');
    const hst = $('#hst');
    const hpb = $('#hpb');
    const card = $('.hk3', hs);
    const reply = 'Hi Daniel, thanks for getting in touch. We can collect 12 pallets from Port Botany next Tuesday and deliver to Parramatta by 8 am. Your quote is attached.';
    const timers = [];
    let typer = 0;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const clearAll = () => { timers.forEach(clearTimeout); timers.length = 0; clearInterval(typer); };
    const add = (...c) => hs.classList.add(...c);
    const view = (v) => { hs.dataset.v = v; };
    const step = (i) => {
      rows.forEach((r, k) => { r.classList.toggle('ok', k < i); r.classList.toggle('act', k === i); });
      hpb.style.setProperty('--p', Math.min(i, rows.length) / rows.length);
    };
    const status = (run) => { hst.className = 'st ' + (run ? 'run' : 'ok'); hst.textContent = run ? 'Working' : 'Ready'; };
    const typeOut = () => {
      clearInterval(typer);
      let n = 0;
      msg.innerHTML = '<span></span><i class="c"></i>';
      const span = msg.firstChild;
      typer = setInterval(() => {
        n += 2;
        span.textContent = reply.slice(0, n);
        if (n >= reply.length) { clearInterval(typer); add('pdf'); }
      }, 27);
    };
    const reset = () => {
      hs.className = 'hs out';
      view(1);
      step(-1);
      status(true);
      msg.textContent = '';
      apv.classList.remove('press');
      cur.style.transition = 'none';
      cur.style.opacity = 0;
      cur.style.transform = `translate(${card.offsetWidth * 0.35}px, ${card.offsetHeight * 0.6}px)`;
      void cur.offsetWidth;
      cur.style.transition = '';
    };
    /* before the visitor reaches it, the example waits on the new email with nothing done yet */
    const idle = () => { clearAll(); reset(); hs.classList.remove('out'); add('on1'); };
    const cycle = () => {
      idle();
      later(() => add('hl'), 300);
      later(() => { add('on2'); view(2); step(0); }, 1000);
      later(() => step(1), 1550);
      later(() => step(2), 2100);
      later(() => step(3), 2650);
      later(() => { step(4); status(false); }, 3200);
      later(() => { add('on3'); view(3); typeOut(); }, 3450);
      later(() => {
        if (RM) return;
        cur.style.opacity = 1;
        cur.style.transform = `translate(${apv.offsetLeft + apv.offsetParent.offsetLeft * (apv.offsetParent === card ? 0 : 1) + apv.offsetWidth * 0.55}px, ${apv.offsetTop + apv.offsetParent.offsetTop * (apv.offsetParent === card ? 0 : 1) + apv.offsetHeight * 0.55}px)`;
      }, 5700);
      later(() => apv.classList.add('press'), 6800);
      later(() => { apv.classList.remove('press'); cur.style.opacity = 0; add('done'); }, 7000);
      if (!RM) later(cycle, 13000);
    };
    {
      /* it starts from the beginning only once the visitor has scrolled to it, and resets when it is out of sight */
      let share = 0;
      let running = false;
      let soon = 0;
      const sync = () => {
        clearTimeout(soon);
        const ready = share > 0.55 && !document.hidden;
        if (!running && ready) {
          if (scrollY > 24) { running = true; cycle(); } else if (share > 0.92) soon = setTimeout(() => { running = true; cycle(); }, 900);
        } else if (running && (share < 0.1 || document.hidden)) { running = false; idle(); }
      };
      idle();
      document.addEventListener('visibilitychange', sync);
      addEventListener('scroll', () => { if (!running) sync(); }, { passive: true });
      new IntersectionObserver((entries) => {
        const e = entries[entries.length - 1];
        share = e.intersectionRect.height / Math.max(1, Math.min(e.boundingClientRect.height, innerHeight));
        sync();
      }, { threshold: Array.from({ length: 21 }, (x, i) => i / 20) }).observe(hs);
    }
  }

  /* ---------- Scroll-linked: the stage opens to full width, the window lifts and settles flat, the process line fills ---------- */
  const stage = $('#stage');
  const tl = $('#tl');
  if (stage || tl) {
    const win = $('#win');
    const bg = $('#stbg');
    const line = tl && $('.tr i', tl);
    const phases = tl ? $$('.ph', tl) : [];
    const upright = matchMedia('(max-width: 820px)');
    const goal = [0, 0];
    const at = [0, 0];
    let moving = false;
    tl?.classList.add('js');
    const read = () => {
      const vh = innerHeight;
      if (stage) goal[0] = Math.max(0, Math.min(1, (vh * 0.92 - stage.getBoundingClientRect().top) / (vh * 0.72)));
      if (tl) { const q = tl.getBoundingClientRect(); goal[1] = Math.max(0, Math.min(1, (vh * 0.82 - q.top) / (q.height > vh * 0.6 ? q.height * 0.95 : vh * 0.36))); }
    };
    const put = () => {
      if (win && !RM) {
        const o = at[0];
        win.style.transform = o > 0.998 ? 'none' : `rotateX(${((1 - o) * 20).toFixed(2)}deg) scale(${(0.91 + o * 0.09).toFixed(4)})`;
        const side = innerWidth > 640 ? 0.93 : 0.95;
        bg.style.transform = `scaleX(${(side + o * (1 - side)).toFixed(4)})`;
        bg.style.borderRadius = o > 0.998 ? '0' : '';
      }
      if (line) line.style.transform = upright.matches ? `scaleY(${at[1].toFixed(4)})` : `scaleX(${at[1].toFixed(4)})`;
      phases.forEach((x, i, a) => x.classList.toggle('lit', at[1] > i / a.length + 0.015));
    };
    const tick = () => {
      let far = 0;
      goal.forEach((g, i) => { at[i] += (g - at[i]) * 0.16; far = Math.max(far, Math.abs(g - at[i])); });
      if (far < 0.0008) { at[0] = goal[0]; at[1] = goal[1]; moving = false; } else requestAnimationFrame(tick);
      put();
    };
    const wake = () => { read(); if (!moving) { moving = true; requestAnimationFrame(tick); } };
    read(); at[0] = goal[0]; at[1] = goal[1]; put();
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
  }

  /* ---------- Services showcase ---------- */
  const sl = $('#sl');
  if (sl) {
    const DURATION = 7000;
    const items = $$('.si', sl);
    const scenes = $$('#stg .scn');
    let index = -1;
    const stg = $('#stg');
    const home = stg.parentElement;
    const narrow = matchMedia('(max-width: 900px)');
    let auto = !RM && !narrow.matches;
    /* On phones and tablets the example opens inside the chosen service, right under its description */
    const place = () => {
      const host = narrow.matches && index >= 0 ? items[index] : home;
      if (stg.parentElement !== host) {
        if (host === home) home.appendChild(stg);
        else host.insertBefore(stg, $('.pg', host));
      }
    };
    narrow.addEventListener('change', () => { if (narrow.matches) { auto = false; clearTimeout(timer); } if (!narrow.matches && index < 0) show(0); place(); });
    let inView = false;
    let timer = 0;
    items.forEach((it) => it.style.setProperty('--t', DURATION + 'ms'));
    const show = (i, byUser) => {
      if (byUser) { auto = false; clearTimeout(timer); }
      const btn = items[i].firstElementChild;
      const before = btn.getBoundingClientRect().top;
      const prev = items[index];
      const moving = byUser && narrow.matches && index >= 0 && index !== i;
      if (moving) $('.bd', prev).style.transition = 'none';
      items.forEach((it, k) => {
        it.classList.toggle('on', k === i);
        it.classList.toggle('hold', !auto);
        it.firstElementChild.setAttribute('aria-selected', String(k === i));
        it.firstElementChild.tabIndex = k === i ? 0 : -1;
      });
      scenes.forEach((s, k) => {
        if (k === i) { s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); } else s.classList.remove('on');
      });
      $('#stg').setAttribute('aria-labelledby', 'svt' + i);
      index = i;
      place();
      if (moving) {
        /* one instant correction before the next paint, so the tapped service stays exactly where the finger is */
        const shift = btn.getBoundingClientRect().top - before;
        if (Math.abs(shift) > 0.5) {
          const root = document.documentElement;
          root.style.scrollBehavior = 'auto';
          window.scrollTo(0, scrollY + shift);
          root.style.scrollBehavior = '';
        }
        requestAnimationFrame(() => { $('.bd', prev).style.transition = ''; });
        if (!RM) { stg.classList.remove('pop'); void stg.offsetWidth; stg.classList.add('pop'); }
      }
      clearTimeout(timer);
      if (auto && inView) timer = setTimeout(() => show((index + 1) % items.length), DURATION);
    };
    /* Phones: tapping the open service closes it again */
    const close = () => {
      auto = false;
      clearTimeout(timer);
      items.forEach((it, k) => {
        it.classList.remove('on');
        it.firstElementChild.setAttribute('aria-selected', 'false');
        it.firstElementChild.tabIndex = k === index ? 0 : -1;
      });
      scenes.forEach((s) => s.classList.remove('on'));
      index = -1;
      place();
    };
    sl.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const i = items.indexOf(b.parentElement);
      if (narrow.matches && i === index) close();
      else show(i, true);
    });
    sl.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = (index + d + items.length) % items.length;
      show(n, true);
      items[n].firstElementChild.focus();
    });
    new IntersectionObserver((entries) => entries.forEach((e) => {
      inView = e.isIntersecting;
      if (inView && index >= 0) show(index);
      else clearTimeout(timer);
    }), { threshold: 0.35 }).observe($('#stg'));
    show(0);
  }

  /* ---------- Industries ---------- */
  const seg = $('#seg');
  const pill = (p, b, still) => {
    if (!p || !b) return;
    if (still) p.style.transition = 'none';
    p.style.width = b.offsetWidth + 'px';
    p.style.transform = `translateX(${b.offsetLeft}px)`;
    if (still) { void p.offsetWidth; p.style.transition = ''; }
  };
  let segButtons = [];
  let indIndex = 0;
  if (seg) {
    const tick = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.4 3.2 3.2L13 4.6"/></svg>';
    const ok = '<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.5 6.2 2.3 2.3 4.7-5"/></svg>';
    const ex = '<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 2.8v4.2M6 9.3v.1"/></svg>';
    const hd = (t) => `<div class="ph2"><b>${t}</b><span class="sd">Sample data</span></div>`;
    /* a row that changes from one state to the next, so there is always something to read */
    const two = (a, b) => `<div class="two"><div class="ta">${a}</div><div class="tbx">${b}</div></div>`;
    const IND = [
      {
        h: 'Plan every route before the first truck leaves',
        p: 'For freight, courier and warehouse teams that start each day rebuilding routes in spreadsheets and answering “where is my delivery?” calls.',
        l: ['Routes planned overnight from tomorrow’s orders', 'Customers told automatically when an arrival time changes', 'Stock and space forecast before they become a problem'],
        f: 'Freight, couriers, warehousing, distribution',
        v: () => {
          const st = [[296, 222, 'Port Botany', 'end', -23, 5], [250, 174, 'Mascot', 'start', 12, 1], [102, 132, 'Strathfield', 'end', -8, 27], [34, 66, 'Parramatta', 'start', 9, -10]];
          const roads = ['M-200 8 C-60 22 0 42 34 66 C66 92 84 116 102 132 C108 150 114 172 134 180 C158 190 188 178 206 146 C232 108 300 62 540 30', 'M206 146 C190 116 176 84 150 84 C126 84 116 112 102 132', 'M540 168 C400 190 300 172 250 174 C234 166 218 160 206 146', 'M250 174 C270 186 284 202 296 222 C312 246 326 282 334 380', 'M-200 206 C-70 172 60 206 134 180', 'M150 84 C140 40 150 0 138 -90', 'M102 132 C88 196 104 262 84 380', 'M34 66 C40 20 20 -30 32 -90', 'M206 146 C214 210 196 280 208 380', 'M296 222 C360 190 420 120 470 -90'];
          const lanes = [];
          for (let x = -230; x < 620; x += 23) lanes.push(`M${x} -100 L${x - 52} 390`);
          for (let y = -120; y < 420; y += 25) lanes.push(`M-220 ${y} L560 ${y + 58}`);
          return `${hd('Truck 3, this morning')}
<div class="rt" data-s="0">
<div class="rt-map"><svg viewBox="0 0 340 280" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g class="rt-cam">
<path class="rt-ln" d="${lanes.join('')}"/>
<path class="rt-pk" d="M-60 96 C-34 84 -10 92 -8 112 C-6 134 -34 146 -58 138 C-80 130 -84 106 -60 96Z M176 206 C194 198 236 200 240 218 C242 236 214 250 192 244 C172 238 160 214 176 206Z M58 -16 C80 -30 112 -22 114 0 C116 22 86 32 66 24 C46 16 42 -6 58 -16Z M392 88 C420 76 452 86 452 110 C452 134 414 140 396 128 C380 118 374 96 392 88Z"/>
<path class="rt-wt" d="M206 -100 C214 -52 238 -22 268 -12 C292 -4 296 20 320 22 C346 24 350 2 376 6 C410 12 420 40 456 34 C492 28 510 6 560 12 V-100Z"/>
<path class="rt-wt" d="M352 390 C346 330 322 300 338 270 C350 246 380 262 404 246 C432 228 456 238 480 218 C500 202 530 204 560 196 V390Z"/>
<path class="rt-rc" d="${roads.join('')}"/><path class="rt-rd" d="${roads.join('')}"/>
<path class="rt-plan p1" d="M296 222 C284 202 270 186 250 174 C234 166 218 160 206 146"/>
<path class="rt-plan p2" d="M206 146 C190 116 176 84 150 84 C126 84 116 112 102 132"/>
<path class="rt-plan p3" d="M102 132 C84 116 66 92 34 66"/>
<path class="rt-new" pathLength="1" d="M206 146 C188 178 158 190 134 180 C114 172 108 150 102 132"/>
<path class="rt-go" pathLength="1" d="M296 222 C284 202 270 186 250 174 C234 166 218 160 206 146"/>
<path class="rt-go" pathLength="1" d="M206 146 C188 178 158 190 134 180 C114 172 108 150 102 132"/>
${st.map(([x, y, n, an, dx, dy], k) => `<g class="rt-sp" data-k="${k}"><circle cx="${x}" cy="${y}" r="5"/><text x="${x + dx}" y="${y + dy}" text-anchor="${an}">${n}</text></g>`).join('')}
<g class="rt-ac"><circle class="rt-pz" cx="150" cy="84" r="17"/><circle class="rt-a1" cx="150" cy="84" r="9.5"/><path d="M150 79.4v5.6M150 88.4v.1"/><text x="150" y="65" text-anchor="middle">Accident</text></g>
<g class="trk"><circle class="rt-hl" r="24"/><circle class="tr1" r="16"/><g class="trv"><rect class="tb" x="-2.6" y="-7.4" width="13" height="11" rx="1.6"/><path class="tb" d="M-3.8 -4.4H-7.4Q-8.5 -4.4 -9 -3.4L-10.8 .3Q-11 .7 -11 1.2V3.6H-3.8Z"/><path class="tw" d="M-5 -3H-7.1Q-7.6 -3 -7.8 -2.5L-9 0H-5Z"/><circle class="wh" cx="-6.7" cy="4.2" r="2.7"/><circle class="wh" cx="5.6" cy="4.2" r="2.7"/></g></g>
</g></svg></div>
<div class="rt-tl"><span class="rt-bar"><i></i></span><ol><li><i></i><b>Port Botany</b><time>8:45</time></li><li><i></i><b>Mascot</b><time>9:20</time></li><li class="mv"><i></i><b>Strathfield</b><time><s>10:20</s><em>10:34</em></time></li><li class="mv"><i></i><b>Parramatta</b><time><s>11:05</s><em>11:19</em></time></li></ol></div>
<div class="rt-now"><div class="r0"><span class="gi">${ok}</span><p><b>On schedule</b><small>Three deliveries ahead</small></p></div><div class="r1"><span class="gi wn">${ex}</span><p><b>Accident ahead on the M4</b><small>New route found, 14 minutes longer</small></p></div><div class="r2"><span class="gi">${ok}</span><p><b>Customers have their new times</b><small>Sent by text message, no calls to the office</small></p></div></div>
</div>`;
        },
      },
      {
        h: 'Close the month without manual matching',
        p: 'For finance and accounts payable teams buried in supplier invoices, purchase orders and approval emails.',
        l: ['Invoices read and matched to orders and receipts automatically', 'Only genuine exceptions reach your team', 'Payables and cash flow reported in real time'],
        f: 'Accounts payable, finance operations, shared services',
        v: () => {
          const q = [['CP', 'Coastline Packaging', 'INV-20419', '$14,216.40', 0, '6% above order'], ['NL', 'Northside Logistics', 'INV-88102', '$3,480.00', 1], ['BE', 'Brightwater Energy', 'INV-5531', '$1,912.55', 1], ['MO', 'Metro Office Supply', 'INV-30977', '$684.20', 1]];
          return `${hd(`Accounts payable, ${say(new Date(), { month: 'long' })}`)}
<div class="apx"><div class="dn2"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" pathLength="100"/><circle class="ar2" cx="40" cy="40" r="34" pathLength="100"/></svg><div><b><span data-to="92" data-d="300" data-ms="1600">92</span>%</b><small>matched</small></div></div>
<ul class="sts"><li><i></i>Invoices received<b>214</b></li><li><i class="g"></i>Approved automatically<b>197</b></li><li><i class="y"></i>Waiting for review<b>17</b></li></ul></div>
<div class="ivq">${q.map(([i, n, r, amt, good, why], k) => `<div class="iq${good ? '' : ' fl'}" style="--k:${k}"><span class="sup">${i}</span><div class="nm2"><b>${n}</b><small><span class="s1">${r}</span>${good ? '<span class="s2">Matched and approved</span>' : `<span class="s2">${why}</span>`}</small></div><span class="amt">${amt}</span><span class="qs"><i class="spn"></i><i class="res${good ? '' : ' wn'}">${good ? ok : ex}</i></span></div>`).join('')}</div>
<div class="dec"><span class="av2">LN</span>${two('<b>Checking 4 invoices</b><small>Against purchase orders and receipts</small>', '<b>Sent to Lina Nasser</b><small>Payment on hold until the price is approved</small>')}<span class="bt">Review</span></div>`;
        },
      },
      {
        h: 'Give clinical staff their time back',
        p: 'For clinics and practices that manage referrals, bookings, reminders and intake forms by hand.',
        l: ['Referrals read and added to the patient record', 'Bookings, reminders and follow-ups handled automatically', 'Workload forecast for every clinician'],
        f: 'Clinics, specialist practices, allied health',
        v: () => {
          const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
          const day = (i) => { const d = new Date(nextMonday); d.setDate(d.getDate() + i); return d; };
          const appts = [[[0, 18], [24, 14], [44, 22], [74, 16]], [[0, 14], [20, 22], [50, 18]], [[6, 20], [32, 14], [54, 20], [80, 14]], [[0, 22], [28, 18], [60, 14], [78, 18]], [[0, 16], [22, 14], [42, 24], [72, 16]]];
          let k = 0;
          return `${hd(`Dr Lee, week of ${say(nextMonday, { day: 'numeric', month: 'long' })}`)}
<div class="ref"><span class="gi">${'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>'}</span><div><b>Referral from Dr Patel</b><small>James Morgan, knee assessment</small></div><span class="rs"><em class="st run">Reading</em><em class="st ok">Booked</em></span></div>
<div class="hc2">
<div class="cal"><div class="cd">${days.map((d, i) => `<span class="${i === 1 ? 'td' : ''}">${d}<b>${day(i).getDate()}</b></span>`).join('')}</div>
<div class="cb2">${appts.map((col, c) => `<div class="cc">${col.map(([t, h]) => `<i style="top:${t}%;height:${h}%;--k:${k++}"></i>`).join('')}${c === 1 ? '<i class="op" style="top:76%;height:18%"></i><i class="nw" style="top:76%;height:18%"><b>4:30</b>New</i>' : ''}</div>`).join('')}</div></div>
<div class="sms"><div class="sh"><span>HC</span>Harbour Clinic</div>
<p class="bb1 inb">Hi James, you are booked with Dr Lee on ${say(day(1), { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')} at 4:30 pm. Reply Y to confirm.</p>
<p class="bb2 me">Y</p>
<p class="bb3 inb">Thank you, see you on Tuesday. Please arrive 10 minutes early.</p></div>
</div>`;
        },
      },
    ];
    const it = $('#it');
    const panel = $('#ipanel');
    const segP = $('#segp');
    segButtons = $$('button', seg);
    let seen = false;
    /* one clock moves the truck, the map, the stops and the messages, so they always agree */
    let trip = 0;
    const drive = (box, hold) => {
      const rt = $('.rt', box);
      const id = ++trip;
      if (!rt) return;
      const truck = $('.trk', rt);
      const legs = $$('.rt-go', rt);
      const len = legs.map((p) => p.getTotalLength());
      const fresh = $('.rt-new', rt);
      const bar = $('.rt-bar i', rt);
      const pins = $$('.rt-sp', rt);
      const rows = $$('.rt-tl li', rt);
      const ease = (q) => (q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2);
      const part = (t, from, ms) => Math.max(0, Math.min(1, (t - from) / ms));
      const at = (t) => {
        const a = ease(part(t, 500, 4300));
        const b = ease(part(t, 5700, 3900));
        const k = b > 0 ? 1 : 0;
        const q = k ? b : a;
        const pt = legs[k].getPointAtLength(len[k] * q);
        truck.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
        legs[0].style.strokeDashoffset = 1 - a;
        legs[1].style.strokeDashoffset = 1 - b;
        fresh.style.strokeDashoffset = 1 - ease(part(t, 4300, 1300));
        const way = a < 0.6 ? a / 0.6 * 0.3333 : 0.3333 + (a - 0.6) / 0.4 * 0.12 + b * 0.2133;
        bar.style.transform = `scaleX(${way.toFixed(4)})`;
        [0, 0.33, 0.666, 1].forEach((s, i) => { const on = way >= s - 0.004; pins[i].classList.toggle('on', on); rows[i].classList.toggle('on', on); });
        const s = t < 3300 ? 0 : t < 7600 ? 1 : 2;
        if (rt.dataset.s !== String(s)) rt.dataset.s = s;
        rt.classList.toggle('late', t > 5000);
      };
      if (hold) { at(0); return; }
      if (RM) { at(1e5); return; }
      const t0 = performance.now();
      const go = (now) => {
        if (id !== trip || !rt.isConnected) return;
        const t = Math.max(0, now - t0) * 1.9;
        at(t);
        if (t < 9900) requestAnimationFrame(go);
      };
      requestAnimationFrame(go);
    };
    const play = () => {
      const box = panel.lastElementChild;
      box.classList.remove('live');
      void box.offsetWidth;
      box.classList.add('live');
      drive(box);
    };
    /* one example leaves completely before the next arrives, so two are never on screen together */
    const swap = (host, html, cls, dir, ready) => {
      const box = document.createElement('div');
      box.className = cls;
      box.innerHTML = html;
      const show = () => {
        host.replaceChildren(box);
        ready?.();
        if (dir && box.animate) box.animate([{ opacity: 0, transform: RM ? 'none' : `translateX(${18 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
      };
      clearTimeout(host.swapping);
      const old = host.firstElementChild;
      if (!old || !dir || !old.animate) { show(); return; }
      old.animate([{ opacity: getComputedStyle(old).opacity }, { opacity: 0 }], { duration: 130, easing: 'ease-out', fill: 'forwards' });
      host.swapping = setTimeout(show, 130);
    };
    const render = (i, still) => {
      if (!still && i === indIndex) return;
      const dir = still ? 0 : i > indIndex ? 1 : -1;
      indIndex = i;
      segButtons.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      pill(segP, segButtons[i], still);
      const d = IND[i];
      swap(it, `<h3>${d.h}</h3><p>${d.p}</p><ul>${d.l.map((x) => `<li>${tick}<span>${x}</span></li>`).join('')}</ul><p class="for">${d.f}</p>`, 'itn', dir);
      swap(panel, d.v(), 'pin', dir, () => { if (seen) play(); else drive(panel.lastElementChild, true); });
    };
    segButtons.forEach((b, k) => b.addEventListener('click', () => render(k)));
    seg.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: 2 }[e.key];
      if (!d) return;
      const n = (indIndex + d) % 3;
      render(n);
      segButtons[n].focus();
    });
    render(0, true);
    /* starts when the panel is properly in view, and starts again on the next visit */
    new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1];
      if (!seen && e.intersectionRatio >= 0.35) { seen = true; play(); }
      else if (seen && e.intersectionRatio === 0) { seen = false; panel.lastElementChild.classList.remove('live'); drive(panel.lastElementChild, true); }
    }, { threshold: [0, 0.35] }).observe(panel);
  }

  /* ---------- Security: each example plays when it can be seen, and again on the next visit ---------- */
  const sgo = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.intersectionRatio >= 0.35) e.target.classList.add('play');
    else if (e.intersectionRatio === 0) e.target.classList.remove('play');
  }), { threshold: [0, 0.35] });
  $$('.sg-v').forEach((v) => sgo.observe(v));

  /* ---------- Pricing ---------- */
  const bm = $('#bm');
  const by = $('#by');
  const blp = $('#blp');
  let yearly = false;
  if (bm && by) {
    const check = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.4 3.2 3.2L13 4.6"/></svg>';
    $$('.pl2 li').forEach((li) => { li.innerHTML = check + '<span>' + li.innerHTML + '</span>'; });
    const fmt = (n) => '$' + n.toLocaleString('en-US');
    const bill = (y, animate) => {
      yearly = y;
      bm.setAttribute('aria-pressed', String(!y));
      by.setAttribute('aria-pressed', String(y));
      pill(blp, y ? by : bm, !animate);
      $$('.am[data-m]').forEach((a) => {
        const v = fmt(y ? Math.round(+a.dataset.m * 0.8) : +a.dataset.m);
        if (!animate || RM) { a.textContent = v; return; }
        a.classList.add('sw');
        setTimeout(() => { a.textContent = v; a.classList.remove('sw'); }, 170);
      });
      $$('.bn[data-b]').forEach((b) => { b.textContent = y ? `${fmt(Math.round(+b.dataset.b * 0.8) * 12)} billed annually` : 'Billed monthly'; });
    };
    bm.addEventListener('click', () => bill(false, true));
    by.addEventListener('click', () => bill(true, true));
    bill(false, false);
  }
  const fixPills = () => { pill(blp, yearly ? by : bm, true); if (segButtons.length) pill($('#segp'), segButtons[indIndex], true); moveIndicator(); };
  addEventListener('resize', fixPills);
  if (document.fonts) document.fonts.ready.then(fixPills);
  addEventListener('load', fixPills);

  $$('.wic').forEach((b) => b.addEventListener('click', () => {
    const open = b.parentElement.classList.toggle('xp');
    b.setAttribute('aria-expanded', String(open));
  }));

  $('[data-print]')?.addEventListener('click', () => print());

  /* ---------- FAQ ---------- */
  $$('.qa button').forEach((b) => b.addEventListener('click', () => {
    const q = b.parentElement;
    const open = !q.classList.contains('open');
    $$('.qa.open').forEach((x) => { if (x !== q) { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); } });
    q.classList.toggle('open', open);
    b.setAttribute('aria-expanded', String(open));
  }));

  /* ---------- Compare plans ---------- */
  const cmp = $('#cmp');
  if (cmp) $('#cmpt').addEventListener('click', (e) => {
    const open = cmp.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });

  /* ---------- Enquiry form ---------- */
  const form = $('#rf');
  if (form) {
    const modeBox = $('#mode');
    const s1 = $('#s1');
    const s2 = $('#s2');
    const s3 = $('#s3');
    const sheet = form.closest('.fm');
    const back = $('#pback');
    const next = $('#pnext');
    const label = $('#plabel');
    const spinner = $('#pspin');
    const err = $('#ferr');
    const ok = $('#ok');
    let mode = 'project';
    let step = 1;

    const field = (name) => form.elements[name];
    const value = (name) => String(field(name)?.value || '').trim();
    const checked = (name) => String(form.querySelector(`input[name="${name}"]:checked`)?.value || '');
    const replay = (el, dir = 1) => { el.style.setProperty('--dx', `${dir * 14}px`); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };
    /* whenever the form gets taller or shorter it glides to its new height */
    let gliding = null;
    const glide = (change) => {
      const from = sheet.getBoundingClientRect().height;
      gliding?.cancel();
      gliding = null;
      const result = change();
      const to = sheet.offsetHeight;
      if (!RM && sheet.animate && Math.abs(to - from) > 2) {
        sheet.classList.add('gliding');
        gliding = sheet.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)' });
        const run = gliding;
        run.onfinish = run.oncancel = () => { if (gliding === run || !gliding) sheet.classList.remove('gliding'); };
      }
      return result;
    };

    const showError = (text, el) => (text || !err.hidden ? glide(() => putError(text, el)) : putError(text, el));
    const putError = (text, el) => {
      $$('.bad', form).forEach((x) => x.classList.remove('bad'));
      if (!text) { err.hidden = true; err.textContent = ''; return false; }
      err.textContent = text;
      err.hidden = false;
      const box = el?.closest('.fl, .fs, .phone');
      if (box) { void box.offsetWidth; box.classList.add('bad'); }
      if (el && typeof el.focus === 'function') el.focus({ preventScroll: false });
      return false;
    };

    const labelFor = () => (mode === 'contact' ? 'Send message' : step < 3 ? 'Continue' : 'Send project request');
    const update = () => {
      form.dataset.mode = mode;
      $$('[data-project]', form).forEach((el) => { el.hidden = mode !== 'project'; });
      $$('[data-contact]', form).forEach((el) => { el.hidden = mode !== 'contact'; });
      s1.hidden = mode === 'project' && step !== 1;
      s2.hidden = !(mode === 'project' && step === 2);
      s3.hidden = !(mode === 'project' && step === 3);
      back.hidden = !(mode === 'project' && step > 1);
      label.textContent = labelFor();
      $('#pst').textContent = `Step ${step} of 3: ${['your details', 'your project', 'your goal'][step - 1]}`;
      $('#pbar').style.setProperty('--p', `${(step / 3 * 100).toFixed(1)}%`);
    };
    const setMode = (m) => glide(() => {
      const dir = m === 'contact' ? 1 : -1;
      mode = m;
      step = 1;
      modeBox.classList.toggle('m2', m === 'contact');
      $$('button', modeBox).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      form.hidden = false;
      ok.hidden = true;
      modeBox.hidden = false;
      putError('');
      update();
      replay(s1, dir);
    });
    const setStep = (n) => {
      const dir = n > step ? 1 : -1;
      /* put the phone keyboard away before the next step appears */
      if (document.activeElement && form.contains(document.activeElement)) document.activeElement.blur();
      glide(() => {
        step = n;
        putError('');
        update();
        replay([s1, s2, s3][n - 1], dir);
      });
      const top = sheet.getBoundingClientRect().top;
      if (top < 60 || top > innerHeight * 0.4) sheet.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    };

    const validIdentity = () => {
      if (value('fullName').length < 2) return showError('Please enter your name.', field('fullName'));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) return showError('Please enter a valid email address.', field('email'));
      const hidden = $('#request-phone');
      const digits = String(hidden.value || '').replace(/\D/g, '');
      if (digits && (hidden.dataset.valid === 'false' || digits.length < 7 || digits.length > 15)) {
        const country = hidden.dataset.country;
        return showError(country ? `That does not look like a complete phone number for ${country}. Check it, or leave it empty.` : 'Please check the phone number, or leave it empty.', $('#request-phone-number'));
      }
      return true;
    };
    const validContact = () => {
      if (!validIdentity()) return false;
      if (value('contactMessage').length < 10) return showError('Please add a short message so we can understand your request.', field('contactMessage'));
      return showError('') || true;
    };
    const validChoices = () => {
      if (!checked('projectFocus')) return showError('Please choose the option that best matches your project.', form.querySelector('input[name="projectFocus"]'));
      if (!checked('timeline')) return showError('Please choose when you would like to start.', form.querySelector('input[name="timeline"]'));
      return showError('') || true;
    };
    const validGoal = () => {
      if (value('projectMessage').length < 10) return showError('Please describe the outcome you would like in a sentence or two.', field('projectMessage'));
      return showError('') || true;
    };

    const setBusy = (busy) => {
      next.disabled = busy;
      back.disabled = busy;
      spinner.hidden = !busy;
      label.textContent = busy ? 'Sending' : labelFor();
    };

    const submit = async () => {
      const plan = mode === 'contact' ? 'General Inquiry' : (checked('plan') || 'Project Inquiry');
      const specific = ['Core AI', 'Scale AI', 'Nexus AI'].includes(plan);
      const payload = {
        fullName: value('fullName'),
        email: value('email'),
        phone: String($('#request-phone').value || '').trim(),
        company: mode === 'project' ? value('company') : '',
        selectedPlan: plan,
        billingCycle: mode === 'project' && specific ? (yearly ? 'yearly' : 'monthly') : null,
        projectSummary: mode === 'contact' ? value('contactMessage') : value('projectMessage'),
        website: value('website'),
        answers: mode === 'contact'
          ? { request_type: 'Contact message' }
          : { request_type: 'Project request', project_focus: checked('projectFocus'), timeline: checked('timeline'), current_tools: value('currentTools') },
      };
      setBusy(true);
      showError('');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(SUBMIT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        let result = {};
        try { result = await response.json(); } catch { result = {}; }
        if (!response.ok || result.ok !== true) throw new Error(result.error || 'We could not send your request. Please try again.');
        const first = payload.fullName.split(/\s+/)[0];
        $('#okh').textContent = `Thank you, ${first}`;
        $('#okp').textContent = mode === 'contact'
          ? (result.emailSent === false ? 'Your message has been received. We will reply to the email address you provided.' : 'Your message has been received. A confirmation is on its way to your inbox.')
          : (result.emailSent === false ? 'Your project request has been received. We will follow up using the details you provided.' : 'Your project request has been received. A confirmation is on its way to your inbox.');
        glide(() => {
          form.hidden = true;
          modeBox.hidden = true;
          ok.hidden = false;
        });
        replay(ok);
        ok.focus({ preventScroll: true });
        /* Bring the confirmation into view, so nobody has to scroll to see it was sent */
        requestAnimationFrame(() => {
          const r = ok.getBoundingClientRect();
          const header = ($('.hdr') || $('header'))?.offsetHeight || 72;
          if (r.top < header + 8 || r.bottom > innerHeight - 8) ok.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
        });
      } catch (e) {
        const text = e && e.name === 'AbortError'
          ? 'The request took too long. Please check your connection and try again.'
          : (e && e.message && !/fetch|network/i.test(e.message) ? e.message : 'We could not send your request. Please try again, or email alomaritech@gmail.com.');
        showError(text);
      } finally {
        clearTimeout(timeout);
        setBusy(false);
      }
    };

    /* message boxes grow with the text instead of scrolling inside */
    const fit = (area) => { area.style.height = 'auto'; area.style.height = `${Math.min(320, area.scrollHeight + 2)}px`; };
    $('#opt')?.addEventListener('click', (e) => { e.preventDefault(); const d = e.currentTarget.parentElement; glide(() => { d.open = !d.open; }); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (next.disabled) return;
      if (mode === 'contact') { if (validContact()) submit(); return; }
      if (step === 1) { if (validIdentity()) setStep(2); return; }
      if (step === 2) { if (validChoices()) setStep(3); return; }
      if (validGoal()) submit();
    });
    back.addEventListener('click', () => setStep(Math.max(1, step - 1)));
    modeBox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.m !== mode) setMode(b.dataset.m); });
    form.addEventListener('input', (e) => {
      const box = e.target.closest('.fl, .fs');
      if (box) box.classList.remove('bad');
      if (!err.hidden) showError('');
      const area = e.target.closest('textarea');
      if (area) fit(area);
    });
    $('#again').addEventListener('click', () => { form.reset(); $('#request-phone').value = ''; $$('textarea', form).forEach((x) => { x.style.height = ''; }); setMode('project'); });
    $$('[data-plan]').forEach((a) => a.addEventListener('click', () => {
      if (mode !== 'project' || !ok.hidden) setMode('project');
      const radio = form.querySelector(`input[name="plan"][value="${a.dataset.plan}"]`);
      if (radio) radio.checked = true;
    }));
    update();
  }

  /* ---------- Legal pages: contents highlight ---------- */
  const toc = $$('.toc a');
  if (toc.length) {
    const map = new Map(toc.map((a) => [a.hash.slice(1), a]));
    let lock = 0;
    const mark = (a) => { toc.forEach((x) => x.classList.remove('cur')); a?.classList.add('cur'); };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting && Date.now() > lock) mark(map.get(e.target.id));
    }), { rootMargin: '-30% 0px -60% 0px' });
    toc.forEach((a) => a.addEventListener('click', () => { lock = Date.now() + 1200; mark(a); }));
    $$('.doc-body section[id]').forEach((s) => io.observe(s));
    toc[0].classList.add('cur');
    addEventListener('scroll', () => { if (Date.now() > lock && innerHeight + scrollY > document.documentElement.scrollHeight - innerHeight * 0.6 && toc.length < 7) mark(toc[toc.length - 1]); }, { passive: true });
  }
  const nfp = $('#nfp');
  if (nfp) { let path = location.pathname; try { path = decodeURIComponent(path); } catch (e) { /* shown as typed */ } nfp.textContent = path.length > 48 ? path.slice(0, 46) + '…' : path; }

  $$('.toc-m a').forEach((a) => a.addEventListener('click', () => { a.closest('details').open = false; }));
})();
