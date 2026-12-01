// Two classroom identities share one maintained set of ESL lesson files.
export const ESL_CLASSES = ['ESLC5', 'ESLC4'];

export function rememberEslClass(className) {
  if (!ESL_CLASSES.includes(className)) return;
  try { localStorage.setItem('learning-deck-esl-class', className); } catch {}
}

export function resolveEslClass(requested = new URLSearchParams(location.search).get('class')) {
  if (requested === 'ESL') return 'ESLC5';
  if (ESL_CLASSES.includes(requested)) return requested;
  try {
    const saved = localStorage.getItem('learning-deck-esl-class');
    if (ESL_CLASSES.includes(saved)) return saved;
    const lastClass = localStorage.getItem('syls-corner-class');
    if (ESL_CLASSES.includes(lastClass)) return lastClass;
  } catch {}
  return 'ESLC5';
}

export function withEslClass(href, className) {
  if (!ESL_CLASSES.includes(className)) return href;
  const url = new URL(href, location.href);
  url.searchParams.set('class', className);
  return url.pathname + url.search + url.hash;
}

export function applyEslContext(className = resolveEslClass()) {
  document.querySelectorAll('.class-switcher-menu, .footer-class-switcher, .deck-footer-links[aria-label="Switch class"]').forEach(nav => {
    const legacy = [...nav.querySelectorAll('a')].find(link => new URL(link.href).searchParams.get('class') === 'ESL');
    if (legacy) { legacy.href = '/classes.html?class=ESLC5'; legacy.textContent = 'ESLC5'; }
    for (const key of ESL_CLASSES) {
      if (![...nav.querySelectorAll('a')].some(link => new URL(link.href).searchParams.get('class') === key)) {
        const link = document.createElement('a');
        link.href = '/classes.html?class=' + key;
        link.textContent = key;
        nav.append(link);
      }
    }
  });
  document.querySelectorAll('[data-deck-switch], .deck-class-select').forEach(select => {
    const old = select.querySelector('option[value="ESL"]');
    if (old) { old.value = 'ESLC5'; old.textContent = 'ESLC5'; }
    for (const key of ESL_CLASSES) {
      if (!select.querySelector('option[value="' + key + '"]')) select.add(new Option(key, key));
    }
  });
  if (!location.pathname.startsWith('/lessons/esl-support/')) return;
  rememberEslClass(className);
  document.body.dataset.class = className;
  document.title = document.title.replace(/ESL Support/g, className);
  document.querySelectorAll('a[href]').forEach(link => {
    const url = new URL(link.href);
    if (url.origin === location.origin && url.pathname.startsWith('/lessons/esl-support/')) {
      link.href = withEslClass(link.href, className);
    } else if (url.origin === location.origin && /\/(?:classes|classroom)\.html$/.test(url.pathname) && url.searchParams.get('class') === 'ESL') {
      link.href = withEslClass(link.href, className);
    }
  });
  document.querySelectorAll('.esl-hero-copy > .esl-kicker, .unit-hero p').forEach(label => {
    label.textContent = label.textContent.replace(/ESL SUPPORT|ESL Support/g, className);
  });
  const lesson = location.pathname.match(/unit-(\d+)\/lesson-(\d+)/);
  const brand = document.querySelector('#brand small');
  if (lesson && brand) brand.textContent = className + ' · Unit ' + lesson[1] + ' · Lesson ' + lesson[2];
}
