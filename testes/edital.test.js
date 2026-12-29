const test = require("node:test"), assert = require("node:assert");
globalThis.window = globalThis;
require("../js/edital.js");
/* Textos inventados, no formato usado pelas bancas. */
const comum = `TRIBUNAL DE EXEMPLO
EDITAL Nº 1/2027
As inscrições vão de 05/01/2027 a 04/02/2027. A taxa de inscrição será de R$ 90,00.
Aplicação das provas objetivas 14/03/2027
Divulgação dos gabaritos das provas objetivas 16/03/2027
ANEXO I - CONTEÚDO PROGRAMÁTICO
`;
const nomes = (d) => d.topicos.map((t) => t.nome);

test("itens numerados viram tópicos e subtópicos, sem confundir números de lei", () => {
  const r = Edital.ler(comum + `CONHECIMENTOS BÁSICOS
LÍNGUA PORTUGUESA: 1 Compreensão de textos. 2 Ortografia oficial. 3 Período. 3.1 Emprego dos sinais de
pontuação. 3.2 Concordância verbal e nominal.
LEGISLAÇÃO: 1 Lei nº 8.112/1990 e suas alterações. 2 Lei nº 9.784/1999. 2.1 Art. 5 e seguintes.
ANEXO II
MODELO DE DECLARAÇÃO: 1 Nome. 2 Endereço.`);
  assert.deepEqual(r.disciplinas.map((d) => d.nome), ["Língua Portuguesa", "Legislação"]);
  assert.deepEqual(nomes(r.disciplinas[0]), ["Compreensão de textos", "Ortografia oficial", "Período"]);
  assert.deepEqual(r.disciplinas[0].topicos[2].subs, ["Emprego dos sinais de pontuação", "Concordância verbal e nominal"]);
  assert.deepEqual(nomes(r.disciplinas[1]), ["Lei nº 8.112/1990 e suas alterações", "Lei nº 9.784/1999"]);
});
test("datas, taxa e inscrições", () => {
  const { info, prova } = Edital.informacoes(comum), v = (n) => info.find((x) => x.rotulo === n)?.valor;
  assert.equal(prova, "2027-03-14");
  assert.equal(v("Taxa de inscrição"), "R$ 90,00");
  assert.equal(v("Inscrições"), "05/01/2027 a 04/02/2027");
  assert.equal(v("Órgão ou instituição"), "Tribunal de Exemplo");
});
test("conteúdo separado por ponto, com título sozinho na linha", () => {
  const [a, b] = Edital.disciplinas(comum + `MATEMÁTICA
Conjuntos numéricos. Funções: afim, quadrática e exponencial, logarítmica. Geometria plana.
NOÇÕES DE INFORMÁTICA
Sistemas operacionais. Editores de texto. Internet e correio eletrônico.`);
  assert.equal(a.nome, "Matemática"); assert.deepEqual(nomes(a), ["Conjuntos numéricos", "Funções", "Geometria plana"]);
  assert.equal(a.topicos[1].subs[0], "Afim"); assert.equal(b.topicos.length, 3);
});
test("cada cargo mostra só o que é dele", () => {
  const ds = Edital.disciplinas(comum + `CONHECIMENTOS GERAIS
LÍNGUA PORTUGUESA: 1 Leitura. 2 Crase.
LÍNGUA INGLESA (APENAS PARA O CARGO 2: TÉCNICO – ÁREA:
SISTEMAS): 1 Leitura em inglês. 2 Vocabulário.
CONHECIMENTOS ESPECÍFICOS
CARGO 1: ANALISTA – ÁREA: DIREITO
DIREITO CIVIL: 1 Pessoas. 2 Bens.
CARGO 2: TÉCNICO – ÁREA: SISTEMAS
REDES DE COMPUTADORES: 1 Modelo OSI. 2 Roteamento.`);
  const op = Edital.opcoes(ds); assert.equal(op.cargos.length, 2);
  const para = (c) => ds.filter((d) => Edital.vale(d, c, "")).map((d) => d.nome);
  assert.deepEqual(para(op.cargos[0]), ["Língua Portuguesa", "Direito Civil"]);
  assert.deepEqual(para(op.cargos[1]), ["Língua Portuguesa", "Língua Inglesa", "Redes de Computadores"]);
});
test("lista simples e texto corrigido pela pessoa", () => {
  assert.deepEqual(nomes(Edital.disciplinas("1. Limites\n2. Derivadas\n3. Integrais")[0]), ["Limites", "Derivadas", "Integrais"]);
  const t = Edital.deTexto("Limites\n- Laterais\n- No infinito\nDerivadas");
  assert.deepEqual(t, [{ nome: "Limites", subs: ["Laterais", "No infinito"] }, { nome: "Derivadas", subs: [] }]);
  assert.deepEqual(Edital.deTexto(Edital.paraTexto(t)), t);
});
test("títulos em minúsculas também são reconhecidos", () => {
  const ds = Edital.disciplinas("Conteúdo programático\nLíngua Portuguesa: 1.Interpretação de texto. 2.Pontuação.\nInformática: 1.Windows. 2.Planilhas.");
  assert.deepEqual(ds.map((d) => d.nome + d.topicos.length), ["Língua Portuguesa2", "Informática2"]);
});
test("texto sem conteúdo programático não inventa disciplina", () => {
  const longo = comum.replace(/ANEXO I.*/, "") + "O candidato deverá apresentar documento com foto no dia da prova.\n".repeat(500);
  assert.equal(Edital.disciplinas(longo).length, 0);
});
test("cabeçalho repetido some", () => {
  const p = Array.from({ length: 8 }, (_, i) => ["ÓRGÃO X", "texto " + "abcdefgh"[i], "Página " + (i + 1)]);
  assert.ok(Edital.semRepetidas(p).every((x) => x.length === 1));
});
