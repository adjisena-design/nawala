/* adjisena.com motion kit
 *
 * Small, dependency-free behaviours, each switched on by a data attribute:
 *
 *   data-reveal="lines"   heading rises line by line out of a mask
 *   data-reveal="blur"    block fades in from a soft blur
 *   data-fill             paragraph fills word by word as you scroll
 *   data-magnetic         element leans toward the pointer on a spring
 *   data-hold             button that confirms only after a press-and-hold
 *
 * Lab pages: /lab/line-reveal/, /lab/blur-in/, /lab/scroll-fill/,
 * /lab/magnetic/, /lab/hold-to-confirm/.
 *
 * Source and license
 * ------------------
 * Line reveal, scroll fill, magnetic and hold-to-confirm are vanilla-JS ports
 * of free components from Prestige UI (React + Motion originals, MIT):
 *   https://github.com/vora-aryan/Prestige-UI  (commit 42953e9, 2026-11-14)
 *   components/prestigeui/line-mask-reveal.tsx, scroll-fill.tsx,
 *   magnetic-button.tsx, hold-to-confirm.tsx
 *   Copyright (c) 2026 Prestige UI. MIT License, full text in
 *   /lab/_licenses/prestige-ui-MIT.txt
 * Blur-in is our own code, modelled on the section-heading entrance seen on
 * prestigeui.com (no code taken).
 */
