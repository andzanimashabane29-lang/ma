import { menu, money } from './catalog.js';
import { generatedMenuPhotos } from './menu-photos.js';
import { api, cartKey, pendingKey, load, save, setCount, escapeHtml } from './common.js';

const lookup = id => document.getElementById(id);
const filters = lookup('menu-filters');
const sections = lookup('menu-sections');
const search = lookup('menu-search');
const seats = lookup('seat-options');
const grid = lookup('menu-grid');
const form = lookup('checkout');
const lines = lookup('basket-lines');
const submit = lookup('place-order');
const feedback = lookup('order-error');
const latest = lookup('last-ticket');
const jump = document.querySelector('.basket-jump');
const products = new Map(menu.map(item => [item.id,item]));
const draft = load(cartKey,{});
const cart = new Map(menu.filter(({id}) => Number.isInteger(draft[id]) && draft[id] > 0 && draft[id] <= 9).map(({id}) => [id,draft[id]]));
let pending = load(pendingKey);
let service;
let submitting = false;

const params = new URLSearchParams(location.search);
const requested = params.get('category');
const requestedSection = params.get('section');
let category = menu.some(item => item.category === requested) ? requested : 'All';
let section = menu.find(item => item.category === category)?.group || (['Food','Drinks','All'].includes(requestedSection) ? requestedSection : 'Food');

