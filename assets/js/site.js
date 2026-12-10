/* Alomari Tech — site behaviour for the homepage, legal pages and 404 page. */
(() => {
  'use strict';

  const SUBMIT_URL = 'https://ltrtkzdszuvnmwppjxij.supabase.co/functions/v1/submit-lead';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  const onScroll = () => hd && hd.classList.toggle('sc', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  mb?.addEventListener('click', () => setMenu(!document.body.classList.contains('open')));
  $('#mm')?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 1060) setMenu(false); });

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
    sections.forEach((s) => io.observe(s));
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

  /* ---------- Headline word reveals ---------- */
  const splitWords = (el, base = 0.06, step = 0.04) => {
    el.innerHTML = el.textContent.trim().split(/\s+/)
      .map((w, i) => `<span class="m"><span style="--d:${(base + i * step).toFixed(2)}s">${w}</span></span>`)
      .join(' ');
  };
  const h1 = $('#h1');
  if (h1) splitWords(h1, 0.1, 0.05);
  $$('.head h2').forEach((h) => splitWords(h));

  const hero = $('.hero');
  if (hero) requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('go')));

  /* ---------- Scroll reveals ---------- */
  $$('[data-stagger]').forEach((g) => [...g.children].forEach((c, i) => c.style.setProperty('--d', `${(i * 0.09).toFixed(2)}s`)));
  const revealTargets = $$('.rv, .rc, .tl');
  if (RM || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('in', 'done'));
  } else {
    const rio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const el = e.target;
          el.classList.add('in');
          rio.unobserve(el);
          if (el.classList.contains('rc')) {
            const done = (ev) => { if (ev.propertyName === 'clip-path' || ev.propertyName === 'transform') { el.classList.add('done'); el.removeEventListener('transitionend', done); } };
            el.addEventListener('transitionend', done);
            setTimeout(() => el.classList.add('done'), 2000);
          }
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealTargets.forEach((el) => rio.observe(el));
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
      }, 26);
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
      cur.style.transform = `translate(${card.offsetWidth * 0.3}px, ${card.offsetHeight * 0.55}px)`;
      void cur.offsetWidth;
      cur.style.transition = '';
    };
    const cycle = () => {
      clearAll();
      reset();
      later(() => { hs.classList.remove('out'); add('on1'); }, 120);
      later(() => add('hl'), 900);
      later(() => { add('on2'); view(2); step(0); }, 2900);
      later(() => step(1), 3800);
      later(() => step(2), 4700);
      later(() => step(3), 5600);
      later(() => { step(4); status(false); }, 6500);
      later(() => { add('on3'); view(3); typeOut(); }, 7000);
      later(() => {
        cur.style.opacity = 1;
        cur.style.transform = `translate(${apv.offsetLeft + apv.offsetWidth * 0.55}px, ${apv.offsetTop + apv.offsetHeight * 0.55}px)`;
      }, 9900);
      later(() => apv.classList.add('press'), 11100);
      later(() => { apv.classList.remove('press'); cur.style.opacity = 0; add('done'); }, 11300);
      later(() => add('out'), 14600);
      later(cycle, 15200);
    };
    if (RM) {
      hs.className = 'hs still on1 on2 on3 hl pdf';
      step(4);
      status(false);
      msg.textContent = reply;
    } else {
      cycle();
      document.addEventListener('visibilitychange', () => { if (document.hidden) clearAll(); else cycle(); });
    }
  }

  /* ---------- Services showcase ---------- */
  const sl = $('#sl');
  if (sl) {
    const DURATION = 7000;
    const items = $$('.si', sl);
    const scenes = $$('#stg .scn');
    const bars = $$('#inf .u i');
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
      bars.forEach((b) => { b.style.width = '0'; });
      if (i === 4) setTimeout(() => bars.forEach((b) => { b.style.width = b.dataset.w + '%'; }), 250);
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
  const pill = (p, b) => { if (!p || !b) return; p.style.width = b.offsetWidth + 'px'; p.style.transform = `translateX(${b.offsetLeft - 4}px)`; };
  let segButtons = [];
  let indIndex = 0;
  if (seg) {
    const tick = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.4 3.2 3.2L13 4.6"/></svg>';
    const ok = '<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.5 6.2 2.3 2.3 4.7-5"/></svg>';
    const ex = '<svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 2.8v4.2M6 9.3v.1"/></svg>';
    const hd = (t, live) => `<div class="ph2"><b>${t}</b>${live ? '<span class="lv">Live</span>' : ''}<span class="sd">Sample data</span></div>`;
    const IND = [
      {
        h: 'Plan every route before the first truck leaves',
        p: 'For freight, courier and warehouse teams that start each day rebuilding routes in spreadsheets and answering “where is my delivery?” calls.',
        l: ['Routes planned overnight from tomorrow’s orders', 'Customers told automatically when an arrival time changes', 'Stock and space forecast before they become a problem'],
        f: 'Freight · Couriers · Warehousing · Distribution',
        v: () => {
          const done = 'M300 205 L262 165 L222 128';
          const rest = 'M222 128 L190 104 L150 112';
          const alt = 'M222 128 Q196 146 150 112';
          const stops = [[300, 205, 'Port Botany', 'left', 1], [262, 165, 'Mascot', 'start', 1], [150, 112, 'Strathfield', 'middle', 0], [58, 70, 'Parramatta', 'middle', 0]];
          return `${hd('Truck 3, Wednesday', 1)}
<div class="map"><svg viewBox="28 36 300 194" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
<path class="wt" d="M300 250 C305 228 330 222 360 224 V250Z"/>
<g class="rd"><path d="M0 64 L58 70 L150 112 L190 104 L300 96 L360 100"/><path d="M0 150 L120 140 L222 128 L360 150"/><path d="M360 230 L300 205 L262 165 L222 128 L196 146 L150 112"/><path d="M110 0 L130 250"/><path d="M250 0 L240 250"/></g>
<text class="rl" x="232" y="92">M4</text><text class="rl" x="160" y="160">Parramatta Rd</text>
<path class="pl" d="${done} L190 104 L150 112 L58 70"/>
<path class="dn" pathLength="1" d="${done}"/>
<path class="bk" d="${rest}"/>
<path class="al" pathLength="1" d="${alt}"/>
${stops.map(([x, y, n, an, d]) => `<g class="sp${d ? ' d' : ''}"><circle cx="${x}" cy="${y}" r="4.5"/><text x="${x + (an === 'start' ? 9 : an === 'left' ? -9 : 0)}" y="${y + (an === 'middle' ? -11 : 4)}" text-anchor="${an === 'left' ? 'end' : an}">${n}</text></g>`).join('')}
<g class="inc"><circle class="pz" cx="190" cy="104" r="11"/><circle cx="190" cy="104" r="5.5"/></g>
<g class="trk"><circle class="tr0" r="15"/><circle class="tr1" r="11.5"/><g class="trv"><rect class="tb" x="-1.6" y="-5.6" width="9.2" height="7.4" rx="1.2"/><path class="tb" d="M-2.4 -3.6H-5.6Q-6.4 -3.6 -6.8 -2.9L-8.2 -0.4V1.8H-2.4Z"/><path class="tw" d="M-3.4 -2.6H-5.3L-6.5 -0.6H-3.4Z"/><circle class="wh" cx="-5" cy="2.4" r="1.9"/><circle class="wh" cx="4.4" cy="2.4" r="1.9"/></g><animateMotion begin="indefinite" dur="2.4s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .25 1" path="${done}"/><animateMotion begin="indefinite" dur="1.6s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .25 1" path="M222 128 Q209 137 191 133"/></g>
</svg>
<div class="eta"><small>Next stop, Strathfield</small><b><s>10:20</s><span>10:34</span></b></div></div>
<div class="nt n1"><span class="gi wn">${ex}</span><div><b>Accident on the M4</b><small>Truck 3 rerouted via Parramatta Road, 14 minutes added</small></div></div>
<div class="nt n2"><span class="gi">${ok}</span><div><b>3 customers sent their new arrival time</b><small>By text message, with no calls to the office</small></div></div>`;
        },
      },
      {
        h: 'Close the month without manual matching',
        p: 'For finance and accounts payable teams buried in supplier invoices, purchase orders and approval emails.',
        l: ['Invoices read and matched to orders and receipts automatically', 'Only genuine exceptions reach your team', 'Payables and cash flow reported in real time'],
        f: 'Accounts payable · Finance operations · Shared services',
        v: () => {
          const q = [['CP', 'Coastline Packaging', 'INV-20419', '$14,216.40', 0, 'Price 6% above the order'], ['NL', 'Northside Logistics', 'INV-88102', '$3,480.00', 1], ['BE', 'Brightwater Energy', 'INV-5531', '$1,912.55', 1], ['MO', 'Metro Office Supply', 'INV-30977', '$684.20', 1]];
          return `${hd('Accounts payable, December')}
<div class="apx"><div class="dn2"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" pathLength="100"/><circle class="ar2" cx="40" cy="40" r="34" pathLength="100"/></svg><div><b><span data-to="92" data-d="300" data-ms="1600">92</span>%</b><small>matched</small></div></div>
<ul class="sts"><li><i></i>Invoices received<b>214</b></li><li><i class="g"></i>Approved automatically<b>197</b></li><li><i class="y"></i>Waiting for review<b>7</b></li></ul></div>
<div class="ivq">${q.map(([i, n, r, amt, good, why], k) => `<div class="iq${good ? '' : ' fl'}" style="--k:${k}"><span class="sup">${i}</span><div class="nm2"><b>${n}</b><small><span class="s1">${r}</span>${good ? '<span class="s2">Matched and approved</span>' : `<span class="s2">${why}</span>`}</small></div><span class="amt">${amt}</span><span class="qs"><i class="spn"></i><i class="res${good ? '' : ' wn'}">${good ? ok : ex}</i></span></div>`).join('')}</div>
<div class="dec"><span class="av2">LN</span><div><b>Coastline Packaging sent to Lina Nasser</b><small>Payment on hold until the price is approved</small></div><span class="bt">Review</span></div>`;
        },
      },
      {
        h: 'Give clinical staff their time back',
        p: 'For clinics and practices that manage referrals, bookings, reminders and intake forms by hand.',
        l: ['Referrals read and added to the patient record', 'Bookings, reminders and follow-ups handled automatically', 'Workload forecast for every clinician'],
        f: 'Clinics · Specialist practices · Allied health',
        v: () => {
          const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
          const appts = [[[0, 18], [24, 14], [44, 22], [74, 16]], [[0, 14], [20, 22], [50, 18]], [[6, 20], [32, 14], [54, 20], [80, 14]], [[0, 22], [28, 18], [60, 14], [78, 18]], [[0, 16], [22, 14], [42, 24], [72, 16]]];
          let k = 0;
          return `${hd('Dr Lee, week of 14 December')}
<div class="ref"><span class="gi">${'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>'}</span><div><b>Referral from Dr Patel</b><small>James Morgan, knee assessment</small></div><span class="rs"><em class="st run">Reading</em><em class="st ok">Booked</em></span></div>
<div class="hc2">
<div class="cal"><div class="cd">${days.map((d, i) => `<span class="${i === 1 ? 'td' : ''}">${d}<b>${14 + i}</b></span>`).join('')}</div>
<div class="cb2">${appts.map((col, c) => `<div class="cc">${col.map(([t, h]) => `<i style="top:${t}%;height:${h}%;--k:${k++}"></i>`).join('')}${c === 1 ? '<i class="op" style="top:76%;height:18%"></i><i class="nw" style="top:76%;height:18%"><b>4:30</b>New</i>' : ''}</div>`).join('')}</div></div>
<div class="sms"><div class="sh"><span>HC</span>Harbour Clinic</div>
<p class="bb1 inb">Hi James, you are booked with Dr Lee on Tuesday 15 December at 4:30 pm. Reply Y to confirm.</p>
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
    const play = () => {
      panel.classList.remove('live');
      void panel.offsetWidth;
      panel.classList.add('live');
      if (RM) return;
      const m = $$('animateMotion', panel);
      try { if (m[0]) m[0].beginElementAt(0.4); if (m[1]) m[1].beginElementAt(4.2); } catch (e) { /* SMIL unsupported: the truck simply stays hidden */ }
      $$('[data-to]', panel).forEach((c) => {
        const to = +c.dataset.to, d = +c.dataset.d, ms = +c.dataset.ms, t0 = performance.now();
        c.textContent = '0';
        const tick = (now) => { const q = Math.max(0, Math.min(1, (now - t0 - d) / ms)); c.textContent = Math.round(to * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
    };
    const render = (i) => {
      indIndex = i;
      segButtons.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
      pill(segP, segButtons[i]);
      const d = IND[i];
      it.innerHTML = `<h3>${d.h}</h3><p>${d.p}</p><ul>${d.l.map((x) => `<li>${tick}<span>${x}</span></li>`).join('')}</ul><p class="for">${d.f}</p>`;
      panel.innerHTML = d.v();
      [it, panel].forEach((x) => { x.classList.remove('fade'); void x.offsetWidth; x.classList.add('fade'); });
      if (seen || RM) play();
    };
    segButtons.forEach((b, k) => b.addEventListener('click', () => render(k)));
    seg.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: 2 }[e.key];
      if (!d) return;
      const n = (indIndex + d) % 3;
      render(n);
      segButtons[n].focus();
    });
    render(0);
    new IntersectionObserver((entries, o) => entries.forEach((e) => {
      if (e.isIntersecting) { seen = true; play(); o.disconnect(); }
    }), { threshold: 0.4 }).observe(panel);
  }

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
      pill(blp, y ? by : bm);
      $$('.am[data-m]').forEach((a) => {
        const v = fmt(y ? Math.round(+a.dataset.m * 0.8) : +a.dataset.m);
        if (!animate || RM) { a.textContent = v; return; }
        a.classList.add('sw');
        setTimeout(() => { a.textContent = v; a.classList.remove('sw'); }, 200);
      });
      $$('.bn[data-b]').forEach((b) => { b.textContent = y ? `${fmt(Math.round(+b.dataset.b * 0.8) * 12)} billed annually` : 'Billed monthly'; });
    };
    bm.addEventListener('click', () => bill(false, true));
    by.addEventListener('click', () => bill(true, true));
    bill(false, false);
  }
  const fixPills = () => { pill(blp, yearly ? by : bm); if (segButtons.length) pill($('#segp'), segButtons[indIndex]); moveIndicator(); };
  addEventListener('resize', fixPills);
  if (document.fonts) document.fonts.ready.then(fixPills);
  addEventListener('load', fixPills);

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
    const replay = (el) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };

    const showError = (text, el) => {
      $$('.bad', form).forEach((x) => x.classList.remove('bad'));
      if (!text) { err.hidden = true; err.textContent = ''; return false; }
      err.textContent = text;
      err.hidden = false;
      const box = el?.closest('.fl, .fs, .phone');
      if (box) { void box.offsetWidth; box.classList.add('bad'); }
      if (el && typeof el.focus === 'function') el.focus({ preventScroll: false });
      return false;
    };

    const labelFor = () => (mode === 'contact' ? 'Send message' : step === 1 ? 'Continue' : 'Send project request');
    const update = () => {
      form.dataset.mode = mode;
      $$('[data-project]', form).forEach((el) => { el.hidden = mode !== 'project'; });
      $$('[data-contact]', form).forEach((el) => { el.hidden = mode !== 'contact'; });
      s1.hidden = mode === 'project' && step !== 1;
      s2.hidden = !(mode === 'project' && step === 2);
      back.hidden = !(mode === 'project' && step === 2);
      label.textContent = labelFor();
      $('#pst').textContent = `Step ${step} of 2 · ${step === 1 ? 'Your details' : 'Your project'}`;
      $('#pbar').style.setProperty('--p', step === 1 ? '50%' : '100%');
    };
    const setMode = (m) => {
      mode = m;
      step = 1;
      modeBox.classList.toggle('m2', m === 'contact');
      $$('button', modeBox).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      form.hidden = false;
      ok.hidden = true;
      modeBox.hidden = false;
      showError('');
      update();
      replay(s1);
    };
    const setStep = (n) => {
      step = n;
      showError('');
      update();
      replay(n === 1 ? s1 : s2);
      const box = form.closest('.fm');
      const top = box.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * 0.35) box.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    };

    const validIdentity = () => {
      if (value('fullName').length < 2) return showError('Please enter your name.', field('fullName'));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))) return showError('Please enter a valid email address.', field('email'));
      const hidden = $('#request-phone');
      const digits = String(hidden.value || '').replace(/\D/g, '');
      if (digits && (hidden.dataset.valid === 'false' || digits.length < 7 || digits.length > 15)) {
        const country = hidden.dataset.country;
        return showError(country ? `That does not look like a complete ${country} phone number. Check it, or leave it empty.` : 'Please check the phone number, or leave it empty.', $('#request-phone-number'));
      }
      return true;
    };
    const validContact = () => {
      if (!validIdentity()) return false;
      if (value('contactMessage').length < 10) return showError('Please add a short message so we can understand your request.', field('contactMessage'));
      return showError('') || true;
    };
    const validProject = () => {
      if (!checked('projectFocus')) return showError('Please choose the option that best matches your project.', form.querySelector('input[name="projectFocus"]'));
      if (!checked('timeline')) return showError('Please choose when you would like to start.', form.querySelector('input[name="timeline"]'));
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
        form.hidden = true;
        modeBox.hidden = true;
        ok.hidden = false;
        replay(ok);
        ok.focus({ preventScroll: true });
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

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (next.disabled) return;
      if (mode === 'contact') { if (validContact()) submit(); return; }
      if (step === 1) { if (validIdentity()) setStep(2); return; }
      if (validProject()) submit();
    });
    back.addEventListener('click', () => setStep(1));
    modeBox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.m !== mode) setMode(b.dataset.m); });
    form.addEventListener('input', (e) => {
      const box = e.target.closest('.fl, .fs');
      if (box) box.classList.remove('bad');
      if (!err.hidden) err.hidden = true;
    });
    $('#again').addEventListener('click', () => { form.reset(); $('#request-phone').value = ''; setMode('project'); });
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
  }
  const nfp = $('#nfp');
  if (nfp) nfp.textContent = decodeURIComponent(location.pathname).slice(0, 120) || '/';

  $$('.toc-m a').forEach((a) => a.addEventListener('click', () => { a.closest('details').open = false; }));
})();
