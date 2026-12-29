const test = require("node:test"), assert = require("node:assert");
const m = new Map();
globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
globalThis.window = globalThis;
require("../js/dados.js");
for (const f of ["humanas-1", "humanas-2", "exatas", "concursos"]) require("../js/conteudo/" + f + ".js");
require("../js/areas.js");

test("ao juntar, vence a mudança mais recente, inclusive apagar", () => {
  const j = Dados.juntar({ a: { id: "a", u: 1 }, b: { id: "b", u: 5 } }, { a: { id: "a", u: 2, x: 1 }, b: { id: "b", u: 4, t: "velho" }, c: { id: "c", u: 1 } });
  assert.equal(j.a.x, 1); assert.equal(j.b.t, undefined); assert.ok(j.c);
});
test("o que foi feito sem conta passa para a conta", () => {
  Dados.abrir("local"); Dados.por("resumos", { id: "r", titulo: "x" });
  Dados.abrir("u1"); assert.equal(Dados.todos("resumos").length, 0);
  assert.ok(Dados.adotarLocal()); assert.equal(Dados.um("resumos", "r").titulo, "x");
  Dados.abrir("local"); assert.equal(Dados.todos("resumos").length, 0);
});
test("conteúdo: 4 alternativas diferentes e ids únicos", () => {
  assert.equal(new Set(PERGUNTAS.map((p) => p.id)).size, PERGUNTAS.length);
  for (const p of PERGUNTAS) assert.ok(new Set(p.ops).size === 4 && p.exp, p.id);
  for (const a of AREAS) for (const t of a.topicos) assert.ok(t.nome && t.n >= 3, t.id);
  for (const t of Object.values(TRILHAS)) for (const id of t.areas) assert.ok(AREAS.find((a) => a.id === id), id);
});
