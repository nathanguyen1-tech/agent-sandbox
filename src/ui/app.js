import { SHOPS } from '../lib/shops.js';
import { searchShops } from '../lib/directory.js';

const input = document.querySelector('#search');
const list = document.querySelector('#list');
const count = document.querySelector('#count');

function render() {
  const shops = searchShops(SHOPS, input.value);
  list.replaceChildren(
    ...shops.map((shop) => {
      const item = document.createElement('li');
      item.className = 'shop';
      item.innerHTML = `
        <span class="shop-name"></span>
        <span class="shop-meta"></span>
        <span class="shop-phone"></span>`;
      item.querySelector('.shop-name').textContent = shop.name;
      item.querySelector('.shop-meta').textContent = `${shop.category} · ${shop.city}`;
      item.querySelector('.shop-phone').textContent = shop.phone;
      return item;
    }),
  );
  count.textContent = shops.length === 1 ? '1 shop' : `${shops.length} shops`;
  if (shops.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No shop matches your search.';
    list.append(empty);
  }
}

input.addEventListener('input', render);
render();
