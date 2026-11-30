import { api } from './common.js';
import { money, shortCode, statuses, statusNames } from './catalog.js';

const status = document.querySelector('#account-status');
const signIn = document.querySelector('#google-signin');
const orders = document.querySelector('#account-orders');
const params = new URLSearchParams(location.search);
const next = params.get('next');
if (next === 'kitchen') signIn.href += '?next=kitchen';

try {
  const data = await api('/api/account');
  if (data.account) {
    status.textContent = data.account.name ? 'Signed in as ' + data.account.name + '.' : 'Signed in.';
    document.querySelector('#sign-out').hidden = false;
    document.querySelector('#kitchen-link').hidden = !data.staff;
    if (!data.orders.length) orders.textContent = 'Your orders will appear here.';
    for (const order of data.orders) {
      const line = document.createElement('li');
      const link = document.createElement('a');
      link.href = 'track.html#' + order.id;
      link.textContent = [shortCode(order.id),statusNames[statuses.indexOf(order.status)],money(order.total)].join(' · ');
      line.append(link);
      orders.append(line);
    }
  } else {
    signIn.hidden = !data.google;
    status.textContent = !data.google ? 'Google sign-in is currently unavailable.' :
      params.get('signin') === 'failed' ? 'Sign-in could not be completed. Please try again.' : 'Continue with your Google account.';
  }
} catch {
  status.textContent = 'Account services are temporarily unavailable.';
}
