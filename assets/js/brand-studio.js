/*
  Interactive Brand Review Studio
  Synchronizes palette, dark/light theme, logo mark, tagline, and portrait
  across index.html and brand-lab.html via localStorage.
*/
(function () {
  const STORAGE_KEY = 'at_brand_studio_v1';

  const PALETTES = {
    emerald: {
      name: 'Obsidian + Emerald',
      type: '2-color',
      summary: 'Carbon neutrals + calibrated emerald. Bridges kernel/terminal authority and vitality without noise.'
    },
    'dual-earth': {
      name: 'Slate Pine + Sage + Copper',
      type: '3-color',
      summary: 'Warm stone-pine neutrals separating Computer World (sage) from Real World & CTA (terracotta copper).'
    },
    brass: {
      name: 'Carbon + Brushed Brass',
      type: '2-color',
      summary: 'Architectural luxury (Leica / watchmaking). Projects Principal/Staff maturity and consultancy authority.'
    },
    vermilion: {
      name: 'Graphite + Swiss Vermilion',
      type: '2-color',
      summary: 'Dieter Rams / Braun precision red. High-intensity rigor, unmistakable energy, zero corporate cliché.'
    },
    monolith: {
      name: 'Architectural Monochrome',
      type: '1-color',
      summary: 'Pure ink, carbon, and paper. Zero chromatic distraction; lets code, talks, and portrait dominate.'
    }
  };

  const MARKS = {
    ats: {
      name: 'Bespoke ATs',
      label: 'Unified architectural ATs monogram with shared 1:4 bevel and crossbar axis',
      svgInner:
        '<path class="mark-base" fill-rule="evenodd" d="M37 26H50L77 134H62L55 107H32L25 134H10ZM43.5 52L34 95H53Z"/>' +
        '<path class="mark-accent" d="M63 26H150V42H104V134H89V42H67Z"/>' +
        '<path class="mark-accent" d="M150 68V80H126V95H140Q150 95 150 105V124Q150 134 140 134H114V122H138V107H124Q114 107 114 97V78Q114 68 124 68Z"/>'
    },
    apex: {
      name: 'Apex A + Notch',
      label: 'Architectural A with downward kernel chevron',
      svgInner:
        '<path class="mark-base" d="M71 18H89L144 142H122L80 46L38 142H16Z"/>' +
        '<path class="mark-accent" d="M55 101L80 120L105 101V118L80 137L55 118Z"/>'
    },
    brackets: {
      name: 'Dual Spine <|>',
      label: 'Two worlds united by one spine, framed as C++ template brackets',
      svgInner:
        '<path class="mark-base" d="M58 32L28 80L58 128H40L12 80L40 32Z"/>' +
        '<path class="mark-accent" d="M72 24H88V136H72Z"/>' +
        '<path class="mark-base" d="M102 32L132 80L102 128H120L148 80L120 32Z"/>'
    },
    descent: {
      name: 'Descent v2',
      label: 'Three precision chevrons stepping down to the metal baseline',
      svgInner:
        '<path class="mark-base" d="M22 22L80 51L138 22V35L80 64L22 35Z"/>' +
        '<path class="mark-base" d="M34 55L80 78L126 55V68L80 91L34 68Z"/>' +
        '<path class="mark-base" d="M46 88L80 105L114 88V101L80 118L46 101Z"/>' +
        '<path class="mark-accent" d="M26 130H134V141H26Z"/>'
    },
    strata: {
      name: 'Kernel Strata',
      label: 'Stepped call-stack layers grounded on a base rail and active pointer',
      svgInner:
        '<path class="mark-base" d="M20 26H140V42H20Z"/>' +
        '<path class="mark-base" d="M20 56H116V72H20Z"/>' +
        '<path class="mark-base" d="M20 86H92V102H20Z"/>' +
        '<path class="mark-base" d="M20 118H108V134H20Z"/>' +
        '<path class="mark-accent" d="M120 118H140V134H120Z"/>'
    },
    ac: {
      name: 'Cyrillic АЦ',
      label: 'Interlocking Cyrillic initials А and Ц',
      svgInner:
        '<path class="mark-base" d="M14 126L68 24L107 95H92L68 52L47 88H60L53 101H40L28 126Z"/>' +
        '<path class="mark-accent" d="M64 101L71 88V107Q71 115 86 115H120V64H134V115H147V139H134V128H84Q64 128 64 108Z"/>'
    }
  };

  const TAGLINES = {
    'all-the-way-down': {
      name: 'All the way down.',
      line1: 'All the way',
      line2: 'down.',
      sub: 'Same engineering rigor from kernel I/O and ISO C++ standardization to how I train, think, and work.'
    },
    'no-black-boxes': {
      name: 'No black boxes.',
      line1: 'No black',
      line2: 'boxes.',
      sub: 'Understand the machine at the syscall layer, and manage your own focus, health, and craft with the same honesty.'
    },
    'one-discipline': {
      name: 'One discipline. Every system.',
      line1: 'One discipline.',
      line2: 'Every system.',
      sub: 'Production C++ systems, ISO WG21 standards work, and first-principles habits that hold up under load.'
    },
    'fundamentals-first': {
      name: 'Fundamentals, not shortcuts.',
      line1: 'Fundamentals,',
      line2: 'not shortcuts.',
      sub: 'Low-level C++ architecture, peer-reviewed research, and steady physical discipline built over years.'
    },
    'beneath-abstraction': {
      name: 'Go beneath the abstraction.',
      line1: 'Go beneath',
      line2: 'the abstraction.',
      sub: 'From IOCP, io_uring, and compile-time C++ to how attention, recovery, and consistent work compound.'
    },
    'master-both': {
      name: 'Master yourself. Master the system.',
      line1: 'Master yourself.',
      line2: 'Master the system.',
      sub: 'C++ systems engineering, ISO standardization, and the discipline behind both the software and the person.'
    }
  };

  const PORTRAITS = {
    studio: {
      name: 'Studio portrait (CV)',
      src: 'assets/brand/portrait-studio-960.webp',
      srcset: 'assets/brand/portrait-studio-640.webp 640w, assets/brand/portrait-studio-960.webp 960w',
      alt: 'Alex Tsvetanov, portrait in a collared shirt',
      cls: 'studio'
    },
    outdoor: {
      name: 'Outdoor leather jacket',
      src: 'assets/brand/portrait.webp',
      srcset: 'assets/brand/portrait-640.webp 640w, assets/brand/portrait.webp 960w',
      alt: 'Alex Tsvetanov outdoors in a black leather jacket',
      cls: 'outdoor'
    },
    'mark-only': {
      name: 'Mark only (architectural)',
      src: '',
      srcset: '',
      alt: '',
      cls: 'mark-only'
    }
  };

  const DEFAULT_STATE = {
    palette: 'dual-earth',
    theme: window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark',
    mark: 'apex',
    tagline: 'one-discipline',
    portrait: 'studio'
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw);
      return {
        palette: PALETTES[parsed.palette] ? parsed.palette : DEFAULT_STATE.palette,
        theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : DEFAULT_STATE.theme,
        mark: MARKS[parsed.mark] ? parsed.mark : DEFAULT_STATE.mark,
        tagline: TAGLINES[parsed.tagline] ? parsed.tagline : DEFAULT_STATE.tagline,
        portrait: PORTRAITS[parsed.portrait] ? parsed.portrait : DEFAULT_STATE.portrait
      };
    } catch {
      return { ...DEFAULT_STATE };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }

  function updateFavicon(markKey) {
    const style = getComputedStyle(document.documentElement);
    const bg = style.getPropertyValue('--bg').trim() || '#0A0B0D';
    const base = style.getPropertyValue('--mark-base').trim() || '#F2F3F0';
    const accent = style.getPropertyValue('--mark-accent').trim() || '#1CC978';
    const inner = MARKS[markKey].svgInner
      .replace(/class="mark-base"/g, `fill="${base}"`)
      .replace(/class="mark-accent"/g, `fill="${accent}"`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="28" fill="${bg}"/><g transform="translate(16 16) scale(0.8)">${inner}</g></svg>`;
    const link = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
    if (link) {
      link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
  }

  function applyState(state) {
    const root = document.documentElement;
    root.dataset.palette = state.palette;
    root.dataset.theme = state.theme;

    // Update all brand marks
    document.querySelectorAll('svg[data-brand-mark]').forEach((svg) => {
      const override = svg.dataset.brandMark;
      const key = override && override !== 'live' && MARKS[override] ? override : state.mark;
      svg.innerHTML = MARKS[key].svgInner;
    });

    // Update tagline
    const t = TAGLINES[state.tagline];
    const line1 = document.getElementById('hero-line-1');
    const line2 = document.getElementById('hero-line-2');
    const sub = document.getElementById('hero-sub');
    if (line1) line1.textContent = t.line1;
    if (line2) line2.textContent = t.line2;
    if (sub) sub.textContent = t.sub;

    // Update portrait
    const heroVisual = document.getElementById('hero-visual');
    const portraitFrame = document.getElementById('hero-portrait-frame');
    const portraitImg = document.getElementById('hero-portrait-img');
    const p = PORTRAITS[state.portrait];
    if (heroVisual && portraitFrame && portraitImg) {
      if (state.portrait === 'mark-only') {
        heroVisual.classList.add('mark-only-mode');
      } else {
        heroVisual.classList.remove('mark-only-mode');
        portraitFrame.classList.toggle('outdoor', state.portrait === 'outdoor');
        portraitImg.src = p.src;
        portraitImg.srcset = p.srcset;
        portraitImg.alt = p.alt;
      }
    }

    // Update header theme toggle label
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.textContent = state.theme === 'dark' ? 'Light mode' : 'Dark mode';
      btn.setAttribute('aria-pressed', state.theme === 'light' ? 'true' : 'false');
    });

    // Update studio controls active states
    document.querySelectorAll('[data-set-palette]').forEach((btn) => {
      const active = btn.dataset.setPalette === state.palette;
      btn.setAttribute('aria-pressed', String(active));
      const card = btn.closest('.specimen-card');
      if (card) card.classList.toggle('is-selected', active);
    });
    document.querySelectorAll('[data-set-mark]').forEach((btn) => {
      const active = btn.dataset.setMark === state.mark;
      btn.setAttribute('aria-pressed', String(active));
      const card = btn.closest('.specimen-card');
      if (card) card.classList.toggle('is-selected', active);
    });
    document.querySelectorAll('[data-set-tagline]').forEach((btn) => {
      const active = btn.dataset.setTagline === state.tagline;
      btn.setAttribute('aria-pressed', String(active));
      const card = btn.closest('.specimen-card');
      if (card) card.classList.toggle('is-selected', active);
    });
    document.querySelectorAll('[data-set-portrait]').forEach((btn) => {
      const active = btn.dataset.setPortrait === state.portrait;
      btn.setAttribute('aria-pressed', String(active));
      const card = btn.closest('.specimen-card');
      if (card) card.classList.toggle('is-selected', active);
    });

    const tagSelect = document.getElementById('studio-tagline-select');
    if (tagSelect) tagSelect.value = state.tagline;
    const portSelect = document.getElementById('studio-portrait-select');
    if (portSelect) portSelect.value = state.portrait;

    const currentSummary = document.getElementById('lab-current-summary');
    if (currentSummary) {
      currentSummary.textContent =
        `Active: ${PALETTES[state.palette].name} (${state.theme}) | Mark: ${MARKS[state.mark].name} | Tagline: "${TAGLINES[state.tagline].name}" | Hero: ${PORTRAITS[state.portrait].name}`;
    }

    requestAnimationFrame(() => updateFavicon(state.mark));
  }

  let state = loadState();
  applyState(state);

  document.addEventListener('DOMContentLoaded', () => {
    applyState(state);

    // Theme toggles
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state = { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
        saveState(state);
        applyState(state);
      });
    });

    // Palette buttons
    document.querySelectorAll('[data-set-palette]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state = { ...state, palette: btn.dataset.setPalette };
        saveState(state);
        applyState(state);
      });
    });

    // Mark buttons
    document.querySelectorAll('[data-set-mark]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state = { ...state, mark: btn.dataset.setMark };
        saveState(state);
        applyState(state);
      });
    });

    // Tagline buttons & select
    document.querySelectorAll('[data-set-tagline]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state = { ...state, tagline: btn.dataset.setTagline };
        saveState(state);
        applyState(state);
      });
    });
    const tagSelect = document.getElementById('studio-tagline-select');
    if (tagSelect) {
      tagSelect.addEventListener('change', (e) => {
        state = { ...state, tagline: e.target.value };
        saveState(state);
        applyState(state);
      });
    }

    // Portrait buttons & select
    document.querySelectorAll('[data-set-portrait]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state = { ...state, portrait: btn.dataset.setPortrait };
        saveState(state);
        applyState(state);
      });
    });
    const portSelect = document.getElementById('studio-portrait-select');
    if (portSelect) {
      portSelect.addEventListener('change', (e) => {
        state = { ...state, portrait: e.target.value };
        saveState(state);
        applyState(state);
      });
    }

    // Copy picks button
    document.querySelectorAll('[data-copy-picks]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const text =
          `My brand picks: Palette=${PALETTES[state.palette].name} (${state.palette}, default ${state.theme}), ` +
          `Mark=${MARKS[state.mark].name} (${state.mark}), ` +
          `Tagline="${TAGLINES[state.tagline].name}" (${state.tagline}), ` +
          `Hero=${PORTRAITS[state.portrait].name} (${state.portrait}).`;
        try {
          await navigator.clipboard.writeText(text);
          const orig = btn.textContent;
          btn.textContent = 'Copied picks';
          setTimeout(() => (btn.textContent = orig), 1800);
        } catch {
          window.prompt('Copy your brand picks:', text);
        }
      });
    });

    // Collapse studio dock
    const dock = document.getElementById('studio-dock');
    const toggleBtn = document.getElementById('studio-collapse-btn');
    if (dock && toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = dock.classList.toggle('is-collapsed');
        document.body.classList.toggle('studio-collapsed', collapsed);
        toggleBtn.textContent = collapsed ? 'Brand Studio' : 'Hide';
      });
    }

    // Mobile popover nav close on click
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
