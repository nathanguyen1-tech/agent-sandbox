// Ticket AB#4157 (role-play). Each test name starts with the ID of the test case it proves (EN Description, section 4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchShops } from '../src/lib/directory.js';
import { SHOPS } from '../src/lib/shops.js';

test('TC-4157-01 search finds « Atelier Vélo » when the query has two spaces', () => {
  assert.deepEqual(searchShops(SHOPS, 'atelier  velo').map((s) => s.name), ['Atelier Vélo']);
});

test('TC-4157-02 a search with no match returns an empty list', () => {
  assert.deepEqual(searchShops(SHOPS, 'zzz'), []);
});
