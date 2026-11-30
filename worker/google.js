const googleSessionCookie = '__Host-madesus-session';
const googleChallengeCookie = '__Host-madesus-google';
const returnPages = { account:'/account.html', store:'/menu.html#basket', track:'/track.html', kitchen:'/kitchen.html' };
const tokenPattern = /^[a-zA-Z0-9_-]{43}$/;
const sessionSeconds = 7 * 86400;

const googleConfigured = env => Boolean(env.GOOGLE_CLIENT_ID?.trim() && env.GOOGLE_CLIENT_SECRET?.trim());
function orderingEnabled(env) {
  const email = env.MADE_LIVE_STAFF_EMAIL?.trim().toLowerCase();
  return Boolean(googleConfigured(env) && env.MADE_ORDERING_ENABLED === 'true' && email &&
    (email.endsWith('@gmail.com') || env.MADE_LIVE_STAFF_SUBJECT));
}

function urlSafe(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function randomToken() {
  return urlSafe(crypto.getRandomValues(new Uint8Array(32)));
}
async function digest(value) {
  return urlSafe(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}
function cookieValue(request, key) {
  return request.headers.get('Cookie')?.split(';').map(part => part.trim()).find(part => part.startsWith(key + '='))?.slice(key.length + 1);
}
function secureCookie(key, value, maxAge) {
  return key + '=' + value + '; Path=/; Max-Age=' + maxAge + '; Secure; HttpOnly; SameSite=Lax';
}
function authRedirect(location, cookies = []) {
  const headers = new Headers({ Location:location, 'Cache-Control':'no-store', 'Referrer-Policy':'no-referrer' });
  for (const cookie of cookies) headers.append('Set-Cookie',cookie);
  return new Response(null,{status:303,headers});
}
async function customer(request, env) {
  const token = cookieValue(request,googleSessionCookie);
  if (!env.DB || !tokenPattern.test(token || '')) return null;
  return await env.DB.prepare('SELECT google_subject, email, name FROM customer_sessions WHERE token_hash=? AND expires_at>?')
    .bind(await digest(token),Date.now()).first();
}
function sameOrigin(request) {
  return request.headers.get('Origin') === new URL(request.url).origin;
}
async function googleAuth(request, env) {
  const url = new URL(request.url);
  if (!googleConfigured(env) || !env.DB) return authRedirect('/account.html?signin=unavailable');
  const redirectUri = url.origin + '/api/auth/google-callback';
  if (url.pathname === '/api/auth/google' && request.method === 'GET') {
    const state = randomToken();
    const verifier = randomToken();
    const next = url.searchParams.get('next');
    const page = Object.hasOwn(returnPages,next) ? next : 'account';
    const authorize = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authorize.search = new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:redirectUri,response_type:'code',
      scope:'openid email profile',state,code_challenge:await digest(verifier),code_challenge_method:'S256',prompt:'select_account'});
    return authRedirect(authorize.href,[secureCookie(googleChallengeCookie,[state,verifier,page].join('.'),600)]);
  }
  if (url.pathname !== '/api/auth/google-callback' || request.method !== 'GET') return error('Page not found.',404);
  const [state,verifier,page] = (cookieValue(request,googleChallengeCookie) || '').split('.');
  const clear = secureCookie(googleChallengeCookie,'',0);
  const failed = () => authRedirect('/account.html?signin=failed',[clear]);
  const code = url.searchParams.get('code');
  if (!tokenPattern.test(state || '') || !tokenPattern.test(verifier || '') || state !== url.searchParams.get('state') || !code) return failed();
  const tokens = await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({
    code,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:redirectUri,
    grant_type:'authorization_code',code_verifier:verifier,
  })});
  if (!tokens.ok) return failed();
  const { access_token } = await tokens.json();
  if (typeof access_token !== 'string' || !access_token) return failed();
  const result = await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer ' + access_token}});
  if (!result.ok) return failed();
  const profile = await result.json();
  if (typeof profile.sub !== 'string' || !profile.sub || profile.email_verified !== true || typeof profile.email !== 'string' || !profile.email) return failed();
  const name = typeof profile.given_name === 'string' ? profile.given_name.trim().slice(0,60) : '';
  const token = randomToken();
  const oldToken = cookieValue(request,googleSessionCookie);
  const now = Date.now();
  await env.DB.prepare('DELETE FROM customer_sessions WHERE expires_at<=? OR token_hash=?')
    .bind(now,tokenPattern.test(oldToken || '') ? await digest(oldToken) : '').run();
  await env.DB.prepare('INSERT INTO customer_sessions (token_hash,google_subject,email,name,expires_at) VALUES (?,?,?,?,?)')
    .bind(await digest(token),profile.sub,profile.email.toLowerCase(),name,now + sessionSeconds * 1000).run();
  return authRedirect(Object.hasOwn(returnPages,page) ? returnPages[page] : returnPages.account,[clear,secureCookie(googleSessionCookie,token,sessionSeconds)]);
}
