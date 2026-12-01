import { money, modeName, shortCode, statuses, statusNames } from './catalog.js';
import { api, escapeHtml } from './common.js';
const queue = document.querySelector('#queue');
const status = document.querySelector('#queue-status');
const feedback = document.querySelector('#queue-error');
const actions = ['Start preparing','Mark ready','Complete ticket'];
const root = '/api/kitchen';
let orders = [];
let refreshing = false;
let updating = false;

function render(next) {
  if (JSON.stringify(orders) === JSON.stringify(next) && queue.childElementCount) return;
  orders = next;
  const focus = document.activeElement?.dataset?.ticket;
  status.textContent = orders.filter(order => order.status !== 'completed').length + ' active tickets';
  queue.innerHTML = orders.map(order => {
    const step = statuses.indexOf(order.status);
    return `<article class="receipt"><p class="eyebrow ticket-label">${statusNames[step]} · ${modeName(order.mode, order.seats)}</p><h2>${shortCode(order.id)}</h2>
      <p>${escapeHtml(order.name)}</p><ul class="ticket-items">${order.items.map(item => `<li>${item.quantity} × ${escapeHtml(item.name)}</li>`).join('')}</ul><strong>${money(order.total)}</strong>
      ${step < 3 ? `<div><button type="button" class="button dark" data-ticket="${order.id}" data-from="${order.status}">${actions[step]}</button></div>` : ''}</article>`;
  }).join('') || '<p>New orders will appear here.</p>';
  if (focus) (queue.querySelector(`[data-ticket="${focus}"]`) || document.querySelector('#refresh-queue')).focus();
}
async function refresh() {
  if (refreshing || updating) return;
  refreshing = true;
  try {
    const next = await api(root);
    if (!updating) render(next);
    if (feedback.dataset.kind === 'refresh') feedback.hidden = true;
  } catch (error) {
    feedback.dataset.kind = 'refresh';
    feedback.textContent = error.message;
    feedback.hidden = false;
  } finally { refreshing = false; }
}
queue.addEventListener('click',async event => {
  const button = event.target.closest('[data-ticket]');
  if (!button || refreshing || updating) return;
  const {ticket,from} = button.dataset;
  updating = true;
  button.disabled = true;
  feedback.hidden = true;
  try {
    const result = await api(root + '/' + ticket,'PATCH',{from,to:statuses[statuses.indexOf(from) + 1]});
    render(orders.map(order => order.id === result.id ? result : order));
  } catch (error) {
    feedback.dataset.kind = 'update';
    feedback.textContent = error.message;
    feedback.hidden = false;
  } finally {
    button.disabled = false;
    updating = false;
    refresh();
  }
});
document.querySelector('#refresh-queue').addEventListener('click',() => { feedback.hidden = true; refresh(); });
refresh();
setInterval(refresh,3500);
