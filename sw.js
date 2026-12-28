const name = "orbit-study-v1-tasks";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((cache) =>
        cache.addAll([
          "./",
          "index.html",
          "style.css",
          "app.js",
          "sky.js",
          "icon.svg",
          "manifest.webmanifest",
          "192.png",
          "512.png",
        ]),
      ),
  );
self.onfetch = (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.open(name).then((cache) => cache.match(e.request)),
      ),
    );
};
