/* Sugere tópicos, do básico ao doutor, para uma área que a pessoa quer criar.
   1. Trilha pronta (js/trilhas.js). 2. Assuntos da Wikipédia em português. 3. Roteiro geral. */
(function () {
  const chave = (t) => Edital.limpo(t).replace(/[^a-z0-9+#]+/g, " ").trim().split(" ").filter((p) => !/^(?:d[aeo]s?|e|em|n[ao]s?|a|o|as|os|para|estud[ao]r?s?|curso|introducao|area|sobre|quero)$/.test(p)).map((p) => p.replace(/oes$/, "ao").replace(/(..)s$/, "$1")).join(" ");
  /* "Quero aprender automações" fala de "automações". */
  const VERBO = /^(?:eu|quero|queria|gostaria|preciso|vou|poder|de|a|muito|mais|melhor|um pouco|tudo|sobre|me|aprender|estudar|entender|compreender|conhecer|dominar|saber|aprofundar|melhorar|come[çc]ar|formar|ir bem|passar|n[ao]s?|em|prova|curso|mat[ée]ria|disciplina|d[aeo]s?|com|o|os|as)(?=\s)\s+/i;
  function assunto(objetivo) {
    let t = String(objetivo).replace(/\s+/g, " ").replace(/[.!?]+$/, "").trim() + " ", a;
    do { a = t; t = t.replace(VERBO, ""); } while (t !== a);
    t = t.trim(); return chave(t) ? t : "";
  }
  const TODAS = BIBLIOTECA.trim().split(/^@/m).filter(Boolean).map((b) => {
    const [cab, ...ls] = b.trim().split("\n"), [nome, outros = ""] = cab.split("|");
    return { nome, chaves: [...new Set([nome, ...outros.split(";")].map(chave).filter(Boolean))], topicos: ls.map((l) => { const [, n, t, s] = l.match(/^([1-5]) (.+?): (.+)$/); return { nivel: +n, nome: t, subs: s.split("; ") }; }) };
  });

  /* Quantas letras mudam entre duas palavras, para aceitar um erro de digitação. */
  function troca(a, b) {
    let l = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = n; }
    return l[b.length];
  }
  function pronta(nome) {
    const k = chave(nome); if (!k) return null;
    return TODAS.find((t) => t.chaves.includes(k))
      || TODAS.find((t) => t.chaves.some((c) => c.length > 7 && k.length > 7 && c[0] === k[0] && c.split(" ").length === k.split(" ").length && troca(c, k) === 1)) || null;
  }

  const FORA = /^(?:referencias?|ver tambem|veja tambem|ligac|bibliograf|notas?\b|galeria|leitura|fontes|citac|links|externas|outros projetos|predefini)/;
  const BASE = /^(?:etimolog|histor|origem|origens|definic|conceito|introduc|o que|visao geral|terminolog|nomenclatura|caracteristic|antecedentes|significado)/;
  const semMarca = (t) => String(t).replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;|&#160;/g, " ").replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim().slice(0, 160);

  /* Seções do artigo viram tópicos, e as partes de cada seção viram subtópicos. */
  function deSecoes(secoes) {
    const r = []; let atual = null;
    for (const s of secoes || []) {
      const nome = semMarca(s.line); if (!nome) continue;
      if (+s.toclevel === 1) { atual = FORA.test(Edital.limpo(nome)) ? null : { nome, subs: [] }; if (atual) r.push(atual); }
      else if (atual && atual.subs.length < 12 && !FORA.test(Edital.limpo(nome))) atual.subs.push(nome);
    }
    return r.slice(0, 16);
  }

  function montar(nome, achado) {
    const x = nome.trim(), r = [], por = (nivel, t, subs) => r.push({ nivel, nome: t, subs });
    por(1, "Primeiros passos em " + x, ["O que é e para que serve", "Vocabulário essencial", "História e origem", "Principais nomes da área", "Onde aparece no dia a dia"]);
    por(1, "Base necessária para " + x, ["O que é preciso saber antes", "Materiais e ferramentas", "Fontes confiáveis para estudar"]);
    const ts = deSecoes(achado?.secoes), base = ts.filter((t) => BASE.test(Edital.limpo(t.nome))), resto = ts.filter((t) => !base.includes(t)), meio = Math.ceil(resto.length / 2);
    /* "História" sozinho não diz de que assunto é. */
    const completo = (t) => (t.nome.split(" ").length < 3 ? t.nome + " (" + x + ")" : t.nome);
    base.forEach((t) => por(1, completo(t), t.subs));
    por(2, "Fundamentos de " + x, ["Conceitos centrais", "Tipos e classificações", "Técnicas ou regras básicas", "Exercícios e casos simples", "Erros comuns"]);
    resto.slice(0, meio).forEach((t) => por(2, completo(t), t.subs));
    por(3, "Teoria e prática de " + x, ["Teorias e modelos principais", "Métodos e ferramentas profissionais", "Normas, ética e segurança", "Estudos de caso", "Projeto próprio"]);
    resto.slice(meio).forEach((t) => por(3, completo(t), t.subs));
    const temas = [...new Set((achado?.temas || []).map(semMarca))].filter((t) => t && chave(t) !== chave(x) && !/^(?:lista|anexo|categoria|predefini|portal)/i.test(t));
    if (temas.length) por(3, "Assuntos ligados a " + x, temas.slice(0, 15));
    const ramos = [...new Set((achado?.ramos || []).map(semMarca))].filter((t) => t && chave(t) !== chave(x) && !/esboço|imagens|pessoas|por (?:país|ano|século)|nascidos|mortos/i.test(t));
    if (ramos.length) por(4, "Áreas de aprofundamento em " + x, ramos.slice(0, 15));
    por(4, "Métodos de pesquisa em " + x, ["Leitura de artigos científicos", "Revisão de literatura", "Métodos de coleta e análise", "Ética em pesquisa", "Projeto de mestrado"]);
    por(5, "Debates atuais em " + x, ["Perguntas ainda sem resposta", "Teorias em disputa", "Pesquisas recentes", "Ligação com outras áreas"]);
    por(5, "Pesquisa original em " + x, ["Escolha de um problema novo", "Contribuição para a área", "Escrita e publicação de artigos", "Tese e defesa"]);
    const ja = new Set();
    return r.filter((t) => { const k = t.nivel + Edital.limpo(t.nome); return !ja.has(k) && ja.add(k); }).map((t) => ({ ...t, subs: [...new Set(t.subs)] }));
  }

  /* Só o nome da área sai do aparelho. */
  async function naWikipedia(nome, buscar = globalThis.fetch) {
    const pedir = async (q) => {
      const c = new AbortController(), fim = setTimeout(() => c.abort(), 9000);
      try {
        const r = await buscar("https://pt.wikipedia.org/w/api.php?" + new URLSearchParams({ ...q, format: "json", formatversion: "2", origin: "*" }), { signal: c.signal, credentials: "omit", referrerPolicy: "no-referrer" });
        if (!r.ok) throw new Error("resposta " + r.status);
        return await r.json();
      } finally { clearTimeout(fim); }
    };
    const bom = (p) => !p.missing && !p.invalid && !(p.pageprops && "disambiguation" in p.pageprops);
    /* Primeiro o título exato, que também segue os redirecionamentos da Wikipédia. */
    let p = ((await pedir({ action: "query", titles: nome.replace(/[|#<>[\]{}]/g, " ").trim(), prop: "pageprops", ppprop: "disambiguation", redirects: "1" })).query?.pages || []).find(bom);
    const achados = p ? [] : (await pedir({ action: "query", generator: "search", gsrsearch: nome, gsrlimit: "6", gsrnamespace: "0", prop: "pageprops", ppprop: "disambiguation", redirects: "1" })).query?.pages || [];
    const k = chave(nome), ps = k.split(" "), serve = achados.filter(bom).sort((a, b) => a.index - b.index);
    /* O título precisa falar do mesmo assunto, senão a sugestão engana. */
    p ||= serve.find((a) => chave(a.title) === k) || serve.find((a) => { const t = chave(a.title).split(" "); return ps.every((x) => t.includes(x)); });
    if (!p) return null;
    const [art, cat] = await Promise.all([
      pedir({ action: "parse", page: p.title, prop: "sections", redirects: "1" }),
      pedir({ action: "query", list: "categorymembers", cmtitle: "Categoria:" + p.title, cmtype: "page|subcat", cmlimit: "60" }).catch(() => ({})),
    ]);
    const ms = cat.query?.categorymembers || [];
    return { titulo: p.title, secoes: art.parse?.sections || [], temas: ms.filter((m) => m.ns === 0).map((m) => m.title), ramos: ms.filter((m) => m.ns === 14).map((m) => m.title.replace(/^[^:]+:/, "")) };
  }

  async function sugerir(nome, buscar) {
    const t = pronta(nome);
    if (t) return { origem: "pronta", titulo: t.nome, topicos: structuredClone(t.topicos) };
    let achado = null, falhou = false;
    try { achado = await naWikipedia(nome, buscar); } catch { falhou = true; }
    const util = achado && (deSecoes(achado.secoes).length || achado.temas.length || achado.ramos.length);
    return { origem: util ? "wikipedia" : "geral", falhou, titulo: util ? achado.titulo : "", topicos: montar(nome, util ? achado : null) };
  }
  globalThis.Sugestoes = { sugerir, pronta, montar, assunto, nomes: TODAS.map((t) => t.nome), chave };
})();
