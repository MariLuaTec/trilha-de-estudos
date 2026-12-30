/* Lê grades curriculares: separa os semestres, as disciplinas e, quando houver, as ementas.
   Usa o leitor de editais e também roda só no aparelho. */
(function () {
  const { limpo, topicosDe, areaDe, ligador } = globalThis.Edital;
  const ORD = ["primeir", "segund", "terceir", "quart", "quint", "sext", "setim", "oitav", "non", "decim"], ROM = ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"];
  const UNI = "semestre|periodo|serie|modulo|termo|fase|etapa|trimestre|quadrimestre|bimestre|ano", ROMANO = "x?(?:ix|iv|v?i{1,3}|v)|x";
  const PER = new RegExp(`\\b(?:(\\d{1,2})\\s*(?:[ºo°ª]|r[oa]|a)?\\s*[-.–]?\\s*(${UNI})\\b|(${ORD.join("|")})[oa]\\s+(${UNI})\\b|(${UNI})\\s*[-–:]?\\s*(?:(\\d{1,2})[ºo°ª]?|(${ROMANO}))(?![\\w/.]))`, "g");
  const NOMES = { semestre: "semestre", periodo: "período", serie: "série", modulo: "módulo", termo: "termo", fase: "fase", etapa: "etapa", trimestre: "trimestre", quadrimestre: "quadrimestre", bimestre: "bimestre", ano: "ano" };
  const nomePeriodo = (n, u) => n + (/^(serie|fase|etapa)$/.test(u) ? "ª " : "º ") + NOMES[u];
  /* Cabeçalhos de tabela, somas e o que não é matéria para estudar. */
  const FORA = /^(?:(?:sub)?-?\s*tota(?:l|is)\b|soma|carga horaria|c\.? ?h\.?\b|ch[a-z]?\b|creditos?\b|credit$|cr\b|codigo|cod\b|n[ºo°]?\s*(?:$|disciplina)|disciplinas?\b|(?:componentes?|unidades?) curricular|pre-? ?requisito|co-? ?requisito|per(?:iodos?)?\b\.?|semestres?$|modulos?\b(?! \w+ de)|matriz\b|grade\b|estrutura curricular|curso\b|atividades? (?:academicas? )?(?:complementar|extraclasse|autonoma)|horas? (?:de )?atividade|(?:disciplinas? )?(?:optativ|eletiv)[ao]s?\b(?! \w{4,} \w{4,} \w)|teoric|pratic|presencial|extensao$|(?:horas?|aulas?)(?: (?:aulas?|semanais|relogio|totais))?$|observac|obs\b|legenda|nota:|pagina|www|http|telefone|fone|cep\b|rua\b|av\.|ementas?$|faculdade|universidade|centro universitario|instituto (?:federal|superior)|reconhecid|autorizad|portaria|resolucao|parecer|nucleo (?:comum|especific|livre|de|profissional)|eixo\b|turno|modalidade|duracao|vigente|a partir de|ingressantes|integralizacao|certificacao|anexo\b|(?:obrigatori|total)|requisit|semana|semestra|creditos)/;
  const letras = (s) => (s.match(/\p{L}/gu) || []).length;
  const HORA = "\\d{1,4}(?:[.,]\\d{1,3})*\\s*(?:hs?|horas?|h\\/?a|ha|hrs?|cr[eé]ditos?|%)?(?:\\s*(?:\\/\\s*aulas?|aulas?))?\\.?";
  const SO_NUM = new RegExp(`^(?:[-–—(\\s]*${HORA}[)\\s]*)+[-–—\\s]*$`, "i"), LIGA = /(?:[-–—,(]|\s(?:de|do|da|dos|das|e|em|no|na|nos|nas|para|por|com|ao|à|a|o|sobre))$/i;
  const numero = (p) => /^\(?\d{1,4}(?:[.,]\d{1,3})*(?:h|hs|hrs|h\/a|ha|%)?\.?\)?$/i.test(p), traco = (p) => /^[-–—*]+$/.test(p);
  const MIUDAS = /^(?:de|do|da|dos|das|e|em|no|na|nos|nas|a|o|as|os|para|por|com|ao|à)$/i;
  const SIGLA = /^(?:[ivx]{1,4}|tcc|libras|tic|ead|ti)$/i;
  const CODIGO = /^[A-Z]{2,5}[ -]?\d{2,6}[A-Z]?(?:[.-]\d+)?\s*[-–:]?\s+(?=\p{L})/u;
  function nomear(s) {
    s = s.replace(/^[\s•●▪◦·*✓>\-–—.:;,]+/, "").replace(/^(?:\d{3,7}\s*[-–]?\s+)+(?=\p{L})/u, "").replace(/^\(?\d{1,3}\)?(?:\s*[-–.)]\s*|\s+)(?=\p{L})/u, "")
      .replace(CODIGO, "").replace(/^disciplinas?\s*:\s*/i, "")
      .replace(/\s+/g, " ").replace(/\s*\*+$/, "").replace(/[\s.,;:*–—-]+$/, "").trim();
    if ((s.match(/\(/g) || []).length > (s.match(/\)/g) || []).length) s = /\([^)]{0,3}$/.test(s) ? s.replace(/\s*\([^)]*$/, "") : s + ")";
    if (letras(s) > 4 && !/\p{Ll}/u.test(s)) s = s.split(" ").map((p, i) => (SIGLA.test(p) ? p : i && MIUDAS.test(p) ? p.toLowerCase() : p.toLowerCase().replace(/\p{L}/u, (c) => c.toUpperCase()))).join(" ");
    return s ? (s[0].toUpperCase() + s.slice(1)).slice(0, 160) : "";
  }
  /* Tira as colunas do fim da linha: "Cálculo I 4 60 - MAT01" vira ["Cálculo I", 2]. */
  function semColunas(l) {
    const p = l.replace(/(\d)\s+(hs?|horas?|hrs?|h\/a)(?![\p{L}])/giu, "$1h").replace(/(\dh)\s*\/?\s*aulas?\b/gi, "$1").split(/\s+/);
    for (let i = 1; i < p.length; i++) {
      const col = numero(p[i]) || (traco(p[i]) && p.slice(i + 1, i + 3).some(numero) && p.slice(i + 1).every((x) => numero(x) || traco(x)));
      if (!col || letras(p.slice(0, i).join("")) < 3) continue;
      const r = p.slice(i), n = r.filter(numero).length, b = r.filter((x) => numero(x) || traco(x)).length;
      if (b >= r.length * 0.5 || /h$/i.test(p[i]) || (n > 1 && numero(p[i + 1] || "")) || r.slice(1).every((x) => /\d/.test(x) || traco(x))) return { nome: p.slice(0, i).join(" "), cols: r.filter((x, k) => numero(x) && r.slice(0, k).every((y) => numero(y) || traco(y))) };
    }
    return null;
  }
  const semCodigo = (s, sigla) => (sigla ? s.replace(/\s+(?:(?![IVX]+$)[A-Z]{2,5}(?:-[IVX]+)?|[TPCO])(?:\s*[-–])?$/, "") : s).replace(/\s+(?:obrigat[óo]ri[ao]|optativ[ao]|obrig\.?|optat\.?|n[ãa]o h[áa]\b.*)(?:\s*[-–/])*$/i, "");

  function periodosDa(l) {
    const n = limpo(l), r = [];
    for (const m of n.matchAll(PER)) r.push({ n: m[1] ? +m[1] : m[3] ? ORD.indexOf(m[3]) + 1 : m[6] ? +m[6] : ROM.indexOf(m[7]), u: m[2] || m[4] || m[5], i: m.index, f: m.index + m[0].length });
    const certos = r.filter((x) => x.n >= 1 && x.n <= 14);
    if (!certos.length) return null;
    /* O que sobra na linha só pode ser enfeite ou nome de coluna. */
    let sobra = n; for (const x of certos) sobra = sobra.replace(n.slice(x.i, x.f), " ");
    sobra = sobra.replace(/\b(?:ch|c\.h\.?|carga|horaria|total|horas?|h|cr|creditos?|disciplinas?|codigo|teorica|pratica|letivo|do|da|curso|per|nucleo|aulas?|semanais|pre-requisitos?|unidades?|componentes?|curricular(?:es)?)\b|\d+|[^a-z]/g, "");
    return sobra.length > 14 ? null : certos;
  }

  /* ---------- ementas ---------- */
  const FIM_EMENTA = /^(?:bibliografia|referencia|objetivo|conteudo programatico|metodologia|avaliacao|carga horaria|disciplina\s*[:–-]|curso\s*:|pre-?requisito|competencias|codigo\s*:|professor|unidade curricular\s*:|componente curricular\s*:|plano de ensino|\d+[ºo°]\s*(?:semestre|periodo))/;
  const ROTULO = /^(?:nome d[ao] )?(?:disciplina|componente(?: curricular)?|unidade curricular|materia)\s*[:–-]\s*(.{3,})$/i;
  function ementas(ls) {
    const r = new Map(); let nome = "", per = null;
    ls.forEach((l, i) => {
      const n = limpo(l), rot = l.match(ROTULO), p = l.length < 40 && periodosDa(l);
      if (p) per = nomePeriodo(p[0].n, p[0].u);
      if (rot) nome = rot[1];
      const m = l.match(/^(?:\d[\d.]*\s*)?ementa\s*(?:[:.–-]\s*(.*)|)$/i); if (!m) return;
      let tit = nome;
      if (!tit) for (let k = i - 1; k >= Math.max(0, i - 5); k--) { const x = limpo(ls[k]); if (letras(x) > 3 && !FORA.test(x) && !SO_NUM.test(x) && !/^(?:carga|pre-?req|codigo|creditos|periodo|professor)/.test(x) && ls[k].length < 120 && !/[.;]$/.test(ls[k])) { tit = ls[k]; break; } }
      nome = ""; if (!tit) return;
      const corpo = m[1] ? [m[1]] : [];
      for (let k = i + 1; k < ls.length && corpo.length < 60; k++) {
        if (FIM_EMENTA.test(limpo(ls[k])) || /^(?:\d[\d.]*\s*)?ementa\b/i.test(ls[k])) break;
        /* título da próxima disciplina */
        if (corpo.length && letras(ls[k]) > 4 && !/\p{Ll}/u.test(ls[k]) && ls.slice(k + 1, k + 5).some((x) => /^(?:\d[\d.]*\s*)?ementa\b/i.test(x))) break;
        corpo.push(ls[k]);
      }
      const nm = nomear(semColunas(tit)?.nome || tit), vistos = new Set();
      const subs = topicosDe(corpo).flatMap((t) => [t.nome, ...t.subs]).filter((x) => { const k = limpo(x); if (letras(x) < 4 || vistos.has(k)) return false; vistos.add(k); return true; }).slice(0, 40);
      if (letras(nm) > 3 && !r.has(limpo(nm))) r.set(limpo(nm), { nome: nm, subs, per });
    });
    return r;
  }

  /* ---------- tabela de semestres ---------- */
  function tabela(ls) {
    /* Alguns arquivos trazem só "I", "II" ou "1º" na coluna do semestre. */
    const solto = (l) => { const n = limpo(l).trim(), m = n.match(/^(\d{1,2})[ºo°ª]$/); return m ? +m[1] : new RegExp(`^(?:${ROMANO})$`).test(n) ? ROM.indexOf(n) : 0; };
    const porSolto = new Set(ls.map(solto).filter(Boolean)).size > 2, ordinal = (l) => porOrd && l.match(/^(\d{1,2})[ºo°ª]\s+(?=\p{L})/u);
    const porOrd = new Set(ls.map((l) => l.match(/^(\d{1,2})[ºo°ª]\s+(?=\p{L})/u)?.[1]).filter(Boolean)).size > 2;
    const cab = ls.filter((l) => /disciplina|componente/i.test(l) && l.length < 80).reduce((m, l) => m.set(l, (m.get(l) || 0) + 1), new Map());
    const repetido = [...cab].filter(([, n]) => n > 2).map(([l]) => l)[0], temPer = ls.some((l) => periodosDa(l));
    const linhas = ls.filter((l) => letras(l) > 3 && !FORA.test(limpo(l)) && !periodosDa(l)), comNum = linhas.filter((l, i) => semColunas(l)).length + ls.filter((l) => SO_NUM.test(l)).length;
    const semHoras = comNum < linhas.length * 0.25;
    /* "Inglês 1 60" e "Inglês 2 60": o número faz parte do nome quando ele se repete com outro. */
    const seriadas = new Map(); for (const l of linhas) { const c = semColunas(l); if (c) { const k = limpo(c.nome); seriadas.set(k, (seriadas.get(k) || new Set()).add(c.cols[0])); } }
    const sigla = ls.some((l) => /\b(?:c[óo]d(?:igo)?|sigla|tipo|unidade|depto?|departamento)\b/i.test(l) && l.length < 90);
    const pers = new Map(); let atuais = [""], uni = "período", fila = [];
    const muda = (ns) => { atuais = ns; fila = []; };
    const por = (nome, k = 0) => { const n = nomear(semCodigo(nome, sigla)); if (letras(n) < 3 || (/^\d/.test(n) && letras(n) < 8) || FORA.test(limpo(n)) || n.length > 130) return; const p = atuais[Math.min(k, atuais.length - 1)]; if (!pers.has(p)) pers.set(p, []); const l = pers.get(p); if (!l.some((x) => limpo(x) === limpo(n))) l.push(n); };
    ls.flatMap((l) => l.split(/(?<=\s\d{2,3}h?)\s+(?=\d{1,3}\s?[-–.)]\s?\p{Lu})/u)).forEach((l) => {
      const p = periodosDa(l);
      /* "1º ANO" acima de "1º semestre 2º semestre": vale a divisão menor. */
      if (p) { const m = p.filter((x) => x.u !== "ano" || !p.some((y) => y.u !== "ano")); uni = m[0].u; muda(m.map((x) => nomePeriodo(x.n, x.u))); return; }
      if (/\b(?:optativ|eletiv)[oa]s\b/.test(limpo(l)) && !semColunas(l) && l.length < 90 && pers.size > 1) { muda(["Optativas"]); return; }
      if (repetido === l && !temPer && !porSolto && !porOrd) { muda([nomePeriodo(pers.size + 1, "modulo")]); return; }
      if (porSolto && solto(l)) { muda([nomePeriodo(solto(l), "periodo")]); return; }
      const o = ordinal(l); if (o) { muda([nomePeriodo(+o[1], "periodo")]); l = l.slice(o[0].length); }
      if (atuais.length > 1) {
        const ps = l.match(/.+?\s*[–—-]?\s*\d{1,3}\s*(?:horas?|hs?|h\/a)?(?=\s+\p{L}{2}|\s*$)/giu) || [];
        ps.forEach((x, k) => { const c = semColunas(x); if (c && !FORA.test(limpo(c.nome))) por(c.nome, k); }); return;
      }
      if (SO_NUM.test(l)) { if (fila.length) por(fila.join(" ")); fila = []; return; }
      if (FORA.test(limpo(l)) || letras(l) < 2) { fila = []; return; }
      const c = semColunas(l);
      if (c) {
        let nome = c.nome;
        if (/^[1-9]$/.test(c.cols[0]) && seriadas.get(limpo(nome))?.size > 1) nome += " " + c.cols[0];
        const ult = fila.at(-1); if (ult && (/^\p{Ll}/u.test(nome) || LIGA.test(ult))) nome = fila.join(" ") + " " + nome;
        por(nome); fila = []; return;
      }
      if (semHoras) { if (l.length < 110 && !/[.;:]$/.test(l) || /^[-•*]/.test(l)) l.split(/;\s*/).forEach((x) => por(x)); return; }
      if (fila.length && !(/^\p{Ll}/u.test(l) || LIGA.test(fila.at(-1)) || /^\d+\s/.test(fila[0]))) fila = [];
      if (fila.length < 3) fila.push(l);
    });
    return pers;
  }

  function ler(texto) {
    const ls = String(texto).replace(/\r/g, "").replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, "").replace(/[\uf000-\uf8ff]/g, "• ").normalize("NFC").replace(/\|/g, " ").split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
    const em = ementas(ls); let pers = tabela(ls.map((l) => l.replace(CODIGO, "")));
    /* Documento só de ementas: a tabela seria feita de frases soltas. */
    if (em.size > 2) { const t = [...pers.values()].flat(), ok = t.filter((n) => em.has(limpo(n))).length; if (t.length > em.size * 2 || ok < t.length * 0.5) pers = new Map(); }
    const ds = [], usadas = new Set();
    if (pers.size > 1) pers.delete("");
    for (const [nome, l] of pers) if (l.length) ds.push({ nome: nome || "Disciplinas", topicos: l.map((n) => { const e = em.get(limpo(n)); if (e) usadas.add(limpo(n)); return { nome: n, subs: e ? e.subs : [] }; }) });
    if (!ds.length) for (const [k, e] of em) { usadas.add(k); const p = e.per || "Disciplinas"; let d = ds.find((x) => x.nome === p); if (!d) ds.push(d = { nome: p, topicos: [] }); d.topicos.push({ nome: e.nome, subs: e.subs }); }
    const num = (d) => parseInt(d.nome) || (d.nome === "Optativas" ? 98 : 99); ds.sort((a, b) => num(a) - num(b));
    const curso = ls.slice(0, 60).map((l) => l.match(/(?:curso|gradua[çc][ãa]o|bacharelado|licenciatura|tecn[óo]logo|t[ée]cnico)\s+(?:superior\s+)?(?:(?:de|em)\s+)?(?:(?:gradua[çc][ãa]o|bacharelado|licenciatura|tecnologia)\s+(?:de|em)\s+)?(\p{Lu}[\p{L} ]{3,50})/iu)?.[1]).find((x) => x && !FORA.test(limpo(x)));
    return { info: [], prova: null, curso: curso ? nomear(curso.replace(/\s+(?:pelo|da|do|na|no|matriz|grade|bacharelado|presencial)\s.*$/i, "")) : "", disciplinas: ds.slice(0, 20).map((d) => ({ bloco: "", cargo: "", nivel: "", so: [], ...d, fora: d.nome === "Optativas", topicos: d.topicos.slice(0, 150) })) };
  }
  /* Liga "Cálculo I" ou "Eletromagnetismo" à área e ao tópico parecido do app. */
  const MAIS = [["matematica", /\bcalculo\b(?! trabalhista|s)|algebra|geometria|probabilidade|equacoes diferenciais|analise real/], ["fisica", /^fisica|mecanica (?:classica|geral|quantica|estatistica)|termodinamica|eletromagnetismo|optica/], ["informatica", /algoritmo|estruturas? de dados|sistemas operacionais|engenharia de software|computacao|inteligencia artificial|compiladores/], ["biologia", /genetica|ecologia|botanica|zoologia|biologia/], ["sociologia", /antropologia|ciencia politica/], ["filosofia", /^etica|epistemologia/]];
  function ligar(areas) {
    const feitos = new Map();
    return (t) => {
      const n = limpo(t.nome), id = areaDe(t.nome) || MAIS.find(([, re]) => re.test(n))?.[0], a = id && areas.find((x) => x.id === id);
      if (!a) return null;
      /* "Sociologia Geral" ou "Direito Administrativo I" são a área inteira, não um tópico dela. */
      const resto = n.replace(/[^a-z ]/g, " ").split(/\s+/).filter((p) => p.length > 2 && !limpo(a.nome).includes(p) && !/^(?:iii?|vi+|geral|gerais|basic[oa]s?|introducao|fundamentos|nocoes|topicos|avancad[oa]s|especiais|institutos|elementos|principios|das?|dos?|estudo|aplicad[oa]s?|teoria|disciplina)$/.test(p));
      if (!resto.length) return null;
      if (!feitos.has(id)) feitos.set(id, ligador(a));
      return feitos.get(id)({ nome: t.nome.replace(/\s+(?:[IVX]+|\d)$/, ""), subs: t.subs });
    };
  }
  globalThis.Grade = { ler, periodosDa, ligar };
})();
