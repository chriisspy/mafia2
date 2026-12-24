/* THE GAME'S FILES, KEPT ON THE PHONE (15 Dec 2026, his word: "yes build").
   Every picture, sound, json and script of the game is asked for as  file?v=<its own fingerprint>  (tools/asset_versions.py), so a given address
   never changes what it holds. That makes this safe:
     a file with ?v=   -> from the phone if it is there (no network at all); else fetched, kept, and any OLDER copy of the same file thrown out
     the page itself   -> always from the network first (a new build is seen at once); the kept copy only when the network fails
     version.txt, anything without ?v=, anything from another site (Firebase, Stripe, fonts) -> not touched
   Nothing is fetched ahead of time (the art is 137 MB): a file is kept the first time the game uses it. */
const CACHE = 'mafia2-files-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE && /^mafia2-/.test(k)) await caches.delete(k);
  await self.clients.claim(); })()));
const good = r => r && r.ok && r.status === 200 && r.type === 'basic';
async function keep(req, res) { try { const c = await caches.open(CACHE), u = new URL(req.url);
    await c.put(req, res);
    for (const k of await c.keys(u.origin + u.pathname, {ignoreSearch: true})) if (k.url !== req.url) await c.delete(k);   /* the older copies of this file */
  } catch (e) {} }
self.addEventListener('fetch', e => { const req = e.request; if (req.method !== 'GET') return; let u; try { u = new URL(req.url); } catch (x) { return; }
  if (u.origin !== self.location.origin || req.headers.has('range')) return;
  if (req.mode === 'navigate') { e.respondWith((async () => { try { const r = await fetch(u.href, {cache: 'no-cache', credentials: 'same-origin'});   /* (24 Dec 2026) past the browser's own 10 minute memory: that gave the old page again just after an update */
      if (good(r)) keep(new Request(u.origin + u.pathname), r.clone()); return r; }
      catch (x) { const c = await caches.open(CACHE), r = await c.match(u.origin + u.pathname); if (r) return r; throw x; } })()); return; }
  if (!u.searchParams.has('v') || /version\.txt$/.test(u.pathname) || u.searchParams.has('fresh')) return;
  e.respondWith((async () => { const c = await caches.open(CACHE), hit = await c.match(req); if (hit) return hit;
    const r = await fetch(req); if (good(r)) keep(req, r.clone()); return r; })()); });
