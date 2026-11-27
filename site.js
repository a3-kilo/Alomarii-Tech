/* Alomari Tech: page interactions. Form, pricing, menu and FAQ logic live in app.js. */
(() => {
  'use strict';

  const qs = (s, r = document) => r.querySelector(s);
  const qsa = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* A refresh always starts from the top of the page. Links to a section (#pricing) still work. */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav && nav.type === 'reload') {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo(0, 0);
    window.addEventListener('load', () => window.scrollTo(0, 0), { once: true });
  }

  const markLoaded = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-loaded')));
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 700))]).then(markLoaded);
  } else {
    markLoaded();
  }

  /* Tabs with arrow-key support */
  const makeTabs = (list, onSelect) => {
    const tabs = qsa(':scope > [role="tab"], :scope > button', list);
    const select = (i, focus) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        if (t.getAttribute('role') === 'tab') t.setAttribute('aria-selected', String(on));
        else t.setAttribute('aria-expanded', String(on));
        t.tabIndex = on || t.getAttribute('role') !== 'tab' ? 0 : -1;
      });
      if (focus) tabs[i].focus();
      onSelect(i);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false));
      t.addEventListener('keydown', (e) => {
        if (t.getAttribute('role') !== 'tab') return;
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (e.key === 'Home') { e.preventDefault(); select(0, true); }
        else if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
        else if (step) { e.preventDefault(); select((i + step + tabs.length) % tabs.length, true); }
      });
    });
    return { tabs, select };
  };

  /* Services: tabs on wide screens, an accordion on small ones */
  const svcList = qs('.svc-list');
  if (svcList) {
    const panels = qsa('.svc-panel');
    const holder = qs('.svc-panels');
    const home = holder.parentElement;
    const mq = window.matchMedia('(max-width: 960px)');
    let active = 0;
    const { tabs } = makeTabs(svcList, (i) => {
      active = i;
      panels.forEach((p, j) => { p.hidden = i !== j; });
      place();
    });
    function place() {
      const small = mq.matches;
      svcList.setAttribute('role', small ? 'presentation' : 'tablist');
      tabs.forEach((t, j) => {
        if (small) {
          t.removeAttribute('role');
          t.removeAttribute('aria-selected');
          t.setAttribute('aria-expanded', String(j === active));
          t.tabIndex = 0;
        } else {
          t.setAttribute('role', 'tab');
          t.removeAttribute('aria-expanded');
          t.setAttribute('aria-selected', String(j === active));
          t.tabIndex = j === active ? 0 : -1;
        }
      });
      panels.forEach((p) => p.setAttribute('role', small ? 'region' : 'tabpanel'));
      if (small) tabs[active].after(holder);
      else if (holder.parentElement !== home) home.append(holder);
    }
    mq.addEventListener('change', place);
    place();
  }

  /* Example applications */
  const ex = qs('[data-ex]');
  if (ex) {
    const imgs = qsa('.ex-media img', ex);
    const items = qsa('.ex-item', ex);
    let current = 0;
    makeTabs(qs('.ex-tabs', ex), (i) => {
      if (i === current) return;
      const prev = imgs[current];
      prev.classList.remove('is-active');
      prev.classList.add('is-leaving');
      imgs[i].loading = 'eager';
      imgs[i].classList.add('is-active');
      window.setTimeout(() => prev.classList.remove('is-leaving'), reduce ? 0 : 820);
      items.forEach((it, j) => { it.hidden = i !== j; });
      current = i;
    });
    /* Fetch the other photos once the section is near, so switching is instant. */
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { imgs.forEach((img) => { img.loading = 'eager'; }); obs.disconnect(); }
    }, { rootMargin: '400px' }).observe(ex);
  }

  /* Photos further down the page are fetched quietly once the page has loaded,
     so the team and example photos are already there when someone scrolls to them. */
  const warmImages = () => qsa('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
  if (document.readyState === 'complete') idle(warmImages);
  else window.addEventListener('load', () => idle(warmImages), { once: true });

  /* Logo outline draws once when About comes into view */
  /* It redraws each time it comes back into view, and resets once fully out of view. */
  const mark = qs('.about-mark');
  if (mark) {
    if (reduce || !('IntersectionObserver' in window)) mark.classList.add('is-drawn');
    else new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.35) mark.classList.add('is-drawn');
      else if (!e.isIntersecting) mark.classList.remove('is-drawn');
    }, { threshold: [0, 0.35] }).observe(mark);
  }

  /* Scroll reveals, used sparingly: section titles are uncovered at the angle of the mark,
     the process steps light up in order, and photos wipe in. Each plays once. */
  const reveal = (els, opts = {}) => {
    if (!els.length) return;
    if (reduce || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
    /* A clipped element has no visible area, so watch its parent instead. */
    const watched = new Map(els.map((el) => [opts.viaParent ? el.parentElement : el, el]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = watched.get(e.target);
        io.unobserve(e.target);
        const img = opts.waitForImage && qs('img.is-active, img', el);
        /* Never animate a photo that has not arrived yet: wait until it is decoded. */
        if (img && !img.complete) {
          img.loading = 'eager';
          const go = () => el.classList.add('is-in');
          (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(go);
          setTimeout(go, 2500);
        } else {
          el.classList.add('is-in');
        }
      });
    }, { threshold: opts.threshold || 0.2, rootMargin: opts.margin || '0px 0px -8% 0px' });
    watched.forEach((el, target) => { el.classList.add('will-reveal'); io.observe(target); });
  };
  reveal(qsa('main .h2'), { viaParent: true, threshold: 0.01 });
  reveal(qsa('.steps'), { threshold: 0.3 });
  reveal(qsa('.ex-media'), { threshold: 0.25, waitForImage: true });
  reveal(qsa('.roster'), { threshold: 0.05 });

  /* "Start a project" links lead to the contact section, where both options are clear. */
  const options = qs('.contact-options');
  qsa('a[href="#contact"]').forEach((a) => a.addEventListener('click', () => {
    if (!options || reduce) return;
    options.classList.remove('is-highlight');
    document.addEventListener('contact:arrived', () => {
      void options.offsetWidth;
      options.classList.add('is-highlight');
      setTimeout(() => options.classList.remove('is-highlight'), 1600);
    }, { once: true });
  }));

  /* Phones: iPhone does not move fixed elements when the keyboard opens, so the form is sized
     to the part of the screen that is actually visible, and the field being typed in is kept in view. */
  const modal = qs('#request-modal');
  const vv = window.visualViewport;
  if (modal && vv) {
    const small = window.matchMedia('(max-width: 600px)');
    const fit = () => {
      if (modal.hidden || !small.matches) {
        modal.style.removeProperty('top');
        modal.style.removeProperty('--modal-h');
        return;
      }
      modal.style.top = `${vv.offsetTop}px`;
      modal.style.setProperty('--modal-h', `${vv.height}px`);
    };
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', fit);
    /* While the form is open on a phone, the page behind is pinned in place, so iPhone cannot
       slide it around when the keyboard opens or closes. Its scroll position is restored on close. */
    let lockedAt = null;
    const lock = () => {
      if (lockedAt !== null) return;
      lockedAt = window.scrollY;
      Object.assign(document.body.style, { position: 'fixed', top: `-${lockedAt}px`, left: '0', right: '0', width: '100%' });
    };
    const unlock = () => {
      if (lockedAt === null) return;
      const y = lockedAt;
      lockedAt = null;
      ['position', 'top', 'left', 'right', 'width'].forEach((k) => document.body.style.removeProperty(k));
      window.scrollTo(0, y);
    };
    const touch = window.matchMedia('(pointer: coarse)');
    new MutationObserver(() => {
      if (!modal.hidden && (small.matches || touch.matches)) lock();
      if (modal.hidden) unlock();
      fit();
    }).observe(modal, { attributes: true, attributeFilter: ['hidden', 'class'] });
    const scroller = qs('.request-dialog-scroll', modal);
    const reveal = (el) => {
      if (!scroller || !el || !small.matches) return;
      const r = el.getBoundingClientRect();
      const s = scroller.getBoundingClientRect();
      const bottom = Math.min(s.bottom, vv.offsetTop + vv.height);
      if (r.top < s.top + 8 || r.bottom > bottom - 16) {
        scroller.scrollBy({ top: r.top - s.top - (bottom - s.top) / 3, behavior: reduce ? 'auto' : 'smooth' });
      }
    };
    modal.addEventListener('focusin', (e) => {
      const el = e.target.closest('input:not([type="radio"]), textarea');
      if (!el || el.closest('.phone-menu')) return;
      setTimeout(() => reveal(el), 320);
    });
    vv.addEventListener('resize', () => {
      const el = document.activeElement;
      if (el && modal.contains(el) && el.matches('input, textarea') && !el.closest('.phone-menu')) setTimeout(() => reveal(el), 60);
    });
  }

  /* Rows that become swipeable on phones (process steps, pricing): dots show the position. */
  qsa('[data-carousel]').forEach((row) => {
    const items = [...row.children];
    const dots = document.createElement('div');
    dots.className = 'dots';
    dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = items.map(() => '<button type="button" tabindex="-1"></button>').join('');
    row.after(dots);
    const buttons = qsa('button', dots);
    const scrolls = () => row.scrollWidth > row.clientWidth + 4;
    const goTo = (i, smooth = true) => {
      const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
      row.scrollTo({ left: items[i].offsetLeft - row.offsetLeft - pad, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    };
    const update = () => {
      const mid = row.scrollLeft + row.clientWidth / 2;
      let best = 0;
      items.forEach((it, i) => {
        const c = it.offsetLeft - row.offsetLeft + it.offsetWidth / 2;
        const bc = items[best].offsetLeft - row.offsetLeft + items[best].offsetWidth / 2;
        if (Math.abs(c - mid) < Math.abs(bc - mid)) best = i;
      });
      if (row.scrollLeft < 8) best = 0;
      buttons.forEach((b, i) => b.setAttribute('aria-current', String(i === best)));
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => goTo(i)));
    row.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    const start = Number(row.dataset.start || 0);
    const init = () => { if (scrolls() && start) goTo(start, false); update(); };
    window.addEventListener('load', init, { once: true });
    window.matchMedia('(max-width: 600px)').addEventListener('change', init);
    update();
  });

  /* <details> that open and close smoothly instead of jumping. */
  qsa('details[data-animate]').forEach((d) => {
    const summary = qs('summary', d);
    const body = qs('.details-body', d);
    if (!summary || !body) return;
    let anim = null;
    summary.addEventListener('click', (e) => {
      e.preventDefault();
      if (reduce) { d.open = !d.open; return; }
      if (anim) anim.cancel();
      const opening = !d.open;
      if (opening) d.open = true;
      d.classList.toggle('is-open', opening);
      const full = body.scrollHeight;
      anim = body.animate(
        opening
          ? [{ height: '0px', opacity: 0 }, { height: `${full}px`, opacity: 1 }]
          : [{ height: `${full}px`, opacity: 1 }, { height: '0px', opacity: 0 }],
        { duration: opening ? 420 : 320, easing: 'cubic-bezier(.22,.8,.24,1)' },
      );
      anim.onfinish = () => { if (!opening) d.open = false; anim = null; };
    });
  });

  /* "Discuss..." links preselect the matching project focus in the request form. */
  qsa('[data-focus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.setTimeout(() => {
        const radio = qs(`#request-form input[name="projectFocus"][value="${CSS.escape(btn.dataset.focus)}"]`);
        if (radio) radio.checked = true;
      }, 0);
    });
  });

  /* Workflow demonstration in the hero */
  const flow = qs('.flow');
  if (!flow) return;
  const steps = qsa('.step', flow);
  const rail = qs('.flow-rail path', flow);
  const texts = qsa('[data-flow-text]', flow);
  const dot = document.createElement('span');
  dot.className = 'flow-dot';
  dot.setAttribute('aria-hidden', 'true');
  flow.append(dot);

  const scenarios = [
    ['Quote request from a freight company', 'Sales lead, high priority', 'New contact added to the CRM', 'Waiting for your team to approve'],
    ['Question about an unpaid invoice', 'Billing question', 'Matched to the customer account', 'Answer drafted with the invoice attached'],
    ['Request to move a delivery date', 'Booking change', 'Booking found and updated', 'Confirmation ready to send'],
  ];

  const centres = () => {
    const box = flow.getBoundingClientRect();
    return steps.map((s) => {
      const r = qs('.step-icon', s).getBoundingClientRect();
      return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
    });
  };
  let pts = [];
  const drawRail = () => {
    pts = centres();
    rail.setAttribute('d', pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' '));
  };
  drawRail();
  if ('ResizeObserver' in window) new ResizeObserver(drawRail).observe(flow);

  if (reduce) {
    steps.forEach((s) => s.classList.add('is-done'));
    return;
  }

  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.15 }).observe(flow);
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const whenVisible = async () => { while (!visible || document.hidden) await wait(400); };
  const moveDot = (from, to, ms) => new Promise((resolve) => {
    const start = performance.now();
    dot.style.opacity = '1';
    const tick = (now) => {
      const t = Math.min((now - start) / ms, 1);
      const e = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
      dot.style.transform = `translate(${from[0] + (to[0] - from[0]) * e}px, ${from[1] + (to[1] - from[1]) * e}px)`;
      if (t < 1) requestAnimationFrame(tick); else resolve();
    };
    requestAnimationFrame(tick);
  });

  (async () => {
    let n = 0;
    await wait(1400);
    for (;;) {
      for (let i = 0; i < steps.length; i++) {
        await whenVisible();
        steps[i].classList.add('is-active');
        await wait(900);
        steps[i].classList.remove('is-active');
        steps[i].classList.add('is-done');
        if (i < steps.length - 1) { await moveDot(pts[i], pts[i + 1], 650); dot.style.opacity = '0'; }
      }
      dot.style.opacity = '0';
      await wait(1800);
      flow.classList.add('is-swapping');
      await wait(320);
      n = (n + 1) % scenarios.length;
      texts.forEach((t, i) => { t.textContent = scenarios[n][i]; });
      steps.forEach((s) => s.classList.remove('is-done'));
      flow.classList.remove('is-swapping');
      await wait(500);
    }
  })();
})();
