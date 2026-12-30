/* Lê editais e ementas: tira o texto do PDF e separa informações, disciplinas, tópicos e subtópicos.
   Tudo acontece no aparelho da pessoa. O arquivo não é enviado a lugar nenhum. */
(function () {
  const limpo = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  /* ---------- PDF para texto ---------- */
  /* Junta os pedaços na ordem do arquivo. Assim, páginas em colunas não se misturam. */
  function linhasDaPagina(itens) {
    const r = [];
    let l = "", y = null, fim = 0;
    const fecha = () => { if (l.trim()) r.push(l.replace(/\s+/g, " ").trim()); l = ""; };
    for (const i of itens) {
      if (i.str === undefined) continue;
      const [, , , alt, x, py] = i.transform, h = Math.abs(alt) || i.height || 10;
      if (i.str) {
        if (y !== null && (Math.abs(py - y) > h * 0.6 || x < fim - h * 4)) fecha();
        else if (l && x - fim > h * 0.18 && !/\s$/.test(l)) l += " ";
        l += i.str; y = py; fim = x + i.width;
      }
      if (i.hasEOL) { fecha(); y = null; }
    }
    fecha();
    return r;
  }
  async function lerPdf(dados, pdfjs, aviso = () => {}) {
    const doc = await pdfjs.getDocument({ data: dados, isEvalSupported: false, useSystemFonts: true, verbosity: 0 }).promise;
    const paginas = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const p = await doc.getPage(n);
      paginas.push(linhasDaPagina((await p.getTextContent()).items));
      p.cleanup(); aviso(n, doc.numPages);
    }
    await (doc.loadingTask || doc).destroy();
    return semRepetidas(paginas).map((p) => p.join("\n")).join("\n");
  }
  /* Tira cabeçalhos, rodapés e números de página, que se repetem no alto e no fim das folhas. */
  function semRepetidas(paginas) {
    const chave = (l) => limpo(l).replace(/\d+/g, "#"), conta = new Map();
    const borda = (i, p) => i < 6 || i >= p.length - 4;
    for (const p of paginas) for (const k of new Set(p.filter((_, i) => borda(i, p)).map(chave))) conta.set(k, (conta.get(k) || 0) + 1);
    const lim = Math.max(3, paginas.length * 0.3);
    /* "2º semestre" no alto da folha também se repete, mas é título de grade curricular. */
    const fica = (l) => /\b(?:semestre|per[íi]odo|s[ée]rie|m[óo]dulo|termo|fase|etapa)\b/i.test(l) && l.length < 40;
    return paginas.map((p) => p.filter((l, i) => !(borda(i, p) && !fica(l) && conta.get(chave(l)) >= lim) && !/^(p[áa]gina\s*)?\d{1,3}(\s*(de|\/)\s*\d{1,3})?$/i.test(l)));
  }

  /* ---------- arrumar o texto ---------- */
  const L = "A-ZÀ-Þ", NUM = "\\d{1,2}(?:\\.\\d{1,2}){0,4}";
  const letras = (s) => (s.match(/\p{L}/gu) || []).length;
  const alta = (s) => letras(s) >= 4 && !/\p{Ll}/u.test(s.replace(/\b(nº|n°)/g, ""));
  /* Texto colado de PDF: tira linhas como "CONCURSO PÚBLICO 35" e as vizinhas que se repetem. */
  function semRodape(ls) {
    const k = (l) => l.replace(/\d+$/, "#"), conta = new Map();
    for (const l of ls) if (l) conta.set(k(l), (conta.get(k(l)) || 0) + 1);
    const pe = ls.map((l) => /\s\d{1,3}$/.test(l) && l.length > 12 && conta.get(k(l)) >= 4);
    return ls.filter((l, i) => {
      if (!l || pe[i] || /^\d{1,3}$/.test(l)) return false;
      return !(conta.get(k(l)) >= 4 && [-3, -2, -1, 1, 2, 3].some((d) => pe[i + d]) && !DISC.test(limpo(l)) && !GRUPO.test(limpo(l)));
    });
  }

  /* ---------- títulos ---------- */
  const DISC = /^(?:nocoes (?:basicas )?(?:de |em )|fundamentos de |conhecimentos (?:basicos )?(?:de |em |sobre )|topicos de )?(lingua (?:portuguesa|inglesa|espanhola|estrangeira)|portugues|ingles|espanhol|frances|matematica|raciocinio|informatica|tecnologia da informacao|direitos? \p{L}+|administracao|gestao (?:publica|de pessoas)|historia|geografia|fisica|quimica|biologia|filosofia|sociologia|literatura|redacao|artes?|atualidades|etica|legislacao|contabilidade|economia|estatistica|arquivologia|auditoria|orcamento|financas|conhecimentos (?:pedagogicos|bancarios)|didatica|saude publica|educacao fisica|seguranca da informacao|banco de dados|redes de computadores)\b/u;
  const GRUPO = /^(?:[\d.]+\s*)?(?:modulo \w+|bloco \w+|parte \w+|prova \w+|p\d|grupo \w+)?\s*[-–—:]?\s*\(?(?:nucleo |prova de )?(conhecimentos? (?:gerais|basicos?|especificos?|comuns)|formacao (?:geral|especifica)|nucleo comum)(?: \(?p?\d?\)?)?(?: (?:para|comuns?|a todos).*)?[):\s]*$/;
  const CARGO = /^(?:[\d.]+\s*[-–—:.)]?\s*)?(?:(?:cargos?|perfil|enfase|especialidade|funcao|emprego|area de atuacao)\b(?: \w{1,3}\b)?|(?:analista|tecnic[oa]|assistente|auxiliar|agente|professor|pedagog[oa]|medic[oa]|enfermeir[oa]|advogad[oa]|procurador|auditor|contador|engenheir[oa]|arquitet[oa]|psicolog[oa]|nutricionista|odontolog[oa]|dentista|farmaceutic[oa]|fiscal|motorista|operador|oficial|escriturari[oa]|escriva|investigador|delegad[oa]|policial|soldado|guarda|secretari[oa]|servente|zelador|vigia|merendeir[oa]|cozinheir[oa]|pedreiro|eletricista|mecanic[oa]|monitor|orientador|supervisor|coordenador|bibliotecari[oa]|jornalista|administrador|economista|estatistico|biolog[oa]|fisioterapeuta|fonoaudiolog[oa]|terapeuta|veterinari[oa]|zootecnista|tradutor|interprete|revisor|recepcionista|telefonista|contabilista|tesoureir[oa]|juiz|promotor|defensor|consultor|especialista|gestor|inspetor)(?:\(a\))?\b)/;
  const NIVEL = /^(?:ensino|nivel|escolaridade)\s*:?\s*(?:de )?(superior|medio|fundamental|tecnico|alfabetizado)(?:[ ,e/]+(?:ensino |nivel )?(?:superior|medio|fundamental|tecnico|completo|incompleto))*/;
  const PARTE = /^(ortografia|acentuacao|morfologia|sintaxe|semantica|estilistica|pontuacao|fonologia|fonetica|texto e discurso|problemas gerais|bibliografia|referencias?|sugest|observac|obs\b|atencao|importante)/;
  const INICIO = /^(?:[\d.]+\s*[-–.)]?\s*)?(?:anexo\s*\w{1,4}\s*[-–—:.]*\s*)?(?:d[oa]s?\s+)?(?:conteudos?(?: programaticos?)|objetos? de avaliacao|programas? das? (?:provas?|disciplinas?|materias?)|programa de provas?)/;
  const FIM = /^(?:anexo\s*(?:[ivx]+|\d+)\b|cronograma\b|requerimento\b|modelo de\b|formulario\b|quadro de vagas)/;

  /* Transforma o texto em blocos: { titulo, cheia (linha só de título), corpo: [linhas] }. */
  function blocos(ls, simples) {
    const r = [];
    let atual = null, para = false;
    const abrir = (titulo, cheia, resto) => { atual = { titulo: titulo.replace(/\s+/g, " ").trim(), cheia, corpo: [] }; r.push(atual); if (resto) atual.corpo.push(resto); };
    for (let i = 0; i < ls.length; i++) {
      let l = ls[i];
      const n = limpo(l);
      if (r.length && FIM.test(n) && !INICIO.test(n) && (alta(l) || l.length < 60)) break;
      if (/,\s*\d{1,2}º? de \p{L}+ de 20\d\d\.?$/u.test(l) && l.length < 90) { para = true; continue; }
      /* "LÍNGUA INGLESA (APENAS PARA O CARGO 3: ... ): 1 Compreensão", em várias linhas */
      if (/^\p{Lu}[^\p{Ll}(]{4,}\([^\p{Ll})]*$/u.test(l)) {
        let tudo = l, j = i;
        while (ls[j + 1] && !/\)\s*:/.test(tudo) && j - i < 10) tudo += " " + ls[++j];
        const c = tudo.match(/^([^(]+\(.*?\))\s*:\s*(.*)$/);
        if (c && alta(c[1])) { i = j; para = false; abrir(c[1], !c[2], c[2]); continue; }
      }
      const ant = atual?.corpo.at(-1) || "", solto = !ant || /[.;:!?)”"]$/.test(ant) || !atual;
      /* linha toda em maiúsculas */
      if (alta(l) && !/^[^\p{L}]*\p{Lu}{1,5}[.,;)]/u.test(l) && !PARTE.test(n) && letras(l) >= 5) {
        const abertos = (s) => (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length;
        while (ls[i + 1] && l.length < 400 && !/:$/.test(l) && (abertos(l) > 0 ? !/^\d+[. ]/.test(ls[i + 1]) : alta(ls[i + 1]) && (/[-–—,:/]$|\s(DE|DO|DA|DOS|DAS|E|EM|PARA|COM|NO|NA)$/.test(l) || l.length > 78) && !GRUPO.test(limpo(ls[i + 1])))) l += " " + ls[++i];
        const m = l.match(/^([^\p{Ll}]*?\p{Lu}[^\p{Ll}]*?)\s*[:]\s*((?:\d+[.)]?\s*)?["“(]?\p{Lu}?\p{Ll}.*)$/u);
        para = false;
        if (m) abrir(m[1], false, m[2]); else abrir(l.replace(/:$/, ""), true);
        continue;
      }
      /* título em maiúsculas seguido do conteúdo, como "LÍNGUA PORTUGUESA: 1 Compreensão" */
      const h = l.match(/^((?:\d{1,2}(?:\.\d{1,2})*\.?\s+)?\p{Lu}[^\p{Ll}]{4,}?)\s*(:|\s[-–—]|(?<=\p{Lu})[-–—]\s)\s*(.*)$/u);
      if (h && letras(h[1]) >= 5 && /\p{Lu}{4}/u.test(h[1])) {
        const tit = h[1], resto = h[3];
        const nt = limpo(tit).replace(/^[\d.]+\s*/, ""), num = /^\d/.test(tit);
        const conhecida = DISC.test(nt) || CARGO.test(nt) || NIVEL.test(nt) || GRUPO.test(nt);
        if (solto && !PARTE.test(nt) && (conhecida ? !num || DISC.test(nt) && !atual?.cheia : !num && !(atual?.cheia && atual.corpo.length + 1 && DISC.test(limpo(atual.titulo))))) { para = false; abrir(tit, false, resto); continue; }
      }
      /* título em minúsculas: só quando o texto não usa maiúsculas */
      if (simples && l.length < 90) {
        const m = l.match(/^(?:\d{1,3}[.)]?\s*[-–—]?\s*)?(\p{Lu}[^:]{3,70}?)\s*(?::\s*(.*)|)$/u), mn = m && limpo(m[1]);
        if (m && (DISC.test(mn) || GRUPO.test(mn) || (CARGO.test(mn) && !m[2] && solto)) && !/[.;,]$/.test(m[1]) && (m[2] !== undefined || solto) && m[1].split(" ").length < 9) { para = false; abrir(m[1], m[2] === undefined, m[2]); continue; }
      } else if (simples) {
        const m = l.match(/^(?:\d{1,2}[.)]?\s+)?(\p{Lu}[^:.;]{3,50}?)\s*:\s*(.+)$/u);
        if (m && solto && (DISC.test(limpo(m[1])) || GRUPO.test(limpo(m[1]))) && m[1].split(" ").length < 7) { para = false; abrir(m[1], false, m[2]); continue; }
      }
      if (atual && !para) atual.corpo.push(l);
    }
    return r;
  }

  /* ---------- corpo em tópicos ---------- */
  const juntarLinhas = (ls) => ls.reduce((t, l) => (/[\p{L}]-$/u.test(t) && /^\p{Ll}/u.test(l) ? t + l : t + " " + l), "").replace(/\s+/g, " ").trim();
  /* Divide sem cortar o que está entre parênteses. */
  function dividir(t, sep) {
    const r = [];
    let nivel = 0, ini = 0;
    for (let i = 0; i < t.length; i++) {
      if (t[i] === "(") nivel++; else if (t[i] === ")") nivel = Math.max(0, nivel - 1);
      else if (!nivel) { const m = sep(t, i); if (m) { r.push(t.slice(ini, i)); i += m - 1; ini = i + 1; } }
    }
    r.push(t.slice(ini));
    return r.map((x) => x.trim()).filter(Boolean);
  }
  const ABREV = /(?:^|[\s(])(?:arts?|n|inc|srs?|sras?|dr|dra|prof|cap|ex|fl|vol|v|p|ed|av|i\.e|\p{L})$/iu;
  const frases = (t) => dividir(t, (s, i) => (s[i] === "." && !ABREV.test(s.slice(0, i)) && (/^\.\s+["“(]?[\p{Lu}\d]/u.test(s.slice(i, i + 6)) || (/^\.\p{Lu}\p{Ll}/u.test(s.slice(i, i + 3)) && /\p{Ll}/u.test(s[i - 1] || ""))) ? 1 : 0));
  const porPonto = (t) => dividir(t, (s, i) => (s[i] === ";" ? 1 : 0));
  const porTraco = (t) => dividir(t, (s, i) => (/^\s[-–—]\s/.test(s.slice(i, i + 3)) ? 3 : 0));
  const porVirgula = (t) => dividir(t, (s, i) => (s[i] === "," && !/\d/.test(s[i + 1] || "") ? 1 : 0));
  const LEI = /^(?:e |a |bem como |suas |alterad|atualizad|de \d|no que|incluindo |inclusive )/i;
  function partes(t) {
    for (const f of [porPonto, porTraco]) { const p = f(t); if (p.length > 1) return p; }
    const v = porVirgula(t);
    if (v.length < 2 || v.some((x) => LEI.test(x) && x.length > 40) || /\b(?:lei|decreto|resolu)/i.test(t)) return [t];
    return v;
  }
  const arrumar = (s) => { s = s.replace(/^[\s•●▪◦·*\-–—.,;:)]+/, "").replace(/^\d{1,2}(?:\.\d{1,2})+\.?\s+/, "").replace(/[\s.,;:–—-]+$/, "").trim(); if (/\(/.test(s) && !/\)/.test(s)) s += ")"; return s ? s[0].toUpperCase() + s.slice(1) : ""; };
  const semGrito = (x) => (alta(x) && x.includes(" ") || (alta(x) && letras(x) > 6) ? x[0] + x.slice(1).toLowerCase() : x);
  /* Um trecho vira { nome, subs }: o que vem depois dos dois-pontos são os subtópicos. */
  function montar(t, extras = []) {
    const [um, ...mais] = frases(t), subs = [];
    let nome = um || "";
    const c = nome.match(/^([^:]{3,110}):\s*(.{3,})$/);
    if (c) { nome = c[1]; subs.push(...partes(c[2])); }
    else { const p = porPonto(nome); if (p.length > 1 && p[0].length < 110) { nome = p[0]; subs.push(...p.slice(1)); } }
    subs.push(...mais, ...extras);
    const vistos = new Set(), n = semGrito(arrumar(nome)).slice(0, 220);
    const s = subs.map((x) => arrumar(x).slice(0, 220)).filter((x) => { const k = limpo(x); if (letras(x) < 3 || vistos.has(k) || k === limpo(n)) return false; vistos.add(k); return true; });
    return { nome: n, subs: s.slice(0, 60) };
  }
  /* Só aceita um número quando ele continua a sequência. Assim "Lei 8.112" não vira tópico. */
  function numerados(t) {
    const re = new RegExp(`(^|[\\s.;:,)])(${NUM})(?:\\.(?!\\d)|\\)|º)?\\s*[-–—]?\\s*(?=["“'(]?[${L}])`, "g"), marcas = [];
    let k = 0, pre = null, m;
    while ((m = re.exec(t))) {
      const ini = m.index + m[1].length, antes = t.slice(0, ini);
      if (/(?:n[ºo°]\.?|\barts?\.?|\blei|\binciso|\be|\ba|\bt[íi]tulo|\bcap[íi]tulo|\bversão|windows|office|word|excel)\s*$/i.test(antes)) continue;
      let p = m[2].split(".").map(Number);
      if (!marcas.length && p.length > 1 && p[1] === 1 && p[0] > 0) pre = p[0];
      if (pre !== null) { if (p[0] !== pre || p.length < 2) { if (p.length === 1 && p[0] === pre + 1) { pre = null; k = p[0] - 1; } else continue; } else p = p.slice(1); }
      if (p.length === 1 ? p[0] !== k + 1 && !(marcas.length && p[0] === k + 2) : p[0] !== k) continue;
      if (p.length === 1) k = p[0];
      marcas.push({ ini, fim: re.lastIndex, sub: p.length > 1 });
    }
    if (marcas.filter((x) => !x.sub).length < 2) return null;
    const r = [];
    if (marcas[0].ini > 3) r.push(...soltos(t.slice(0, marcas[0].ini)));
    let ult = null;
    const fechar = () => { if (ult) r.push(montar(ult.t, ult.subs)); };
    marcas.forEach((x, i) => { const tx = t.slice(x.fim, marcas[i + 1]?.ini ?? t.length).trim(); if (x.sub && ult) ult.subs.push(...frases(tx)); else { fechar(); ult = { t: tx, subs: [] }; } });
    fechar();
    return r;
  }
  function soltos(t) {
    const f = frases(t);
    if (f.length < 3) {
      const p = porPonto(t); if (p.length > 2) return p.flatMap((x) => frases(x)).map((x) => montar(x));
      const d = porTraco(t); if (d.length > 3) return d.map((x) => montar(x));
      if (f.length === 1 && !/:/.test(t)) { const v = porVirgula(t); if (v.length > 3) return v.map((x) => montar(x)); }
    }
    return f.flatMap((x) => { const p = /:/.test(x) ? [x] : porPonto(x); return p.length > 2 ? p : [x]; }).map((x) => montar(x));
  }
  function topicosDe(linhas) {
    const marca = /^\s*[•●▪◦·*]\s*|^\s*[-–—]\s+/;
    const t = juntarLinhas(linhas), n = numerados(t);
    let r;
    if (n) r = n;
    else if (linhas.filter((l) => marca.test(l)).length > 1) {
      const g = []; for (const l of linhas) if (marca.test(l) || !g.length) g.push([l.replace(marca, "")]); else g.at(-1).push(l);
      r = g.map((x) => montar(juntarLinhas(x)));
    } else if (linhas.length > 2 && linhas.every((l) => l.length < 90 && !/[.;]\s+\p{Lu}/u.test(l)) && linhas.filter((l) => /^\p{Ll}/u.test(l)).length === 0) r = linhas.map((l) => montar(l));
    else r = soltos(t);
    const vistos = new Set();
    return r.filter((x) => { const k = limpo(x.nome); if (letras(x.nome) < 3 || vistos.has(k)) return false; vistos.add(k); return true; }).slice(0, 150);
  }

  /* ---------- disciplinas ---------- */
  const MIUDAS = /^(?:de|do|da|dos|das|e|em|no|na|nos|nas|a|o|as|os|para|por|com|ao|à)$/i;
  const SIGLAS = /^(?:TI|SUS|LDB|AFO|LIBRAS|PNE|TCU|STM|CNJ|II|III|IV|VI|VII)$/;
  const titulo = (s) => { s = s.replace(/^[\d.\s]+[-–—)]?\s*/, "").replace(/^[IVX]{1,4}\s*[-–—.)]\s*/, "").replace(/\s+/g, " ").replace(/:\s*\d+$/, "").replace(/[\s:.–—-]+$/, ""); return !alta(s) ? s : s.split(" ").map((p, i) => (SIGLAS.test(p) || /^\(\p{Lu}{2,8}\)$|^\p{Lu}\.\p{Lu}\.?$/u.test(p) ? p : i && MIUDAS.test(p) ? p.toLowerCase() : p.toLowerCase().replace(/^[^\p{L}]*\p{L}/u, (c) => c.toUpperCase()))).join(" "); };

  function separar(ls, simples) {
    const bs = blocos(ls, simples), ds = [];
    let grupo = "", bloco = "", cargo = "", nivel = "", ultima = "";
    bs.forEach((b, i) => {
      const n = limpo(b.titulo).trim(), seg = bs[i + 1] && limpo(bs[i + 1].titulo).trim(), tem = b.corpo.some((l) => letras(l) > 3);
      if (INICIO.test(n) || /^(?:[\d.]+\s*)?(?:habilidades|conhecimentos)$/.test(n)) return;
      if (GRUPO.test(n)) { grupo = /especific/.test(n) ? "e" : "g"; nivel = ""; ultima = ""; if (grupo === "g") cargo = ""; if (tem) { ultima = grupo === "e" ? "Conhecimentos específicos" : "Conhecimentos gerais"; por(ultima, b); } return; }
      const mn = n.match(NIVEL);
      if (mn && !DISC.test(n)) {
        if (!tem) { bloco = titulo(b.titulo); cargo = ""; nivel = ""; return; }
        nivel = titulo(b.titulo); por(ultima || "Conhecimentos gerais", b); return;
      }
      if (CARGO.test(n) && !/^administracao|^gestao/.test(n)) {
        const nome = titulo(b.titulo.replace(/^(?:cargo|perfil|enfase|ênfase)\s*(\d+)\s*[:–-]\s*/i, "$1 - ")), num = b.titulo.match(/^(?:CARGO|PERFIL|ÊNFASE)\s*(\d+)/i)?.[1];
        const c = (num ? num + " - " : "") + titulo(num ? b.titulo.replace(/^\p{L}+\s*\d+\s*[:–-]?\s*/iu, "") : b.titulo) || nome;
        nivel = "";
        if (!tem && seg && GRUPO.test(seg) && !/especific/.test(seg)) { bloco = c; cargo = ""; grupo = ""; } else cargo = c;
        if (tem) { ultima = "Conhecimentos específicos"; por(ultima, b); }
        return;
      }
      ultima = b.titulo; nivel = "";
      if (tem) por(b.titulo, b);
    });
    function por(nome, b) {
      const so = nome.match(/\((?:apenas|somente|exceto|para)\b.*$/i)?.[0] || "", tops = topicosDe(b.corpo);
      if (!tops.length) return;
      nome = titulo(nome.replace(so, "")) || "Conhecimentos gerais";
      const igual = ds.find((d) => limpo(d.nome) === limpo(nome) && d.bloco === bloco && d.cargo === cargo && d.nivel === nivel);
      if (igual) igual.topicos.push(...tops.filter((t) => !igual.topicos.some((x) => limpo(x.nome) === limpo(t.nome))));
      else ds.push({ nome: nome.slice(0, 90), bloco, cargo, nivel, esp: grupo === "e", exceto: /^\(exceto/i.test(so), so: [...so.matchAll(/cargo\s*(\d+)/gi)].map((m) => m[1]), topicos: tops });
    }
    return ds;
  }

  function disciplinas(texto) {
    const ls = semRodape(String(texto).replace(/\r/g, "").replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, "").replace(/[\uf0b7\uf0a7\uf0d8\uf0fc]/g, "• ").replace(/[\ue000-\uf8ff]/g, "").normalize("NFC").replace(/[\u2010\u2011]/g, "-")
      /* título partido em duas linhas: "VI – PRODUÇÃO" e "E LOGÍSTICA: ..." */
      .replace(/((?:[.;] |\n)(?:(?:[IVX]{1,4}|\d{1,2}\.?) ?[-–]? ?)?)(\p{Lu}{3}[^\p{Ll}:;.\n]{0,90})\n(?=(\p{Lu}[^\p{Ll}:\n]{0,80}):)/gu, (x, a, b) => (a !== "\n" || /(?:[-–,]|\s(?:DE|DO|DA|DOS|DAS|E|EM|PARA|À|AO))\s*$/.test(b) ? a + b.trimEnd() + " " : x))
      /* títulos no meio da linha: "... ativos. II - DIREITO CIVIL: ..." */
      .replace(/(?<!\d)([.;]) +(?=[IVX]{1,4} ?[-–] ?\p{Lu}{4}[^\p{Ll}:]{0,90}:)/gu, "$1\n")
      .replace(/(?<!\d)([.;]) +(?=(\p{Lu}{4}[^\p{Ll}:.;]{3,70}):)/gu, (x, a, b) => (DISC.test(limpo(b)) ? a + "\n" : x))
      .split("\n").map((l) => l.replace(/\s+/g, " ").trim()));
    const ini = ls.map((l, i) => (l.length < 110 && INICIO.test(limpo(l)) && !/[a-zà-ü]{3,}[.;]$/.test(l) ? i : -1)).filter((i) => i >= 0);
    const curto = ls.length < 400 || texto.length < 25000;
    let melhor = [];
    for (const simples of [false, true]) {
      const c = (ini.length || !curto ? ini.slice(-8) : [0]).map((i) => separar(ls.slice(i), simples));
      const max = Math.max(0, ...c.map((d) => d.length));
      const d = [...c].reverse().find((x) => x.length && x.length >= max * 0.6) || [];
      if (d.length > melhor.length) melhor = d;
      if (!melhor.length && curto && !simples) { const t = separar(ls, false); if (t.length) melhor = t; }
      if (melhor.length >= 2) break;
    }
    if (!melhor.length && curto) {
      const corpo = ls.filter((l) => !INICIO.test(limpo(l))), tops = topicosDe(corpo);
      if (tops.length) melhor = [{ nome: "", bloco: "", cargo: "", nivel: "", so: [], topicos: tops }];
    }
    return melhor;
  }

  /* Cargos e níveis para a pessoa escolher, e quais disciplinas valem para a escolha. */
  const niveisDe = (d) => [...limpo(d.nivel).matchAll(/superior|medio|fundamental|tecnico|alfabetizado/g)].map((m) => "Ensino " + m[0].replace("medio", "médio").replace("tecnico", "técnico"));
  function opcoes(ds) {
    const cargos = new Map(), niveis = new Set();
    for (const d of ds) { if (d.cargo) cargos.set(d.bloco + "|" + d.cargo, { bloco: d.bloco, cargo: d.cargo }); for (const n of niveisDe(d)) niveis.add(n); }
    for (const d of ds) if (d.bloco && ![...cargos.values()].some((c) => c.bloco === d.bloco)) cargos.set(d.bloco + "|", { bloco: d.bloco, cargo: "" });
    return { cargos: [...cargos.values()], niveis: [...niveis] };
  }
  /* Quando o edital lista muitas especialidades sem dizer o cargo, a pessoa escolhe a dela. */
  const duvida = (ds, d) => d.esp && !d.cargo && ds.filter((x) => x.esp && !x.cargo && x.bloco === d.bloco).length > 8;
  function vale(d, op, nivel) {
    if (nivel && d.nivel && !niveisDe(d).includes(nivel)) return false;
    if (!op) return true;
    if (d.bloco && d.bloco !== op.bloco) return false;
    if (d.cargo && d.cargo !== op.cargo) return false;
    const n = op.cargo.match(/^(\d+)/)?.[1];
    return !(d.so.length && n) || d.so.includes(n) !== !!d.exceto;
  }

  /* ---------- informações gerais ---------- */
  const MESES = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const BANCAS = [["Cebraspe", /cebraspe|cespe/g], ["FGV", /fundacao getulio vargas|\bfgv\b/g], ["Fundação Carlos Chagas", /fundacao carlos chagas|\bfcc\b/g], ["Vunesp", /vunesp/g], ["Cesgranrio", /cesgranrio/g], ["IBFC", /\bibfc\b/g], ["Instituto AOCP", /\baocp\b/g], ["Quadrix", /quadrix/g], ["Iades", /\biades\b/g], ["Idecan", /idecan/g], ["Instituto Consulplan", /consulplan/g], ["Fundatec", /fundatec/g], ["Fundep", /fundep\b/g], ["Funcern", /funcern/g], ["Selecon", /selecon\b/g], ["Avança SP", /avanca sp/g], ["Legalle", /legalle/g], ["Objetiva Concursos", /objetiva concursos/g], ["Instituto Verbena", /instituto verbena/g], ["Fuvest", /fuvest/g], ["Comvest", /comvest/g], ["Inep", /\binep\b/g]];
  function datas(t) {
    const r = [], n = limpo(t);
    for (const m of n.matchAll(/\b(\d{1,2})[/.](\d{1,2})[/.](20\d\d)\b|\b(\d{1,2})º? de (janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de (20\d\d)\b/g)) {
      const d = +(m[1] || m[4]), me = m[2] ? +m[2] : MESES.indexOf(m[5]) + 1, a = m[3] || m[6];
      if (d >= 1 && d <= 31 && me >= 1 && me <= 12) r.push({ i: m.index, fim: m.index + m[0].length, iso: `${a}-${String(me).padStart(2, "0")}-${String(d).padStart(2, "0")}` });
    }
    return r;
  }
  function informacoes(texto) {
    const t = String(texto).replace(/\s+/g, " "), n = limpo(t), ls = String(texto).split("\n").map((l) => l.trim()).filter(Boolean), r = [];
    const ds = n.length === t.length ? datas(t) : datas(n);
    const add = (rotulo, valor) => { if (valor && !r.some((x) => x.rotulo === rotulo)) r.push({ rotulo, valor }); };
    const br = (s) => s.split("-").reverse().join("/");
    const orgao = ls.slice(0, 40).find((l) => l.length > 5 && l.length < 130 && /^(?:edital|o |a )?.*\b(?:tribunal|prefeitura|municipio de|camara|assembleia|universidade|instituto|ministerio|secretaria|governo do|banco|defensoria|procuradoria|conselho|agencia|policia|fundacao|empresa|companhia|senado|superintendencia)\b/.test(limpo(l)) && alta(l));
    add("Órgão ou instituição", orgao && titulo(orgao.replace(/\s*\|.*$/, "").replace(/\s\d{1,3}$/, "")));
    const ed = ls.slice(0, 80).map((l) => l.match(/edital(?: de [\p{L} ]{3,40})?\s*n\s*[.º°o]*\s*\d+[\/\d]*/iu)?.[0]).find(Boolean); add("Edital", ed && ed[0].toUpperCase() + ed.slice(1).toLowerCase().replace(/n\s*[.º°o]+\s*/, "nº "));
    const b = BANCAS.map(([nome, re]) => [nome, (n.match(re) || []).length]).sort((x, y) => y[1] - x[1])[0]; if (b[1] >= 2) add("Banca", b[0]);
    /* data da prova: a que mais aparece logo depois de falar da aplicação das provas */
    const votos = new Map();
    for (const [k, d] of ds.entries()) {
      const antes = n.slice(Math.max(0, d.i - 170, ds[k - 1]?.fim || 0), d.i);
      let p = 0;
      if (/(?:aplica\w*|realiza\w*|data (?:provavel )?d[ae]s?)[^.;]{0,90}provas?\b[^;]{0,110}$/.test(antes)) p += 3;
      if (/provas?\b[^.;]{0,90}(?:aplicad|realizad|prevista)[^;]{0,90}$/.test(antes)) p += 3;
      if (/provas? (?:\p{L}+ )?(?:objetivas?|escritas?)[^;]{0,60}$/u.test(antes)) p += 2;
      if (/(?:gabarito|recurso|resultado|local|locais|consulta|convoca|divulga|inscri|publica|titulos|isencao|nascid|deferi|indeferi|solicita|lei|decreto|resolucao|anexo)/.test(antes)) p -= 3;
      if (p > 0) votos.set(d.iso, (votos.get(d.iso) || 0) + p);
    }
    const prova = [...votos].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? 1 : -1))[0]?.[0] || null;
    if (prova) add("Data da prova", br(prova));
    const pi = n.match(/(?:periodo de inscric|inscricoes?)[^;]{0,140}?(\d{1,2})[/.](\d{1,2})(?:[/.](20\d\d))?[^;]{0,60}?\b(?:a|ate|e)\b[^;]{0,60}?(\d{1,2})[/.](\d{1,2})[/.](20\d\d)/);
    if (pi) add("Inscrições", `${pi[1].padStart(2, "0")}/${pi[2].padStart(2, "0")}/${pi[3] || pi[6]} a ${pi[4].padStart(2, "0")}/${pi[5].padStart(2, "0")}/${pi[6]}`);
    else { const k = ds.findIndex((d, i) => ds[i + 1] && ds[i + 1].i - d.fim < 90 && d.iso < ds[i + 1].iso && /inscric[^;]{0,140}$/.test(n.slice(Math.max(0, d.i - 180), d.i))); if (k >= 0) add("Inscrições", br(ds[k].iso) + " a " + br(ds[k + 1].iso)); }
    const grana = (re) => [...new Set([...n.matchAll(re)].map((m) => m[1].replace(/[.,]$/, "")))].slice(0, 4);
    const tx = grana(/taxas? (?:de|da) inscricao[^$]{0,120}?r\$\s*([\d.]+,\d\d)/g).filter((v) => parseFloat(v.replace(/\./g, "").replace(",", ".")) < 1000); if (tx.length) add("Taxa de inscrição", tx.map((v) => "R$ " + v).join(", "));
    const re = grana(/(?:remuneracao|vencimentos?|salario|subsidio)[^$]{0,90}?r\$\s*([\d.]+,\d\d)/g).filter((v) => parseFloat(v.replace(/\./g, "").replace(",", ".")) >= 1000); if (re.length) add("Remuneração citada", re.map((v) => "R$ " + v).join(", "));
    const vg = n.match(/(?:total de|provimento de|preenchimento de|sao|oferecidas|ofertadas) (0*[1-9]\d{0,4})\s*(?:\([^)]{3,60}\)\s*)?vagas\b/); if (vg) add("Vagas citadas", String(+vg[1]));
    return { info: r, prova };
  }

  /* ---------- ligação com os tópicos do app ---------- */
  const AREA = [["raciocinio", /raciocinio|logica (?:de argumentacao|matematica)/], ["portugues", /lingua portuguesa|portugues|redacao|interpretacao de texto/], ["literatura", /literatura/], ["constitucional", /constitucional/], ["administrativo", /direito administrativo|licitac/], ["informatica", /informatica|tecnologia da informacao|banco de dados|redes de comp|seguranca da informacao|programacao|software/], ["matematica", /matematica|estatistica/], ["fisica", /\bfisica\b/], ["quimica", /quimica/], ["biologia", /biologia|ciencias biologicas/], ["historia", /historia/], ["geografia", /geografia/], ["filosofia", /filosofia/], ["sociologia", /sociologia/], ["artes", /\bartes?\b/], ["religioes", /religi/]];
  const areaDe = (nome) => { const n = limpo(nome); return /educacao fisica|cultura fisica/.test(n) ? null : AREA.find(([, re]) => re.test(n))?.[0] || null; };
  const VAZIAS = new Set("a o as os e de do da dos das em no na nos nas para por com sem sob sobre ao aos um uma seus suas sua seu que ou entre como nocoes conceito conceitos basico basicos basica basicas geral gerais principais principal tipos tipo uso usos emprego elementos fundamentos introducao dominio reconhecimento lei leis alteracoes caracteristicas definicao classificacao parte estudo aplicacao".split(" "));
  const raizes = (s) => [...new Set(limpo(s).split(/[^a-z0-9]+/).filter((p) => p.length > 2 && !VAZIAS.has(p)).map((p) => (p.length > 6 ? p.slice(0, 6) : p.replace(/s$/, ""))))];
  /* Procura, na área certa, o tópico do app que trata do mesmo assunto. */
  function ligador(area) {
    const peso = new Map(), tops = area.topicos.filter((t) => (t.nivel || 1) < 4).map((t) => ({ t, fr: [t.nome, ...(t.subs || [])].map(raizes).filter((f) => f.length) }));
    const total = tops.length;
    const docs = new Map(); for (const x of tops) for (const r of new Set(x.fr.flat())) docs.set(r, (docs.get(r) || 0) + 1);
    const p = (r) => { if (!peso.has(r)) peso.set(r, Math.log(1 + total / (docs.get(r) || total))); return peso.get(r); };
    return ({ nome, subs = [] }) => {
      const alvo = [nome, ...subs].map(raizes).filter((f) => f.length);
      let melhor = null, nota = 0;
      for (const { t, fr } of tops) {
        let s = 0;
        for (const [i, a] of alvo.entries()) {
          let m = 0;
          for (const [j, f] of fr.entries()) {
            const comum = a.filter((r) => f.includes(r)); if (!comum.length) continue;
            const c = comum.reduce((x, r) => x + p(r), 0), cob = c / Math.max(f.reduce((x, r) => x + p(r), 0), 0.01), cob2 = c / Math.max(a.reduce((x, r) => x + p(r), 0), 0.01);
            if ((cob >= 0.6 && cob2 >= 0.34) || (!j && cob2 === 1)) m = Math.max(m, c * Math.max(cob, 0.7) * (0.5 + cob2 / 2) * (j ? 1 : 1.5));
          }
          s += m * (i ? 0.6 : 1.4);
        }
        s = s / Math.sqrt(alvo.length) * (1 - 0.06 * ((t.nivel || 1) - 1));
        if (s > nota) { nota = s; melhor = t; }
      }
      return nota >= 1.9 ? melhor.id : null;
    };
  }

  /* Formato que a pessoa pode corrigir: um tópico por linha e subtópicos com "- ". */
  const paraTexto = (tops) => tops.map((t) => [t.nome, ...t.subs.map((s) => "- " + s)].join("\n")).join("\n");
  function deTexto(t) {
    const r = [];
    for (const l of String(t).split("\n")) {
      const x = l.trim(); if (!x) continue;
      if (/^[-–—•*]\s*/.test(x) && r.length) { const s = arrumar(x); if (s) r.at(-1).subs.push(s.slice(0, 220)); }
      else { const n = arrumar(x.replace(/^\d+(?:\.\d+)*[.)]?\s+/, "")); if (n) r.push({ nome: n.slice(0, 220), subs: [] }); }
    }
    return r.slice(0, 200);
  }
  const ler = (texto) => ({ ...informacoes(texto), disciplinas: disciplinas(texto) });
  globalThis.Edital = { lerPdf, semRepetidas, limpo, ler, disciplinas, informacoes, topicosDe, opcoes, vale, duvida, areaDe, ligador, paraTexto, deTexto };
})();
