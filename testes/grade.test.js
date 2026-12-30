const test = require("node:test"), assert = require("node:assert/strict");
require("../js/edital.js"); require("../js/grade.js");
const nomes = (r) => r.disciplinas.map((d) => [d.nome, d.topicos.map((t) => t.nome)]);

test("grade com código, créditos e horas", () => {
  const r = Grade.ler("MATRIZ CURRICULAR DO CURSO DE ASTRONOMIA\n1º Semestre\nCódigo Disciplina Créditos CH Pré-requisito\nAST101 Introdução à Astronomia 4 60 -\nMAT 1010 Cálculo I 4 60 -\nMAT 1020 Geometria Analítica e\nÁlgebra Linear 4 60 -\nTotal 12 180\n2º Semestre\nAST102 Sistema Solar 4 60 AST101\nMAT1011 Cálculo II 4 60 MAT1010\nAtividades Complementares 20\nDisciplinas Optativas\nAST900 História da Astronomia 2 30 -");
  assert.equal(r.curso, "Astronomia");
  assert.deepEqual(nomes(r), [["1º semestre", ["Introdução à Astronomia", "Cálculo I", "Geometria Analítica e Álgebra Linear"]], ["2º semestre", ["Sistema Solar", "Cálculo II"]], ["Optativas", ["História da Astronomia"]]]);
  assert.equal(r.disciplinas[2].fora, true);
});
test("grade colada sem horas e com período por extenso", () => {
  assert.deepEqual(nomes(Grade.ler("Primeiro Período\nBotânica Geral\nEcologia I\nSegundo Período\nEcologia II\n- Zoologia")), [["1º período", ["Botânica Geral", "Ecologia I"]], ["2º período", ["Ecologia II", "Zoologia"]]]);
});
test("semestre em número romano e dois semestres lado a lado", () => {
  assert.deepEqual(nomes(Grade.ler("I\nLógica 60\nÉtica 60\nII\nEstética 60\nIII\nMetafísica 60")).map((x) => x[0]), ["1º período", "2º período", "3º período"]);
  assert.deepEqual(nomes(Grade.ler("1º Semestre 2º Semestre\nDesenho I – 72 horas Desenho II – 72 horas\nCor – 36 horas Gravura – 36 horas")), [["1º semestre", ["Desenho I", "Cor"]], ["2º semestre", ["Desenho II", "Gravura"]]]);
});
test("ementas viram subtópicos", () => {
  const e = (n, t) => `Disciplina: ${n}\nCarga horária: 60 horas\nEmenta: ${t}\nBibliografia básica:\nSILVA, J. Livro. 2010.\n`;
  const r = Grade.ler(e("Teoria da Cor", "Círculo cromático. Contraste. Harmonia.") + e("Gravura", "Xilogravura. Litografia.") + e("Escultura", "Modelagem. Entalhe."));
  assert.deepEqual(r.disciplinas[0].topicos[0], { nome: "Teoria da Cor", subs: ["Círculo cromático", "Contraste", "Harmonia"] });
  assert.equal(r.disciplinas[0].topicos.length, 3);
});
test("texto sem disciplinas não inventa nada", () => { assert.equal(Grade.ler("").disciplinas.length, 0); });
