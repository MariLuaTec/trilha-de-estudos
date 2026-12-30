const test = require("node:test"), assert = require("node:assert");
require("../js/resumo.js");
const R = globalThis.Resumo, volta = (t) => R.escrever(R.ler(t));

test("visual aceita só opções conhecidas", () => {
  assert.equal(R.visual({ cor: '"><img>', folha: "pautada" }).cor, "grafite");
  assert.equal(R.visual({ cor: "constructor" }).cor, "grafite");
  assert.match(R.atributos({ folha: "pautada" }), /data-folha="pautada"/);
  assert.equal(R.visual(undefined).letra, "reta");
});
test("ler e escrever devolvem o mesmo texto", () => {
  for (const t of ["", "# A\n## B\n\n- x\n- [ ] y\n- [x] z\n1. um\n2. dois\n> q", "a **b** *c* ==d==", "***x*** e **b*bi*** fim", "*a***b**", ...Object.values(R.MODELOS).map((m) => m[1])]) assert.equal(volta(t), t);
});
test("sinais que fazem parte do texto continuam no texto", () => {
  for (const x of ["2 * 3 * 4", "- não é lista", "1. nem esta", "# nem título", "> nada", "a == b == c", "x=", "c:\\*pasta", "\\", "==="]) {
    const t = R.escrever([{ t: "p", r: [{ x }] }]), [l] = R.ler(t);
    assert.equal(l.t, "p", x); assert.equal(l.r.map((p) => p.x).join(""), x); assert.ok(l.r.every((p) => !p.b && !p.i && !p.m), x);
  }
  assert.equal(R.limpo("5 * 3"), "5 * 3");
  assert.equal(R.ler("1907. Paris")[0].t, "p");
  assert.equal(R.ler("7. sete")[0].t, "p");
});
test("a leitura não aceita HTML e as duas telas têm as mesmas linhas", () => {
  const t = "# A\n- [x] feito\n1. um\n==x== <img src=x>";
  assert.ok(!/<img/.test(R.formatar(t))); assert.ok(!/<img/.test(R.editavel(t)));
  assert.match(R.formatar(t), /<h2 class="l" data-t="t">A<\/h2>.*checked/);
  const tipos = (h) => h.match(/data-t="\w+"/g).join();
  assert.equal(tipos(R.formatar(t)), tipos(R.editavel(t)));
});
test("marcar tarefa muda só a linha dela, e o texto baixado sai sem sinais", () => {
  assert.equal(R.marcarTarefa("- [ ] a\n- [ ] b", 1, true), "- [ ] a\n- [x] b");
  assert.equal(R.marcarTarefa("- [x] a", 0, false), "- [ ] a");
  assert.equal(R.puro("# A\n- **b**\n- [x] c"), "A\n• b\n[x] c");
  assert.equal(R.limpo("# A\n- [ ] b\n> ==c=="), "A b c");
});
