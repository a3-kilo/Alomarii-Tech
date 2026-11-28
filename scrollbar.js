/* Floating page scrollbar for desktop.
   The browser's own bar is hidden (it reserves a strip beside the page). This draws a slim
   rounded bar over the page instead: it shows while you scroll or move near the right edge,
   widens under the pointer, and can be dragged or clicked. Phones keep their own floating bars. */
(() => {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (!fine.matches || !document.body) return;

  const root = document.documentElement;
  root.classList.add('has-osb');

  const bar = document.createElement('div');
  bar.className = 'osb';
  bar.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('div');
  thumb.className = 'osb-thumb';
  bar.append(thumb);
  document.body.append(bar);

  const GAP = 4;
  let hideTimer = 0;
  let dragging = false;
  let dragStartY = 0;
  let dragStartScroll = 0;
  let thumbH = 0;

  const pinned = () => document.body.style.position === 'fixed';
  const metrics = () => {
    const view = window.innerHeight;
    const full = root.scrollHeight;
    return { view, full, max: Math.max(0, full - view) };
  };

  const update = () => {
    const { view, full, max } = metrics();
    if (max < 2 || pinned()) { bar.classList.add('is-off'); return; }
    bar.classList.remove('is-off');
    const track = view - GAP * 2;
    thumbH = Math.max(44, Math.round((track * view) / full));
    const top = GAP + ((track - thumbH) * window.scrollY) / max;
    thumb.style.height = `${thumbH}px`;
    thumb.style.transform = `translateY(${top}px)`;
  };

  const show = () => {
    bar.classList.add('is-on');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (!dragging && !bar.matches(':hover')) bar.classList.remove('is-on');
    }, 1100);
  };

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); show(); });
  }, { passive: true });

  window.addEventListener('resize', update, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(document.body);
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });

  /* Reveal when the pointer comes near the right edge. */
  window.addEventListener('mousemove', (event) => {
    if (window.innerWidth - event.clientX < 28) show();
  }, { passive: true });
  bar.addEventListener('mouseleave', show);

  /* Drag the thumb. */
  thumb.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    dragging = true;
    dragStartY = event.clientY;
    dragStartScroll = window.scrollY;
    thumb.setPointerCapture(event.pointerId);
    bar.classList.add('is-drag', 'is-on');
    root.classList.add('osb-dragging');
  });
  thumb.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const { view, max } = metrics();
    const track = view - GAP * 2 - thumbH;
    if (track <= 0) return;
    window.scrollTo(0, dragStartScroll + ((event.clientY - dragStartY) / track) * max);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    bar.classList.remove('is-drag');
    root.classList.remove('osb-dragging');
    show();
  };
  thumb.addEventListener('pointerup', endDrag);
  thumb.addEventListener('pointercancel', endDrag);

  /* Click on the empty part of the bar: move one screen towards that point. */
  bar.addEventListener('pointerdown', (event) => {
    if (event.target !== bar) return;
    const rect = thumb.getBoundingClientRect();
    const dir = event.clientY < rect.top ? -1 : 1;
    window.scrollBy({ top: dir * window.innerHeight * 0.85, behavior: 'smooth' });
  });

  update();
})();
