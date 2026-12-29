/* Desenho do mapa mental: árvore com ramos para os dois lados, organizada sozinha. */
(function () {
  const CORES = ["#C2325B", "#2453D6", "#2E7D3A", "#A8481C", "#6B4BC4", "#0B7F78", "#B0307F", "#8A6A00"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const FONTE = '600 15px "Overpass", system-ui, sans-serif';
  let ctx;
  const larg = (t) => { ctx = ctx || document.createElement("canvas").getContext("2d"); ctx.font = FONTE; return ctx.measureText(t).width; };

  function quebrar(t) {
    const linhas = [];
    let l = "";
    for (let p of String(t || "Sem texto").split(/\s+/)) {
      while (p.length > 26) { if (l) linhas.push(l); linhas.push(p.slice(0, 26)); p = p.slice(26); l = ""; }
      if (l && (l + " " + p).length > 26) { linhas.push(l); l = p; } else l = l ? l + " " + p : p;
    }
    if (l) linhas.push(l);
    return linhas.length ? linhas : ["Sem texto"];
  }

  function desenhar(raiz, atual, cores) {
    const VX = 54, VY = 14, nos = [], fios = [];
    const medir = (n) => {
      const ls = quebrar(n.t);
      const m = { n, ls, w: Math.max(56, ...ls.map(larg)) + 28, h: ls.length * 20 + 18 };
      m.f = (n.f || []).map(medir);
      m.alt = Math.max(m.h, m.f.reduce((s, x) => s + x.alt + VY, -VY));
      return m;
    };
    const r = medir(raiz);
    const lados = [[], []], alt = [0, 0];
    r.f.forEach((m, i) => { m.cor = CORES[i % CORES.length]; const k = alt[0] <= alt[1] ? 0 : 1; lados[k].push(m); alt[k] += m.alt + VY; });
    const por = (m, x, y, dir, cor) => {
      m.x = dir > 0 ? x : x - m.w; m.y = y - m.h / 2; m.cor = cor; nos.push(m);
      let topo = y - (m.f.reduce((s, c) => s + c.alt + VY, -VY)) / 2;
      const saida = dir > 0 ? m.x + m.w : m.x;
      for (const c of m.f) { const cy = topo + c.alt / 2; por(c, saida + dir * VX, cy, dir, cor); fios.push([saida, y, saida + dir * VX, cy, cor]); topo += c.alt + VY; }
    };
    r.x = -r.w / 2; r.y = -r.h / 2; r.cor = null; nos.push(r);
    lados.forEach((ls, k) => {
      const dir = k ? -1 : 1, bx = (dir * r.w) / 2;
      let topo = -ls.reduce((s, c) => s + c.alt + VY, -VY) / 2;
      for (const m of ls) { const cy = topo + m.alt / 2; por(m, bx + dir * VX, cy, dir, m.cor); fios.push([bx, 0, bx + dir * VX, cy, m.cor]); topo += m.alt + VY; }
    });
    const x0 = Math.min(...nos.map((m) => m.x)) - 24, y0 = Math.min(...nos.map((m) => m.y)) - 24;
    const w = Math.max(...nos.map((m) => m.x + m.w)) + 24 - x0, h = Math.max(...nos.map((m) => m.y + m.h)) + 24 - y0;
    const svg = fios.map(([a, b, c, d, cor]) => `<path d="M${a} ${b}C${(a + c) / 2} ${b} ${(a + c) / 2} ${d} ${c} ${d}" fill="none" stroke="${cor}" stroke-width="4"/>`).join("") +
      nos.map((m) => {
        const central = !m.cor, sel = m.n.id === atual;
        return `<g class="no" data-no="${esc(m.n.id)}" role="button" tabindex="0" aria-pressed="${sel}" aria-label="${esc(m.n.t || "Sem texto")}">` +
          (sel ? `<rect x="${m.x - 5}" y="${m.y - 5}" width="${m.w + 10}" height="${m.h + 10}" rx="15" fill="none" stroke="${cores.foco}" stroke-width="3"/>` : "") +
          `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="11" fill="${central ? cores.tinta : cores.papel}" stroke="${m.cor || cores.tinta}" stroke-width="3"/>` +
          m.ls.map((l, i) => `<text x="${m.x + m.w / 2}" y="${m.y + 25 + i * 20}" text-anchor="middle" fill="${central ? cores.papel : cores.tinta}">${esc(l)}</text>`).join("") + "</g>";
      }).join("");
    return { svg, x: x0, y: y0, w, h };
  }
  const achar = (n, id, pai = null) => { if (n.id === id) return { no: n, pai }; for (const f of n.f || []) { const r = achar(f, id, n); if (r) return r; } return null; };
  globalThis.Mapa = { desenhar, achar, FONTE };
})();
