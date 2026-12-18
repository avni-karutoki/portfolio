/* =========================================================
   Karutoki portfolio — interactions & animations (no libraries)
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------------- theme ---------------- */
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');
  const metaTheme = $('meta[name="theme-color"]');
  const saved = localStorage.getItem('karutoki-theme');
  root.dataset.theme = saved === 'light' ? 'light' : 'dark';

  function applyTheme(mode) {
    root.dataset.theme = mode;
    localStorage.setItem('karutoki-theme', mode);
    if (metaTheme) metaTheme.setAttribute('content', mode === 'light' ? '#f8eee9' : '#15090d');
    if (themeToggle) themeToggle.setAttribute('aria-label', mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  }
  applyTheme(root.dataset.theme);
  themeToggle?.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  /* ---------------- interface sounds (Web Audio, no audio files) ---------------- */
  const soundBtn = $('#soundBtn');
  let soundOn = localStorage.getItem('karutoki-sound') !== 'off';
  let audioCtx = null;
  let lastSoundAt = 0;

  function getAudio() {
    if (!soundOn) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (_) { return null; }
  }

  function tone(ctx, freq, dur, type, gain, slideTo, delay = 0) {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    vol.gain.setValueAtTime(0.0001, t);
    vol.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    vol.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(vol).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  function playClick(kind) {
    if (!soundOn || Date.now() - lastSoundAt < 45) return;
    lastSoundAt = Date.now();
    const ctx = getAudio();
    if (!ctx) return;
    if (kind === 'primary') {
      tone(ctx, 760, 0.11, 'triangle', 0.045, 1020);
      tone(ctx, 1140, 0.09, 'sine', 0.018, 1320, 0.05);
    } else if (kind === 'toggle') {
      tone(ctx, 600, 0.09, 'sine', 0.035, 380);
    } else {
      tone(ctx, 620, 0.055, 'triangle', 0.026, 480);
    }
  }

  function syncSoundButton() {
    if (!soundBtn) return;
    soundBtn.classList.toggle('muted', !soundOn);
    soundBtn.setAttribute('aria-label', soundOn ? 'Mute sounds' : 'Unmute sounds');
  }
  syncSoundButton();
  soundBtn?.addEventListener('click', () => {
    soundOn = !soundOn;
    localStorage.setItem('karutoki-sound', soundOn ? 'on' : 'off');
    syncSoundButton();
    if (soundOn) playClick('primary');
  });

  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('a, button, input, textarea, .chips span, .tilt, .project-card');
    if (!el || el === soundBtn) return;
    const kind = el?.classList.contains('solid-btn') || el?.classList.contains('big-cta') ? 'primary'
      : el === themeToggle ? 'toggle' : 'tap';
    playClick(kind);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (!e.target.closest('a, button') || e.target === soundBtn) return;
    playClick(e.target.classList.contains('solid-btn') ? 'primary' : 'tap');
  });

  /* ---------------- mobile menu ---------------- */
  const menuBtn = $('#menuBtn');
  const mobileMenu = $('#mobileMenu');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    if (mobileMenu) mobileMenu.setAttribute('aria-hidden', String(!open));
  };
  menuBtn?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------------- scroll progress + sticky nav ---------------- */
  const progress = $('#progressBar');
  const nav = $('#nav');
  let scrollY = window.scrollY;
  function onScroll() {
    scrollY = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    nav?.classList.toggle('scrolled', scrollY > 30);
    if (!reduced) {
      const heroTitle = $('.hero-title-inner');
      if (heroTitle && scrollY < window.innerHeight) heroTitle.style.translate = `0 ${scrollY * 0.13}px`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- reveal on scroll ---------------- */
  const revealItems = $$('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    revealItems.forEach(el => el.classList.add('in-view'));
  } else {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('in-view'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealItems.forEach(el => revealObs.observe(el));
    // Safety net: if the observer never fired (e.g. a deep-link load),
    // reveal whatever is actually on screen so no section stays blank.
    setTimeout(() => {
      revealItems.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in-view');
      });
    }, 1200);
  }

  /* ---------------- active nav link (per page) ---------------- */
  const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const currentPage = currentFile === '' ? 'index.html' : currentFile;
  $$('.nav-link, .mobile-menu nav a').forEach(a => {
    const target = (a.dataset.page || a.getAttribute('href') || '').toLowerCase();
    a.classList.toggle('is-active', target === currentPage);
  });

  /* ---------------- animated page transitions ---------------- */
  const wipeEl = $('.page-wipe');
  if (wipeEl && !reduced) {
    addEventListener('pageshow', () => document.body.classList.remove('leaving'));
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('http') || href.startsWith('//')) return;
      const url = new URL(href, location.href);
      if (url.origin !== location.origin) return;
      const destFile = (url.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (destFile === currentPage) return; // same page (e.g. logo on home): let default happen
      e.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(() => { location.href = url.href; }, 620);
    });
  }

  /* ---------------- sparkle star cursor ---------------- */
  if (finePointer && !reduced) {
    const star = $('.cursor-star');
    const labelEl = star?.querySelector('.cursor-label');
    if (star) {
      let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
      let tilt = 0, scale = 1, scaleTarget = 1, lastTrail = 0;

      function cursorLabel(target) {
        const custom = target.closest?.('[data-cursor-label]');
        if (custom && !target.closest?.('.shelf-card, .project-card, .highlight-card')) return custom.dataset.cursorLabel;
        if (target.closest?.('.shelf-card') && !target.closest?.('.shelf-links a')) return 'Drag';
        if (target.closest?.('.shelf')) return 'Drag';
        if (target.closest?.('[data-cursor-label]')) return custom.dataset.cursorLabel;
        if (target.closest?.('input, textarea')) return 'Type';
        if (target.closest?.('.shelf-card, .project-card, .highlight-card, .post-card, .work-card') && !target.closest?.('a, button')) return 'View ↗';
        return null;
      }

      function applyLabel(target) {
        const text = target ? cursorLabel(target) : null;
        if (text) {
          if (labelEl && labelEl.textContent !== text) labelEl.textContent = text;
          star.classList.add('is-labeled');
          scaleTarget = 1;
        } else {
          star.classList.remove('is-labeled');
          scaleTarget = target?.closest?.('a, button, .tilt, .chips span') ? 1.35 : 1;
        }
      }

      window.addEventListener('mousemove', (e) => {
        mx = e.clientX; my = e.clientY;
        document.body.classList.add('cursor-ready');
        const now = performance.now();
        if (now - lastTrail > 85) {
          lastTrail = now;
          const bit = document.createElement('span');
          bit.className = 'sparkle-bit';
          bit.textContent = '✦';
          bit.style.left = `${mx + (Math.random() * 18 - 9)}px`;
          bit.style.top = `${my + (Math.random() * 14 - 7)}px`;
          bit.style.fontSize = `${7 + Math.random() * 7}px`;
          document.body.appendChild(bit);
          setTimeout(() => bit.remove(), 800);
        }
      });
      document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-ready'));
      document.addEventListener('mouseover', (e) => applyLabel(e.target));
      document.addEventListener('mouseout', (e) => {
        if (!e.relatedTarget) applyLabel(null);
        else applyLabel(e.relatedTarget);
      });

      (function loopCursor() {
        const vx = mx - cx;
        cx += vx * 0.2;
        cy += (my - cy) * 0.2;
        tilt += (Math.max(-24, Math.min(24, vx * 0.35)) - tilt) * 0.12;
        scale += (scaleTarget - scale) * 0.18;
        star.style.left = `${cx}px`;
        star.style.top = `${cy}px`;
        star.style.transform = `translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        requestAnimationFrame(loopCursor);
      })();
    }
  }

  /* ---------------- magnetic buttons ---------------- */
  if (finePointer && !reduced) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
        el.style.translate = `${dx}px ${dy}px`;
      });
      el.addEventListener('mouseleave', () => { el.style.translate = ''; });
    });
  }

  /* ---------------- card tilt ---------------- */
  if (finePointer && !reduced) {
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', `${px * 10}deg`);
        card.style.setProperty('--rx', `${-py * 10}deg`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------------- hero pointer parallax ---------------- */
  const hero = $('#home');
  const heroDoodles = $('.hero-doodles');
  const heroVisual = $('.hero-visual');
  const heroTitleInner = $('.hero-title-inner');
  if (hero && finePointer && !reduced) {
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 26;
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 26;
      if (heroDoodles) { heroDoodles.style.setProperty('--mx', `${dx}px`); heroDoodles.style.setProperty('--my', `${dy}px`); }
      if (heroVisual) heroVisual.style.translate = `${dx * 0.5}px ${dy * 0.5}px`;
      if (heroTitleInner) {
        const tr = heroTitleInner.getBoundingClientRect();
        const px = ((e.clientX - tr.left) / tr.width) * 100;
        const py = ((e.clientY - tr.top) / tr.height) * 100;
        heroTitleInner.style.setProperty('--sx', `${px.toFixed(2)}%`);
        heroTitleInner.style.setProperty('--sy', `${py.toFixed(2)}%`);
      }
    });
    hero.addEventListener('mouseleave', () => {
      if (heroDoodles) { heroDoodles.style.setProperty('--mx', '0px'); heroDoodles.style.setProperty('--my', '0px'); }
      if (heroVisual) heroVisual.style.translate = '';
    });
  }

  /* ---------------- typed line ---------------- */
  const typed = $('#typed');
  if (typed && !reduced) {
    const phrases = ['writing poems', 'learning AI', 'drawing doodles', 'drinking coffee', 'being a first-year'];
    let pi = 0, ci = 0, erasing = false;
    function tick() {
      const full = phrases[pi];
      if (!erasing) {
        ci++;
        typed.textContent = full.slice(0, ci);
        if (ci === full.length) { erasing = true; return setTimeout(tick, 1900); }
      } else {
        ci--;
        typed.textContent = full.slice(0, ci);
        if (ci === 0) { erasing = false; pi = (pi + 1) % phrases.length; return setTimeout(tick, 350); }
      }
      setTimeout(tick, erasing ? 45 : 85);
    }
    setTimeout(tick, 1400);
  }

  /* ---------------- count-up stats ---------------- */
  const counters = $$('[data-count]');
  if (counters.length && !reduced && 'IntersectionObserver' in window) {
    const countObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.textContent.trim() === '∞') { obs.unobserve(el); return; }
        const target = Number(el.dataset.count);
        const start = performance.now();
        const dur = 1300;
        function frame(now) {
          const p = Math.min((now - start) / dur, 1);
          el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
        obs.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(el => countObs.observe(el));
  }

  /* ---------------- project slideshows ---------------- */
  $$('[data-slideshow]').forEach((show) => {
    const slides = $$('.slide', show);
    if (slides.length < 2) return;
    const dotsWrap = $('[data-slide-dots]', show);
    const countEl = $('[data-slide-count]', show);
    const progressEl = $('[data-slide-progress]', show);
    const delay = Number(show.dataset.autoplay || 6000);
    let idx = 0;
    let timer = null;
    let hovering = false;

    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slide-dot';
      b.setAttribute('aria-label', `Go to project ${i + 1}`);
      b.addEventListener('click', () => { go(i); restart(); });
      dotsWrap?.appendChild(b);
      return b;
    });

    function paint() {
      slides.forEach((s, i) => {
        s.classList.toggle('is-active', i === idx);
        s.setAttribute('aria-hidden', String(i !== idx));
      });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
      if (countEl) countEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      if (progressEl) {
        progressEl.style.setProperty('--dur', `${delay}ms`);
        progressEl.classList.remove('run');
        void progressEl.offsetWidth;
        if (!reduced && !hovering) progressEl.classList.add('run');
      }
    }
    function go(n) { idx = (n + slides.length) % slides.length; paint(); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (reduced || hovering) return;
      timer = setInterval(() => { if (!document.hidden) go(idx + 1); }, delay);
    }
    function restart() { paint(); start(); }

    $('[data-slide-prev]', show)?.addEventListener('click', () => { go(idx - 1); restart(); });
    $('[data-slide-next]', show)?.addEventListener('click', () => { go(idx + 1); restart(); });
    show.addEventListener('mouseenter', () => { hovering = true; stop(); progressEl?.classList.remove('run'); });
    show.addEventListener('mouseleave', () => { hovering = false; restart(); });

    const viewport = $('.slideshow-viewport', show);
    let touchX = null;
    viewport?.addEventListener('pointerdown', (e) => { touchX = e.clientX; });
    viewport?.addEventListener('pointerup', (e) => {
      if (touchX === null) return;
      const dx = e.clientX - touchX;
      touchX = null;
      if (Math.abs(dx) < 45) return;
      go(dx < 0 ? idx + 1 : idx - 1);
      restart();
    });

    paint();
    start();
  });

  /* ---------------- draggable project shelf (homepage) ---------------- */
  $$('[data-drag-scroll]').forEach((shelf) => {
    const bar = $('[data-shelf-progress]', shelf.closest('.shelf-wrap') || document);
    let down = false;
    let startX = 0;
    let startScroll = 0;
    let dragged = 0;

    function paintProgress() {
      if (!bar) return;
      const max = shelf.scrollWidth - shelf.clientWidth;
      const pct = max > 0 ? 12 + (shelf.scrollLeft / max) * 88 : 100;
      bar.style.width = `${pct}%`;
    }
    shelf.addEventListener('scroll', paintProgress, { passive: true });
    paintProgress();

    shelf.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      down = true;
      dragged = 0;
      startX = e.clientX;
      startScroll = shelf.scrollLeft;
      shelf.classList.add('dragging');
      shelf.setPointerCapture?.(e.pointerId);
    });
    shelf.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      dragged = Math.max(dragged, Math.abs(dx));
      shelf.scrollLeft = startScroll - dx;
    });
    const release = () => {
      if (!down) return;
      down = false;
      shelf.classList.remove('dragging');
      if (dragged > 8) {
        const kill = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
        shelf.addEventListener('click', kill, { capture: true, once: true });
        setTimeout(() => shelf.removeEventListener('click', kill, { capture: true }), 120);
      }
    };
    shelf.addEventListener('pointerup', release);
    shelf.addEventListener('pointercancel', release);

    const wrap = shelf.closest('.shelf-wrap');
    $('[data-shelf-prev]', wrap)?.addEventListener('click', () => shelf.scrollBy({ left: -400, behavior: 'smooth' }));
    $('[data-shelf-next]', wrap)?.addEventListener('click', () => shelf.scrollBy({ left: 400, behavior: 'smooth' }));
  });

  /* ---------------- writing page tabs ---------------- */
  const tabBtns = $$('[data-tab-target]');
  if (tabBtns.length) {
    const panels = tabBtns.map(b => document.getElementById(b.dataset.tabTarget)).filter(Boolean);
    function activateTab(id, focus = false) {
      tabBtns.forEach(b => {
        const on = b.dataset.tabTarget === id;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      panels.forEach(pn => { pn.hidden = pn.id !== id; });
      try { sessionStorage.setItem('karutoki-writing-tab', id); } catch (_) {}
    }
    tabBtns.forEach(b => b.addEventListener('click', () => activateTab(b.dataset.tabTarget)));
    $('.writing-tabs')?.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const i = tabBtns.findIndex(b => b.classList.contains('is-active'));
      const n = e.key === 'ArrowRight' ? (i + 1) % tabBtns.length : (i - 1 + tabBtns.length) % tabBtns.length;
      activateTab(tabBtns[n].dataset.tabTarget, true);
    });
    let savedTab = null;
    try { savedTab = sessionStorage.getItem('karutoki-writing-tab'); } catch (_) {}
    if (savedTab && panels.some(pn => pn.id === savedTab)) activateTab(savedTab);
  }

  /* ---------------- contact form -> mailto ---------------- */
  $('#contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#cName')?.value.trim() || '';
    const email = $('#cEmail')?.value.trim() || '';
    const message = $('#cMessage')?.value.trim() || '';
    const subject = encodeURIComponent(`Hello Karutoki — a note from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:goelavni01@gmail.com?subject=${subject}&body=${body}`;
  });

  /* ---------------- small polish: year in footer ---------------- */
  const footYear = $('.footer p');
  if (footYear) footYear.innerHTML = footYear.innerHTML.replace('2026', new Date().getFullYear());
})();
