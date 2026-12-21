/**
 * SHU.HA.RI ARCHITECTURE STUDIO
 * Universal Device Intelligence & Interactive Engine
 * Supporting Android, iOS, macOS, Windows, Linux across all browsers
 */

document.addEventListener('DOMContentLoaded', () => {
  const inits = [
    initDeviceIntelligence,
    initThemeToggle,
    initHeaderScroll,
    initPhilosophySwitcher,
    initPortfolioFilters,
    initProjectModal,
    initMaterialityArchive,
    initCommissionForm,
    initMobileNav,
    initSmoothScroll,
    initContractJourney
  ];
  inits.forEach(fn => {
    try {
      fn();
    } catch (e) {
      console.warn(`[shu.ha.ri] Module ${fn.name} notice:`, e);
    }
  });
  console.log('shu.ha.ri architecture studio engine loaded successfully.');
});

/* --------------------------------------------------------------------------
   1. UNIVERSAL DEVICE & VIEWPORT INTELLIGENCE
   Detects OS (iOS, Android, macOS, Windows, Linux), Browser, Device Category,
   Touch capabilities, and manages dynamic viewport units (--vh).
   -------------------------------------------------------------------------- */
function initDeviceIntelligence() {
  const root = document.documentElement;

  function detectOS() {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';

    if (/iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      return 'ios';
    }
    if (/Android/i.test(ua)) {
      return 'android';
    }
    if (/Macintosh|MacIntel|MacPPC|Mac68K/i.test(ua)) {
      return 'macos';
    }
    if (/Win32|Win64|Windows|WinCE/i.test(ua)) {
      return 'windows';
    }
    if (/Linux/i.test(ua)) {
      return 'linux';
    }
    return 'other';
  }

  function detectBrowser() {
    const ua = navigator.userAgent || '';
    if (/SamsungBrowser/i.test(ua)) return 'samsung';
    if (/Edg/i.test(ua)) return 'edge';
    if (/Firefox|FxiOS/i.test(ua)) return 'firefox';
    if (/Chrome|CriOS/i.test(ua) && !/Edg/i.test(ua)) return 'chrome';
    if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) return 'safari';
    return 'other';
  }

  function updateDimensions() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Fix iOS/Android 100vh browser address bar jumping bug
    const vh = height * 0.01;
    root.style.setProperty('--vh', `${vh}px`);

    // Screen size classification
    let screenClass = 'xl';
    if (width <= 380) screenClass = 'xs';        // Compact mobile (iPhone SE)
    else if (width <= 540) screenClass = 'sm';   // Standard mobile (iPhone 14/15/16, Galaxy S)
    else if (width <= 768) screenClass = 'md';   // Large mobile / Phablet
    else if (width <= 1024) screenClass = 'lg';  // Tablet portrait/landscape
    else screenClass = 'xl';                     // Desktop / Laptop / 4K

    // Device classification
    const hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    let deviceType = 'desktop';
    if (width < 768) {
      deviceType = 'mobile';
    } else if (width <= 1024 && hasTouch) {
      deviceType = 'tablet';
    } else {
      deviceType = 'desktop';
    }

    // Set attributes on root for CSS targeting
    root.setAttribute('data-device', deviceType);
    root.setAttribute('data-screen', screenClass);
    root.setAttribute('data-orientation', width > height ? 'landscape' : 'portrait');
    root.setAttribute('data-touch', hasTouch ? 'true' : 'false');
  }

  // Initial detection
  const os = detectOS();
  const browser = detectBrowser();
  root.setAttribute('data-os', os);
  root.setAttribute('data-browser', browser);

  updateDimensions();

  // Resize and orientation change listener with debounce
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(updateDimensions, 100);
  }, { passive: true });

  window.addEventListener('orientationchange', () => {
    setTimeout(updateDimensions, 200);
  }, { passive: true });
}

