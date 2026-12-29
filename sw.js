/* Deixa o app abrir sem internet. Busca a versão nova primeiro e usa a cópia guardada se a rede falhar. */
const CACHE = "trilha-v2";
const ARQUIVOS = ["./", "index.html", "css/estilo.css", "manifest.webmanifest", "icones/icone.svg", "icones/icone-192.png",
  "fontes/overpass-latin-wght-normal.woff2", "fontes/overpass-latin-ext-wght-normal.woff2",
  "js/conteudo/humanas-1.js", "js/conteudo/humanas-2.js", "js/conteudo/exatas.js", "js/conteudo/concursos.js",
  "js/areas.js", "js/dados.js", "js/plano.js", "js/mapa.js", "js/firebase-config.js", "js/nuvem.js", "js/app.js"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("trilha-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia))); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
