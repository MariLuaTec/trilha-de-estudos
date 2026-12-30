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

  const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>").replace(/==(.+?)==/g, "<mark>$1</mark>");
  const TAREFA = /^[-•] \[( |x|X)\] ?(.*)/;
  function formatar(t) {
    let h = "", aberto = "";
    const abre = (k, cls = "") => { if (aberto === k + cls) return; fecha(); h += `<${k}${cls ? ` class="${cls}"` : ""}>`; aberto = k + cls; };
    const fecha = () => { if (aberto) h += `</${aberto.match(/^(ul|ol|blockquote)/)[0]}>`; aberto = ""; };
    String(t || "").split("\n").forEach((l, i) => {
      const m = l.match(/^(#{1,2}) (.+)/), tar = l.match(TAREFA), u = l.match(/^[-•] (.+)/), o = l.match(/^(\d+)[.)] (.+)/), q = l.match(/^> ?(.*)/);
      if (m) { fecha(); h += `<h${m[1].length + 1}><span>${inl(m[2])}</span></h${m[1].length + 1}>`; }
      else if (tar) { abre("ul", "tarefas"); h += `<li><label><input type="checkbox" data-c="r-tarefa" data-linha="${i}" ${tar[1] === " " ? "" : "checked"}><span>${inl(tar[2]) || "Sem texto"}</span></label></li>`; }
      else if (u) { abre("ul"); h += `<li>${inl(u[1])}</li>`; }
      else if (o) { abre("ol"); h += `<li value="${+o[1]}">${inl(o[2])}</li>`; }
      else if (q) { if (q[1].trim()) { abre("blockquote"); h += `<p>${inl(q[1])}</p>`; } }
      else { fecha(); if (l.trim()) h += `<p>${inl(l)}</p>`; }
    });
    fecha(); return h || '<p class="fraco">Este resumo está vazio.</p>';
  }
  /* Marca ou desmarca a tarefa que está na linha i. */
  const marcarTarefa = (t, i, feita) => t.split("\n").map((l, k) => (k === i && TAREFA.test(l) ? l.replace(/\[[ xX]\]/, feita ? "[x]" : "[ ]") : l)).join("\n");
  const limpo = (t) => String(t || "").replace(/^(#{1,2} |[-•] \[[ xX]\] ?|[-•] ?|> ?)/gm, "").replace(/\*|==/g, "").replace(/\s+/g, " ").trim();

  /* Botões de formatação: marca o trecho escolhido ou o começo das linhas. Devolve o novo trecho e a seleção. */
  const BOTOES = { titulo: ["Título", "# "], sub: ["Subtítulo", "## "], negrito: ["Negrito", "**"], italico: ["Itálico", "*"], marca: ["Marca-texto", "=="], lista: ["Lista", "- "], num: ["Lista numerada", "1. "], tarefa: ["Tarefa", "- [ ] "], quadro: ["Quadro", "> "] };
  function aplicar(txt, ini, fim, qual) {
    const s = BOTOES[qual][1];
    if (/^(negrito|italico|marca)$/.test(qual)) {
      while (fim > ini && /\s/.test(txt[fim - 1])) fim--;
      while (ini < fim && /\s/.test(txt[ini])) ini++;
      const meio = txt.slice(ini, fim), n = s.length;
      const fora = txt.slice(ini - n, ini) === s && txt.slice(fim, fim + n) === s && !(qual === "italico" && txt.slice(ini - 2, ini) === "**" && txt.slice(ini - 3, ini) !== "***");
      if (fora && ini >= n) return { de: ini - n, ate: fim + n, novo: meio, ini: ini - n, fim: fim - n };
      const novo = meio.split("\n").map((l) => { const p = l.match(/^(#{1,2} |[-•] \[[ xX]\] |[-•] |\d+[.)] |> )?(.*)$/); return p[2] || !meio ? (p[1] || "") + s + p[2] + s : l; }).join("\n");
      return { de: ini, ate: fim, novo, ini: meio.includes("\n") ? ini : ini + n, fim: meio.includes("\n") ? ini + novo.length : fim + n };
    }
    const de = txt.lastIndexOf("\n", ini - 1) + 1, f = txt.indexOf("\n", Math.max(fim - (fim > ini && txt[fim - 1] === "\n" ? 1 : 0), de)), ate = f < 0 ? txt.length : f;
    const INICIO = /^(#{1,2} |[-•] \[[ xX]\] |[-•] |\d+[.)] |> )/, ls = txt.slice(de, ate).split("\n");
    const ja = (l) => { const p = l.match(INICIO)?.[0] || ""; return qual === "num" ? /^\d/.test(p) : qual === "tarefa" ? p.includes("[") : p === s; };
    const tirar = ls.every(ja); let n = 0;
    const novo = ls.map((l) => (ls.length > 1 && !l.trim() ? l : (tirar ? "" : qual === "num" ? ++n + ". " : s) + l.replace(INICIO, ""))).join("\n");
    return { de, ate, novo, ini: ls.length > 1 ? de : de + novo.length, fim: de + novo.length };
  }
  globalThis.Resumo = { OPCOES, MODELOS, BOTOES, visual, atributos, formatar, marcarTarefa, limpo, aplicar };
})();
