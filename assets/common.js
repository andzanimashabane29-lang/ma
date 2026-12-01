export const cartKey = 'madesus-cart';
export const pendingKey = 'madesus-pending';
export function load(key, fallback = null) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(key,JSON.stringify(value)); } catch { /* The current tab still works. */ }
}
export function setCount(count) {
  const badge = document.querySelector('#nav-count');
  badge.hidden = !count;
  badge.textContent = count;
  badge.closest('a').href = count ? 'menu.html#basket' : 'menu.html';
}
export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
}
export async function api(path, method = 'GET', data) {
  const result = await fetch(path,{method, cache:'no-store',
    headers:data ? {'Content-Type':'application/json'} : undefined, body:data ? JSON.stringify(data) : undefined});
  const json = await result.json().catch(() => null);
  if (!result.ok || !json) {
    const error = new Error(json?.message || 'Cannot reach the order service. Try again shortly.');
    error.status = result.status;
    throw error;
  }
  return json;
}
const cart = load(cartKey,{});
setCount(Object.values(cart).reduce((count,value) => count + (Number.isInteger(value) && value > 0 && value <= 9 ? value : 0),0));

const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('#main-nav');
if (navToggle && nav) {
  const header = nav.closest('.site-header');
  header.classList.add('has-nav-toggle');
  navToggle.hidden = false;

  function setNavOpen(open) {
    navToggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('nav-open', open);
  }

  navToggle.addEventListener('click', () => setNavOpen(navToggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setNavOpen(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('nav-open')) {
      setNavOpen(false);
      navToggle.focus();
    }
  });
  matchMedia('(max-width: 850px)').addEventListener('change', () => setNavOpen(false));
}
