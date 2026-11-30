const products = new Map(menu.map(item => [item.id, item]));
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const json = (data, status = 200) => Response.json(data, {status, headers:{'Cache-Control':'no-store'}});
const error = (message, status = 400) => json({message}, status);
const noStore = {'Cache-Control':'no-store'};

function liveStaff(account, env) {
  if (!account || account.email !== env.MADE_LIVE_STAFF_EMAIL?.trim().toLowerCase()) return false;
  return env.MADE_LIVE_STAFF_SUBJECT ? account.google_subject === env.MADE_LIVE_STAFF_SUBJECT : account.email.endsWith('@gmail.com');
}
function detail(order, includeName = false) {
  const result = { id:order.id, mode:order.mode, seats:order.seats, items:JSON.parse(order.items), total:order.total, status:order.status, createdAt:order.created_at, updatedAt:order.updated_at };
  if (includeName) result.name = order.name;
  return result;
}
async function body(request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return null;
  let bytes = 0;
  let content = '';
  const decoder = new TextDecoder();
  try {
    if (!request.body) return null;
    for await (const chunk of request.body) {
      bytes += chunk.byteLength;
      if (bytes > 16384) return null;
      content += decoder.decode(chunk, {stream:true});
    }
    return JSON.parse(content + decoder.decode());
  } catch { return null; }
}
async function create(request, db, account) {
  const input = await body(request);
  if (!input || typeof input.id !== 'string' || !idPattern.test(input.id) ||
    typeof input.name !== 'string' || !input.name.trim() || input.name.trim().length > 60 ||
    !['takeaway','dine-in'].includes(input.mode) || !Array.isArray(input.items) ||
    !input.items.length || input.items.length > products.size) return error('Check your name, dining choice and basket.');
  const seats = input.mode === 'dine-in' ? input.seats : null;
  if (input.mode === 'dine-in' && ![2,4].includes(seats)) return error('Choose a table for two or four.');
  const seen = new Set();
  const lines = [];
  for (const line of input.items) {
    const item = products.get(line?.id);
    if (!item || seen.has(item.id) || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 9) return error('Choose up to nine of each dish.');
    seen.add(item.id);
    lines.push({ id:item.id, name:item.name, price:item.price, quantity:line.quantity });
  }
  lines.sort((a,b) => a.id.localeCompare(b.id));
  const items = JSON.stringify(lines);
  const total = lines.reduce((sum,item) => sum + item.price * item.quantity, 0);
  const now = Date.now();
  const inserted = await db.prepare(`INSERT INTO orders (id,name,mode,seats,items,total,status,created_at,updated_at,customer_id)
    VALUES (?,?,?,?,?,?,'received',?,?,?) ON CONFLICT(id) DO NOTHING`)
    .bind(input.id,input.name.trim(),input.mode,seats,items,total,now,now,account.google_subject).run();
  const saved = await db.prepare('SELECT * FROM orders WHERE id=?').bind(input.id).first();
  if (saved.customer_id !== account.google_subject || saved.name !== input.name.trim() || saved.items !== items || saved.mode !== input.mode || saved.seats !== seats) return error('This ticket belongs to an earlier basket. Refresh your order and try again.',409);
  return json(detail(saved), inserted.meta.changes ? 201 : 200);
}
async function handleApi(request, env, path) {
  const queue = path === '/api/kitchen';
  const staffOrder = path.startsWith('/api/kitchen/');
  if (path === '/api/auth/google' || path === '/api/auth/google-callback') return googleAuth(request,env);
  if (!env.DB) return error('Online ordering is temporarily unavailable.',503);
  const db = env.DB;
  if (!['GET','HEAD'].includes(request.method) && !sameOrigin(request)) return error('Open the website to continue.',403);
  const account = await customer(request,env);
  if (path === '/api/account' && request.method === 'GET') {
    const orders = account ? (await db.prepare('SELECT * FROM orders WHERE customer_id=? ORDER BY created_at DESC LIMIT 25')
      .bind(account.google_subject).all()).results.map(row => detail(row)) : [];
    return json({google:googleConfigured(env), ordering:orderingEnabled(env), staff:liveStaff(account,env), account:account ? {name:account.name} : null, orders});
  }
  if (path === '/api/auth/sign-out' && request.method === 'POST') {
    const token = cookieValue(request,googleSessionCookie);
    if (tokenPattern.test(token || '')) await db.prepare('DELETE FROM customer_sessions WHERE token_hash=?').bind(await digest(token)).run();
    return authRedirect('/account.html',[secureCookie(googleSessionCookie,'',0)]);
  }
  if ((queue || staffOrder) && !liveStaff(account,env)) return error('This area is for the restaurant team.',403);
  if (path === '/api/orders' && request.method === 'POST') {
    if (!orderingEnabled(env)) return error('Online ordering is currently closed.',503);
    if (!account) return error('Sign in with Google to place your order.',401);
    return create(request, db, account);
  }
  if (queue && request.method === 'GET') {
    const {results} = await db.prepare(`SELECT * FROM orders WHERE customer_id IS NOT NULL AND (status!='completed' OR updated_at>=?) ORDER BY (status='completed'), created_at DESC LIMIT 120`)
      .bind(Date.now() - 86400000).all();
    return json(results.map(row => detail(row,true)));
  }
  const id = path.split('/').at(-1);
  if (!idPattern.test(id)) return error('Ticket not found.',404);
  if (path === '/api/orders/' + id && request.method === 'GET') {
    if (!account) return error('Sign in with Google to track your order.',401);
    const order = await db.prepare('SELECT * FROM orders WHERE id=? AND customer_id=?').bind(id,account.google_subject).first();
    return order ? json(detail(order)) : error('Ticket not found.',404);
  }
  if (path === '/api/kitchen/' + id && request.method === 'PATCH') {
    const data = await body(request);
    const step = statuses.indexOf(data?.from);
    if (step < 0 || step >= statuses.length - 1 || statuses[step + 1] !== data.to) return error('Select the next ticket status.');
    const order = await db.prepare('UPDATE orders SET status=?, updated_at=? WHERE id=? AND status=? AND customer_id IS NOT NULL RETURNING *')
      .bind(data.to,Date.now(),id,data.from).first();
    return order ? json(detail(order,true)) : error('The ticket has already changed. Check the updated queue.',409);
  }
  return error('Page not found.',404);
}
export default {
  async fetch(request, env) {
    const {pathname} = new URL(request.url);
    if (pathname.startsWith('/api/')) {
      try { return await handleApi(request,env,pathname); }
      catch (failure) {
        console.error('Madesu order operation failed',failure.message);
        return error('The order service could not complete that request.',503);
      }
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null,{status:405});
    if (pathname === '/kitchen.html' && !liveStaff(await customer(request,env),env)) return authRedirect('/account.html?next=kitchen');
    const key = pathname === '/' ? '/index.html' : pathname;
    const asset = Object.hasOwn(assets,key) ? assets[key] : null;
    if (!asset) return new Response('Page not found',{status:404});
    const [type,encoded] = asset;
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(encoded),c => c.charCodeAt(0)),{
      headers:{'Content-Type':type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Cache-Control':key.startsWith('/assets/') && !key.endsWith('.js') && !key.endsWith('.css') ? 'public, max-age=86400' : 'no-cache'},
    });
  },
};
