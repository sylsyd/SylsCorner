import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

function context() {
  const saved = new Map();
  const sandbox = {
    location: { href: 'https://site.test/lessons/esl-support/unit-1/', search: '' },
    URL, URLSearchParams,
    localStorage: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) }
  };
  vm.runInNewContext(fs.readFileSync(new URL('../js/esl-context.js', import.meta.url), 'utf8')
    .replaceAll('export ', '') + '\nglobalThis.api={resolveEslClass,rememberEslClass,withEslClass};', sandbox);
  return sandbox;
}

test('old ESL links select ESLC5 while explicit ESLC4 selection persists', () => {
  const { api } = context();
  assert.equal(api.resolveEslClass(), 'ESLC5');
  api.rememberEslClass('ESLC4');
  assert.equal(api.resolveEslClass(), 'ESLC4');
  assert.equal(api.resolveEslClass('ESL'), 'ESLC5');
  assert.equal(api.resolveEslClass('ESLC5'), 'ESLC5');
  api.rememberEslClass('6SI');
  assert.equal(api.resolveEslClass(), 'ESLC4');
});

test('shared lesson links retain their class, other parameters and section', () => {
  const { api } = context();
  assert.equal(api.withEslClass('lesson-3/?view=full#listen', 'ESLC4'),
    '/lessons/esl-support/unit-1/lesson-3/?view=full&class=ESLC4#listen');
  assert.equal(api.withEslClass('/lessons/6si/unit-2/', '6SI'), '/lessons/6si/unit-2/');
});

test('ESLC4 has the supplied nine-name roster and ESLC5 retains its four names', () => {
  const sandbox = { window: {}, Math };
  vm.runInNewContext(fs.readFileSync(new URL('../tools/name-randomiser.js', import.meta.url), 'utf8'), sandbox);
  const names = key => Array.from(sandbox.window.SylCornerTools.makeGroups(key, 3).flat()).sort();
  assert.deepEqual(names('ESLC4'), ['Guilhem', 'Amir', 'Camille', 'Eloi', 'Romain', 'Paul', 'Celestine', 'Zelie', 'Daphne'].sort());
  assert.deepEqual(names('ESLC5'), ['Come', 'Elia', 'Emilien', 'Emma'].sort());
  assert.deepEqual(names('ESL'), names('ESLC5'));
});
