/* 1回読んだページ・画像・書体を取っておき、次からすぐ出す。音源と動画はそのまま通す。（build.py が LIST を入れる） */
const N = 'orig-v1', LIST = ["img/01-s.webp?v=6c00dfd1", "img/02-s.webp?v=20cb3c25", "img/03-s.webp?v=bb026b5e", "img/04-s.webp?v=63696575", "img/05-s.webp?v=45c2155a", "img/06-s.webp?v=8074ce30", "img/07-s.webp?v=38aa548c", "img/08-s.webp?v=b768cd73", "img/09-s.webp?v=b9b016cd", "img/10-s.webp?v=70ec16e8", "img/11-s.webp?v=ec50394e", "img/12-s.webp?v=29ccf481", "img/14-s.webp?v=aed37679", "img/15-s.webp?v=4e227bb6", "img/16-s.webp?v=2185dfd6", "img/17-s.webp?v=7f6f544f", "img/18-s.webp?v=2674a4c0", "img/smile-s.webp?v=066fd45b", "img/demo177-s.webp?v=70ec7d4a", "img/demo194-s.webp?v=7bb24116", "img/01-l.webp?v=d03212ea", "img/02-l.webp?v=a8d928dc", "img/03-l.webp?v=b339f469", "img/04-l.webp?v=597d9c08", "img/05-l.webp?v=2ec6d91d", "img/06-l.webp?v=4b18401c", "img/07-l.webp?v=5704ef1f", "img/08-l.webp?v=07ca88ce", "img/09-l.webp?v=4b8fbf20", "img/10-l.webp?v=750512e1", "img/11-l.webp?v=8e454197", "img/12-l.webp?v=44d90424", "img/14-l.webp?v=96c8320c", "img/15-l.webp?v=c9be05ee", "img/16-l.webp?v=b8b9c493", "img/17-l.webp?v=dc0bde1a", "img/18-l.webp?v=5664a385", "img/smile-l.webp?v=a4c89fb2", "img/demo177-l.webp?v=8cc4a5d2", "img/demo194-l.webp?v=0819defe", "img/14-tab-guitar.webp?v=a17e6161", "img/14-tab-bass.webp?v=c0fa9624", "img/14-tab-bass-drum.webp?v=99daeec1", "img/14-tab-bass-key-5.webp?v=360a2ff0", "fonts/dela.woff2?v=23ff95ae", "midi/14.mid?v=2bc1f5d6", "midi/15.mid?v=9072a0d7", "midi/16.mid?v=b112217a", "manifest.webmanifest?v=1bd755a8", "icons/icon-32.png?v=1bd755a8", "icons/icon-192.png?v=1bd755a8", "icons/apple-touch-icon.png?v=1bd755a8"], CORE = ["fonts/dela.woff2?v=23ff95ae"];
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(c => c.addAll(['./', ...CORE])).catch(() => { }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.open(N).then(async c => {
  const ok = new Set(['./', ...LIST].map(u => new URL(u, self.registration.scope).href));
  for (const r of await c.keys()) if (!ok.has(r.url)) await c.delete(r);
}).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range') || /\.(mp3|mp4)$/.test(u.pathname)) return;
  if (q.mode === 'navigate') {
    const root = new URL('./', self.registration.scope).href; if (u.pathname !== new URL(root).pathname) return;
    // 新しいページを先に取りに行く。2秒で届かなければ、前に読んだページを出す（届いた分は次に使う）
    const p = fetch(q).then(async r => { if (r.ok) { const c = await caches.open(N); await c.put(root, r.clone()); } return r; });
    e.waitUntil(p.catch(() => { }));
    e.respondWith(new Promise((ok, ng) => {
      const old = () => caches.open(N).then(c => c.match(root));
      const t = setTimeout(() => old().then(r => r && ok(r)), 2000);
      p.then(r => { clearTimeout(t); ok(r); }, err => { clearTimeout(t); old().then(r => r ? ok(r) : ng(err)); });
    }));
    return;
  }
  if (!u.searchParams.has('v')) return;
  e.respondWith(caches.open(N).then(async c => { const h = await c.match(q.url); if (h) return h; const r = await fetch(q); if (r.ok && r.status === 200) e.waitUntil(c.put(q.url, r.clone())); return r; }));
});
