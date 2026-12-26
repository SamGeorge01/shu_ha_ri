// Decode only the requested project. Leave the current view in place while loading.
function setSource(image, name) {
  const base = 'assets/images/' + name;
  image.sizes = '100vw';
  image.srcset = base + '-720.webp 720w, ' + base + '.webp 1376w';
  image.src = base + '.webp';
}

function initShowcase() {
  const gallery = document.querySelector('.gallery');
  const projects = [
    ['hero_villa', 'prj-courtyard', 'Villa Solis & Colonnade', 'A cantilevered pool overlooking the coast at sunset', 'assets/images/hero_villa'],
    ['courtyard_aerial', 'prj-courtyard', 'The Zen Courtyard House', 'An aerial view of a courtyard garden and long pool', 'assets/images/courtyard_aerial'],
    ['vistara_ipad_3d', 'prj-vistara', 'Vistara Residence', 'Architect comparing the 3D digital model against the hillside residence on site', 'assets/images/studio/vistara_ipad_3d']
  ];
  let selected = 0;
  let visible = 0;
  let request = 0;
  async function change(delta) {
    const ticket = ++request;
    const index = (selected + delta + projects.length) % projects.length;
    selected = index;
    if (index === visible) return;

    const [, id, title, alt, basePath] = projects[index];
    const image = new Image();
    image.className = 'showcase-image enter';
    image.alt = alt;
    if (basePath.includes('/studio/')) {
      image.src = basePath + '.webp';
    } else {
      setSource(image, basePath.replace('assets/images/', ''));
    }
    try {
      await image.decode();
    } catch {
      if (ticket === request) selected = visible;
      return;
    }
    if (ticket !== request) return;
    const previous = document.querySelector('.showcase-image:last-of-type');
    previous.after(image);
    const remove = () => previous.remove();
    Promise.allSettled(image.getAnimations().map(animation => animation.finished)).then(remove);
    visible = index;
    const link = gallery.querySelector('a');
    link.href = 'work.html#' + id;
    link.textContent = title;
    const count = gallery.querySelector('.count');
    count.firstChild.nodeValue = '0' + (index + 1) + ' ';
    count.style.setProperty('--offset', index * 100 + '%');
  }
  gallery.querySelectorAll('button').forEach((button, i) => {
    button.addEventListener('click', () => change(i ? 1 : -1));
  });
  gallery.hidden = false;
}

function initGuide() {
  const guide = document.querySelector('.guide');
  const stages = [...guide.querySelectorAll('.stage')];
  const nav = guide.querySelector('.stage-index');
  const art = guide.querySelector('.stage-art');
  const figures = stages.map(stage => stage.querySelector('figure'));
  const wide = window.matchMedia('screen and (min-width: 761px) and (min-height: 540px)');
  let current = -1;

  const links = stages.map((stage, i) => {
    const link = document.createElement('a');
    link.dataset.number = String(i + 1).padStart(2, '0');
    link.href = '#' + stage.id;
    link.textContent = stage.dataset.label;
    link.setAttribute('aria-label', 'Step ' + (i + 1) + ', ' + stage.querySelector('h3').textContent);
    nav.append(link);
    return link;
  });
  nav.hidden = false;

  function update() {
    frame = 0;
    const bounds = guide.getBoundingClientRect();
    if (current >= 0 && (bounds.bottom <= 0 || bounds.top >= innerHeight)) return;

    // Switch when the next chapter reaches the middle of the reading area.
    const top = nav.getBoundingClientRect().bottom;
    const line = top + (innerHeight - top) * (wide.matches ? 0.5 : 0.35);
    let active = 0;
    while (active + 1 < stages.length && stages[active + 1].getBoundingClientRect().top <= line) {
      active++;
    }
    if (active === current) return;
    current = active;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
      // Keep neighbouring drawings ready to crossfade without loading every photo.
      figures[i].hidden = wide.matches && Math.abs(i - active) > 1;
      figures[i].inert = wide.matches && i !== active;
      stages[i].classList.toggle('current', i === active);
      const vid = figures[i].querySelector?.('video');
      if (vid) {
        if (i === active) vid.play?.().catch(() => {});
        else vid.pause?.();
      }
    });
    if (nav.scrollWidth > nav.clientWidth && links[active]) {
      const targetLeft = links[active].offsetLeft - (nav.clientWidth - links[active].clientWidth) / 2;
      nav.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }

  let frame = 0;
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function layout() {
    // Reuse each drawing, including its zoom control, in either layout.
    figures.forEach((figure, i) => {
      if (wide.matches) art.append(figure);
      else stages[i].prepend(figure);
    });
    guide.classList.toggle('pinned', wide.matches);
    current = -1;
    update();
  }

  layout();
  wide.addEventListener('change', layout);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(guide);

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('in-view', entry.intersectionRatio >= 0.15);
    }
  }, { threshold: 0.15 });
  figures.forEach(figure => observer.observe(figure));
}

// Move the original illustration so SVG pattern IDs stay unique in the document.
function initZoom() {
  const dialog = document.querySelector('.enlarged');
  const magnifier = dialog.querySelector('.magnifier');
  const enlarged = magnifier.querySelector('figure');
  const zoom = document.createElement('button');
  zoom.className = 'zoom';
  zoom.type = 'button';
  zoom.textContent = '⤢';
  zoom.setAttribute('aria-label', 'Enlarge illustration');
  document.querySelectorAll('.guide figure').forEach(figure => {
    const trigger = zoom.cloneNode(true);
    figure.append(trigger);
    trigger.addEventListener('click', () => {
      const illustration = figure.querySelector('svg, img, video');
      const wasControls = illustration.tagName === 'VIDEO' ? illustration.controls : false;
      if (illustration.tagName === 'VIDEO') {
        illustration.controls = true;
        illustration.play?.().catch(() => {});
      }
      enlarged.append(illustration, figure.querySelector('figcaption').cloneNode(true));
      dialog.showModal();
      magnifier.scrollLeft = (magnifier.scrollWidth - magnifier.clientWidth) / 2;
      document.body.classList.add('modal-open');
      dialog.addEventListener('close', () => {
        if (illustration.tagName === 'VIDEO') illustration.controls = wasControls;
        figure.prepend(illustration);
        enlarged.replaceChildren();
        document.body.classList.remove('modal-open');
        trigger.focus({preventScroll: true});
      }, {once: true});
    });
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
}

initGuide();
initShowcase();
initZoom();
