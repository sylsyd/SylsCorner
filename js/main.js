(async function () {
const { ESL_CLASSES, rememberEslClass, withEslClass, applyEslContext } = await import('/js/esl-context.js');
const classes = ['6LVA', '6SI', '5SI', 'ESLC5', 'ESLC4'];
const classUnits = {
  '6LVA': {
    theme: 'legends', title: 'Irish Legends', subtitle: 'Ireland, its stories, and the making of a hero.',
    image: '/lessons/6lva/unit-2/assets/week-2.webp', previous: 'English foundations', previousImage: '/assets/lesson-covers/6lva-week-1-lesson-1.jpeg',
    nextUnit: { title: 'Australia', href: '/lessons/6lva/unit-3/australia.html', image: '/assets/lesson-covers/6lva-unit-3.webp' }
  },
  '6SI': {
    theme: 'holes', title: 'Holes', subtitle: 'Secrets, unlikely friendships, and the story beneath the surface.',
    image: '/lessons/6si/unit-2/assets/camp-green-lake.webp', previous: 'In Search of Adventure', previousImage: '/assets/lesson-covers/6si-unit-1.webp',
    nextUnit: { title: 'Identity', href: '/identity', image: '/assets/lesson-covers/6si-unit-3.webp' }
  },
  '5SI': {
    theme: 'amc', title: 'A Monster Calls', subtitle: 'Three stories, one truth, and a monster at the window.',
    image: '/lessons/5si/unit-2/assets/resources/0a6912665f9149b7.webp', previous: 'Short Stories', previousImage: '/assets/practice/the-story-teller.jpg',
    nextUnit: { title: 'Ballads', href: '/ballads', image: '/assets/lesson-covers/5si-unit-3.webp' }
  },
  'ESLC5': {
    label: 'ESLC5', theme: 'esl', title: "Let's Talk",
    subtitle: 'Build confidence in speaking, asking questions and sharing your ideas.',
    image: '/lessons/esl-support/assets/lesson-1.webp', path: 'esl-support', unit: 1
  }
};
classUnits.ESLC4 = { ...classUnits.ESLC5, label: 'ESLC4' };
const panels = document.getElementById('panels');
const tabs = [...document.querySelectorAll('.tab')];

panels.innerHTML = classes.map((className, index) => {
  const unit = classUnits[className];
  const base = '/lessons/' + (unit.path || className.toLowerCase()) + '/';
  const currentUnit = unit.unit || 2;
  return `
  <section class="panel" id="panel-${className}" role="tabpanel" aria-labelledby="tab-${className}" ${index ? 'hidden' : ''}>
    <div class="class-heading"><h1>${unit.label || className} classroom</h1></div>
    <div class="hub-destinations">
      <a class="unit-cover" href="${withEslClass(base + 'unit-' + currentUnit + '/', className)}">
        <img src="${unit.image}" alt="" fetchpriority="high">
        <div class="unit-cover-copy"><p class="hub-eyebrow">Current unit · Unit ${currentUnit}</p><h2>${unit.title}</h2>
          <p>${unit.subtitle}</p><span class="hub-action">Explore the unit <span aria-hidden="true">→</span></span>
        </div>
      </a>
      <div class="hub-secondary">
        ${unit.nextUnit ? `
        <a class="hub-destination" href="${unit.nextUnit.href}">
          <img class="hub-thumbnail" src="${unit.nextUnit.image}" alt="" loading="lazy">
          <p class="hub-eyebrow">Unit 3</p><h2>${unit.nextUnit.title}</h2>
          <span class="hub-action">Play the intro <span aria-hidden="true">→</span></span>
        </a>` : ''}
        ${ESL_CLASSES.includes(className) ? `
        <a class="hub-destination" href="${withEslClass(base + 'unit-1/', className)}">
          <img class="hub-thumbnail" src="/lessons/esl-support/unit-1/assets/park.webp" alt="" loading="lazy">
          <p class="hub-eyebrow">Unit 1</p><h2>Speaking &amp; communication</h2><p>Personal introductions, questions, descriptions and opinions.</p>
          <span class="hub-action">Browse lessons <span aria-hidden="true">→</span></span>
        </a>
        <a class="hub-destination" href="${withEslClass(base + 'unit-1/lesson-1/', className)}">
          <p class="hub-eyebrow">Lesson 1</p><h2>Let's Talk</h2><p>Open the first speaking-support activity.</p>
          <span class="hub-action">Open activity <span aria-hidden="true">→</span></span>
        </a>` : `
        <a class="hub-destination" href="${base}unit-1/">
          <img class="hub-thumbnail" src="${unit.previousImage}" alt="" loading="lazy">
          <p class="hub-eyebrow">Unit 1</p><h2>${unit.previous}</h2><p>Earlier lessons and student materials.</p>
          <span class="hub-action">Browse lessons <span aria-hidden="true">→</span></span>
        </a>
        <a class="hub-destination" href="/classroom.html?class=${className}&amp;section=resources">
          <p class="hub-eyebrow">Resources</p><h2>Games &amp; practice</h2><p>Revisit ideas and try a new challenge.</p>
          <span class="hub-action">Open resources <span aria-hidden="true">→</span></span>
        </a>`}
      </div>
    </div>
  </section>`;
}).join('');

function select(tab, persist = true) {
  tabs.forEach(item => {
    const selected = item === tab;
    const panel = document.getElementById('panel-' + item.dataset.class);
    item.setAttribute('aria-selected', selected);
    item.tabIndex = selected ? 0 : -1;
    panel.hidden = !selected;
  });
  document.body.dataset.deckTheme = classUnits[tab.dataset.class].theme;
  rememberEslClass(tab.dataset.class);
  if (persist) {
    try {
      localStorage.setItem('syls-corner-class', tab.dataset.class);
      const url = new URL(location.href);
      url.searchParams.set('class', tab.dataset.class);
      history.replaceState(null, '', url);
    } catch {}
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => select(tab));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    select(tabs[next]);
    tabs[next].focus();
  });
});

const requested = new URLSearchParams(location.search).get('class');
let saved;
try { saved = localStorage.getItem('syls-corner-class'); } catch {}
const migrations = { '6ABCD': '6LVA', '6H': '6SI', '5EFG': '5SI', 'ESL': 'ESLC5' };
const initial = migrations[requested] || requested || migrations[saved] || saved;
select(tabs.find(tab => tab.dataset.class === initial) || tabs[0], false);
applyEslContext();
document.getElementById('year').textContent = new Date().getFullYear();

})();
