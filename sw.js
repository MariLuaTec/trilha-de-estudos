/* O leitor de PDF, em bibliotecas/, é grande e só fica guardado depois do primeiro uso. */
/* Deixa o app abrir sem internet. Busca a versão nova primeiro e usa a cópia guardada se a rede falhar. */
const CACHE = "trilha-v14";
const ARQUIVOS = ["./", "index.html", "privacidade.html", "css/estilo.css", "manifest.webmanifest", "icones/icone.svg", "icones/icone-192.png",
  "fontes/overpass-latin-wght-normal.woff2", "fontes/overpass-latin-ext-wght-normal.woff2", "fontes/lora-latin-400-normal.woff2", "fontes/lora-latin-700-normal.woff2", "fontes/patrick-hand-latin-400-normal.woff2",
  "js/conteudo/administrativo.js", "js/conteudo/artes.js", "js/conteudo/biologia.js", "js/conteudo/constitucional.js", "js/conteudo/filosofia.js", "js/conteudo/fisica.js", "js/conteudo/geografia.js", "js/conteudo/historia.js", "js/conteudo/informatica.js", "js/conteudo/literatura.js", "js/conteudo/matematica.js", "js/conteudo/portugues.js", "js/conteudo/quimica.js", "js/conteudo/raciocinio.js", "js/conteudo/religioes.js", "js/conteudo/sociologia.js",
  "js/tema.js", "js/areas.js", "js/icones.js", "js/dados.js", "js/plano.js", "js/mapa.js", "js/resumo.js", "js/folha.js", "js/edital.js", "js/grade.js", "js/trilhas.js", "js/sugestoes.js", "js/firebase-config.js", "js/nuvem.js", "js/app.js"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("trilha-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    /* no-cache confere a versão com o site, para não misturar arquivos novos com antigos. */
    fetch(e.request.mode === "navigate" ? e.request : new Request(e.request, { cache: "no-cache" })).then((r) => {
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia))); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
