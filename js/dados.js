/* Guarda os dados no aparelho e junta versões de aparelhos diferentes.
   Cada registro tem id, u (hora da última mudança) e x: 1 quando foi apagado. */
(function () {
  const COLECOES = ["topicos", "areas", "extras", "perguntas", "respostas", "simulados", "metas", "resumos", "mapas", "sessoes", "subs", "editais", "modelos", "gostos", "pastas"];
  const vazio = () => Object.fromEntries(COLECOES.map((c) => [c, {}]));

  /* Para cada registro vence a mudança mais recente. */
  function juntar(a, b) {
    const r = { ...a };
    for (const id in b) if (!r[id] || b[id].u > r[id].u) r[id] = b[id];
    return r;
  }
  const texto = (m) => JSON.stringify(Object.keys(m).sort().map((k) => [k, m[k].u]));
  const iguais = (a, b) => texto(a) === texto(b);

  const chave = (dono) => "trilha:" + dono;
  let dono = "local", D = vazio(), sujas = new Set(), aoMudar = () => {};

  function ler(d) {
    try { return { ...vazio(), ...JSON.parse(localStorage.getItem(chave(d)) || "{}") }; } catch { return vazio(); }
  }
  let avisoCheio = () => {};
  function gravar() {
    try { localStorage.setItem(chave(dono), JSON.stringify(D)); } catch { avisoCheio(); }
  }
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const Dados = {
    COLECOES, juntar, iguais, novoId, vazio,
    abrir(d) { dono = d; D = ler(d); sujas = new Set(); },
    get dono() { return dono; },
    get sujas() { return sujas; },
    todos: (c) => Object.values(D[c]).filter((r) => !r.x),
    um: (c, id) => { const r = D[c][id]; return r && !r.x ? r : null; },
    por(c, rec) {
      const id = rec.id || novoId();
      const antes = D[c][id];
      const u = Math.max(Date.now(), antes ? antes.u + 1 : 0);
      D[c][id] = { ...rec, id, u };
      delete D[c][id].x;
      sujas.add(c); gravar(); aoMudar();
      return D[c][id];
    },
    tirar(c, id) {
      const antes = D[c][id];
      D[c][id] = { id, u: Math.max(Date.now(), antes ? antes.u + 1 : 0), x: 1 };
      sujas.add(c); gravar(); aoMudar();
    },
    bruto: (c) => D[c],
    receber(c, mapa) { const j = juntar(D[c], mapa); const mudou = !iguais(j, D[c]); D[c] = j; if (mudou) gravar(); return mudou; },
    /* Passa para a conta o que foi feito antes do login. */
    adotarLocal() {
      const l = ler("local");
      let algo = false;
      for (const c of COLECOES) if (Object.keys(l[c]).length) { algo = true; D[c] = juntar(D[c], l[c]); sujas.add(c); }
      if (algo) { gravar(); localStorage.removeItem(chave("local")); }
      return algo;
    },
    esquecer(d) { localStorage.removeItem(chave(d)); if (d === dono) D = vazio(); },
    exportar: () => JSON.stringify({ app: "trilha-de-estudos", versao: 1, dados: D }, null, 1),
    importar(t) {
      const o = JSON.parse(t);
      if (o.app !== "trilha-de-estudos" || !o.dados) throw new Error("formato");
      for (const c of COLECOES) {
        const m = o.dados[c];
        if (!m || typeof m !== "object") continue;
        for (const id in m) if (!m[id] || typeof m[id].u !== "number") delete m[id];
        D[c] = juntar(D[c], m); sujas.add(c);
      }
      gravar(); aoMudar();
    },
    quandoMudar(f) { aoMudar = f; },
    quandoEncher(f) { avisoCheio = f; },
  };
  globalThis.Dados = Dados;
})();
