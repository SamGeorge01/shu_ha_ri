import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const HTML_PAGES = ['index.html', 'about.html', 'work.html', 'founder.html', 'contact.html'];
const JS_FILES = ['js/theme.js', 'js/home.js', 'js/app.js'];
const CSS_FILES = ['css/style.css', 'css/components.css', 'css/home.css'];

const EXPECTED_DESCRIPTION_OF_WORK_TITLES = [
  'Preliminary Design Discussion and Development',
  '2D Design Layout',
  '3D Views',
  'Working Drawings',
  'Submission Drawings',
  'Structural Plan Details',
  'Other 3D Views',
  'Detail Drawings',
  'Interior Mood Board Presentation',
  '2D Interior Layout',
  '3D Interior Views',
  'MEP Drawings',
  'Landscape Design'
];

function read(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('Description of Work scroll animation contains all 13 PDF steps in exact order', () => {
  const html = read('index.html');
  const stageMatches = [...html.matchAll(/<article class="stage"[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(stageMatches.length, 13, 'Expected exactly 13 Description of Work stages in index.html');

  stageMatches.forEach((match, idx) => {
    const [, id, body] = match;
    assert.equal(id, `stage-${idx + 1}`);
    const titleMatch = body.match(/<h3[^>]*>([\s\S]*?)<\/h3>/);
    assert.ok(titleMatch, `Stage ${idx + 1} must have an <h3> title`);
    assert.equal(titleMatch[1].trim(), EXPECTED_DESCRIPTION_OF_WORK_TITLES[idx]);

    assert.ok(/<figure>[\s\S]*?<figcaption>[\s\S]*?<\/figcaption>[\s\S]*?<\/figure>/.test(body), `Stage ${idx + 1} must include a figure and figcaption`);
    assert.ok(/<h4>What the team does<\/h4>[\s\S]*?<ul>[\s\S]*?<li>/.test(body), `Stage ${idx + 1} must list what the team does`);
    assert.ok(/<h4>What this means for you<\/h4>[\s\S]*?<p>/.test(body), `Stage ${idx + 1} must explain what this step means for the client`);
  });
});

test('index.html has unique SVG/HTML element IDs for safe zoom modal moves', () => {
  const html = read('index.html');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const counts = new Map();
  for (const id of ids) counts.set(id, (counts.get(id) || 0) + 1);
  const duplicates = [...counts.entries()].filter(([, n]) => n > 1);
  assert.deepEqual(duplicates, [], `Duplicate IDs found: ${JSON.stringify(duplicates)}`);
});

test('All local href, src, and srcset references resolve to files on disk', () => {
  const broken = [];
  for (const page of HTML_PAGES) {
    const html = read(page);
    for (const m of html.matchAll(/\b(?:href|src|poster)=["']([^"']+)["']/g)) {
      const target = m[1].split('?')[0].split('#')[0];
      if (!target || /^(?:https?:|tel:|mailto:)/i.test(target)) continue;
      if (!fs.existsSync(path.join(ROOT, target))) broken.push(`${page}: ${m[1]}`);
    }
    for (const m of html.matchAll(/\bsrcset=["']([^"']+)["']/g)) {
      for (const part of m[1].split(',')) {
        const url = part.trim().split(/\s+/)[0].split('?')[0];
        if (url && !fs.existsSync(path.join(ROOT, url))) broken.push(`${page} srcset: ${url}`);
      }
    }
  }
  assert.deepEqual(broken, [], `Broken asset/link references: ${broken.join(', ')}`);
});

test('Brand, location, and client-proposal privacy hygiene across website assets', () => {
  const banned = /Kattappana|Thiruvananthapuram|Trivandrum|Kochi|Wayanad|Idukki|Nettithozhu|Anakkampoyil|Sidhiq|all districts|14130200026028|FDRL0001413|[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf\u3000-\u303f\uff00-\uffef]/i;
  const violations = [];
  for (const file of [...HTML_PAGES, ...JS_FILES, ...CSS_FILES]) {
    const lines = read(file).split(/\r?\n/);
    lines.forEach((line, i) => {
      const m = banned.exec(line);
      if (m) violations.push(`${file}:${i + 1} (${m[0]})`);
    });
  }
  assert.deepEqual(violations, [], `Banned content found: ${violations.join(', ')}`);
});

test('JavaScript syntax check passes for all client scripts', () => {
  for (const jsFile of JS_FILES) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, jsFile)], { stdio: 'pipe' });
  }
});

test('Timezone-aware theme engine resolves Day/Night and per-period overrides', () => {
  const themeCode = read('js/theme.js');

  function makeThemeEnv(hour) {
    const store = new Map();
    const attrs = new Map();
    const win = {};
    const FakeDate = class {
      getHours() { return hour; }
    };
    const sandbox = {
      window: win,
      document: {
        documentElement: {
          setAttribute: (k, v) => attrs.set(k, v),
          getAttribute: (k) => attrs.get(k)
        }
      },
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k)
      },
      Date: FakeDate
    };
    vm.runInNewContext(themeCode, sandbox);
    return { win, attrs, store };
  }

  assert.equal(makeThemeEnv(9).attrs.get('data-theme'), 'light');
  assert.equal(makeThemeEnv(21).attrs.get('data-theme'), 'dark');
  assert.equal(makeThemeEnv(6).attrs.get('data-theme'), 'light');
  assert.equal(makeThemeEnv(18).attrs.get('data-theme'), 'dark');

  const env = makeThemeEnv(22);
  assert.equal(env.win.shuhariTheme.toggleTheme({ getHours: () => 22 }), 'light');
  assert.equal(env.win.shuhariTheme.resolveTheme({ getHours: () => 23 }), 'light');
  assert.equal(env.win.shuhariTheme.applyTheme({ getHours: () => 8 }), 'light');
  assert.equal(env.win.shuhariTheme.applyTheme({ getHours: () => 20 }), 'dark');
});

