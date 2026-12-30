/* A folha de escrita dos resumos. Cada linha é um <div class="l" data-t="tipo">, e o navegador cuida do texto.
   O que se vê aqui é o mesmo que aparece em Ler. */
(function () {
  let el = null, avisar = () => {}, guardada = null, parado = false;
  const linhas = () => [...el.children];
  const cmd = (c, v = null) => document.execCommand(c, false, v);
  const linhaDe = (n) => { while (n && n.parentNode !== el) n = n.parentNode; return n; };
  const vazia = (l) => !l.textContent.replace(/\u200b/g, "");
  function por(l, t, ok) {
    l.className = "l"; l.dataset.t = t;
    if (t === "tar" && ok) l.dataset.ok = 1; else delete l.dataset.ok;
    if (t !== "num") delete l.dataset.n;
  }
  function cursor(no, fim) { const r = document.createRange(); r.selectNodeContents(no); r.collapse(!fim); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  function selecao() { const s = getSelection(); return s.rangeCount && el.contains(s.anchorNode) && el.contains(s.focusNode) ? s.getRangeAt(0) : null; }
  function escolhidas() {
    const r = selecao(); if (!r) return [];
    const a = linhaDe(r.startContainer) || linhas()[r.startOffset] || el.firstChild; let b = linhaDe(r.endContainer) || linhas()[Math.max(0, r.endOffset - 1)] || a;
    if (a !== b && r.endContainer !== el) { const q = document.createRange(); q.selectNodeContents(b); q.setEnd(r.endContainer, r.endOffset); if (!q.toString() && !vazia(b)) b = b.previousSibling; }
    const ls = linhas(); return ls.slice(ls.indexOf(a), ls.indexOf(b) + 1);
  }
  const noInicio = (l, r) => { const q = document.createRange(); q.selectNodeContents(l); q.setEnd(r.startContainer, r.startOffset); return !q.toString().replace(/\u200b/g, ""); };

  function estilo(n, f) {
    const g = { ...f }, s = n.style;
    if (/^(B|STRONG)$/.test(n.tagName)) g.b = 1;
    if (/^(I|EM)$/.test(n.tagName)) g.i = 1;
    if (n.tagName === "MARK") g.m = 1;
    if (s?.fontWeight) g.b = /^(bold|700)$/.test(s.fontWeight) ? 1 : 0;
    if (s?.fontStyle) g.i = s.fontStyle === "italic" ? 1 : 0;
    if (s?.backgroundColor) g.m = s.backgroundColor === Resumo.COR_MARCA ? 1 : 0;
    return g;
  }
  function trechos(n, f, r) {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) Resumo.juntar(r, { x: c.data.replace(/\u00a0/g, " ").replace(/[\u200b\n]/g, ""), ...f });
      else if (c.nodeType === 1) trechos(c, estilo(c, f), r);
    }
    return r;
  }
  const texto = () => Resumo.escrever(linhas().map((l) => ({ t: l.dataset.t || "p", ok: !!l.dataset.ok, r: trechos(l, {}, []) })));

  /* Deixa só linhas e estilos conhecidos, sem mexer no que já está certo. */
  function arrumar() {
    const s = selecao(), volta = s && [s.startContainer, s.startOffset, s.endContainer, s.endOffset]; let mexeu = false, solta = null;
    for (const n of [...el.childNodes]) {
      if (n.nodeType === 1 && n.classList.contains("l")) { solta = null; continue; }
      mexeu = true;
      if (n.nodeType === 1 && /^(DIV|P|H\d)$/.test(n.tagName)) { por(n, "p"); solta = null; continue; }
      if (!solta) { solta = document.createElement("div"); por(solta, "p"); el.insertBefore(solta, n); }
      solta.append(n);
    }
    if (!el.firstChild) { const l = document.createElement("div"); por(l, "p"); l.innerHTML = "<br>"; el.append(l); if (volta) cursor(l); return; }
    for (const n of el.querySelectorAll("[style]")) {
      const titulo = /^[ts]$/.test(linhaDe(n).dataset.t), st = n.style, bom = {};
      if (!titulo && /^(bold|700|normal|400)$/.test(st.fontWeight)) bom.fontWeight = st.fontWeight;
      if (st.fontStyle) bom.fontStyle = st.fontStyle;
      if (st.backgroundColor === Resumo.COR_MARCA || st.backgroundColor === "transparent") bom.backgroundColor = st.backgroundColor;
      if (st.length > Object.keys(bom).length) { n.removeAttribute("style"); Object.assign(n.style, bom); }
    }
    let k = 0;
    for (const l of linhas()) {
      k = l.dataset.t === "num" ? k + 1 : l.dataset.t === "p" && vazia(l) ? k : 0;
      if (l.dataset.t === "num" && l.dataset.n !== String(k)) l.dataset.n = k;
    }
    if (mexeu && volta && el.contains(volta[0]) && volta[0] !== el) { const r = document.createRange(); r.setStart(volta[0], volta[1]); r.setEnd(volta[2], volta[3]); const q = getSelection(); q.removeAllRanges(); q.addRange(r); }
  }
  function mudou() { if (parado) return; arrumar(); avisar(texto()); botoes(); }

  /* Quem digita "- " ou "1. " no começo da linha também ganha a lista. */
  const ATALHOS = [[/^#\s/, "t"], [/^##\s/, "s"], [/^[-•]\s/, "li"], [/^1[.)]\s/, "num"], [/^\[ ?\]\s/, "tar"], [/^>\s/, "q"]];
  function atalho() {
    const r = selecao(), l = r && r.collapsed && linhaDe(r.startContainer); if (!l || l.dataset.t !== "p") return;
    const q = document.createRange(); q.selectNodeContents(l); q.setEnd(r.startContainer, r.startOffset);
    const antes = q.toString(), a = ATALHOS.find(([x]) => x.test(antes) && antes.match(x)[0].length === antes.length); if (!a) return;
    q.deleteContents(); if (vazia(l)) l.innerHTML = "<br>"; por(l, a[1]); cursor(l);
  }

  function aoDigitar(e) {
    if (parado) return;
    if (e.inputType === "insertParagraph" || e.inputType === "insertLineBreak") {
      const r = selecao(), l = r && linhaDe(r.startContainer), a = l?.previousElementSibling;
      if (l && a && l.dataset) {
        if (/^(li|num|tar|q)$/.test(l.dataset.t) && vazia(a) && vazia(l) && a.dataset.t === l.dataset.t) { a.remove(); por(l, "p"); }
        else if (/^[ts]$/.test(l.dataset.t) && vazia(l)) { por(l, "p"); l.innerHTML = "<br>"; cursor(l); }
        else if (l.dataset.t === "tar") delete l.dataset.ok;
      }
    } else if (e.inputType === "insertText" && /\s$/.test(e.data || "") && !e.isComposing) atalho();
    if (e.isComposing) { avisar(texto()); return; }
    mudou();
  }
  function antes(e) {
    if (e.inputType === "insertFromDrop") { e.preventDefault(); return; }
    if (e.inputType !== "deleteContentBackward") return;
    const r = selecao(), l = r && r.collapsed && linhaDe(r.startContainer);
    if (l && l.dataset.t !== "p" && noInicio(l, r)) { e.preventDefault(); por(l, "p"); mudou(); }
  }
  function colar(e) {
    e.preventDefault();
    const ls = (e.clipboardData?.getData("text/plain") || "").replace(/\r\n?/g, "\n").split("\n");
    if (ls.length === 1) { cmd("insertText", ls[0]); return; }
    parado = true;
    ls.forEach((x, i) => {
      const [l] = Resumo.ler(x), n = l.t === "p" && /^\d{1,3}[.)] /.test(x) ? "num" : l.t, t = n === "p" ? x : x.replace(/^(#{1,2} |[-•] \[[ xX]\] ?|[-•] |\d{1,3}[.)] |> ?)/, "");
      if (i) cmd("insertParagraph");
      const a = linhaDe(selecao()?.startContainer);
      if (a && (i || (n !== "p" && vazia(a)))) por(a, n, l.ok);
      if (t) cmd("insertText", t);
    });
    parado = false; mudou();
  }

  const temMarca = (n) => { for (; n && n !== el; n = n.parentNode) if (n.nodeType === 1) { const m = estilo(n, {}).m; if (m !== undefined) return !!m; } return false; };
  function marcada() {
    const r = selecao();
    if (r.collapsed) return temMarca(r.startContainer) || String(document.queryCommandValue("backColor")) === Resumo.COR_MARCA;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), ns = [];
    while (w.nextNode()) { const n = w.currentNode; if (r.comparePoint(n, 0) <= 0 && r.comparePoint(n, n.length) >= 0 && !(n === r.startContainer && r.startOffset === n.length) && !(n === r.endContainer && !r.endOffset) && r.intersectsNode(n)) ns.push(n); }
    return ns.length > 0 && ns.every(temMarca);
  }
  function estado() {
    const l = escolhidas()[0], t = l?.dataset.t, titulo = /^[ts]$/.test(t);
    return { t, titulo, b: !!l && !titulo && document.queryCommandState("bold"), i: !!l && document.queryCommandState("italic"), m: !!l && marcada() };
  }
  function botoes() {
    const e = estado();
    for (const b of document.querySelectorAll('[data-a="formata"]')) { const q = b.dataset.q; b.setAttribute("aria-pressed", String(q in { b: 1, i: 1, m: 1 } ? e[q] : e.t === q)); if (q === "b") b.disabled = e.titulo; }
  }
  /* Com o cursor parado, o navegador não desliga a cor de fundo. Então o cursor passa para fora do trecho marcado. */
  function sairDaMarca() {
    const r = selecao(); let m = null;
    for (let n = r.startContainer; n !== el; n = n.parentNode) if (n.nodeType === 1 && estilo(n, {}).m) m = n;
    if (!m) { cmd("styleWithCSS", true); cmd("hiliteColor", "transparent"); cmd("styleWithCSS", false); return; }
    const q = document.createRange(); q.setStart(r.startContainer, r.startOffset); q.setEndAfter(m);
    const resto = q.extractContents(), fora = document.createTextNode("\u200b"); m.after(fora);
    if (resto.textContent) fora.after(resto);
    if (!m.textContent) m.remove();
    cursor(fora, true);
  }
  function formatar(q) {
    if (!el) return;
    if (!selecao()) { el.focus(); const s = getSelection(); if (guardada && el.contains(guardada.startContainer)) { s.removeAllRanges(); s.addRange(guardada); } else cursor(el.lastChild, true); }
    const e = estado();
    if (q === "b") cmd("bold");
    else if (q === "i") cmd("italic");
    else if (q === "m" && e.m && selecao()?.collapsed) sairDaMarca();
    else if (q === "m") { cmd("styleWithCSS", true); cmd("hiliteColor", e.m ? "transparent" : Resumo.COR_MARCA); cmd("styleWithCSS", false); }
    else { const ls = escolhidas(), tira = ls.every((l) => l.dataset.t === q); for (const l of ls) por(l, tira ? "p" : q); }
    mudou();
  }
  /* Tocar no quadradinho marca a tarefa. */
  function tocar(e) {
    const l = e.target.closest?.('.l[data-t="tar"]'); if (!l) return;
    if (e.clientX - l.getBoundingClientRect().left > 30) return;
    e.preventDefault(); por(l, "tar", !l.dataset.ok); mudou();
  }
  function ligar(alvo, txt, ao) {
    el = alvo; avisar = ao; guardada = null; el.innerHTML = Resumo.editavel(txt);
    cmd("defaultParagraphSeparator", "div"); cmd("styleWithCSS", false);
    el.addEventListener("input", aoDigitar); el.addEventListener("beforeinput", antes); el.addEventListener("paste", colar);
    el.addEventListener("compositionend", () => setTimeout(() => el === alvo && alvo.isConnected && mudou()));
    el.addEventListener("click", tocar);
    botoes();
  }
  document.addEventListener("selectionchange", () => { if (!el?.isConnected) { el = null; return; } const r = selecao(); if (r) { guardada = r.cloneRange(); botoes(); } });
  /* Sem isto, tocar num botão tiraria o cursor da folha e fecharia o teclado. */
  document.addEventListener("mousedown", (e) => { if (e.target.closest?.('[data-a="formata"]')) e.preventDefault(); });
  globalThis.Folha = { ligar, formatar };
})();
