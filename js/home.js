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
    ['hero_villa', 'prj-solis', 'Villa Solis & Colonnade', 'A cantilevered pool overlooking the coast at sunset'],
    ['courtyard_aerial', 'prj-courtyard', 'The Zen Courtyard House', 'An aerial view of a courtyard garden and long pool'],
    ['exterior_twilight', 'prj-twilight', 'Monolith at Twilight', 'A glass pavilion against the mountains at dusk']
  ];
  let selected = 0;
  let visible = 0;
  let request = 0;
  async function change(delta) {
    const ticket = ++request;
    const index = (selected + delta + projects.length) % projects.length;
    selected = index;
    if (index === visible) return;

    const [file, id, title, alt] = projects[index];
    const image = new Image();
    image.className = 'showcase-image enter';
    image.alt = alt;
    setSource(image, file);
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
  const pager = guide.querySelector('.pager');
  const back = pager.querySelector('.previous');
  const next = pager.querySelector('.forward');
  let current = 0;

  const links = stages.map((stage, i) => {
    const link = document.createElement('a');
    link.dataset.number = String(i + 1).padStart(2, '0');
    link.href = '#' + stage.id;
    link.textContent = stage.dataset.label;
    link.setAttribute('aria-label', 'Step ' + (i + 1) + ', ' + stage.querySelector('h3').textContent);
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      choose(i);
    });
    nav.append(link);
    return link;
  });

  function show(index) {
    current = index;
    stages.forEach((stage, i) => {
      stage.hidden = i !== index;
      if (i === index) links[i].setAttribute('aria-current', 'step');
      else links[i].removeAttribute('aria-current');
    });
    pager.querySelector('.counter').textContent = 'Step ' + (index + 1) + ' of ' + stages.length;
    back.disabled = index === 0;
    next.textContent = index === stages.length - 1 ? 'FAQs ↓' : 'Next →';
  }

  function choose(index) {
    show(index);
    history.replaceState(null, '', '#' + stages[index].id);
    stages[index].querySelector('h3').focus({preventScroll: true});
    guide.scrollIntoView({block: 'start'});
  }

  function readHash() {
    const index = stages.findIndex(s => '#' + s.id === location.hash);
    if (index >= 0) {
      show(index);
      guide.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  }
  back.addEventListener('click', () => choose(current - 1));
  next.addEventListener('click', () => {
    if (current < stages.length - 1) choose(current + 1);
    else location.hash = 'questions';
  });
  // Start the drawing as it enters view, even when reached by scrolling.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
      }
    }, { threshold: 0.2 });
    stages.forEach(stage => observer.observe(stage.querySelector('figure')));
  }
  nav.hidden = false;
  pager.hidden = false;
  show(0);
  readHash();
  window.addEventListener('load', readHash, { once: true });
  window.addEventListener('hashchange', readHash);
}

// Move the original figure so SVG pattern IDs stay unique in the document.
function initZoom() {
  const dialog = document.querySelector('.enlarged');
  const magnifier = dialog.querySelector('.magnifier');
  const zoom = document.createElement('button');
  zoom.className = 'zoom';
  zoom.type = 'button';
  zoom.textContent = '⤢';
  zoom.setAttribute('aria-label', 'Enlarge illustration');
  document.querySelectorAll('.stage figure').forEach(figure => {
    const trigger = zoom.cloneNode(true);
    figure.append(trigger);
    trigger.addEventListener('click', () => {
      const stage = figure.parentElement;
      magnifier.append(figure);
      dialog.showModal();
      magnifier.scrollLeft = (magnifier.scrollWidth - magnifier.clientWidth) / 2;
      document.body.classList.add('modal-open');
      dialog.addEventListener('close', () => {
        stage.prepend(figure);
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
