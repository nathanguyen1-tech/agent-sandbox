// Test names start with the ID of the test case they prove (TC-<story>-NN).
// TC-BASE-* are the baseline cases of the sample app, before any ticket.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, searchShops, sortByName } from '../src/lib/directory.js';
import { SHOPS } from '../src/lib/shops.js';

test('TC-BASE-01 an empty search lists every shop, sorted by name', () => {
  const result = searchShops(SHOPS, '   ');
  assert.equal(result.length, SHOPS.length);
  assert.deepEqual(
    result.map((s) => s.name),
    sortByName(SHOPS).map((s) => s.name),
  );
  assert.equal(result[0].name, 'Atelier Vélo');
});

test('TC-BASE-02 search ignores upper and lower case', () => {
  assert.deepEqual(searchShops(SHOPS, 'BREW').map((s) => s.id), [7]);
});

test('TC-BASE-03 search ignores accents', () => {
  assert.deepEqual(searchShops(SHOPS, 'ecrin').map((s) => s.id), [6]);
  assert.deepEqual(searchShops(SHOPS, 'cafe').map((s) => s.id), [1]);
});

test('TC-BASE-04 a search with no match returns an empty list', () => {
  assert.deepEqual(searchShops(SHOPS, 'zzz'), []);
});

test('TC-BASE-05 sorting does not change the original list', () => {
  const before = SHOPS.map((s) => s.id);
  sortByName(SHOPS);
  assert.deepEqual(SHOPS.map((s) => s.id), before);
  assert.equal(normalize(null), '');
});

test('TC-4159-01 search treats two spaces between words as one', () => {
  assert.deepEqual(searchShops(SHOPS, 'Café  Lumière').map((s) => s.id), [1]);
  assert.deepEqual(searchShops(SHOPS, 'Café Lumière').map((s) => s.id), [1]);
});

test('TC-4159-03 search ignores repeated and outer spaces, case and accents', () => {
  assert.deepEqual(searchShops(SHOPS, '   Pages   &   Co  ').map((s) => s.id), [8]);
  assert.deepEqual(searchShops(SHOPS, 'cafe   LUMIERE').map((s) => s.id), [1]);
});

test('TC-4159-04 a search with repeated spaces and no match returns an empty list', () => {
  assert.deepEqual(searchShops(SHOPS, 'Café  Soleil'), []);
});

test('TC-4159-06 only spaces lists every shop and a single-space name still matches', () => {
  const all = searchShops(SHOPS, '    ');
  assert.equal(all.length, 8);
  assert.deepEqual(all.map((s) => s.name), sortByName(SHOPS).map((s) => s.name));
  assert.equal(all[0].name, 'Atelier Vélo');
  assert.deepEqual(searchShops(SHOPS, 'Morning Brew').map((s) => s.id), [7]);
});

test('TC-4158-05 search behaviour is unchanged by the French heading and placeholder', () => {
  assert.deepEqual(searchShops(SHOPS, 'brew').map((s) => s.name), ['Morning Brew']);
  const cleared = searchShops(SHOPS, '');
  assert.equal(cleared.length, 8);
  assert.equal(cleared[0].name, 'Atelier Vélo');
  assert.deepEqual(searchShops(SHOPS, 'zzz'), []);
});
