window.SylCornerTools = window.SylCornerTools || {};
const classRosters = {
  '6LVA': ['Arielle', 'Mathys', 'Ferdinand', 'Victor', 'Hugo', 'Louise', 'Siara Nais', 'Kerry', 'Alma', 'Philippine', 'Charlotte', 'Jules'],
  '6SI': ['Matteo', 'Amine', 'Leo', 'Henry', 'Eva', 'Elise', 'Julie', 'Valentine', 'Charlotte', 'Theodore', 'Elyana', 'Andreas', 'Sidonie', 'Noemie', 'Sarah', 'Elanor', 'Alex', 'Milan', 'Hugo', 'Louenn', 'Emma', 'Lea', 'Giuila', 'Xavier'],
  '5SI': ['Karl', 'Selene', 'Rayhane', 'Valentina', 'Elliott', 'Ayumi', 'Jeanne', 'Adelie', 'Louise', 'Halvyse', 'Manon', 'Leina', 'Christian', 'Keo', 'Arsene', 'Deesha', 'Amelia', 'Alexis', 'Leo', 'Octave', 'Victoria', 'Jade', 'Mengxi'],
  'ESLC5': ['Come', 'Elia', 'Emilien', 'Emma'],
  'ESLC4': ['Guilhem', 'Amir', 'Camille', 'Eloi', 'Romain', 'Paul', 'Celestine', 'Zelie', 'Daphne']
};

window.SylCornerTools.makeGroups = function makeGroups(className, size) {
  const names = [...classRosters[className === 'ESL' ? 'ESLC5' : className]];
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
  const groups = [];
  for (let start = 0; start < names.length; start += size) {
    groups.push(names.slice(start, start + size));
  }
  return groups;
};

window.SylCornerTools.createNameRandomiser = function createNameRandomiser(root, { className, onSelect } = {}) {
  if (className === 'ESL') className = 'ESLC5';
  const modeStorageKey = 'syls-corner-name-randomiser-mode';
  const rosters = Object.fromEntries(Object.entries(classRosters).map(([className, names]) => [className, [...names]]));
  let selectedClass = '';
  let rolling = false;
  let mode = 'keep';

  try {
    mode = localStorage.getItem(modeStorageKey) === 'remove' ? 'remove' : 'keep';
  } catch (error) {
    // The tool still works when browser storage is unavailable.
  }

  root.innerHTML = `
    <div class="class-picker" role="group" aria-label="Choose a class">
      ${Object.keys(rosters).map(className => `<button class="class-option" type="button" data-class="${className}">${className}</button>`).join('')}
    </div>
    <div class="mode-picker" role="group" aria-label="Choose what happens after a name is selected">
      <button class="mode-option" type="button" data-mode="keep">Keep names</button>
      <button class="mode-option" type="button" data-mode="remove">Remove after draw</button>
    </div>
    <p class="mode-help"></p>
    <div class="name-roller" aria-live="polite"><span class="roller-name">Choose a class</span></div>
    <button class="primary randomise-button" type="button" disabled>Draw a name</button>
    <p class="roster-status">Choose a class to begin.</p>`;

  const roller = root.querySelector('.name-roller');
  const rollerName = root.querySelector('.roller-name');
  const spin = root.querySelector('.randomise-button');
  const status = root.querySelector('.roster-status');
  const modeHelp = root.querySelector('.mode-help');

  function namesForSelectedClass() {
    return selectedClass ? rosters[selectedClass] : [];
  }

  function updateMode() {
    root.querySelectorAll('.mode-option').forEach(button => {
      button.classList.toggle('selected', button.dataset.mode === mode);
      button.setAttribute('aria-pressed', button.dataset.mode === mode);
    });
    modeHelp.textContent = mode === 'remove'
      ? 'Each name is drawn once per round. The roster refills automatically.'
      : 'Drawn names stay available for the next roll.';
  }

  function updateStatus() {
    const names = namesForSelectedClass();
    spin.disabled = !selectedClass || !names.length || rolling;
    if (!selectedClass) {
      status.textContent = 'Choose a class to begin.';
    } else if (!names.length) {
      status.textContent = `No names have been added for ${selectedClass} yet.`;
    } else {
      status.textContent = `${names.length} name${names.length === 1 ? '' : 's'} available in ${selectedClass}.`;
    }
  }

  function chooseClass(className, button) {
    if (rolling) return;
    selectedClass = className;
    root.querySelectorAll('.class-option').forEach(option => {
      option.classList.toggle('selected', option === button);
      option.setAttribute('aria-pressed', option === button);
    });
    rollerName.textContent = rosters[className].length ? `${className} is ready` : 'No names added yet';
    updateStatus();
  }

  function chooseMode(nextMode, button) {
    if (rolling) return;
    mode = nextMode;
    try {
      localStorage.setItem(modeStorageKey, mode);
    } catch (error) {
      // The selection remains active for this visit if browser storage is unavailable.
    }
    root.querySelectorAll('.mode-option').forEach(option => option.classList.toggle('selected', option === button));
    updateMode();
  }

  function rollName() {
    const names = namesForSelectedClass();
    if (!names.length || rolling) return;

    rolling = true;
    spin.textContent = 'Rolling...';
    roller.classList.add('rolling');
    updateStatus();

    const interval = window.setInterval(() => {
      rollerName.textContent = names[Math.floor(Math.random() * names.length)];
    }, 72);

    window.setTimeout(() => {
      window.clearInterval(interval);
      const chosenIndex = Math.floor(Math.random() * names.length);
      const chosenName = names[chosenIndex];
      rollerName.textContent = chosenName;
      roller.classList.remove('rolling');

      if (mode === 'remove') {
        names.splice(chosenIndex, 1);
        if (names.length) {
          status.textContent = `${chosenName} selected. ${names.length} left in this round.`;
        } else {
          names.push(...classRosters[selectedClass]);
          status.textContent = 'Everyone has had a turn. A new round is ready.';
        }
      } else {
        status.textContent = `${chosenName} selected. They stay in the draw.`;
      }

      rolling = false;
      spin.textContent = 'Draw again';
      spin.disabled = !names.length;
      onSelect?.(chosenName);
    }, 1450);
  }

  root.querySelectorAll('.class-option').forEach(button => button.addEventListener('click', () => chooseClass(button.dataset.class, button)));
  root.querySelectorAll('.mode-option').forEach(button => button.addEventListener('click', () => chooseMode(button.dataset.mode, button)));
  spin.addEventListener('click', rollName);
  updateMode();
  if (className && Object.hasOwn(rosters, className)) {
    const classPicker = root.querySelector('.class-picker');
    chooseClass(className, classPicker.querySelector('[data-class="' + className + '"]'));
    classPicker.hidden = true;
  }
  updateStatus();
  return rollName;
};
