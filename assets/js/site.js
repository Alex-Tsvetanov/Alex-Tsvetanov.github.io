/*
  Alex Tsvetanov — Fluid Site Runtime & Opt-in Brand Lab Sync (2026)
  - Apple WWDC critically-damped, interruptible rAF spring physics (dampingRatio + response)
  - Light-first warm theme toggle with irradiation-aware SVG mark & favicon sync
  - Scroll-edge translucent chrome materialization & GPU-composited reading progress
  - Spring-driven segmented filter, expandable drawers, tactile card spring, & copy-email
  - Opt-in live review switcher on index.html?review=1 synced with brand-lab.html
*/
(function () {
  'use strict';

  const STORAGE_KEY = 'at_brand_v4';

  const PALETTES = {
    'warm-trust': {
      name: 'Sunlit Terracotta & Deep Teal',
      summary: 'Warm alabaster paper, confident deep teal (echoing CV.pdf), and sunlit terracotta CTA.'
    },
    'warm-earth': {
      name: 'Linen, Forest Sage & Honey',
      summary: 'Soft warm linen, grounded spruce-sage stability, and optimistic honey-ochre warmth.'
    },
    'warm-editorial': {
      name: 'Cream, Espresso & Burnt Sienna',
      summary: 'Editorial cream paper, rich espresso ink, and refined burnt-sienna warmth.'
    }
  };

  const MOTIONS = {
    calm: { name: 'Calm & Tactile' },
    expressive: { name: 'Expressive & Interactive' },
    minimal: { name: 'Minimal Micro-Motion' }
  };

  const PORTRAITS = {
    'diploma-leather-tie': {
      name: 'Leather + Gold Tie (7877777)',
      src: 'assets/brand/portrait-diploma-leather-tie-960.webp',
      srcset: 'assets/brand/portrait-diploma-leather-tie-640.webp 640w, assets/brand/portrait-diploma-leather-tie-960.webp 960w',
      alt: 'Alex Tsvetanov in a black leather jacket, white shirt, and warm gold tie',
      caption: 'Senior C++ Systems Engineer',
      sub: 'Sofia · ISO WG21',
      cls: 'diploma-leather-tie'
    },
    'diploma-tie': {
      name: 'Shirt + Gold Tie (11111111)',
      src: 'assets/brand/portrait-diploma-tie-960.webp',
      srcset: 'assets/brand/portrait-diploma-tie-640.webp 640w, assets/brand/portrait-diploma-tie-960.webp 960w',
      alt: 'Alex Tsvetanov in a white shirt and warm gold tie',
      caption: 'Senior C++ Systems Engineer',
      sub: 'Sofia · ISO WG21',
      cls: 'diploma-tie'
    },
    'diploma-open': {
      name: 'Open Collar (111117777)',
      src: 'assets/brand/portrait-diploma-open-960.webp',
      srcset: 'assets/brand/portrait-diploma-open-640.webp 640w, assets/brand/portrait-diploma-open-960.webp 960w',
      alt: 'Alex Tsvetanov in an open-collar dress shirt against a warm studio backdrop',
      caption: 'Senior C++ Systems Engineer',
      sub: 'Sofia · ISO WG21',
      cls: 'diploma-open'
    },
    'diploma-leather-open': {
      name: 'Leather + Open Collar (77777777777)',
      src: 'assets/brand/portrait-diploma-leather-open-960.webp',
      srcset: 'assets/brand/portrait-diploma-leather-open-640.webp 640w, assets/brand/portrait-diploma-leather-open-960.webp 960w',
      alt: 'Alex Tsvetanov in a black leather jacket and open-collar white shirt',
      caption: 'Senior C++ Systems Engineer',
      sub: 'Sofia · ISO WG21',
      cls: 'diploma-leather-open'
    },
    'studio-warm': {
      name: 'Warm Studio Portrait',
      src: 'assets/brand/portrait-studio-warm-960.webp',
      srcset: 'assets/brand/portrait-studio-warm-640.webp 640w, assets/brand/portrait-studio-warm-960.webp 960w',
      alt: 'Alex Tsvetanov in a patterned collared shirt',
      caption: 'Senior C++ Systems Engineer',
      sub: 'Sofia · ISO WG21',
      cls: 'studio-warm'
    },
    telecom: {
      name: 'TELECOM 2026 Portrait',
      src: 'assets/brand/portrait-telecom-960.webp',
      srcset: 'assets/brand/portrait-telecom-640.webp 640w, assets/brand/portrait-telecom-960.webp 960w',
      alt: 'Alex Tsvetanov presenting at IEEE TELECOM 2026 in Sofia',
      caption: 'IEEE TELECOM 2026 Speaker',
      sub: 'Sofia · ISO WG21',
      cls: 'telecom'
    }
  };

  // Dual geometries per Optic Rule #6 (Irradiation):
  // - light: standard optical stroke weight for dark ink on light surfaces
  // - dark: ~7% thinned strokes for light ink on dark surfaces
  const MARKS = {
    descent: {
      name: 'Optic Descent',
      light:
        '<path class="mark-base" d="M21 25.5L80 53.5L139 25.5V38L80 66L21 38Z"/>' +
        '<path class="mark-base" d="M33 53.5L80 76L127 53.5V66L80 88.5L33 66Z"/>' +
        '<path class="mark-base" d="M45 81.5L80 98.5L115 81.5V94L80 111L45 94Z"/>' +
        '<path class="mark-accent" d="M33 121.2H127V132H33Z"/>',
      dark:
        '<path class="mark-base" d="M21.8 25.9L80 53.4L138.2 25.9V37.4L80 64.9L21.8 37.4Z"/>' +
        '<path class="mark-base" d="M33.8 53.9L80 75.9L126.2 53.9V65.4L80 87.4L33.8 65.4Z"/>' +
        '<path class="mark-base" d="M45.8 81.9L80 98.4L114.2 81.9V93.4L80 109.9L45.8 93.4Z"/>' +
        '<path class="mark-accent" d="M33.6 122H126.4V132H33.6Z"/>'
    },
    wordmark: {
      name: 'Editorial AT.',
      light:
        '<path class="mark-base" fill-rule="evenodd" d="M39.5 25.5H53.2L80.2 132H64.6L58.6 105.4H34L28 132H12.8ZM46.35 48.2L36.8 93.4H55.9Z"/>' +
        '<path class="mark-base" d="M66.2 28H146V41.4H108.6V132H93.4V41.4H69.6Z"/>' +
        '<circle class="mark-accent" cx="132.5" cy="121.4" r="13"/>',
      dark:
        '<path class="mark-base" fill-rule="evenodd" d="M40.1 25.8H52.6L79.3 132H65L59 105H33.6L27.6 132H13.7ZM46.35 46.8L36.4 94H56.3Z"/>' +
        '<path class="mark-base" d="M66.9 28H145.6V40.3H107.9V132H94.1V40.3H70Z"/>' +
        '<circle class="mark-accent" cx="132.5" cy="121.6" r="12.1"/>'
    },
    bridge: {
      name: 'Bridge & Keystone',
      light:
        '<path class="mark-base" fill-rule="evenodd" d="M24 132V82C24 47.8 48.6 25 80 25C111.4 25 136 47.8 136 82V132H119.5V82C119.5 56.8 102.2 39.2 80 39.2C57.8 39.2 40.5 56.8 40.5 82V132Z"/>' +
        '<path class="mark-accent" d="M80 62.5L101.5 92.5L80 122.5L58.5 92.5Z"/>',
      dark:
        '<path class="mark-base" fill-rule="evenodd" d="M25.2 132V82C25.2 48.6 49.2 25.6 80 25.6C110.8 25.6 134.8 48.6 134.8 82V132H119.6V82C119.6 56.2 102.4 38.6 80 38.6C57.6 38.6 40.4 56.2 40.4 82V132Z"/>' +
        '<path class="mark-accent" d="M80 64.8L99.7 92.5L80 120.2L60.3 92.5Z"/>'
    },
    ats: {
      name: 'Optical ATs',
      light:
        '<path class="mark-base" fill-rule="evenodd" d="M33.5 25.5H46.5L71.5 132H56.6L50.8 105.6H28.4L22.6 132H8.2ZM40 48.2L30.8 94.2H48.6Z"/>' +
        '<path class="mark-accent" d="M59.2 28H146V40.6H95.5V132H81V40.6H62.2Z"/>' +
        '<path class="mark-accent" d="M146.5 82.6C145.6 72.2 138.2 66 126.4 66C114.2 66 105.8 73 105.8 83.6C105.8 93.4 112.4 98.8 123.4 101.6L128.4 102.9C134.8 104.5 137.4 107.2 137.4 111.8C137.4 117.6 132.4 121.6 125.2 121.6C117.4 121.6 112.8 117.8 111.8 110.8L99.4 112.8C101 126.8 110.6 134.5 125.4 134.5C140.4 134.5 150.4 126.4 150.4 113.8C150.4 102.8 144 96.4 131.8 93.4L126.8 92.1C121 90.6 118.4 88.2 118.4 84.2C118.4 79.4 122 76.4 127.6 76.4C133.2 76.4 136.4 79.4 137.2 84.6Z"/>',
      dark:
        '<path class="mark-base" fill-rule="evenodd" d="M34.1 25.8H45.9L70.6 132H57L51.2 105.2H28L22.2 132H9.1ZM40 46.8L30.4 94.8H49Z"/>' +
        '<path class="mark-accent" d="M59.8 28H145.6V39.6H94.8V132H81.6V39.6H62.6Z"/>' +
        '<path class="mark-accent" d="M146.1 82.8C145.2 72.8 138 66.3 126.6 66.3C114.8 66.3 106.6 73.2 106.6 83.4C106.6 92.8 113 98 123.6 100.8L128.6 102.1C135.2 103.8 138 106.6 138 111.6C138 118 132.8 122.2 125.4 122.2C117.2 122.2 112.4 118.2 111.4 111L100.2 112.8C101.8 126.2 111.1 134.2 125.6 134.2C140 134.2 149.6 126.2 149.6 114C149.6 103.4 143.4 97.2 131.6 94.2L126.6 92.9C120.6 91.4 117.8 88.8 117.8 84.4C117.8 79.2 121.6 75.8 127.6 75.8C133.4 75.8 136.6 79 137.4 84.4Z"/>'
    },
    ac: {
      name: 'Optical АЦ',
      light:
        '<path class="mark-base" fill-rule="evenodd" d="M37.5 25.5H50.8L77 132H62L56 105.6H32.2L26.2 132H11.4ZM44.15 48.2L34.8 94.2H53.5Z"/>' +
        '<path class="mark-accent" d="M85.5 28H100V119.4H123.5V28H138V119.4H148.5V144.5H135V132H85.5Z"/>',
      dark:
        '<path class="mark-base" fill-rule="evenodd" d="M38.1 25.8H50.2L76.1 132H62.4L56.4 105.2H31.8L25.8 132H12.3ZM44.15 46.8L34.4 94.8H53.9Z"/>' +
        '<path class="mark-accent" d="M86.2 28H99.4V120.4H124.2V28H137.4V120.4H148V144.1H135.7V132H86.2Z"/>'
    }
  };

  const OPTIC_GUIDES_SVG =
    '<g class="optic-guides" aria-hidden="true">' +
      '<line x1="2" y1="28" x2="158" y2="28" stroke="#135E63" stroke-opacity="0.72" stroke-dasharray="3 3" stroke-width="1.2"/>' +
      '<line x1="2" y1="132" x2="158" y2="132" stroke="#135E63" stroke-opacity="0.72" stroke-dasharray="3 3" stroke-width="1.2"/>' +
      '<line x1="2" y1="25.5" x2="158" y2="25.5" stroke="#C85A32" stroke-opacity="0.68" stroke-width="0.8"/>' +
      '<line x1="2" y1="134.5" x2="158" y2="134.5" stroke="#C85A32" stroke-opacity="0.68" stroke-width="0.8"/>' +
      '<line x1="80" y1="4" x2="80" y2="156" stroke="#C85A32" stroke-opacity="0.4" stroke-dasharray="2 3" stroke-width="1"/>' +
      '<line x1="4" y1="80" x2="156" y2="80" stroke="#C85A32" stroke-opacity="0.4" stroke-dasharray="2 3" stroke-width="1"/>' +
    '</g>';

  const DEFAULT_STATE = {
    palette: 'warm-earth',
    theme: 'light',
    mark: 'descent',
    motion: 'calm',
    portrait: 'diploma-leather-tie'
  };

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(window.location.search);
  const isReviewMode = params.get('review') === '1' || params.get('review') === 'true';

  // Apple WWDC 2018 Interruptible Spring Engine (dampingRatio + response, velocity-preserving)
  function createSpring({ value = 0, dampingRatio = 1.0, response = 0.34, precision = 0.05, onUpdate, onRest }) {
    let x = value;
    let target = value;
    let v = 0;
    let raf = null;
    let lastTime = 0;

    function tick(now) {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const omega = (2 * Math.PI) / response;
      const stiffness = omega * omega;
      const damping = 2 * dampingRatio * omega;
      // Semi-implicit Euler sub-stepped twice for crisp stability
      const subDt = dt * 0.5;
      for (let i = 0; i < 2; i++) {
        const force = -stiffness * (x - target) - damping * v;
        v += force * subDt;
        x += v * subDt;
      }
      if (Math.abs(target - x) < precision && Math.abs(v) < precision * 4) {
        x = target;
        v = 0;
        raf = null;
        if (onUpdate) onUpdate(x);
        if (onRest) onRest(x);
        return;
      }
      if (onUpdate) onUpdate(x);
      raf = requestAnimationFrame(tick);
    }

    return {
      setTarget(nextTarget, instant) {
        target = nextTarget;
        if (instant || reducedMotion || document.documentElement.dataset.motion === 'minimal') {
          if (raf) cancelAnimationFrame(raf);
          raf = null;
          x = target;
          v = 0;
          if (onUpdate) onUpdate(x);
          if (onRest) onRest(x);
          return;
        }
        if (!raf) {
          lastTime = performance.now();
          raf = requestAnimationFrame(tick);
        }
      },
      getValue: () => x
    };
  }

  function loadState() {
    let base = { ...DEFAULT_STATE };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        base = {
          palette: PALETTES[parsed.palette] ? parsed.palette : base.palette,
          theme: parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : base.theme,
          mark: MARKS[parsed.mark] ? parsed.mark : base.mark,
          motion: MOTIONS[parsed.motion] ? parsed.motion : base.motion,
          portrait: PORTRAITS[parsed.portrait] ? parsed.portrait : base.portrait
        };
      }
    } catch {
      // ignore storage errors
    }
    const qp = params.get('palette');
    const qt = params.get('theme');
    const qm = params.get('mark');
    const qmo = params.get('motion');
    const qpo = params.get('portrait');
    if (qp && PALETTES[qp]) base.palette = qp;
    if (qt === 'light' || qt === 'dark') base.theme = qt;
    if (qm && MARKS[qm]) base.mark = qm;
    if (qmo && MOTIONS[qmo]) base.motion = qmo;
    if (qpo && PORTRAITS[qpo]) base.portrait = qpo;
    return base;
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }

  function updateFavicon(state) {
    const style = getComputedStyle(document.documentElement);
    const bg = style.getPropertyValue('--bg').trim() || '#FAF7F2';
    const base = style.getPropertyValue('--mark-base').trim() || '#1E1B18';
    const accent = style.getPropertyValue('--mark-accent').trim() || '#C85A32';
    const geom = MARKS[state.mark][state.theme === 'dark' ? 'dark' : 'light']
      .replace(/class="mark-base"/g, `fill="${base}"`)
      .replace(/class="mark-accent"/g, `fill="${accent}"`);
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">` +
      `<rect width="160" height="160" rx="34" fill="${bg}"/>` +
      `<g transform="translate(18 18) scale(0.775)">${geom}</g>` +
      `</svg>`;
    const link = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
    if (link) {
      link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
  }

  function applyState(state) {
    const root = document.documentElement;
    root.dataset.palette = state.palette;
    root.dataset.theme = state.theme;
    root.dataset.motion = reducedMotion ? 'minimal' : state.motion;

    document.querySelectorAll('svg[data-brand-mark]').forEach((svg) => {
      const override = svg.dataset.brandMark;
      const key = override && override !== 'live' && MARKS[override] ? override : state.mark;
      const surfaceOverride = svg.dataset.markSurface;
      const surface = surfaceOverride === 'dark' || surfaceOverride === 'light' ? surfaceOverride : state.theme;
      const includeGuides = svg.dataset.opticGuides === 'true';
      svg.innerHTML = MARKS[key][surface] + (includeGuides ? OPTIC_GUIDES_SVG : '');
    });

    const portraitFrame = document.getElementById('hero-portrait-frame');
    const portraitImg = document.getElementById('hero-portrait-img');
    const portraitCap = document.getElementById('hero-portrait-caption');
    const portraitSub = document.getElementById('hero-portrait-sub');
    const p = PORTRAITS[state.portrait];
    if (portraitFrame && portraitImg && p) {
      portraitFrame.classList.toggle('telecom', state.portrait === 'telecom');
      portraitImg.src = p.src;
      portraitImg.srcset = p.srcset;
      portraitImg.alt = p.alt;
      if (portraitCap) portraitCap.textContent = p.caption;
      if (portraitSub) portraitSub.textContent = p.sub;
    }

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const isDark = state.theme === 'dark';
      btn.textContent = isDark ? 'Light' : 'Dark';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to warm dark mode');
    });

    const syncPressed = (selector, prop, val) => {
      document.querySelectorAll(selector).forEach((btn) => {
        const active = btn.dataset[prop] === val;
        btn.setAttribute('aria-pressed', String(active));
        const card = btn.closest('.specimen-card');
        if (card) card.classList.toggle('is-selected', active);
      });
    };
    syncPressed('[data-set-palette]', 'setPalette', state.palette);
    syncPressed('[data-set-mark]', 'setMark', state.mark);
    syncPressed('[data-set-motion]', 'setMotion', state.motion);
    syncPressed('[data-set-portrait]', 'setPortrait', state.portrait);

    const summary = document.getElementById('lab-current-summary');
    if (summary) {
      summary.textContent =
        `Active: ${PALETTES[state.palette].name} (${state.theme}) · Logo: ${MARKS[state.mark].name} · Motion: ${MOTIONS[state.motion].name} · Portrait: ${PORTRAITS[state.portrait].name}`;
    }

    requestAnimationFrame(() => updateFavicon(state));
  }

  let state = loadState();
  applyState(state);

  function initScrollChromeAndProgress() {
    const bar = document.getElementById('reading-progress-bar');
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      document.body.classList.toggle('is-scrolled', y > 8);
      if (bar && !reducedMotion) {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  function initScrollReveal() {
    const items = [...document.querySelectorAll('[data-reveal]')];
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const revealVisible = () => {
      const vh = window.innerHeight || 900;
      items.forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 60) {
          el.classList.add('is-visible');
        }
      });
    };
    document.documentElement.classList.add('has-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 40px 0px' }
    );
    items.forEach((el) => io.observe(el));
    revealVisible();
    window.addEventListener('hashchange', () => setTimeout(revealVisible, 60), { passive: true });
    window.addEventListener('scroll', revealVisible, { passive: true });
  }

  function initCountUp() {
    const els = document.querySelectorAll('[data-count-to]');
    if (!els.length || reducedMotion || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          io.unobserve(el);
          if (document.documentElement.dataset.motion !== 'expressive') return;
          const target = parseInt(el.dataset.countTo, 10);
          const suffix = el.dataset.countSuffix || '';
          if (!Number.isFinite(target)) return;
          const start = performance.now();
          const duration = 680;
          const step = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased) + suffix;
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = target + suffix;
          };
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.35 }
    );
    els.forEach((el) => io.observe(el));
  }

  // Interruptible Apple-style critically-damped segmented filter pill (damping 1.0, response 0.32s)
  function initSpringSegmentedLens() {
    const bar = document.querySelector('.lens-bar');
    const thumb = bar?.querySelector('.lens-thumb');
    const buttons = bar ? [...bar.querySelectorAll('[data-lens]')] : [];
    const cards = [...document.querySelectorAll('.project-card[data-tags]')];
    if (!bar || !thumb || !buttons.length || !cards.length) return;

    let currentX = 0;
    let currentW = 0;
    const renderThumb = () => {
      thumb.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
      thumb.style.width = `${currentW.toFixed(2)}px`;
    };

    const springX = createSpring({
      dampingRatio: 1.0,
      response: 0.32,
      precision: 0.1,
      onUpdate: (v) => {
        currentX = v;
        renderThumb();
      }
    });
    const springW = createSpring({
      dampingRatio: 1.0,
      response: 0.32,
      precision: 0.1,
      onUpdate: (v) => {
        currentW = v;
        renderThumb();
      }
    });

    const moveTo = (btn, instant) => {
      const barRect = bar.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      // Hide floating pill cleanly if segmented buttons wrapped across multiple rows on tiny viewports
      const wrapped = buttons.some((b) => Math.abs(b.getBoundingClientRect().top - btnRect.top) > 6);
      if (wrapped) {
        thumb.style.opacity = '0';
        return;
      }
      thumb.style.opacity = '1';
      springX.setTarget(btnRect.left - barRect.left, instant);
      springW.setTarget(btnRect.width, instant);
    };

    let activeBtn = buttons.find((b) => b.getAttribute('aria-pressed') === 'true') || buttons[0];
    requestAnimationFrame(() => moveTo(activeBtn, true));

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBtn = btn;
        const lens = btn.dataset.lens;
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        moveTo(btn, false);
        cards.forEach((card) => {
          const tags = (card.dataset.tags || '').split(' ');
          const match = lens === 'all' || tags.includes(lens);
          card.classList.toggle('is-dimmed', !match);
        });
      });
    });

    window.addEventListener('resize', () => moveTo(activeBtn, true), { passive: true });
  }

  // Interruptible 2D spring tilt on Hero Portrait Card in Expressive mode (independent X & Y springs per Apple §3)
  function initPortraitSpring() {
    const card = document.querySelector('.portrait-card');
    if (!card || reducedMotion || !window.matchMedia('(pointer: fine)').matches) return;
    let rx = 0;
    let ry = 0;
    const render = () => {
      if (Math.abs(rx) < 0.01 && Math.abs(ry) < 0.01) {
        card.style.transform = '';
      } else {
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) translate3d(0, -2px, 0)`;
      }
    };
    const springRx = createSpring({ dampingRatio: 0.92, response: 0.36, precision: 0.01, onUpdate: (v) => { rx = v; render(); } });
    const springRy = createSpring({ dampingRatio: 0.92, response: 0.36, precision: 0.01, onUpdate: (v) => { ry = v; render(); } });

    card.addEventListener('pointermove', (e) => {
      if (document.documentElement.dataset.motion !== 'expressive') return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      springRx.setTarget(-ny * 4.5, false);
      springRy.setTarget(nx * 5.0, false);
    });
    card.addEventListener('pointerleave', () => {
      springRx.setTarget(0, false);
      springRy.setTarget(0, false);
    });
  }

  // Smooth spring-driven expandable disclosures (interruptible open/close)
  function initSpringDetails() {
    document.querySelectorAll('details.expand-block').forEach((details) => {
      const summary = details.querySelector(':scope > summary');
      const body = details.querySelector(':scope > :not(summary)');
      if (!summary || !body) return;

      const wrapper = document.createElement('div');
      wrapper.className = 'expand-content';
      body.parentNode.insertBefore(wrapper, body);
      wrapper.appendChild(body);

      let isClosing = false;
      const heightSpring = createSpring({
        value: details.open ? body.scrollHeight : 0,
        dampingRatio: 1.0,
        response: 0.36,
        precision: 0.5,
        onUpdate: (h) => {
          wrapper.style.height = `${Math.max(0, h).toFixed(1)}px`;
          const full = Math.max(1, body.scrollHeight);
          wrapper.style.opacity = Math.min(1, Math.max(0, h / full)).toFixed(3);
        },
        onRest: (h) => {
          if (isClosing && h <= 0.5) {
            details.open = false;
            isClosing = false;
            wrapper.style.height = '';
            wrapper.style.opacity = '';
          } else if (!isClosing) {
            wrapper.style.height = '';
            wrapper.style.opacity = '';
          }
        }
      });

      summary.addEventListener('click', (e) => {
        if (reducedMotion || document.documentElement.dataset.motion === 'minimal') return;
        e.preventDefault();
        if (!details.open || isClosing) {
          isClosing = false;
          if (!details.open) {
            details.open = true;
            wrapper.style.height = '0px';
            wrapper.style.opacity = '0';
          }
          heightSpring.setTarget(body.scrollHeight, false);
        } else {
          isClosing = true;
          wrapper.style.height = `${body.scrollHeight}px`;
          heightSpring.setTarget(0, false);
        }
      });
    });
  }

  function initCodeBuildStages() {
    const stages = Array.from(document.querySelectorAll('[data-build-stage]'));
    if (!stages.length) return;

    const prepared = stages.map((stage) => {
      const pre = stage.querySelector('.code-snippet');
      const statusText = stage.querySelector('.code-status-text');
      const replayBtn = stage.querySelector('[data-build-replay]');
      if (!pre || !statusText) return null;

      const rawLines = pre.innerHTML.split('\n');
      pre.innerHTML = rawLines
        .map((line) => `<span class="code-line">${line || ' '}</span>`)
        .join('');

      const lines = Array.from(pre.querySelectorAll('.code-line'));
      const entry = {
        stage,
        lines,
        statusText,
        replayBtn,
        phase1: stage.dataset.buildPhase1 || 'compiling…',
        phase2: stage.dataset.buildPhase2 || 'verifying…',
        done: stage.dataset.buildDone || statusText.textContent,
        timers: []
      };

      if (replayBtn) {
        replayBtn.addEventListener('click', () => runStage(entry, 0, true));
      }

      return entry;
    }).filter(Boolean);

    function clearTimers(entry) {
      entry.timers.forEach((id) => clearTimeout(id));
      entry.timers.length = 0;
    }

    function runStage(entry, delayMs, manual) {
      const isMinimal = reducedMotion || document.documentElement.dataset.motion === 'minimal';
      clearTimers(entry);

      if (isMinimal) {
        if (!manual) return;
        entry.stage.classList.add('is-building');
        entry.statusText.textContent = entry.phase1;
        entry.timers.push(setTimeout(() => {
          entry.stage.classList.remove('is-building');
          entry.stage.classList.add('is-done');
          entry.statusText.textContent = entry.done;
        }, 260));
        return;
      }

      const stepMs = document.documentElement.dataset.motion === 'expressive' ? 135 : 115;
      const start = () => {
        entry.stage.classList.remove('is-done');
        entry.stage.classList.add('is-building');
        entry.stage.style.setProperty('--build-progress', '0.06');
        entry.statusText.textContent = entry.phase1;

        entry.lines.forEach((line) => {
          line.classList.remove('is-active');
          line.classList.add('is-pending');
        });

        const mid = Math.max(1, Math.floor(entry.lines.length / 2));
        entry.lines.forEach((line, idx) => {
          entry.timers.push(setTimeout(() => {
            if (idx > 0) entry.lines[idx - 1].classList.remove('is-active');
            line.classList.remove('is-pending');
            line.classList.add('is-active');
            const progress = ((idx + 1) / (entry.lines.length + 1)).toFixed(3);
            entry.stage.style.setProperty('--build-progress', progress);
            if (idx === mid) {
              entry.statusText.textContent = entry.phase2;
            }
          }, idx * stepMs + 80));
        });

        entry.timers.push(setTimeout(() => {
          entry.lines.forEach((line) => line.classList.remove('is-pending', 'is-active'));
          entry.stage.style.setProperty('--build-progress', '1');
          entry.stage.classList.remove('is-building');
          entry.stage.classList.add('is-done');
          entry.statusText.textContent = entry.done;
        }, entry.lines.length * stepMs + 280));
      };

      if (delayMs > 0) {
        entry.timers.push(setTimeout(start, delayMs));
      } else {
        start();
      }
    }

    if (reducedMotion || document.documentElement.dataset.motion === 'minimal') return;
    if (!('IntersectionObserver' in window)) return;

    const entryByStage = new Map(prepared.map((e) => [e.stage, e]));
    const io = new IntersectionObserver(
      (entries) => {
        const newlyVisible = entries
          .filter((e) => e.isIntersecting)
          .map((e) => entryByStage.get(e.target))
          .filter(Boolean);

        newlyVisible.forEach((entry, idx) => {
          io.unobserve(entry.stage);
          runStage(entry, 220 + idx * 260, false);
        });
      },
      { threshold: 0.7, rootMargin: '0px 0px -18% 0px' }
    );
    prepared.forEach((entry) => io.observe(entry.stage));
  }

  function initCopyEmail() {
    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const email = btn.dataset.copyEmail;
        const orig = btn.textContent;
        try {
          await navigator.clipboard.writeText(email);
          btn.textContent = 'Copied';
          setTimeout(() => {
            btn.textContent = orig;
          }, 1800);
        } catch {
          window.prompt('Copy email address:', email);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyState(state);
    initScrollChromeAndProgress();
    initScrollReveal();
    initCountUp();
    initSpringSegmentedLens();
    initCodeBuildStages();
    initPortraitSpring();
    initSpringDetails();
    initCopyEmail();

    const reviewDock = document.getElementById('review-dock');
    if (reviewDock && isReviewMode) {
      reviewDock.hidden = false;
      document.body.classList.add('review-dock-open');
    }

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state = { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
        saveState(state);
        applyState(state);
      });
    });

    const bindSetter = (selector, prop, key) => {
      document.querySelectorAll(selector).forEach((btn) => {
        btn.addEventListener('click', () => {
          state = { ...state, [key]: btn.dataset[prop] };
          saveState(state);
          applyState(state);
        });
      });
    };
    bindSetter('[data-set-palette]', 'setPalette', 'palette');
    bindSetter('[data-set-mark]', 'setMark', 'mark');
    bindSetter('[data-set-motion]', 'setMotion', 'motion');
    bindSetter('[data-set-portrait]', 'setPortrait', 'portrait');

    const opticToggle = document.getElementById('optic-guides-toggle');
    if (opticToggle) {
      opticToggle.addEventListener('click', () => {
        const active = document.body.classList.toggle('show-optic-guides');
        opticToggle.setAttribute('aria-pressed', String(active));
        opticToggle.textContent = active ? 'Hide Optic Alignment Guides' : 'Show Optic Alignment Guides';
      });
    }

    document.querySelectorAll('[data-copy-picks]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text =
          `My final brand picks: Palette=${PALETTES[state.palette].name} (${state.palette}, default ${state.theme}), ` +
          `Logo=${MARKS[state.mark].name} (${state.mark}), ` +
          `Motion=${MOTIONS[state.motion].name} (${state.motion}), ` +
          `Portrait=${PORTRAITS[state.portrait].name} (${state.portrait}).`;
        const orig = btn.textContent;
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = 'Copied picks';
          setTimeout(() => {
            btn.textContent = orig;
          }, 1800);
        } catch {
          window.prompt('Copy your brand picks:', text);
        }
      });
    });

    const collapseBtn = document.getElementById('review-collapse-btn');
    if (reviewDock && collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        const collapsed = reviewDock.classList.toggle('is-collapsed');
        document.body.classList.toggle('review-dock-open', !collapsed);
        collapseBtn.textContent = collapsed ? 'Review Switcher' : 'Hide';
      });
    }

    const nav = document.getElementById('site-nav');
    if (nav) {
      nav.addEventListener('click', (e) => {
        if (e.target.closest('a') && nav.matches(':popover-open')) {
          nav.hidePopover();
        }
      });
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = loadState();
      applyState(state);
    }
  });
})();
