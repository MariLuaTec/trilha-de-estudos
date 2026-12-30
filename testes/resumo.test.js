const test = require("node:test"), assert = require("node:assert");
require("../js/resumo.js");
const R = globalThis.Resumo;

test("visual aceita só opções conhecidas", () => {
  assert.equal(R.visual({ cor: '"><img>', folha: "pautada" }).cor, "grafite");
  assert.equal(R.visual({ cor: "constructor" }).cor, "grafite");
  assert.match(R.atributos({ folha: "pautada" }), /data-folha="pautada"/);
  assert.equal(R.visual(undefined).letra, "reta");
});
test("formatação: listas, tarefas, quadro e marca-texto, sem aceitar HTML", () => {
  const h = R.formatar("# A\n- [x] feito\n- [ ] falta\n- item\n1. um\n> nota\n==x== <img src=x>");
  assert.match(h, /<h2><span>A<\/span><\/h2><ul class="tarefas">.*checked.*<\/ul><ul><li>item<\/li><\/ul><ol><li value="1">um<\/li><\/ol><blockquote><p>nota<\/p><\/blockquote><p><mark>x<\/mark> &lt;img/);
  assert.equal(R.limpo("# A\n- [ ] b\n> ==c=="), "A b c");
});
test("marcar tarefa muda só a linha dela", () => {
  assert.equal(R.marcarTarefa("- [ ] a\n- [ ] b", 1, true), "- [ ] a\n- [x] b");
  assert.equal(R.marcarTarefa("- [x] a", 0, false), "- [ ] a");
});
test("botões põem e tiram a formatação", () => {
  const faz = (t, i, f, q) => { const r = R.aplicar(t, i, f, q); return [t.slice(0, r.de) + r.novo + t.slice(r.ate), r.ini, r.fim]; };
  let [t, i, f] = faz("um dois", 3, 7, "negrito"); assert.equal(t, "um **dois**"); assert.equal(t.slice(i, f), "dois");
  assert.equal(faz(t, i, f, "negrito")[0], "um dois");
  assert.equal(faz(t, i, f, "italico")[0], "um ***dois***");
  assert.equal(faz("a\nb", 0, 3, "num")[0], "1. a\n2. b");
  assert.equal(faz("- a\n- b", 0, 7, "lista")[0], "a\nb");
  assert.equal(faz("# a", 3, 3, "sub")[0], "## a");
  assert.equal(faz("- a\n- b", 0, 7, "marca")[0], "- ==a==\n- ==b==");
  assert.deepEqual(faz("", 0, 0, "marca"), ["====", 2, 2]);
  assert.equal(faz("a\n", 2, 2, "tarefa")[0], "a\n- [ ] ");
});
