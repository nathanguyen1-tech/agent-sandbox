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

test('TC-4156-03 searching "cafe" lists only Café Lumière', () => {
  const result = searchShops(SHOPS, 'cafe');
  assert.deepEqual(result.map((s) => s.name), ['Café Lumière']);
});
