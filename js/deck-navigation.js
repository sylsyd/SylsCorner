(async function () {
const { ESL_CLASSES, resolveEslClass, applyEslContext } = await import('/js/esl-context.js');
applyEslContext();
for (const select of document.querySelectorAll('[data-deck-switch]')) {
  select.addEventListener('change', () => {
    location.href = '/classes.html?class=' + encodeURIComponent(select.value);
  });
}

const path = location.pathname.match(/\/lessons\/(5si|6si|6lva|esl-support)\/unit-(\d+)(?:\/week-(\d+))?\/lesson-\d+/);
const back = document.querySelector('body.student-activity .unit-return');
if (path && back && (path[3] || path[1] === 'esl-support')) {
  const [, classId, unit, week] = path;
  const units = {
    '5si': { title: 'A Monster Calls', theme: 'amc' },
    '6si': { title: 'Holes', theme: 'holes' },
    '6lva': { title: 'Irish Legends', theme: 'legends' },
    'esl-support': { title: 'Speaking support', theme: 'esl', label: resolveEslClass() }
  };
  const active = units[classId];
  const classKey = classId === 'esl-support' ? resolveEslClass() : classId.toUpperCase();
  document.body.dataset.deckTheme = active.theme;
  document.body.classList.add('deck-navigation-ready');
  const nav = document.createElement('nav');
  nav.className = 'deck-activity-bar';
  nav.setAttribute('aria-label', 'Class and lesson navigation');
  const label = document.createElement('span');
  label.className = 'deck-activity-context';
  label.textContent = (active.label || classId.toUpperCase()) + ' · ' + (unit === '2' ? active.title : 'Unit ' + unit);
  back.textContent = week ? '← Week ' + week : '← Unit ' + unit;
  const select = document.createElement('select');
  select.className = 'deck-class-select';
  select.setAttribute('aria-label', 'Switch class');
  for (const className of ['6LVA', '6SI', '5SI', 'ESLC5', 'ESLC4']) {
    const option = new Option(className, className);
    option.selected = className === classKey;
    select.append(option);
  }
  select.addEventListener('change', () => {
    location.href = '/classes.html?class=' + encodeURIComponent(select.value);
  });
  const all = document.createElement('a');
  all.className = 'deck-all-classes';
  all.href = '/classes.html?class=' + classKey;
  all.textContent = 'All classes';
  nav.append(back, label, select, all);
  document.body.prepend(nav);
  applyEslContext(classKey);
  const hasSlides = document.querySelector('.slide') || (['6lva', 'esl-support'].includes(classId) && document.querySelector('main#stage'));
  if (hasSlides && typeof window.HTMLDialogElement?.prototype.showModal === 'function') {
    const pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'deck-pick-name';
    pick.textContent = 'Pick a name';
    pick.setAttribute('aria-haspopup', 'dialog');
    select.before(pick);
    pick.addEventListener('keydown', event => event.stopPropagation());
    let dialog, rollName, currentRequest;
    async function openPicker(request = {}) {
      if (!dialog) {
        dialog = document.createElement('dialog');
        dialog.className = 'deck-name-dialog';
        dialog.setAttribute('aria-labelledby', 'deck-name-title');
        dialog.innerHTML = '<div class="deck-name-heading"><h2 id="deck-name-title"></h2><button type="button" autofocus>Close</button></div><div class="deck-name-context"></div><div class="deck-name-controls"></div><div class="deck-name-actions"></div>';
        dialog.querySelector('h2').textContent = 'Pick a name · ' + (active.label || classKey);
        dialog.querySelector('button').addEventListener('click', () => dialog.close());
        dialog.addEventListener('keydown', event => event.stopPropagation());
        document.body.append(dialog);
      }
      if (dialog.open && !request.content) return;
      currentRequest = request;
      dialog.querySelector('.deck-name-context').replaceChildren(...(request.content ? [request.content] : []));
      dialog.querySelector('.deck-name-actions').replaceChildren(...(request.actions ? [request.actions] : []));
      dialog.classList.toggle('deck-name-reading', Boolean(request.content));
      if (!dialog.open) dialog.showModal();
      if (!rollName) {
        const controls = dialog.querySelector('.deck-name-controls');
        controls.textContent = 'Loading name randomiser…';
        try {
          await import('/tools/name-randomiser.js');
          rollName ||= window.SylCornerTools.createNameRandomiser(controls, {
            className: classKey,
            onSelect: name => { if (dialog.open) currentRequest?.onSelect?.(name); }
          });
        } catch (_) {
          controls.textContent = 'The name randomiser could not load. Close and try again.';
          return;
        }
      }
      if (dialog.open) rollName();
    }
    pick.addEventListener('click', () => openPicker());
    if (!ESL_CLASSES.includes(classKey) || classKey === 'ESLC4') addGroupMaker(pick, classKey);
    window.DeckNamePicker = {
      open: openPicker,
      close(content) {
        if (dialog?.open && (!content || currentRequest?.content === content)) dialog.close();
      }
    };
  }
  if (!document.getElementById('stage') && !document.getElementById('app')) {
    document.body.classList.add('deck-game-activity');
  }
}

function addGroupMaker(pickerButton, className) {
  const opener = document.createElement('button');
  opener.type = 'button';
  opener.className = 'deck-make-groups';
  opener.textContent = 'Make groups';
  opener.setAttribute('aria-haspopup', 'dialog');
  pickerButton.after(opener);
  opener.addEventListener('keydown', event => event.stopPropagation());

  const dialog = document.createElement('dialog');
  dialog.className = 'deck-name-dialog deck-group-dialog';
  dialog.setAttribute('aria-labelledby', 'deck-group-title');
  dialog.innerHTML = `
    <div class="deck-name-heading"><h2 id="deck-group-title"></h2><button type="button">Close</button></div>
    <fieldset class="deck-group-sizes"><legend>Students per group</legend></fieldset>
    <p class="deck-group-status" role="status"></p>
    <div class="deck-group-results"></div>`;
  dialog.querySelector('h2').textContent = 'Make groups · ' + className;
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => event.stopPropagation());
  const sizes = dialog.querySelector('fieldset');
  const status = dialog.querySelector('[role="status"]');
  const results = dialog.querySelector('.deck-group-results');

  for (const size of [2, 3, 4, 5]) {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.textContent = size;
    choice.setAttribute('aria-label', size + ' students per group');
    choice.setAttribute('aria-pressed', 'false');
    if (size === 2) choice.autofocus = true;
    sizes.append(choice);
    choice.addEventListener('click', async () => {
      try {
        await import('/tools/name-randomiser.js');
      } catch {
        status.textContent = 'Could not load the roster. Select a group size to try again.';
        return;
      }
      const groups = window.SylCornerTools.makeGroups(className, size);
      for (const button of sizes.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button === choice));
      }
      results.replaceChildren(...groups.map((names, index) => {
        const card = document.createElement('section');
        const heading = document.createElement('h3');
        heading.textContent = 'Group ' + (index + 1);
        const list = document.createElement('ul');
        for (const name of names) {
          const item = document.createElement('li');
          item.textContent = name;
          list.append(item);
        }
        card.append(heading, list);
        return card;
      }));
      status.textContent = groups.length + ' groups. Select a size again to reshuffle.';
    });
  }
  document.body.append(dialog);
  opener.addEventListener('click', () => dialog.showModal());
}

})();
