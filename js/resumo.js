/* Aparência, modelos e formatação dos resumos. */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* Em cada grupo, a primeira opção é o padrão. */
  const OPCOES = {
    cor: ["Cor de destaque", { grafite: "Grafite", azul: "Azul", turquesa: "Turquesa", verde: "Verde", laranja: "Laranja", vermelho: "Vermelho", rosa: "Rosa", roxo: "Roxo" }],
    tom: ["Cor da folha", { branca: "Branca", creme: "Creme", azul: "Azul", verde: "Verde", rosa: "Rosa", lilas: "Lilás" }],
    folha: ["Tipo de folha", { lisa: "Lisa", pautada: "Pautada", quadriculada: "Quadriculada", pontilhada: "Pontilhada" }],
    letra: ["Letra", { reta: "Reta", livro: "De livro", mao: "Escrita à mão" }],
    tam: ["Tamanho do texto", { normal: "Normal", pequeno: "Pequeno", grande: "Grande", enorme: "Muito grande" }],
    esp: ["Espaço entre linhas", { normal: "Normal", junto: "Menor", amplo: "Maior" }],
    tit: ["Títulos", { simples: "Simples", linha: "Sublinhados", faixa: "Com faixa" }],
  };
  /* Aceita só valores conhecidos, porque o visual também vem de cópias importadas. */
  const visual = (v) => Object.fromEntries(Object.entries(OPCOES).map(([k, [, ops]]) => [k, v && Object.hasOwn(ops, v[k]) ? v[k] : Object.keys(ops)[0]]));
  const atributos = (v) => Object.entries(visual(v)).map(([k, x]) => `data-${k}="${x}"`).join(" ");

  const MODELOS = {
    ideia: ["Ideia principal e pontos", "# Ideia principal\n\n\n# Pontos importantes\n- \n\n# Dúvidas\n- "],
    cornell: ["Cornell", "# Perguntas-chave\n- \n\n# Anotações\n\n\n# Resumo em poucas linhas\n> "],
    perguntas: ["Perguntas e respostas", "## Pergunta 1\n\n\n## Pergunta 2\n\n\n## Pergunta 3\n"],
    revisao: ["Lista de revisão", "# O que preciso saber\n- [ ] \n- [ ] \n\n# O que mais erro\n- \n\n# Revisar de novo em\n"],
    leitura: ["Livro ou texto", "# Sobre a obra\nAutor: \nÉpoca: \n\n# Do que trata\n\n\n# Trechos marcantes\n> \n\n# Minha opinião\n"],
    branco: ["Em branco", ""],
  };

  /* O texto é guardado com sinais simples, uma linha por vez:
     # título, ## subtítulo, - lista, 1. numerada, - [ ] tarefa, > quadro, **negrito**, *itálico* e ==marca-texto==.
     Quem usa não vê os sinais. Um sinal que faz parte do texto leva uma barra invertida antes. */
  const MARCAS = { "**": "b", "*": "i", "==": "m" };
  function trechos(s) {
    const ps = String(s).match(/\\[!-\/:-@\[-`{-~•]|\*\*|\*|==|[^\\*=]+|[\s\S]/g) || [], falta = {}, liga = { b: 0, i: 0, m: 0 }, r = [];
    for (const p of ps) if (MARCAS[p]) falta[p] = (falta[p] || 0) + 1;
    /* Um sinal sem par é texto comum. */
    const sobra = Object.fromEntries(Object.entries(falta).map(([k, n]) => [k, n % 2 === 1]));
    for (const p of ps) {
      if (MARCAS[p]) { falta[p]--; if (falta[p] || !sobra[p]) { liga[MARCAS[p]] ^= 1; continue; } }
      juntar(r, { x: p.length === 2 && p[0] === "\\" ? p[1] : p, ...liga });
    }
    return r;
  }
  function juntar(r, t) { const u = r[r.length - 1]; if (!t.x) return; if (u && !u.b === !t.b && !u.i === !t.i && !u.m === !t.m) u.x += t.x; else r.push({ x: t.x, b: t.b ? 1 : 0, i: t.i ? 1 : 0, m: t.m ? 1 : 0 }); }
  function ler(txt) {
    let n = 0;
    return String(txt || "").split("\n").map((l) => {
      let m, t = "p", resto = l, mais = {};
      if ((m = l.match(/^(#{1,2}) (.*)/))) { t = m[1].length === 1 ? "t" : "s"; resto = m[2]; }
      else if ((m = l.match(/^[-•] \[([ xX])\](?: (.*))?$/))) { t = "tar"; mais.ok = m[1] !== " "; resto = m[2] || ""; }
      else if ((m = l.match(/^[-•] (.*)/))) { t = "li"; resto = m[1]; }
      else if ((m = l.match(/^(\d{1,3})[.)] (.*)/)) && (+m[1] === 1 || +m[1] === n + 1)) { t = "num"; resto = m[2]; }
      else if ((m = l.match(/^> ?(.*)/))) { t = "q"; resto = m[1]; }
      return { t, ...mais, r: trechos(resto), _n: (n = t === "num" ? n + 1 : t === "p" && !resto.trim() ? n : 0) };
    });
  }
  const escapar = (x) => x.replace(/[\\*]/g, "\\$&").replace(/=(?==)|^=|=$/g, "\\=");
  function escrever(ls) {
    let n = 0;
    return ls.map((l) => {
      let s = "", liga = { b: 0, i: 0, m: 0 };
      const muda = (p) => { for (const [k, c] of Object.entries(MARCAS)) if (!!liga[c] !== !!p[c]) { s += k; liga[c] = p[c]; } };
      for (const p of l.r) { muda(p); s += escapar(p.x); }
      muda({});
      n = l.t === "num" ? n + 1 : l.t === "p" && !s.trim() ? n : 0;
      if (l.t === "p") return s.replace(/^(\d{1,3})(?=[.)] )/, "$1\\").replace(/^(?=#{1,2} |[-•] |>)/, "\\");
      return { t: "# ", s: "## ", li: "- ", num: n + ". ", tar: l.ok ? "- [x] " : "- [ ] ", q: "> " }[l.t] + s;
    }).join("\n");
  }
  /* Cor que identifica o marca-texto dentro da folha de escrita. O estilo troca pela cor certa do tema. */
  const COR_MARCA = "rgb(255, 224, 102)";
  const inl = (r) => r.map((p) => { let h = esc(p.x); if (p.m) h = `<span style="background-color:${COR_MARCA}">${h}</span>`; if (p.i) h = `<i>${h}</i>`; return p.b ? `<b>${h}</b>` : h; }).join("");
  const abre = (l) => `class="l" data-t="${l.t}"${l.t === "num" ? ` data-n="${l._n}"` : ""}${l.t === "tar" && l.ok ? ' data-ok="1"' : ""}`;
  /* As duas telas usam as mesmas linhas e o mesmo estilo, para escrever e ler ficarem iguais. */
  const editavel = (txt) => ler(txt).map((l) => `<div ${abre(l)}>${inl(l.r) || "<br>"}</div>`).join("");
  function formatar(txt) {
    if (!String(txt || "").trim()) return '<p class="fraco">Este resumo está vazio.</p>';
    return ler(txt).map((l, i) => {
      const h = inl(l.r) || "<br>", tag = { t: "h2", s: "h3" }[l.t] || "div";
      return `<${tag} ${abre(l)}>${l.t === "tar" ? `<label><input type="checkbox" data-c="r-tarefa" data-linha="${i}" ${l.ok ? "checked" : ""}>${h}</label>` : h}</${tag}>`;
    }).join("");
  }
  /* Marca ou desmarca a tarefa que está na linha i. */
  const marcarTarefa = (t, i, feita) => escrever(ler(t).map((l, k) => (k === i && l.t === "tar" ? { ...l, ok: feita } : l)));
  const cru = (l) => l.r.map((p) => p.x).join("");
  const limpo = (t) => ler(t).map(cru).join(" ").replace(/\s+/g, " ").trim();
  /* Texto para baixar, sem os sinais. */
  const puro = (t) => ler(t).map((l) => ({ li: "• ", num: l._n + ". ", tar: l.ok ? "[x] " : "[ ] " }[l.t] || "") + cru(l)).join("\n");

  const BOTOES = { t: ["Título"], s: ["Subtítulo"], b: ["Negrito"], i: ["Itálico"], m: ["Marca", "Marca-texto"], li: ["Lista"], num: ["Numerada", "Lista numerada"], tar: ["Tarefa"], q: ["Quadro"] };
  globalThis.Resumo = { OPCOES, MODELOS, BOTOES, COR_MARCA, visual, atributos, ler, escrever, editavel, formatar, marcarTarefa, limpo, puro, juntar };
})();
