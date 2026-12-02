const CACHE = "posture-coach-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];
const REMOTE = ["cdn.jsdelivr.net", "storage.googleapis.com"]; // MediaPipe 라이브러리/모델: 한 번 받으면 오프라인에서도 사용

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const same = u.origin === location.origin, remote = REMOTE.includes(u.hostname);
  if (!same && !remote) return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }))
  );
});
