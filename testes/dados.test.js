const test = require("node:test"), assert = require("node:assert");
const m = new Map();
globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
globalThis.window = globalThis;
require("../js/dados.js");
for (const f of require("node:fs").readdirSync(__dirname + "/../js/conteudo")) require("../js/conteudo/" + f);
require("../js/edital.js");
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
  for (const a of AREAS) for (const t of a.topicos) {
    assert.ok(t.nome && t.n >= 3 && t.nivel >= 1 && t.nivel <= 5, t.id);
    assert.ok(t.subs.length >= 3 && new Set(t.subs.map(Edital.limpo)).size === t.subs.length, t.id);
  }
  for (const a of AREAS) { assert.equal(new Set(a.topicos.map((t) => t.id)).size, a.topicos.length); for (const n of [1, 2, 3, 4, 5]) assert.ok(a.topicos.some((t) => t.nivel === n), a.id + n); }
  for (const t of Object.values(TRILHAS)) for (const id of t.areas) assert.ok(AREAS.find((a) => a.id === id), id);
});
test("todo arquivo do site está no index.html e no modo sem internet", () => {
  const fs = require("node:fs"), raiz = __dirname + "/../", html = fs.readFileSync(raiz + "index.html", "utf8"), sw = fs.readFileSync(raiz + "sw.js", "utf8");
  for (const f of [...fs.readdirSync(raiz + "js").filter((x) => x.endsWith(".js")).map((x) => "js/" + x), ...fs.readdirSync(raiz + "js/conteudo").map((x) => "js/conteudo/" + x)]) assert.ok(html.includes(`"${f}"`) && sw.includes(`"${f}"`), f);
});
test("tópico de edital encontra o assunto certo no app", () => {
  const liga = (a, nome, subs) => Edital.ligador(AREAS.find((x) => x.id === a))({ nome, subs });
  assert.match(liga("constitucional", "Processo legislativo") || "", /legislativo/);
  assert.match(liga("matematica", "Probabilidade") || "", /probabilidade/);
  assert.equal(liga("portugues", "Regimento interno do tribunal"), null);
  assert.equal(Edital.areaDe("Noções de Direito Constitucional"), "constitucional");
  assert.equal(Edital.areaDe("Educação Física"), null);
});
