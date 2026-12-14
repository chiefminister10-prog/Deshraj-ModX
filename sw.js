/* Software Support service worker - no advertising code.
   Handles only our own "new tools" notifications. */

const OWN_VAPID_KEY = 'BPJP3rGEE3elUkYGBQeqqEE0iU8QMLbspfkKqLL8mdPsj33zSti9VlBRqj4EztSRPLACaOlpBajLE7CepvdaCDE';

function b64ToBytes(b64) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

function sameKey(buf, bytes) {
  if (!buf) return false;
  const a = new Uint8Array(buf);
  if (a.length !== bytes.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== bytes[i]) return false;
  return true;
}

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Remove any push subscription that was not created with our own key
    // (this clears the old ad-network subscriptions).
    try {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub && !sameKey(sub.options && sub.options.applicationServerKey, b64ToBytes(OWN_VAPID_KEY))) {
        await sub.unsubscribe();
      }
    } catch (e) {}
    await self.clients.claim();
  })());
});

async function dropForeignSubscription() {
  try {
    const sub = await self.registration.pushManager.getSubscription();
    if (sub && !sameKey(sub.options && sub.options.applicationServerKey, b64ToBytes(OWN_VAPID_KEY))) {
      await sub.unsubscribe();
    }
  } catch (e) {}
}

self.addEventListener('push', (event) => {
  let data = null;
  try { data = event.data ? event.data.json() : null; } catch (e) {}
  if (!data || !data.title || !data.url || data.url.indexOf('/') !== 0 && data.url.indexOf(self.location.origin) !== 0) {
    // not one of our own notifications (for example an old ad-network message): drop it and its subscription
    event.waitUntil(dropForeignSubscription());
    return;
  }
  event.waitUntil(self.registration.showNotification(data.title, {
    body: data.body || '',
    icon: data.icon || '/icon-192.png',
    data: { url: data.url || '/' }
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  })());
});