/* --------------------------------------------------------------------------
   2. THEME SWITCHER (Auto Day/Night by User Local Time + Manual Toggle)
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
  const themeApi = window.shuhariTheme;

  function syncButtonLabels(theme) {
    const label = theme === 'dark'
      ? 'Switch to Day (Linen) theme'
      : 'Switch to Night (Nocturne) theme';
    toggleBtns.forEach((btn) => {
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    });
  }

  function applyCurrentTheme() {
    const theme = themeApi
      ? themeApi.applyTheme()
      : ((new Date().getHours() >= 6 && new Date().getHours() < 18) ? 'light' : 'dark');
    if (!themeApi) {
      document.documentElement.setAttribute('data-theme', theme);
    }
    syncButtonLabels(theme);
  }

  applyCurrentTheme();

  toggleBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const next = themeApi
        ? themeApi.toggleTheme()
        : ((document.documentElement.getAttribute('data-theme') === 'dark') ? 'light' : 'dark');
      if (!themeApi) {
        document.documentElement.setAttribute('data-theme', next);
      }
      syncButtonLabels(next);
    });
  });

  // Automatically transition when local day turns to night or vice versa
  setInterval(applyCurrentTheme, 60000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      applyCurrentTheme();
    }
  });
}

/* --------------------------------------------------------------------------
   3. HEADER SCROLL STATE
   -------------------------------------------------------------------------- */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  function onScroll() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* --------------------------------------------------------------------------
   4. PHILOSOPHY INTERACTIVE SWITCHER (SHU-HA-RI)
   -------------------------------------------------------------------------- */
