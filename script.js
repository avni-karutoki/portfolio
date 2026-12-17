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

  /* ---------------- active nav link ---------------- */
  const navLinks = $$('.nav-link');
  const sections = $$('main section[id]');
  if ('IntersectionObserver' in window) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(s => navObs.observe(s));
  }

  /* ---------------- custom cursor ---------------- */
  if (finePointer && !reduced) {
    const dot = $('.cursor-dot');
    const ring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; document.body.classList.add('cursor-ready'); });
    document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-ready'));
    function loopCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (dot) { dot.style.left = `${mx}px`; dot.style.top = `${my}px`; }
      if (ring) { ring.style.left = `${rx}px`; ring.style.top = `${ry}px`; }
      requestAnimationFrame(loopCursor);
    }
    loopCursor();
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, input, textarea, .tilt, .chips span')) document.body.classList.add('cursor-hover');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('a, button, input, textarea, .tilt, .chips span')) document.body.classList.remove('cursor-hover');
    });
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
  if (hero && finePointer && !reduced) {
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 26;
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 26;
      if (heroDoodles) { heroDoodles.style.setProperty('--mx', `${dx}px`); heroDoodles.style.setProperty('--my', `${dy}px`); }
      if (heroVisual) heroVisual.style.translate = `${dx * 0.5}px ${dy * 0.5}px`;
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
