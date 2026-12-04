// Pure logic of the shop directory. No DOM here, so it can be tested with node:test.

/** Lower-case and strip accents, so "Écrin" matches "ecrin". */
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Shops sorted by name, ignoring case and accents. Does not change the input. */
export function sortByName(shops) {
  return [...shops].sort((a, b) => normalize(a.name).localeCompare(normalize(b.name)));
}

/** Shops whose name contains the query, sorted by name. An empty query returns every shop. */
export function searchShops(shops, query) {
  const q = normalize(query);
  const found = q === '' ? shops : shops.filter((shop) => normalize(shop.name).includes(q));
  return sortByName(found);
}