function initPhilosophySwitcher() {
  const pills = document.querySelectorAll('.stage-pill');
  const cards = document.querySelectorAll('.philo-card');

  pills.forEach((pill) => {
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      const stage = pill.getAttribute('data-stage');
      
      pills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');

      cards.forEach((card) => {
        if (card.getAttribute('data-stage') === stage) {
          card.classList.add('highlight');
          card.style.transform = 'translateY(-6px)';
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          card.classList.remove('highlight');
          card.style.transform = '';
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   5. PORTFOLIO FILTERING
   -------------------------------------------------------------------------- */
function initPortfolioFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const filter = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'flex';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   6. PROJECT DOSSIER MODAL / LIGHTBOX
   -------------------------------------------------------------------------- */
const PROJECT_DATABASE = {
  'prj-solis': {
    title: 'Villa Solis & Colonnade',
    tag: 'Private Residence & Colonnade',
    location: 'Coastal Cliffside',
    year: '2025',
    area: '920 m²',
    materials: 'Unfilled Roman Travertine, Fair-Faced Concrete, Low-Iron Glass',
    leadArchitect: 'Abin Thomas / shu.ha.ri',
    image: 'assets/images/hero_villa.jpg',
    description: 'A monolithic private villa sculpted into the natural landscape. Villa Solis juxtaposes classical arched colonnade architecture with daring cantilevered structural engineering. The central infinity pool extends 14 meters over the volcanic stone foundation without visible structural pillars, dissolving the boundary between human refuge and the horizon.',
    quote: 'Architecture at the precipice of earth and sky—mastering the weight of stone to frame weightlessness.'
  },
  'prj-courtyard': {
    title: 'The Zen Courtyard House',
    tag: 'Courtyard Villa & Waterway',
    location: 'Calicut',
    year: '2024',
    area: '780 m²',
    materials: 'Unfilled Travertine, Hand-Chiseled Stone, Indigenous Flora',
    leadArchitect: 'Abin Thomas / shu.ha.ri',
    image: 'assets/images/courtyard_aerial.jpg',
    description: 'Designed around an austere central quadrangle, this residence blends tropical courtyard ventilation with traditional minimalist pavilions. An illuminated arched arcade shields the private quarters while a 25-meter azure lap pool reflects the shifting monsoon sky throughout the solar cycle.',
    quote: 'A sanctuary turned inward, orchestrating shadow, stone, and the tranquil sound of water.'
  },
  'prj-twilight': {
    title: 'Monolith at Twilight',
    tag: 'Linear Pavilion & Open Fields',
    location: 'Highland Foothills',
    year: '2026',
    area: '640 m²',
    materials: 'Board-Formed Concrete, Smoked Dark Oak, Basalt Hearth',
    leadArchitect: 'Abin Thomas / shu.ha.ri',
    image: 'assets/images/exterior_twilight.jpg',
    description: 'An elongated, low-profile horizontal monolith that defers completely to the vast open green landscape. Floor-to-ceiling glass pavilions emit warm amber illumination against the dark silhouette of the surrounding hills. Featuring a sunken outdoor basalt stone fire lounge and silent black mirror pool.',
    quote: 'Pure horizontality that quietly anchors itself within the topography.'
  },
  'prj-shadows': {
    title: 'Pavilion of Shadows & Oak',
    tag: 'Interior Architecture & Louvers',
    location: 'Forest Edge Sanctuary',
    year: '2025',
    area: '510 m²',
    materials: 'White Oak Slats, Natural Lime-Wash Plaster, Cast Concrete',
    leadArchitect: 'Abin Thomas / shu.ha.ri',
    image: 'assets/images/interior_shadows.jpg',
    description: 'An exercise in delicate wabi-sabi aesthetics and natural light choreography. Wooden ceiling louvers filter sunlight into dancing botanical silhouettes across hand-troweled lime-wash plaster. A sunken lounge floor with recessed floor illumination fosters deep stillness.',
    quote: 'Space that is not merely built, but tuned like an acoustic instrument for daylight and shadow.'
  },
  'prj-tectonics': {
    title: 'Tectonic Materiality Study',
    tag: 'Material Laboratory & Joinery',
    location: 'Chevarambalam Atelier, Calicut',
    year: '2024',
    area: 'Detail Craft',
    materials: 'Unfilled Roman Travertine, Board-Formed Concrete, Blackened Steel',
    leadArchitect: 'Abin Thomas / shu.ha.ri',
    image: 'assets/images/material_detail.jpg',
    description: 'The essence of Shu: returning to material truth. Here, board-formed concrete retaining its natural wood grain meets porous Roman travertine through an unadorned blackened steel reveal. No decorative trims or disguises—only precision tolerances down to the millimeter.',
    quote: 'Down to the final stone—every joint reflects intentionality and mastery.'
  }
};

function initProjectModal() {
  const backdrop = document.getElementById('projectModalBackdrop');
  const closeBtn = document.getElementById('projectModalClose');
  const projectCards = document.querySelectorAll('.project-card');

  if (!backdrop) return;

  function openProject(projectId) {
    const data = PROJECT_DATABASE[projectId];
    if (!data) return;

    document.getElementById('modalProjectTitle').textContent = data.title;
    document.getElementById('modalProjectTag').textContent = data.tag;
    document.getElementById('modalProjectLocation').textContent = data.location;
    document.getElementById('modalProjectYear').textContent = data.year;
    document.getElementById('modalProjectArea').textContent = data.area;
    document.getElementById('modalProjectMaterials').textContent = data.materials;
    document.getElementById('modalProjectDesc').textContent = data.description;
    document.getElementById('modalProjectQuote').textContent = '"' + data.quote + '"';
    document.getElementById('modalProjectImg').src = data.image;
    document.getElementById('modalProjectImg').alt = data.title;

    backdrop.classList.add('open');
    document.body.classList.add('modal-open');
  }

  function closeProject() {
    backdrop.classList.remove('open');
    document.body.classList.remove('modal-open');
  }

  projectCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const id = card.getAttribute('data-project-id');
      openProject(id);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeProject();
    });
  }

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeProject();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeProject();
    }
  });
}

/* --------------------------------------------------------------------------
   7. MATERIALITY ARCHIVE
   -------------------------------------------------------------------------- */
