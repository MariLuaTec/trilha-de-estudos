/* Contas de domínio e de tempo de estudo. Sem tela aqui, para poder testar. */
(function () {
  const HORAS = { zero: 4, basico: 2.5, revisao: 1.5 };
  const PESO = [1, 1, 1.25, 2, 3, 4]; // níveis mais altos pedem mais tempo
  const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const deIso = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const somar = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };

  /* respostas: última resposta de cada questão do tópico. */
  function desempenho(respostas) {
    const n = respostas.length, ok = respostas.filter((r) => r.ok).length;
    const pct = n ? Math.round((100 * ok) / n) : null;
    const nivel = n < 3 ? null : pct >= 80 ? "dominado" : pct < 50 ? "focar" : "praticar";
    return { n, ok, pct, nivel };
  }
  /* O simulado pesa mais que a marcação feita à mão. */
  function situacao(marcado, des) {
    if (des.nivel === "dominado" || des.nivel === "focar") return des.nivel;
    if (marcado === "dominado") return "dominado";
    if (marcado === "estudando" || des.n > 0) return "estudando";
    return "falta";
  }

  function diasDeEstudo(de, ate, dias) {
    const r = [];
    for (let d = de, i = 0; d <= ate && i < 1100; d = somar(d, 1), i++) if (dias.includes(deIso(d).getDay())) r.push(d);
    return r;
  }

  /* Alterna as áreas e põe primeiro os tópicos com mais erros. */
  function intercalar(itens) {
    const g = new Map();
    for (const i of [...itens].sort((a, b) => (b.sit === "focar") - (a.sit === "focar"))) {
      if (!g.has(i.area)) g.set(i.area, []);
      g.get(i.area).push(i);
    }
    const r = [], filas = [...g.values()];
    while (filas.some((f) => f.length)) for (const f of filas) if (f.length) r.push(f.shift());
    return r;
  }

  /* meta: { data, dias:[0..6], nivel, max, tops }; ctx: { hoje, area(id), sit(id), feitos(id) minutos antes de hoje,
     nivel(id) 1 a 5 e vistos(id) parte dos subtópicos já vista, de 0 a 1 (opcionais) } */
  function planejar(meta, ctx) {
    const base = HORAS[meta.nivel] * 60;
    const itens = meta.tops.map((id) => {
      const sit = ctx.sit(id), cheio = base * PESO[ctx.nivel?.(id) || 1];
      const feito = Math.max(ctx.feitos(id), cheio * (ctx.vistos?.(id) || 0));
      let min = sit === "dominado" ? 30 : sit === "focar" ? cheio * 1.25 : cheio;
      min = Math.max(sit === "focar" ? 30 : 0, min - feito);
      return { id, sit, area: ctx.area(id), min: Math.round(min / 5) * 5 };
    });
    const estudo = itens.reduce((s, i) => s + i.min, 0);
    const total = Math.ceil((estudo * 1.15) / 5) * 5; // 15% para revisão e simulados
    const datas = diasDeEstudo(ctx.hoje, somar(meta.data, -1), meta.dias);
    const nec = datas.length ? Math.max(total ? 15 : 0, Math.ceil(total / datas.length / 5) * 5) : null;
    const max = meta.max || null;
    const cabe = nec !== null && nec <= (max || 480);
    const porDia = nec === null ? 0 : Math.min(nec, max || 480);
    let termina = null;
    if (!cabe) {
      const n = Math.ceil(total / (max || 120));
      let d = ctx.hoje, c = 0;
      for (let i = 0; i < 3650 && meta.dias.length; i++, d = somar(d, 1)) if (meta.dias.includes(deIso(d).getDay()) && ++c >= n) { termina = somar(d, 1); break; }
    }
    const fila = intercalar(itens.filter((i) => i.min > 0).map((i) => ({ ...i })));
    const agenda = datas.map((dia) => {
      let livre = porDia;
      const blocos = [];
      while (livre >= 5 && fila.length) {
        const t = fila.shift();
        let m = Math.min(t.min, livre, 60);
        if (livre - m < 10) m = Math.min(t.min, livre);
        if (t.min - m < 10 && t.min <= livre) m = t.min;
        const b = blocos.find((x) => x.id === t.id);
        if (b) b.min += m; else blocos.push({ id: t.id, min: m });
        t.min -= m; livre -= m;
        if (t.min > 0) fila.splice(Math.min(2, fila.length), 0, t);
      }
      if (livre >= 10) blocos.push({ rev: true, min: livre });
      return { dia, blocos };
    });
    return { itens, estudo, total, nDias: datas.length, nec, porDia, cabe, termina, agenda, sobra: fila.length };
  }
  Object.assign(globalThis, { Plano: { HORAS, PESO, iso, deIso, somar, desempenho, situacao, diasDeEstudo, intercalar, planejar } });
})();
