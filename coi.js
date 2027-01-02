// The public page uses this service worker to let the browser share memory between particle workers.
/* service worker: COOP/COEP on every response in the page's folder (cross-origin isolation on a static host);
   cross-origin no-cors loads go without credentials, as COEP credentialless allows */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  let r = e.request;
  if (r.cache === 'only-if-cached' && r.mode !== 'same-origin') return;
  if (r.mode === 'no-cors' && new URL(r.url).origin !== self.location.origin)
    r = new Request(r, { credentials: 'omit' });
  e.respondWith(
    fetch(r).then((res) => {
      if (res.status === 0) return res;
      const h = new Headers(res.headers);
      h.set('Cross-Origin-Embedder-Policy', 'credentialless');
      h.set('Cross-Origin-Opener-Policy', 'same-origin');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    })
  );
});