const MATERIALS_DATABASE = {
  'travertine': {
    name: 'Unfilled Roman Travertine',
    provenance: 'Porous Geologic Vein',
    desc: 'Warm, porous limestone cut along the vein. Its tactile micro-cavities celebrate organic geologic time while providing cool thermal mass in tropical climates.',
    image: 'assets/images/material_detail.jpg'
  },
  'concrete': {
    name: 'Board-Formed Architectural Concrete',
    provenance: 'Artisanal Cedar Grain Formwork',
    desc: 'Poured in-situ with natural rough-sawn cedar grain left permanently imprinted into the cementitious matrix. Honesty of mass, weathering gracefully across decades.',
    image: 'assets/images/material_detail.jpg'
  },
  'oak': {
    name: 'Natural White Oak Louvers',
    provenance: 'Precision-Milled Structural Timber',
    desc: 'Engineered for solar shading and acoustic dampening, casting poetic linear shadows across interior sanctuaries.',
    image: 'assets/images/interior_shadows.jpg'
  },
  'stone': {
    name: 'Hand-Dry-Stacked Basalt Rock',
    provenance: 'Regional Bedrock Masonry',
    desc: 'Rooted directly into natural site topography. Earthy, durable foundations supporting weightless glass and cantilevered terraces.',
    image: 'assets/images/hero_villa.jpg'
  }
};

function initMaterialityArchive() {
  const cards = document.querySelectorAll('.swatch-card');
  const imgEl = document.getElementById('materialPreviewImg');
  const nameEl = document.getElementById('materialPreviewName');
  const provEl = document.getElementById('materialPreviewProv');
  const descEl = document.getElementById('materialPreviewDesc');

  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      const matKey = card.getAttribute('data-material');
      const data = MATERIALS_DATABASE[matKey];
      if (!data) return;

      cards.forEach((c) => c.classList.remove('active'));
      card.classList.add('active');

      if (imgEl) {
        imgEl.style.opacity = '0';
        setTimeout(() => {
          imgEl.src = data.image;
          if (nameEl) nameEl.textContent = data.name;
          if (provEl) provEl.textContent = data.provenance;
          if (descEl) descEl.textContent = data.desc;
          imgEl.style.opacity = '1';
        }, 180);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   8. COMMISSION INQUIRY BUILDER
   -------------------------------------------------------------------------- */
function initCommissionForm() {
  const form = document.getElementById('commissionForm');
  const pills = document.querySelectorAll('.typology-pill-btn');
  const banner = document.getElementById('formSuccessBanner');

  pills.forEach((pill) => {
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      pills.forEach((p) => p.classList.remove('selected'));
      pill.classList.add('selected');
    });
  });

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('.btn-submit-commission');
    if (btn) {
      btn.textContent = 'TRANSMITTING INQUIRY...';
      btn.disabled = true;
    }

    setTimeout(() => {
      form.style.display = 'none';
      if (banner) {
        banner.classList.add('active');
        banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 800);
  });
}

/* --------------------------------------------------------------------------
   9. MOBILE NAVIGATION DRAWER & TOUCH EXPERIENCE
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobileNavToggle');
  const navMenu = document.getElementById('navMenu');
  const backdrop = document.getElementById('mobileNavBackdrop');

  if (!toggleBtn || !navMenu) return;

  function openMenu() {
    navMenu.classList.add('open');
    toggleBtn.classList.add('active');
    toggleBtn.setAttribute('aria-expanded', 'true');
    if (backdrop) backdrop.classList.add('open');
    document.body.classList.add('menu-open');
  }

  function closeMenu() {
    navMenu.classList.remove('open');
    toggleBtn.classList.remove('active');
    toggleBtn.setAttribute('aria-expanded', 'false');
    if (backdrop) backdrop.classList.remove('open');
    document.body.classList.remove('menu-open');
  }

  toggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (navMenu.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      e.preventDefault();
      closeMenu();
    });
  }

  navMenu.querySelectorAll('.nav-link, .mobile-drawer-cta').forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      closeMenu();
    }
  });
}

/* --------------------------------------------------------------------------
   10. SMOOTH SCROLL FOR IN-PAGE ANCHORS
   -------------------------------------------------------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerOffset = 76;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* --------------------------------------------------------------------------
   11. CONTRACT WORKFLOW & DREAM HOUSE SCROLL ANIMATION
   -------------------------------------------------------------------------- */