test('Scroll animation initGuide builds 13 stage rail links and switches active stage on scroll', async () => {
  const homeCode = read('js/home.js');

  function makeClassList() {
    const set = new Set();
    return {
      add: (...c) => c.forEach(x => set.add(x)),
      remove: (...c) => c.forEach(x => set.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) return set.has(c) ? (set.delete(c), false) : (set.add(c), true);
        if (force) set.add(c); else set.delete(c);
        return Boolean(force);
      },
      contains: (c) => set.has(c)
    };
  }

  function makeEl(tag, extra = {}) {
    const attrs = new Map();
    const children = [];
    const listeners = new Map();
    return {
      tagName: tag.toUpperCase(),
      className: '',
      dataset: {},
      style: { setProperty() {} },
      hidden: false,
      inert: false,
      textContent: '',
      clientWidth: 1000,
      scrollWidth: 1000,
      offsetLeft: 0,
      children,
      classList: makeClassList(),
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      removeAttribute: (k) => attrs.delete(k),
      hasAttribute: (k) => attrs.has(k),
      append: (...nodes) => children.push(...nodes),
      prepend: (...nodes) => children.unshift(...nodes),
      replaceChildren: (...nodes) => { children.length = 0; children.push(...nodes); },
      cloneNode: () => makeEl(tag),
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      scrollTo: () => {},
      getBoundingClientRect: () => ({ top: 0, bottom: 800, height: 800 }),
      querySelector: () => null,
      querySelectorAll: () => [],
      ...extra
    };
  }

  const stageEls = EXPECTED_DESCRIPTION_OF_WORK_TITLES.map((title, i) => {
    const fig = makeEl('figure', {
      querySelector: (sel) => (sel === 'figcaption' ? makeEl('figcaption') : makeEl('svg'))
    });
    const h3 = makeEl('h3', { textContent: title });
    const topPos = i * 600;
    const stage = makeEl('article', {
      id: `stage-${i + 1}`,
      dataset: { label: `Step ${i + 1}` },
      getBoundingClientRect: () => ({ top: topPos - currentScrollY, bottom: topPos - currentScrollY + 480, height: 480 }),
      querySelector: (sel) => {
        if (sel === 'figure') return fig;
        if (sel === 'h3') return h3;
        return null;
      }
    });
    stage._figure = fig;
    return stage;
  });

  let currentScrollY = 0;
  const nav = makeEl('nav', {
    getBoundingClientRect: () => ({ top: 84, bottom: 162 })
  });
  const art = makeEl('div');
  const guide = makeEl('div', {
    getBoundingClientRect: () => ({ top: 0, bottom: 7000 }),
    querySelectorAll: (sel) => (sel === '.stage' ? stageEls : []),
    querySelector: (sel) => {
      if (sel === '.stage-index') return nav;
      if (sel === '.stage-art') return art;
      return null;
    }
  });

  const gallery = makeEl('div', {
    querySelectorAll: () => [],
    querySelector: () => makeEl('span', { firstChild: { nodeValue: '' } })
  });
  const dialog = makeEl('dialog', {
    querySelector: () => makeEl('div', { querySelector: () => makeEl('figure') })
  });

  const scrollHandlers = [];
  const win = {
    innerHeight: 900,
    matchMedia: () => ({ matches: true, addEventListener: () => {} }),
    addEventListener: (ev, fn) => { if (ev === 'scroll') scrollHandlers.push(fn); },
    requestAnimationFrame: (fn) => { queueMicrotask(fn); return 1; }
  };

  const sandbox = {
    window: win,
    innerHeight: 900,
    requestAnimationFrame: win.requestAnimationFrame,
    document: {
      body: { classList: makeClassList() },
      createElement: (t) => makeEl(t),
      querySelector: (sel) => {
        if (sel === '.guide') return guide;
        if (sel === '.gallery') return gallery;
        if (sel === '.enlarged') return dialog;
        return null;
      },
      querySelectorAll: (sel) => (sel === '.guide figure' ? stageEls.map(s => s._figure) : [])
    },
    IntersectionObserver: class { observe() {} },
    ResizeObserver: class { observe() {} },
    Image: class {}
  };

  vm.runInNewContext(homeCode, sandbox);

  assert.equal(nav.children.length, 13, 'Stage index should contain 13 links');
  assert.equal(nav.children[0].dataset.number, '01');
  assert.equal(nav.children[12].dataset.number, '13');
  assert.equal(nav.children[0].getAttribute('aria-current'), 'step');
  assert.equal(stageEls[0].classList.contains('current'), true);

  // Simulate scrolling down to stage 8 (index 7: topPos = 7 * 600 = 4200)
  currentScrollY = 4000;
  scrollHandlers.forEach(fn => fn());
  await new Promise(r => setTimeout(r, 0));

  assert.equal(nav.children[7].getAttribute('aria-current'), 'step');
  assert.equal(nav.children[0].hasAttribute('aria-current'), false);
  assert.equal(stageEls[7].classList.contains('current'), true);
  assert.equal(stageEls[7]._figure.inert, false);
  assert.equal(stageEls[0]._figure.inert, true);
});

test('Work page commissions and dossier database match real studio media', () => {
  const workHtml = read('work.html');
  const appCode = read('js/app.js');
  const cardIds = [...workHtml.matchAll(/data-project-id="([^"]+)"/g)].map(m => m[1]);
  assert.ok(cardIds.length >= 6, 'Work page should feature at least 6 studio commissions');
  for (const id of cardIds) {
    assert.ok(appCode.includes(`'${id}':`), `PROJECT_DATABASE must define ${id}`);
  }
});