(() => {
  const EASE = 'cubic-bezier(.16, 1, .3, 1)';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();

  /* Run once when an element is mostly in view. */
  const onceInView = (el, amount, fn) => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { io.disconnect(); fn(); }
      });
    }, { threshold: amount });
    io.observe(el);
  };

  /* ---------- Line mask reveal ----------
     Splits the text into the lines the browser actually wraps, puts each in
     an overflow-clip mask, and slides it up from below. Re-splits on resize;
     after it has played, new lines just appear in place. */
  const lineReveal = (el) => {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    const words = text.split(' ');
    const delay = parseFloat(el.dataset.delay || 0);
    const stagger = parseFloat(el.dataset.stagger || 0.09);
    const duration = parseFloat(el.dataset.duration || 0.95);
    let done = reduced();
    let lastWidth = -1;
    el.setAttribute('aria-label', text);
    el.classList.add('lr');

    const measure = () => {
      el.innerHTML = '';
      const probe = document.createElement('span');
      probe.className = 'lr-probe';
      probe.setAttribute('aria-hidden', 'true');
      words.forEach((w, i) => {
        const s = document.createElement('span');
        s.textContent = w;
        probe.append(s);
        if (i < words.length - 1) probe.append(' ');
      });
      el.append(probe);
      const lines = [];
      let top = NaN;
      probe.querySelectorAll('span').forEach((s) => {
        const t = Math.round(s.getBoundingClientRect().top);
        if (!lines.length || Math.abs(t - top) > 2) { lines.push([]); top = t; }
        lines[lines.length - 1].push(s.textContent);
      });
      el.innerHTML = '';
      const stack = document.createElement('span');
      stack.className = 'lr-lines';
      stack.setAttribute('aria-hidden', 'true');
      lines.forEach((ws, i) => {
        const mask = document.createElement('span');
        mask.className = 'lr-mask';
        const line = document.createElement('span');
        line.className = 'lr-line';
        line.textContent = ws.join(' ');
        line.style.transition = `transform ${duration}s ${EASE} ${delay + i * stagger}s`;
        if (done) line.style.transform = 'none';
        mask.append(line);
        stack.append(mask);
      });
      el.append(stack);
    };

    const play = () => {
      if (done) return;
      el.querySelectorAll('.lr-line').forEach((l) => { l.style.transform = 'none'; });
      done = true;
    };

    fontsReady.then(() => {
      measure();
      new ResizeObserver(([entry]) => {
        const w = Math.round(entry.contentRect.width);
        if (w === lastWidth) return;
        lastWidth = w;
        measure();
      }).observe(el);
      el.getBoundingClientRect(); // commit the hidden start before playing
      if (el.dataset.trigger === 'load') requestAnimationFrame(() => requestAnimationFrame(play));
      else onceInView(el, 0.35, play);
    });
  };

  /* ---------- Blur in ----------
     Opacity 0 + 10px blur + slight rise, settling over one second. The hidden
     start only applies once this script has run (html.mk), so content is never
     lost without JS. */
  const blurIn = (el) => {
    el.classList.add('bi');
    if (reduced()) { el.classList.add('bi-in'); return; }
    onceInView(el, 0.3, () => el.classList.add('bi-in'));
  };

  /* ---------- Scroll fill ----------
     Every word starts at low opacity and fills as the paragraph moves up the
     viewport: starts when its top reaches 85% of the screen, completes when its
     bottom reaches 40%. Each word's fill overlaps its neighbours, so the edge
     between read and unread is about three words wide and soft. If the page
     can't scroll far enough to drive it, it fills at reading pace once in view. */
  const scrollFill = (el) => {
    if (reduced()) return;
    const from = parseFloat(el.dataset.from || 0.18);
    const start = parseFloat(el.dataset.start || 0.85);
    const end = parseFloat(el.dataset.end || 0.4);
    const parts = el.textContent.split(/(\s+)/).filter(Boolean);
    el.setAttribute('aria-label', el.textContent.trim());
    el.textContent = '';
    const words = [];
    parts.forEach((p) => {
      if (/^\s+$/.test(p)) { el.append(p); return; }
      const s = document.createElement('span');
      s.setAttribute('aria-hidden', 'true');
      s.textContent = p;
      s.style.opacity = from;
      el.append(s);
      words.push(s);
    });
    const n = words.length;
    const span = Math.min(0.35, 3 / Math.max(n, 1));
    const step = n > 1 ? (1 - span) / (n - 1) : 0;
    const paint = (p) => {
      words.forEach((w, i) => {
        const t = Math.min(1, Math.max(0, (p - i * step) / span));
        w.style.opacity = from + (1 - from) * t;
      });
    };

    let range = null;
    let timed = false;
    const measure = () => {
      const view = innerHeight;
      const r = el.getBoundingClientRect();
      const top = r.top + scrollY;
      const max = document.documentElement.scrollHeight - view;
      const first = Math.max(0, top - start * view);
      const last = Math.min(max, top + r.height - end * view);
      range = last - first >= view * 0.2 ? [first, last] : null;
      if (!range && !timed) {
        timed = true;
        onceInView(el, 0.4, () => {
          const dur = Math.min(3.2, Math.max(1.4, n * 0.07)) * 1000;
          const t0 = performance.now() + 200;
          const tick = (now) => {
            const k = Math.min(1, Math.max(0, (now - t0) / dur));
            paint(k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
            if (k < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      }
      update();
    };
    let queued = false;
    const update = () => {
      if (!range || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        paint(Math.min(1, Math.max(0, (scrollY - range[0]) / (range[1] - range[0]))));
      });
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', measure);
    fontsReady.then(measure);
  };

  /* ---------- Magnetic ----------
     The element leans toward the pointer by a small fraction of its offset
     from centre (default 0.12), never more than data-magnetic-max px (default
     6), through a soft, heavily damped spring (stiffness 120, damping 22,
     mass 0.6) so it drifts rather than chases, and settles home on leave.
     Pointer devices with hover only. */
  const magnetic = (el) => {
    if (reduced() || !matchMedia('(hover: hover)').matches) return;
    const strength = Math.min(0.2, parseFloat(el.dataset.magnetic || 0.12));
    const max = parseFloat(el.dataset.magneticMax || 6);
    const K = 120, C = 22, M = 0.6;
    const clamp = (v) => Math.max(-max, Math.min(max, v));
    let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, raf = 0, last = 0;
    const step = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      vx += ((-K * (x - tx) - C * vx) / M) * dt;
      vy += ((-K * (y - ty) - C * vy) / M) * dt;
      x += vx * dt;
      y += vy * dt;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(vx) + Math.abs(vy) > 0.02) raf = requestAnimationFrame(step);
      else { raf = 0; if (!tx && !ty) el.style.transform = ''; }
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    el.addEventListener('pointermove', (e) => {
      const b = el.getBoundingClientRect();
      // measure from the resting position, not the displaced one
      tx = clamp((e.clientX - (b.left - x) - b.width / 2) * strength);
      ty = clamp((e.clientY - (b.top - y) - b.height / 2) * strength);
      kick();
    });
    el.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
  };

  /* ---------- Hold to confirm ----------
     Press and hold (pointer, Space or Enter) to fill the button over
     data-hold ms. Releasing early drains it and shows a hint, so a tap
     teaches the gesture. On completion the lid of the bin icon snaps shut,
     the button turns solid and a "done" event is dispatched. */
  const hold = (btn) => {
    const ms = parseInt(btn.dataset.hold || 1200, 10);
    const label = btn.querySelector('.hold-label');
    const lid = btn.querySelector('.hold-lid');
    const fill = btn.querySelector('.hold-fill');
    const rest = label.textContent;
    const hint = btn.dataset.hint || 'Keep holding';
    const doneText = btn.dataset.done || 'Done';
    let p = 0, raf = 0, t0 = 0, p0 = 0, state = 'idle', noteTimer = 0;
    const live = btn.querySelector('.hold-live');
    const paint = () => {
      fill.style.transform = `scaleX(${p})`;
      if (lid) lid.style.transform = `rotate(${-34 * p}deg)`;
    };
    const say = (t) => {
      label.classList.remove('swap');
      void label.offsetWidth;
      label.textContent = t;
      label.classList.add('swap');
    };
    const finish = () => {
      state = 'done';
      if (lid) { lid.style.transition = 'transform .16s cubic-bezier(.55,0,1,.45)'; lid.style.transform = 'rotate(0deg)'; }
      setTimeout(() => {
        btn.dataset.state = 'done';
        say(doneText);
        if (live) live.textContent = doneText;
        if (navigator.vibrate) navigator.vibrate(12);
        btn.dispatchEvent(new CustomEvent('done', { bubbles: true }));
        const reset = parseInt(btn.dataset.reset || 0, 10);
        if (reset) setTimeout(() => {
          state = 'idle'; btn.dataset.state = 'idle'; say(rest);
          if (lid) lid.style.transition = '';
          drain();
        }, reset);
      }, reduced() ? 0 : 160);
    };
    const tick = (now) => {
      p = Math.min(1, p0 + (now - t0) / ms);
      paint();
      if (p >= 1) { raf = 0; finish(); return; }
      raf = requestAnimationFrame(tick);
    };
    const drain = () => {
      const from = p, s = performance.now(), d = reduced() ? 1 : 350;
      const run = (now) => {
        if (state === 'holding') return;
        const k = Math.min(1, (now - s) / d);
        p = from * (1 - (1 - (1 - k) ** 4));
        paint();
        if (k < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    };
    const start = () => {
      if (state !== 'idle') return;
      state = 'holding';
      btn.dataset.state = 'holding';
      clearTimeout(noteTimer);
      if (label.textContent !== rest) say(rest);
      t0 = performance.now(); p0 = p;
      raf = requestAnimationFrame(tick);
    };
    const release = () => {
      if (state !== 'holding') return;
      cancelAnimationFrame(raf); raf = 0;
      state = 'idle';
      btn.dataset.state = 'idle';
      if (p < 0.6) {
        say(hint);
        noteTimer = setTimeout(() => say(rest), 1600);
      }
      drain();
    };
    btn.addEventListener('pointerdown', (e) => { if (e.button === 0) start(); });
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((ev) => btn.addEventListener(ev, release));
    btn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); }
    });
    btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  };

  document.documentElement.classList.add('mk');
  document.querySelectorAll('[data-reveal="lines"]').forEach(lineReveal);
  document.querySelectorAll('[data-reveal="blur"]').forEach(blurIn);
  document.querySelectorAll('[data-fill]').forEach(scrollFill);
  document.querySelectorAll('[data-magnetic]').forEach(magnetic);
  document.querySelectorAll('[data-hold]').forEach(hold);
})();
