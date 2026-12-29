const test = require("node:test"), assert = require("node:assert");
require("../js/plano.js");
const base = { nivel: "basico", dias: [0, 1, 2, 3, 4, 5, 6], max: null, tops: ["a.1", "a.2", "b.1"], data: "2027-01-10" };
const ctx = { hoje: "2027-01-01", area: (i) => i[0], sit: () => "falta", feitos: () => 0 };

test("domínio só é medido a partir de 3 questões", () => {
  const r = (...v) => Plano.desempenho(v.map((ok) => ({ ok })));
  assert.equal(r(true, true).nivel, null);
  assert.equal(r(true, true, true).nivel, "dominado");
  assert.equal(r(true, true, false).nivel, "praticar");
  assert.equal(r(true, false, false).nivel, "focar");
});
test("erro no simulado pesa mais que 'já sei'", () => {
  assert.equal(Plano.situacao("dominado", { n: 3, nivel: "focar" }), "focar");
  assert.equal(Plano.situacao(undefined, { n: 0, nivel: null }), "falta");
});
test("tempo diário cobre o total e termina antes da prova", () => {
  const p = Plano.planejar(base, ctx);
  assert.equal(p.estudo, 450);
  assert.equal(p.nDias, 9);
  assert.ok(p.cabe && p.porDia * p.nDias >= p.total && p.sobra === 0);
  const soma = p.agenda.flatMap((d) => d.blocos).filter((b) => !b.rev).reduce((s, b) => s + b.min, 0);
  assert.equal(soma, 450);
  assert.ok(p.agenda.every((d) => d.dia < base.data && d.blocos.reduce((s, b) => s + b.min, 0) <= p.porDia));
});
test("avisa quando não cabe e diz quando terminaria", () => {
  const p = Plano.planejar({ ...base, max: 20 }, ctx);
  assert.equal(p.cabe, false);
  assert.equal(p.porDia, 20);
  assert.ok(p.termina > base.data);
});
test("respeita os dias da semana e datas vencidas", () => {
  const p = Plano.planejar({ ...base, dias: [1] }, ctx);
  assert.deepEqual(p.agenda.map((d) => d.dia), ["2027-01-04"]);
  assert.equal(Plano.planejar({ ...base, data: "2027-01-01" }, ctx).nec, null);
});
test("estudo já feito reduz o que falta e áreas se alternam", () => {
  const p = Plano.planejar(base, { ...ctx, feitos: (i) => (i === "a.1" ? 150 : 0) });
  assert.equal(p.estudo, 300);
  assert.deepEqual(Plano.intercalar([{ id: 1, area: "a" }, { id: 2, area: "a" }, { id: 3, area: "b", sit: "focar" }]).map((i) => i.id), [3, 1, 2]);
});
test("níveis altos pedem mais tempo e subtópicos vistos descontam", () => {
  const um = { ...base, tops: ["a.1"] };
  assert.equal(Plano.planejar(um, { ...ctx, nivel: () => 3 }).estudo, 300);
  assert.equal(Plano.planejar(um, { ...ctx, nivel: () => 3, vistos: () => 0.5 }).estudo, 150);
  assert.equal(Plano.planejar(um, { ...ctx, vistos: () => 0.5, feitos: () => 75 }).estudo, 75);
});
