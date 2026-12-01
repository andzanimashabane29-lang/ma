import { money, modeName, shortCode, statuses, statusNames } from './catalog.js';
import { api, escapeHtml } from './common.js';

const ticket = document.querySelector('#ticket');
const feedback = document.querySelector('#ticket-status');
let id = location.hash.slice(1);
let lastStatus;
let timer;

function render(order) {
  if (lastStatus === order.status) return;
  lastStatus = order.status;
  const step = statuses.indexOf(order.status);
  const title = ['Your order was received','Your order is being prepared',order.mode === 'takeaway' ? 'Your order is ready to collect' : 'Your dine-in order is ready','Your order is complete'][step];
  const guidance = ['Your order has reached the kitchen queue.','This page updates as the kitchen prepares your order.','Check in with the team when you arrive.','The kitchen has closed your ticket.'][step];
  ticket.innerHTML = `<p class="eyebrow ticket-label">${shortCode(order.id)} · ${modeName(order.mode, order.seats)}</p><h2>${title}</h2><p class="ticket-guidance">${guidance}</p>
    <ol class="progress" aria-label="Order progress">${statusNames.map((label,i) => `<li class="${i <= step ? 'done' : ''}" ${i === step ? 'aria-current="step"' : ''}>${label}</li>`).join('')}</ol>
    <ul class="ticket-items">${order.items.map(item => `<li>${item.quantity} × ${escapeHtml(item.name)}</li>`).join('')}</ul>
    <div class="receipt-total"><span>Total</span><strong>${money(order.total)}</strong></div>`;
  feedback.textContent = title + '.';
}
async function refresh() {
  try {
    const order = await api('/api/orders/' + id);
    const prior = lastStatus;
    render(order);
    if (prior === lastStatus && feedback.textContent.startsWith('Connection')) feedback.textContent = '';
    if (order.status === 'completed') return;
  } catch (error) {
    if (error.status === 404) { ticket.textContent = error.message; return; }
    if (error.status === 401) {
      ticket.textContent = 'Sign in to see your order.';
      const link = document.createElement('a');
      link.href = '/api/auth/google?next=track';
      link.textContent = 'Sign in with Google';
      link.className = 'underlink';
      ticket.append(document.createElement('br'),link);
      return;
    }
    feedback.textContent = 'Connection interrupted. Retrying automatically.';
  }
  timer = setTimeout(refresh,3500);
}
async function start() {
  if (!id) {
    try {
      const data = await api('/api/account');
      id = data.orders[0]?.id;
    } catch {
      ticket.textContent = 'Order tracking is temporarily unavailable.';
      return;
    }
  }
  if (/^[0-9a-f-]{36}$/.test(id || '')) {
    refresh();
    window.addEventListener('pagehide',() => clearTimeout(timer));
    window.addEventListener('pageshow',event => { if (event.persisted) refresh(); });
    window.addEventListener('hashchange',() => location.reload());
  } else {
    ticket.textContent = '';
    const link = document.createElement('a');
    link.href = 'account.html';
    link.className = 'underlink';
    link.textContent = 'View order history in your account';
    ticket.append(link);
  }
}
start();