function slug(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
}
function drawMenu() {
  const sectionItems = section === 'All' ? menu : menu.filter(item => item.group === section);
  const categories = ['All',...new Set(sectionItems.map(item => item.category))];
  const term = slug(search.value.trim());
  const matching = sectionItems.filter(item =>
    (category === 'All' || item.category === category) &&
    slug([item.name,item.description,item.category].join(' ')).includes(term)
  );
  for (const button of sections.querySelectorAll('button')) button.setAttribute('aria-pressed',String(button.dataset.section === section));
  for (const link of document.querySelectorAll('#main-nav a[href*="?section="]')) {
    if (new URL(link.href).searchParams.get('section') === section) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if (filters.dataset.section !== section) {
    filters.dataset.section = section;
    filters.innerHTML = categories.map(label => `<button type="button" data-category="${escapeHtml(label)}">${escapeHtml(label === 'All' ? 'All categories' : label)}</button>`).join('');
  }
  for (const button of filters.querySelectorAll('button')) button.setAttribute('aria-pressed',String(button.dataset.category === category));
  lookup('menu-results').textContent = matching.length + (matching.length === 1 ? ' option' : ' options');
  const groups = new Map();
  for (const item of matching) {
    if (!groups.has(item.category)) groups.set(item.category,[]);
    groups.get(item.category).push(item);
  }
  grid.innerHTML = [...groups].map(([label,items]) => `<section class="menu-category"><h2>${escapeHtml(label)}</h2><div class="menu-items">
    ${items.map(item => {
      const name = escapeHtml(item.name);
      const illustration = !item.photo && generatedMenuPhotos[item.id];
      const photo = item.photo ? 'assets/' + item.photo + '.webp' : illustration ? 'assets/menu-photos/' + illustration + '.webp' : '';
      return `<article class="menu-line">${photo ? `<figure class="menu-photo"><img src="${photo}" alt="" width="240" height="240" loading="lazy" decoding="async">${illustration ? '<figcaption>Illustration</figcaption>' : ''}</figure>` : ''}
      <div class="menu-line-copy"><h3>${name}</h3>${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}</div>
      <strong>${item.id === 'strips' ? 'From ' : ''}${money(item.price)}</strong>
      <button class="button dark" type="button" data-add="${item.id}" aria-label="Add ${name}">Add</button></article>`;
    }).join('')}</div></section>`).join('') || '<p>No menu items match this search.</p>';
}

function render() {
  let count = 0;
  let total = 0;
  lines.innerHTML = [...cart].map(([id,quantity]) => {
    const item = products.get(id);
    count += quantity;
    total += item.price * quantity;
    return `<div class="basket-line"><div><strong>${escapeHtml(item.name)}</strong><small>${money(item.price * quantity)}</small></div>
    <div class="qty"><button type="button" data-item="${id}" data-delta="-1" aria-label="Remove one ${escapeHtml(item.name)}">−</button>
    <span>${quantity}</span><button type="button" data-item="${id}" data-delta="1" aria-label="Add one ${escapeHtml(item.name)}">+</button></div></div>`;
  }).join('') || '<p>Your basket is empty.</p>';
  lookup('item-count').textContent = count + (count === 1 ? ' item' : ' items');
  lookup('basket-total').textContent = money(total);
    form.hidden = !count || !service?.ordering || !service.account;
  const access = lookup('checkout-access');
  access.hidden = !count || !form.hidden;
  lookup('checkout-google').hidden = !service?.ordering || Boolean(service.account);
  lookup('checkout-availability').textContent = !service ? 'Checking online ordering…' :
    service.ordering ? 'Sign in to send your order to the kitchen.' : 'Online ordering is currently closed. You can still browse the menu and build a basket.';
  jump.hidden = !count;
  jump.textContent = 'View basket (' + count + ')';
  setCount(count);
  save(cartKey,Object.fromEntries(cart));
}
function quantity(id,delta,restoreFocus = false) {
  if (!products.has(id) || submitting) return;
  const count = (cart.get(id) || 0) + delta;
  const name = products.get(id).name;
  if (count > 9) {
    lookup('menu-status').textContent = 'Maximum quantity for ' + name + ' is nine.';
    return;
  }
  if (count > 0) cart.set(id,count);
  else cart.delete(id);
  render();
  lookup('menu-status').textContent = count > 0 ? name + ', quantity ' + count + '.' : name + ' removed.';
  if (restoreFocus) (lines.querySelector(`[data-item="${id}"][data-delta="${delta}"]`) || lines.querySelector('button') || grid.querySelector(`[data-add="${id}"]`))?.focus();
}
filters.addEventListener('click',event => {
  const button = event.target.closest('[data-category]');
  if (button) {
    category = button.dataset.category;
    drawMenu();
  }
});
sections.addEventListener('click',event => {
  const button = event.target.closest('[data-section]');
  if (button && button.dataset.section !== section) {
    section = button.dataset.section;
    category = 'All';
    drawMenu();
  }
});
search.addEventListener('input',drawMenu);
function updateSeats() {
  seats.hidden = seats.disabled = new FormData(form).get('mode') !== 'dine-in';
}
form.addEventListener('change',event => {
  if (event.target.name === 'mode') updateSeats();
});
grid.addEventListener('click',event => {
  const button = event.target.closest('[data-add]');
  if (button) quantity(button.dataset.add,1);
});
lines.addEventListener('click',event => {
  const button = event.target.closest('[data-delta]');
  if (button) quantity(button.dataset.item,Number(button.dataset.delta),true);
});
form.addEventListener('submit',async event => {
  event.preventDefault();
  if (!cart.size || form.hidden || submitting) return;
  const details = Object.fromEntries(new FormData(form));
  details.name = details.name.trim();
  if (details.seats) details.seats = Number(details.seats);
  const items = [...cart].sort(([a],[b]) => a.localeCompare(b)).map(([id,quantity]) => ({id,quantity}));
  const signature = JSON.stringify([details.name,details.mode,details.seats,items]);
  if (pending?.signature !== signature) {
    pending = { id:crypto.randomUUID(), signature };
    save(pendingKey,pending);
  }
  feedback.hidden = true;
  submitting = submit.disabled = true;
  submit.textContent = 'Sending ticket…';
  try {
    const ticket = await api('/api/orders','POST',{...details,items,id:pending.id});
    save(cartKey,{});
    save(pendingKey,null);
    location.assign('track.html#' + ticket.id);
  } catch (error) {
    if (error.status === 409) {
      pending = null;
      save(pendingKey,null);
    }
    feedback.textContent = error.message;
    feedback.hidden = false;
    submitting = submit.disabled = false;
    submit.textContent = 'Place order';
  }
});
drawMenu();
updateSeats();
render();

api('/api/account').then(data => {
  service = data;
  const previous = data.orders[0];
  if (previous) {
    latest.href = 'track.html#' + previous.id;
    latest.hidden = false;
  }
  if (data.account?.name) lookup('order-name').value ||= data.account.name;
  render();
}).catch(() => {
  service = {ordering:false};
  render();
});
const featured = params.get('item');
if (products.has(featured)) search.value = products.get(featured).name;
if (featured) drawMenu();
