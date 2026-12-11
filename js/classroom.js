(async function () {
const { rememberEslClass, withEslClass, applyEslContext } = await import('/js/esl-context.js');
const validClasses = new Set(['6LVA', '6SI', '5SI', 'ESLC5', 'ESLC4']);
const destinations = {
  lessons: { label: 'Lessons', symbol: '≋', description: 'Lesson activities and learning materials will appear here.', emptyTitle: 'Lessons are on their way.', emptyCopy: 'This class does not have lesson materials posted yet.' },
  resources: { label: 'Resources', symbol: '◇', description: 'Extra materials, useful links and class activities.', emptyTitle: 'Resources are on their way.', emptyCopy: 'This class does not have extra resources posted yet.' }
};
const monsterCallsGames = [
  { title: 'Before Mum Wakes Up', href: '/games/before-mum-wakes-up.html', theme: 'a-monster-calls-showdown', copy: 'Help Conor get through the morning in his kitchen.' },
  { title: 'The Prince’s Ride', href: '/games/the-princes-ride.html', theme: 'a-monster-calls-showdown', copy: 'Ride through the kingdom from the monster’s first tale.' },
  { title: 'The Parsonage', href: '/games/the-parsonage.html', theme: 'a-monster-calls-showdown', copy: 'Explore the world of the parson and the apothecary.' },
  { title: 'One Leaf', href: '/games/one-leaf.html', theme: 'a-monster-calls-showdown', copy: 'Steer a yew leaf and collect lines from the novel.' },
  { title: 'Lily’s Note', href: '/games/lilys-note.html', theme: 'a-monster-calls-showdown', copy: 'Unfold the note while the teacher is looking away.' },
  { title: 'Spotlight', href: '/games/spotlight.html', theme: 'a-monster-calls-showdown', copy: 'Turn mirrors to light every face in the room.' },
  { title: 'Night Shift 12.06', href: '/games/night-shift-1206.html', theme: 'a-monster-calls-showdown', copy: 'Sneak through Grandma’s house and hide the yew clues before 12.07.' },
  { title: 'A Monster Calls Showdown', href: '/games/a-monster-calls-showdown/', theme: 'a-monster-calls-showdown', copy: 'Draft fighters from the novel and answer questions to land your attacks.' }
];
const games = {
  '6LVA': [
    { title: 'Irish Legends Showdown', copy: 'Draft legendary fighters and battle with Magic, Strength and Clever. Answer questions from the legends to land your attacks.', href: 'games/irish-legends-showdown/', theme: 'irish-legends-showdown' },
    { title: 'Irish Legends Word Search', copy: 'Find 50 characters, creatures, places and story words from Irish legends.', href: 'games/irish-legends-word-search.html', theme: 'irish-word-search' },
    { title: 'First Week English Games', copy: 'Fifteen ready-to-run English activities for the classroom.', href: 'games/first-week-english-games.html', theme: 'first-week' }
  ],
  '6SI': [
    { title: 'Holes Showdown', copy: 'Draft characters from Holes and face off in a two-team card battle.', href: 'games/holes-showdown/', theme: 'holes-showdown' },
    { title: 'Twelve Trials', copy: 'A classroom adventure game built around the twelve stages of a hero\'s journey.', href: 'games/twelve-trials.html', theme: 'twelve-trials' },
    { title: 'Conjunction Aura Farm', copy: 'Build stronger sentences by choosing the right conjunction.', href: 'games/conjunction-aura-farm.html', theme: 'aura-farm' }
  ],
  '5SI': [
    { title: 'A Monster Calls Games', theme: 'a-monster-calls-showdown', children: monsterCallsGames },
    { title: 'Venus Walk', copy: 'A ready-to-play classroom game for practising English.', href: 'games/venus-walk.html', theme: 'venus-walk' },
    { title: 'Between the Lines', copy: 'Practise spotting clues, making inferences and reading between the lines.', href: 'games/between-the-lines.html', theme: 'between-lines' },
    { title: 'Annotator', copy: 'Read closely, annotate key details and build stronger interpretations.', href: 'games/annotator.html', theme: 'annotator' }
  ]
};
const lessonItems = {
  'ESLC5': [{ title: "Let's Talk", copy: 'Unit 1 · First speaking-support lesson.', href: '/lessons/esl-support/unit-1/lesson-1/', theme: 'first-week' }],
  '6LVA': [{ title: 'Junior Detective', copy: 'Week 2 · Intro Unit reading resource.', href: '/lessons/6lva/unit-1/week-2/intro-unit/juniordetective.pdf', theme: 'junior-detective' }]
};
lessonItems.ESLC4 = lessonItems.ESLC5;
const params = new URLSearchParams(window.location.search);
const requestedClass = params.get('class') === 'ESL' ? 'ESLC5' : params.get('class');
const className = validClasses.has(requestedClass) ? requestedClass : '6LVA';
rememberEslClass(className);
const section = destinations[params.get('section')] ? params.get('section') : 'lessons';
const page = destinations[section];
const itemList = section === 'lessons' ? lessonItems[className] : games[className];

document.title = `${page.label} | ${className} | The Learning Deck`;
document.getElementById('eyebrow').textContent = `${className} classroom`;
document.getElementById('title').textContent = page.label;
document.getElementById('description').textContent = page.description;
document.getElementById('symbol').textContent = page.symbol;
document.getElementById('label').textContent = `${className} · ${page.label}`;
document.getElementById('empty-title').textContent = page.emptyTitle;
document.getElementById('empty-copy').textContent = page.emptyCopy;

if (itemList) {
  document.getElementById('resource-tabs').hidden = false;
  document.getElementById('empty-state').hidden = true;
  document.getElementById('games-panel').hidden = false;
  document.getElementById('games-label').textContent = `${className} · ${page.label}`;
  document.querySelector('.resource-tab').textContent = page.label;
  document.getElementById('games-title').textContent = itemList.length === 1 ? itemList[0].title : `${className} ${page.label.toLowerCase()}`;
  document.getElementById('games-copy').textContent = itemList.length === 1 ? itemList[0].copy : `Choose a ${section === 'lessons' ? 'lesson' : 'game'} to open in a new tab.`;
  const gameCard = (game, showDescription = false) => `
    <a class="game-card-link" href="${withEslClass(game.href, className)}" target="_blank" rel="noopener">
      <span class="game-preview game-preview--${game.theme}" aria-hidden="true">✦</span>
      <span class="game-link-copy">${showDescription
        ? `<span class="game-description">${game.copy}</span>`
        : `<span class="game-link-label">${section === 'lessons' ? 'Open lesson' : 'Open game'}</span>`
      }<span class="game-title">${game.title}</span></span>
      <span class="game-arrow" aria-hidden="true">→</span>
    </a>
  `;
  document.getElementById('games-list').innerHTML = itemList.map(game => game.children ? `
    <details class="game-group" id="monster-calls-games"${location.hash === '#monster-calls-games' ? ' open' : ''}>
      <summary class="game-card-link">
        <span class="game-preview game-preview--${game.theme}" aria-hidden="true">✦</span>
        <span class="game-link-copy"><span class="game-link-label">Browse games</span><span>${game.title}</span></span>
        <span class="game-arrow" aria-hidden="true">⌄</span>
      </summary>
      <div class="game-submenu">${game.children.map(child => gameCard(child, true)).join('')}</div>
    </details>
  ` : gameCard(game)).join('');
}

applyEslContext();
})();
