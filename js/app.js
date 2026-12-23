document.addEventListener('DOMContentLoaded', () => {
  const inits = [
    initThemeToggle,
    initPhilosophySwitcher,
    initPortfolioFilters,
    initProjectModal,
    initMaterialityArchive,
    initCommissionForm,
    initMobileNav
  ];
  inits.forEach(fn => {
    try {
      fn();
    } catch (e) {
      console.warn(`[shu.ha.ri] Module ${fn.name} notice:`, e);
    }
  });
});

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
          card.scrollIntoView({ block: 'nearest' });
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
    image: 'assets/images/hero_villa.webp',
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
    image: 'assets/images/courtyard_aerial.webp',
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
    image: 'assets/images/exterior_twilight.webp',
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
    image: 'assets/images/interior_shadows.webp',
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
    image: 'assets/images/material_detail.webp',
    description: 'The essence of Shu: returning to material truth. Here, board-formed concrete retaining its natural wood grain meets porous Roman travertine through an unadorned blackened steel reveal. No decorative trims or disguises—only precision tolerances down to the millimeter.',
    quote: 'Down to the final stone—every joint reflects intentionality and mastery.'
  }
};

function initProjectModal() {
  const backdrop = document.getElementById('projectModalBackdrop');
  const closeBtn = document.getElementById('projectModalClose');
  const panel = backdrop?.querySelector('.modal-panel');
  let opener;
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

    opener = document.getElementById(projectId);
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    panel.scrollTop = 0;
    closeBtn.focus({preventScroll: true});
    document.body.classList.add('modal-open');
  }

  function closeProject() {
    backdrop.classList.remove('open');
    opener?.focus({preventScroll: true});
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  projectCards.forEach((card) => {
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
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
    if (!backdrop.classList.contains('open')) return;
    if (e.key === 'Tab') {
      const last = panel.querySelector('a:last-of-type');
      if (e.shiftKey && document.activeElement === closeBtn) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        closeBtn.focus();
      }
    }
    if (e.key === 'Escape') {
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
    image: 'assets/images/material_detail.webp'
  },
  'concrete': {
    name: 'Board-Formed Architectural Concrete',
    provenance: 'Artisanal Cedar Grain Formwork',
    desc: 'Poured in-situ with natural rough-sawn cedar grain left permanently imprinted into the cementitious matrix. Honesty of mass, weathering gracefully across decades.',
    image: 'assets/images/material_detail.webp'
  },
  'oak': {
    name: 'Natural White Oak Louvers',
    provenance: 'Precision-Milled Structural Timber',
    desc: 'Engineered for solar shading and acoustic dampening, casting poetic linear shadows across interior sanctuaries.',
    image: 'assets/images/interior_shadows.webp'
  },
  'stone': {
    name: 'Hand-Dry-Stacked Basalt Rock',
    provenance: 'Regional Bedrock Masonry',
    desc: 'Rooted directly into natural site topography. Earthy, durable foundations supporting weightless glass and cantilevered terraces.',
    image: 'assets/images/hero_villa.webp'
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


  pills.forEach((pill) => {
    pill.setAttribute('aria-pressed', pill.classList.contains('selected'));
    pill.addEventListener('click', () => {
      pills.forEach((p) => {
        p.classList.remove('selected');
        p.setAttribute('aria-pressed', p === pill);
      });
      pill.classList.add('selected');
    });
  });

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = id => form.querySelector('#' + id).value.trim();
    const project = form.querySelector('.typology-pill-btn.selected').textContent;
    const message = [
      'Hello shu.ha.ri, I’m ' + value('clientName') + '.',
      'Project: ' + project,
      'Site: ' + value('siteLocation'),
      'Contact: ' + value('clientEmail'),
      value('projectNotes')
    ].filter(Boolean).join('\n');
    window.open('https://wa.me/919113947440?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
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

  window.matchMedia('(min-width: 993px)').addEventListener('change', closeMenu);

  function openMenu() {
    navMenu.classList.add('open');
    toggleBtn.classList.add('active');
    toggleBtn.setAttribute('aria-expanded', 'true');
    if (backdrop) backdrop.classList.add('open');
    document.body.classList.add('menu-open');
    navMenu.querySelector('a').focus({preventScroll: true});
  }

  function closeMenu() {
    if (!navMenu.classList.contains('open')) return;
    toggleBtn.focus({preventScroll: true});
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