function initContractJourney() {
  const scrolly = document.querySelector('.journey-scrolly');
  const steps = Array.from(document.querySelectorAll('.journey-step'));
  const layers = Array.from(document.querySelectorAll('.bp-layer'));
  const dots = Array.from(document.querySelectorAll('.journey-dot-btn'));
  const counterEl = document.getElementById('journeyStageCounter');
  const milestoneEl = document.getElementById('journeyMilestonePill');
  const captionEl = document.getElementById('journeyBlueprintLabel');
  const progressFillEl = document.getElementById('journeyProgressFill');
  const termCards = Array.from(document.querySelectorAll('.term-card'));

  if (!scrolly || !steps.length) return;

  const STAGE_META = [
    { counter: 'Stage 01 / 05', milestone: 'Advance · Brief Start', label: '01 · Site Contours & Design Brief' },
    { counter: 'Stage 02 / 05', milestone: '20% · Initial Draft', label: '02 · Zoning, 2D Plan & Submissions' },
    { counter: 'Stage 03 / 05', milestone: '50% · Design Finalized', label: '03 · 3D Massing & Interior Mood' },
    { counter: 'Stage 04 / 05', milestone: '20% · Structural Start', label: '04 · Structural, Working & MEP Details' },
    { counter: 'Stage 05 / 05', milestone: '10% · Completion', label: '05 · Site Visits & Handover' }
  ];

  let activeIndex = -1;

  function setStage(index) {
    const clamped = Math.max(0, Math.min(steps.length - 1, index));
    if (clamped === activeIndex) return;
    activeIndex = clamped;

    steps.forEach((step, i) => {
      step.classList.toggle('is-active', i === clamped);
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === clamped);
      dot.setAttribute('aria-current', i === clamped ? 'step' : 'false');
    });

    layers.forEach((layer) => {
      const layerStage = parseInt(layer.getAttribute('data-bp-stage') || '1', 10) - 1;
      layer.classList.toggle('is-visible', layerStage <= clamped);
      layer.classList.toggle('is-current', layerStage === clamped);
    });

    const meta = STAGE_META[clamped];
    if (meta) {
      if (counterEl) counterEl.textContent = meta.counter;
      if (milestoneEl) milestoneEl.textContent = meta.milestone;
      if (captionEl) captionEl.textContent = meta.label;
    }
  }

  function updateOnScroll() {
    const viewportH = window.innerHeight || 800;
    const focalY = window.innerWidth <= 992 ? viewportH * 0.56 : viewportH * 0.42;

    let bestIdx = 0;
    let bestDist = Infinity;

    steps.forEach((step, i) => {
      const rect = step.getBoundingClientRect();
      const center = rect.top + rect.height * 0.35;
      const dist = Math.abs(center - focalY);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    });

    setStage(bestIdx);

    if (progressFillEl) {
      const scrollyRect = scrolly.getBoundingClientRect();
      const totalScrollable = Math.max(1, scrollyRect.height - viewportH * 0.55);
      const passed = Math.max(0, Math.min(totalScrollable, viewportH * 0.45 - scrollyRect.top));
      const pct = Math.max(18, Math.min(100, Math.round((passed / totalScrollable) * 100)));
      progressFillEl.style.width = `${pct}%`;
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateOnScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateOnScroll, { passive: true });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      const target = steps[i];
      if (!target) return;
      const offset = window.innerWidth <= 992 ? 320 : 120;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  if ('IntersectionObserver' in window && termCards.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    termCards.forEach((card) => observer.observe(card));
  } else {
    termCards.forEach((card) => card.classList.add('in-view'));
  }

  setStage(0);
  updateOnScroll();
}
