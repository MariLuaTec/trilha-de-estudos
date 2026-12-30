const { test } = require("node:test"), assert = require("node:assert");
require("../js/edital.js"); require("../js/trilhas.js"); require("../js/sugestoes.js");
const S = globalThis.Sugestoes, niveis = (ts) => [...new Set(ts.map((t) => t.nivel))].sort().join("");
const web = (paginas, secoes = [], membros = []) => async (u) => {
  const q = new URL(u).searchParams;
  return { ok: true, json: async () => (q.get("generator") ? { query: { pages: paginas } } : q.get("action") === "parse" ? { parse: { sections: secoes } } : { query: { categorymembers: membros } }) };
};
test("toda trilha pronta vai do básico ao doutor, sem repetir", () => {
  const usadas = new Map();
  for (const n of S.nomes) {
    const t = S.pronta(n); assert.equal(t.nome, n); assert.equal(niveis(t.topicos), "12345", n);
    for (const c of t.chaves) { assert.ok(!usadas.has(c), c + " em " + n + " e " + usadas.get(c)); usadas.set(c, n); }
    assert.equal(new Set(t.topicos.map((x) => x.nome)).size, t.topicos.length, n);
    for (const x of t.topicos) { assert.ok(x.subs.length >= 4, x.nome); assert.equal(new Set(x.subs).size, x.subs.length, x.nome); }
  }
});
test("acha a trilha com acento, maiúscula, outro nome ou um erro", () => {
  for (const [a, b] of [["fisica nuclear", "Física nuclear"], ["FÍSICA NUCLEAR ", "Física nuclear"], ["Estudar física nuclar", "Física nuclear"], ["Machine Learning", "Inteligência artificial"], ["Curso de enfermagem", "Enfermagem"], ["medicina veterinária", "Veterinária"]]) assert.equal(S.pronta(a)?.nome, b, a);
  for (const a of ["medicina do trabalho", "história da música", "crochê", "de", "física"]) assert.equal(S.pronta(a), null, a);
});
test("tira do objetivo o assunto a estudar", () => {
  for (const [a, b] of [["quero aprender automações", "automações"], ["Entender arte moderna", "arte moderna"], ["Passar na prova de cálculo", "cálculo"], ["Preciso estudar mais sobre física nuclear.", "física nuclear"], ["Crochê", "Crochê"], ["Aprender a cozinhar", "cozinhar"], ["Quero aprender", ""]]) assert.equal(S.assunto(a), b, a);
  assert.equal(S.pronta(S.assunto("quero aprender automações")).nome, "Automação");
});
test("área desconhecida usa a Wikipédia e continua com os cinco níveis", async () => {
  const r = await S.sugerir("Apicultura", web([{ title: "Apicultura", index: 1 }],
    [{ toclevel: 1, line: "História" }, { toclevel: 2, line: "<i>No</i> Brasil" }, { toclevel: 1, line: "Produtos da colmeia" }, { toclevel: 2, line: "Mel" }, { toclevel: 1, line: "Referências" }, { toclevel: 2, line: "Notas" }],
    [{ ns: 0, title: "Própolis" }, { ns: 14, title: "Categoria:Abelhas" }]));
  assert.equal(r.origem, "wikipedia"); assert.equal(niveis(r.topicos), "12345");
  assert.deepEqual(r.topicos.find((t) => t.nome === "História (Apicultura)").subs, ["No Brasil"]);
  assert.deepEqual(r.topicos.find((t) => t.nome === "Produtos da colmeia").subs, ["Mel"]);
  assert.ok(!r.topicos.some((t) => /Refer/.test(t.nome)));
});
test("artigo de outro assunto, desambiguação ou falta de internet caem no roteiro geral", async () => {
  for (const p of [[{ title: "Futebol", index: 1 }], [{ title: "Crochê", index: 1, pageprops: { disambiguation: "" } }], []]) { const r = await S.sugerir("Crochê", web(p, [{ toclevel: 1, line: "Regras" }])); assert.equal(r.origem, "geral"); assert.equal(r.falhou, false); assert.equal(niveis(r.topicos), "12345"); }
  const r = await S.sugerir("Crochê", async () => { throw new Error("sem internet"); }); assert.equal(r.origem, "geral"); assert.equal(r.falhou, true);
});
test("o título exato vale mesmo quando a Wikipédia redireciona", async () => {
  const f = web([], [{ toclevel: 1, line: "Barroco" }]);
  const r = await S.sugerir("História da música", async (u) => (new URL(u).searchParams.get("titles") ? { ok: true, json: async () => ({ query: { pages: [{ title: "Música na história" }] } }) } : f(u)));
  assert.equal(r.origem, "wikipedia"); assert.equal(r.titulo, "Música na história");
});
test("só o nome da área é enviado", async () => {
  const us = []; const f = web([{ title: "Crochê", index: 1 }], [{ toclevel: 1, line: "Pontos" }]);
  await S.sugerir("Crochê", (u, o) => { us.push([u, o]); return f(u); });
  assert.equal(us.length, 4); for (const [u, o] of us) { assert.equal(new URL(u).host, "pt.wikipedia.org"); assert.equal(o.credentials, "omit"); assert.equal(o.referrerPolicy, "no-referrer"); }
});
