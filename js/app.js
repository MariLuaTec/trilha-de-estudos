/* Telas e ações do aplicativo. */
(function () {
  "use strict";
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const plural = (n, um, mais) => n + " " + (n === 1 ? um : mais);
  const hoje = () => Plano.iso(new Date());
  const dataBr = (s, o = { day: "numeric", month: "short", year: "numeric" }) => Plano.deIso(s).toLocaleDateString("pt-BR", o);
  const tempo = (m) => (m < 60 ? m + " min" : Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : ""));
  const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const SIT = { falta: "Falta estudar", estudando: "Estudando", praticar: "Praticar mais", focar: "Focar aqui", dominado: "Domínio" };
  const embaralhar = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- leitura dos dados ---------- */
  const slug = (t) => Edital.limpo(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  function areas() {
    const todos = Dados.todos("extras"), extras = todos.filter((e) => !e.pai), filhos = new Map();
    for (const e of todos) if (e.pai) filhos.set(e.pai, [...(filhos.get(e.pai) || []), e]);
    const pronto = (t) => ({ ...t, nivel: t.nivel || 1, subs: [...(t.subs || []).map((nome) => ({ nome, id: t.id + "/" + slug(nome) })), ...(filhos.get(t.id) || []).map((e) => ({ nome: e.nome, id: t.id + "/" + slug(e.nome), extra: e.id }))] });
    const meus = (id, desc) => extras.filter((e) => e.area === id).map((e) => ({ id: e.id, nome: e.nome, desc, meu: 1, nivel: e.nivel, subs: e.subs }));
    const pintar = (a) => { const c = Dados.um("gostos", "icone-" + a.id)?.cor; return { ...a, corInicial: a.cor, cor: CORES.some(([x]) => x === c) ? c : a.cor }; };
    return [
      ...AREAS.map((a) => ({ ...a, topicos: [...a.topicos, ...meus(a.id, "Tópico seu")].map(pronto) })),
      ...Dados.todos("areas").sort((a, b) => (a.ordem || 0) - (b.ordem || 0) || a.nome.localeCompare(b.nome)).map((a) => {
        const app = a.base && AREAS.find((x) => x.id === a.base);
        return { id: a.id, cod: app?.cod || a.nome.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase() || "ME", nome: a.nome, cor: app?.cor || "#5F5850", minha: 1, edital: a.edital, base: a.base, links: app?.links || [], topicos: [...a.topicos.map((t) => ({ ...t, desc: "" })), ...meus(a.id, "")].map(pronto) };
      }),
    ].map(pintar);
  }
  let cache = null;
  function base() {
    if (cache) return cache;
    const as = areas(), tops = new Map();
    for (const a of as) for (const t of a.topicos) tops.set(t.id, { ...t, area: a });
    const pergs = [...PERGUNTAS, ...Dados.todos("perguntas")].filter((p) => tops.has(p.top));
    const porTop = new Map();
    for (const p of pergs) { if (!porTop.has(p.top)) porTop.set(p.top, []); porTop.get(p.top).push(p); }
    /* Tópico de edital usa também as questões do tópico parecido do app. */
    for (const t of tops.values()) if (t.ref && porTop.has(t.ref)) porTop.set(t.id, [...(porTop.get(t.id) || []), ...porTop.get(t.ref)]);
    const des = new Map(), sit = new Map(), vistos = new Map();
    for (const [id, t] of tops) {
      const v = t.subs.filter((x) => Dados.um("subs", x.id)).length; vistos.set(id, v);
      const d = Plano.desempenho((porTop.get(id) || []).map((p) => Dados.um("respostas", p.id)).filter(Boolean));
      des.set(id, d); sit.set(id, Plano.situacao(marcado(id, v), d));
    }
    return (cache = { areas: as, tops, pergs, porTop, des, sit, vistos });
  }
  /* Quem já viu um subtópico está estudando o tópico. */
  const marcado = (id, v) => { const st = Dados.um("topicos", id)?.st; return st === "dominado" ? st : v ? "estudando" : st || "falta"; };
  const escolhidos = () => Dados.todos("topicos").filter((t) => t.sel && base().tops.has(t.id)).map((t) => t.id);
  const marcar = (id, m) => Dados.por("topicos", { ...(Dados.um("topicos", id) || {}), id, ...m });
  const NOMES = NIVEIS.map((n) => n?.[0]);
  const niveisDe = (a) => [1, 2, 3, 4, 5].filter((n) => a.topicos.some((t) => t.nivel === n));
  const doNivel = (a, n) => a.topicos.filter((t) => t.nivel === n);
  const nivelAtual = (a) => { const ns = niveisDe(a); return ns.find((n) => doNivel(a, n).some((t) => base().sit.get(t.id) !== "dominado")) || ns[0] || 1; };
  /* Situação de um grupo de tópicos, para desenhar uma estação só. */
  const resumoSit = (ts) => { const s = ts.map((t) => base().sit.get(t.id)); return s.every((x) => x === "dominado") ? "dominado" : s.includes("focar") ? "focar" : s.some((x) => x !== "falta") ? "estudando" : "falta"; };
  const contagem = (a) => a.topicos.filter((t) => base().sit.get(t.id) === "dominado").length;

  /* ---------- pedaços de tela ---------- */
  const I = {
    inicio: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', areas: '<circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.500 18H12a3 3 0 0 0 3-3V9a3 3 0 0 1 1.500-2.600"/>',
    provas: '<path d="M6 3h9l4 4v14H6zM9 12l2 2 4-4"/>', simulados: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    plano: '<path d="M4 6h16v15H4zM4 10h16M8 3v4M16 3v4"/>', caderno: '<path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 3v18M12 8h4M12 12h4"/>', conta: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  };
  const MENU = [["inicio", "Início"], ["areas", "Áreas"], ["simulados", "Simulados"], ["plano", "Plano"], ["caderno", "Caderno"], ["conta", "Conta"]];
  const desenho = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES.get(id).svg}</svg>`;
  /* Sem escolha da pessoa, o nome da área indica o ícone: vale a última palavra reconhecida. */
  const palpites = new Map();
  function palpite(nome) {
    if (!palpites.has(nome)) { const k = Edital.limpo(nome), a = [...ICONES].map(([id, x]) => [id, x.usos && k.match(x.usos)]).filter(([, m]) => m).sort(([, m], [, n]) => n.index - m.index || n[0].length - m[0].length); palpites.set(nome, a[0]?.[0] || ""); }
    return palpites.get(nome);
  }
  const iconeDe = (a) => { const id = Dados.um("gostos", "icone-" + a.id)?.icone ?? palpite(a.nome); return ICONES.has(id) ? id : ""; };
  const cod = (a) => { const i = iconeDe(a); return `<span class="cod" data-cod="${esc(a.cod)}" style="--cor:${a.cor}" aria-hidden="true">${i ? desenho(i) : esc(a.cod)}</span>`; };
  const CORES = [["#C2325B", "Rosa"], ["#C0392B", "Vermelho"], ["#A8481C", "Laranja"], ["#8A6A00", "Amarelo"], ["#2E7D3A", "Verde"], ["#0E7A6E", "Turquesa"], ["#1F6DB5", "Azul"], ["#4A52C9", "Anil"], ["#6B4BC4", "Roxo"], ["#A62C83", "Magenta"], ["#7A4A2B", "Marrom"], ["#5F5850", "Cinza"]];
  const corPasta = (p) => (CORES.some(([c]) => c === p?.cor) ? p.cor : "#8A6A00");
  const figPasta = (p) => `<span class="cod fig" style="--cor:${corPasta(p)}" aria-hidden="true">${desenho(ICONES.has(p.icone) ? p.icone : "folder")}</span>`;
  const LAPIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4.500L16.500 4a2 2 0 0 1 3 0l.500.500a2 2 0 0 1 0 3L8.500 19z"/><path d="M14.500 6l3.500 3.500"/></svg>';
  const lapis = (acao, dado, nome) => `<button class="lapis" data-a="${acao}" ${dado} aria-label="Editar ${esc(nome)}" title="Editar">${LAPIS}</button>`;
  /* Escolha de ícone e de cor, igual para áreas e pastas. */
  function escolheVisual(icone, cor, primeiro, corInicial) {
    const op = (id, nome, fig) => `<label title="${nome}"><input type="radio" name="i" value="${id}" aria-label="${nome}" ${id === icone ? "checked" : ""}><span>${fig}</span></label>`;
    return `<fieldset class="visual" style="--cor:${cor || corInicial}"><legend>Ícone</legend><div class="icones">${primeiro ? op("", "Usar letras", esc(primeiro)) : ""}${[...ICONES].map(([id, x]) => op(id, x.nome, desenho(id))).join("")}</div>
      <div class="cores" role="radiogroup" aria-label="Cor">${(corInicial && !CORES.some(([c]) => c === corInicial) ? [[corInicial, "Cor original"]] : []).concat(CORES).map(([c, n]) => `<label title="${n}"><input type="radio" name="c" data-c="cor" value="${c}" aria-label="${n}" ${c === (cor || corInicial) ? "checked" : ""}><span style="--c:${c}"></span></label>`).join("")}</div></fieldset>`;
  }
  const via = (a) => { const ns = niveisDe(a), pts = ns.length > 1 ? ns.map((n) => resumoSit(doNivel(a, n))) : a.topicos.slice(0, 16).map((t) => base().sit.get(t.id)); return `<div class="via" style="--cor:${a.cor}" aria-hidden="true">${pts.map((p) => `<span class="pt ${p}"></span>`).join("")}</div>`; };
  const et = (s) => `<span class="et ${s}">${SIT[s]}</span>`;
  const links = (ls) => `<ul class="links">${ls.map(([n, u, d]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a><small>${esc(d)}</small></li>`).join("")}</ul>`;
  const cartaoArea = (a) => {
    const n = contagem(a), f = a.topicos.length - n, ns = niveisDe(a), at = nivelAtual(a), dn = doNivel(a, at);
    return `<a class="cartao area" style="--cor:${a.cor}" href="#/areas/${esc(a.id)}"><div class="lado">${cod(a)}<h2>${esc(a.nome)}</h2></div>${via(a)}<p class="fraco">${!f ? "Todos os tópicos dominados" : ns.length > 1 ? `${NOMES[at]}: ${dn.filter((t) => base().sit.get(t.id) === "dominado").length} de ${dn.length}. Ao todo, faltam ${f} tópicos.` : "Faltam " + f + " de " + plural(a.topicos.length, "tópico", "tópicos")}</p></a>`;
  };
  const topicoLinha = (id) => { const t = base().tops.get(id); return t ? `${cod(t.area)} <span class="nome">${esc(t.nome)}${t.nivel > 1 ? ` <small class="fraco">${NOMES[t.nivel]}</small>` : ""}</span>` : ""; };

  function escolha(marcados, abrir = []) {
    const m = new Set(marcados);
    return `<div class="escolha">${base().areas.map((a) => {
      const n = a.topicos.filter((t) => m.has(t.id)).length, ns = niveisDe(a), ed = a.edital && Dados.um("editais", a.edital);
      const caixas = (ts) => ts.map((t) => `<label class="marcar"><input type="checkbox" name="top" value="${esc(t.id)}" data-sit="${base().sit.get(t.id)}" ${m.has(t.id) ? "checked" : ""}> ${esc(t.nome)}</label>`).join("");
      return `<details data-area="${esc(a.id)}" ${abrir.includes(a.id) ? "open" : ""}><summary>${cod(a)} <span>${esc(a.nome)}${ed ? ` <small class="fraco">${esc(ed.nome)}</small>` : ""}</span> <span class="q num">${n ? n + " de " + a.topicos.length : ""}</span></summary><div class="ops">
      <div class="lado"><button type="button" class="bt leve" data-a="esc-todos">Todos</button><button type="button" class="bt leve" data-a="esc-faltam">Só os que faltam</button><button type="button" class="bt leve" data-a="esc-nenhum">Nenhum</button></div>
      ${ns.length > 1 ? ns.map((k) => `<div class="grupo" role="group" aria-label="${NOMES[k]}"><div class="lado entre"><b>${NOMES[k]}</b><button type="button" class="bt leve" data-a="esc-nivel">Marcar nível</button></div>${caixas(doNivel(a, k))}</div>`).join("") : caixas(a.topicos)}</div></details>`;
    }).join("")}</div>`;
  }

  /* ---------- telas ---------- */
  const T = {};
  const planoDe = (meta) => Plano.planejar({ ...meta, tops: meta.tops.filter((t) => base().tops.has(t)) }, {
    hoje: hoje(), area: (id) => base().tops.get(id).area.id, sit: (id) => base().sit.get(id), nivel: (id) => base().tops.get(id).nivel,
    vistos: (id) => { const n = base().tops.get(id).subs.length; return n ? base().vistos.get(id) / n : 0; },
    feitos: (id) => Dados.todos("sessoes").filter((s) => s.top === id && s.dia < hoje() && s.dia >= meta.criada).reduce((s, x) => s + x.min, 0),
  });
  const metasAtivas = () => Dados.todos("metas").filter((m) => m.data > hoje()).sort((a, b) => a.data.localeCompare(b.data));

  function blocosHoje(meta, p) {
    const feitos = Dados.todos("sessoes").filter((s) => s.dia === hoje() && s.meta === meta.id);
    const doDia = p.agenda[0]?.dia === hoje() ? p.agenda[0].blocos : [];
    const chave = (b) => (b.rev ? "rev" : b.id);
    const usados = new Set(feitos.map((f) => f.top || "rev"));
    const pend = doDia.filter((b) => !usados.has(chave(b)));
    if (!feitos.length && !pend.length) return `<p class="fraco">Hoje é dia de descanso nesta meta.</p>`;
    return `<div>${feitos.map((f) => `<div class="bloco feito"><span class="tempo num">${tempo(f.min)}</span>${f.top ? topicoLinha(f.top) : '<span class="nome">Revisão e simulado</span>'}<button class="bt leve" data-a="desfazer" data-id="${esc(f.id)}">Desfazer</button></div>`).join("")}
      ${pend.map((b) => `<div class="bloco"><span class="tempo num">${tempo(b.min)}</span>${b.rev ? `<span class="nome">Revisão e simulado</span><a class="bt leve" href="#/simulados?meta=${esc(meta.id)}">Fazer simulado</a>` : topicoLinha(b.id) + `<a class="bt leve" href="#/areas/${esc(base().tops.get(b.id).area.id)}?t=${esc(b.id)}">Ver materiais</a>`}<button class="bt" data-a="estudei" data-meta="${esc(meta.id)}" data-top="${esc(b.id || "")}" data-min="${b.min}">Estudei</button></div>`).join("")}</div>`;
  }

  T.inicio = () => {
    const b = base(), ms = metasAtivas(), focar = [...b.sit].filter(([, s]) => s === "focar").map(([id]) => id);
    const mexidas = b.areas.filter((a) => a.topicos.some((t) => b.sit.get(t.id) !== "falta"));
    const sem = Dados.todos("sessoes").filter((s) => s.dia > Plano.somar(hoje(), -7)).reduce((s, x) => s + x.min, 0);
    const dia = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    return `<div class="topo"><h1>Estudo de hoje</h1><p class="fraco">${dia[0].toUpperCase() + dia.slice(1)}${sem ? ". Você estudou " + tempo(sem) + " nos últimos 7 dias" : ""}.</p></div>
    ${ms.length ? ms.map((m) => { const p = planoDe(m); return `<section class="cartao"><div class="lado entre"><h2>${esc(m.nome)}</h2><a href="#/plano/${esc(m.id)}">Ver plano completo</a></div><p class="fraco">${tempo(p.porDia)} por dia até ${dataBr(m.data)}</p>${blocosHoje(m, p)}</section>`; }).join("")
      : `<section class="vazio"><h2>Você ainda não tem um plano</h2><p>Diga o que quer aprender e até quando. O app calcula quanto estudar por dia e monta a agenda.</p><div class="lado"><a class="bt pri" href="#/plano/novo">Criar meu plano</a><a class="bt" href="#/areas">Ver os tópicos primeiro</a></div></section>`}
    ${focar.length ? `<section class="sec"><div class="lado entre"><h2>Onde focar mais</h2><a class="bt" href="#/simulados?focar=1">Praticar estes tópicos</a></div><div class="cartao"><div>${focar.slice(0, 6).map((id) => `<div class="bloco">${topicoLinha(id)}<span class="fraco num">${b.des.get(id).ok} de ${b.des.get(id).n} certas</span></div>`).join("")}</div></div></section>` : ""}
    <section class="sec"><div class="lado entre"><h2>${mexidas.length ? "Suas áreas" : "Escolha por onde começar"}</h2><a href="#/areas">Todas as áreas</a></div><div class="grade">${(mexidas.length ? mexidas : b.areas).slice(0, 6).map(cartaoArea).join("")}</div></section>`;
  };

  T.areas = (id, q) => {
    if (id === "sugestao") return telaSugestao();
    if (id) return telaArea(id, q);
    return `<div class="topo"><h1>Áreas de estudo</h1><p class="fraco">Escolha uma área para ver tudo o que falta estudar e onde aprender de graça.</p>
    <div class="lado"><button class="bt" data-a="nova-area">Criar uma área minha</button><a class="bt" href="#/provas/ler">Adicionar edital</a><a class="bt" href="#/provas/ler?tipo=grade">Adicionar grade curricular</a></div></div>
    <div class="grade">${base().areas.filter((a) => !a.edital).map(cartaoArea).join("")}</div>
    ${Dados.todos("editais").map((e) => `<section class="sec"><div class="lado entre"><h2>${esc(e.nome)}</h2><a href="#/provas/edital/${esc(e.id)}">Ver ${nomeDoc(e)}</a></div><div class="grade">${areasDoEdital(e.id).map(cartaoArea).join("")}</div></section>`).join("")}`;
  };
  const nomeDoc = (e) => (e.grade ? "grade" : e.tipo === "faculdade" ? "ementa" : "edital");
  const areasDoEdital = (id) => base().areas.filter((a) => a.edital === id);
  /* Tópicos sugeridos, à espera da confirmação. Com "meta", vêm do plano de estudo. */
  let sugestao = null;
  const mesmaArea = (nome) => base().areas.find((a) => !a.edital && Sugestoes.chave(a.nome) === Sugestoes.chave(nome));
  async function abrirSugestao(nome, mais = {}) {
    if (!Sugestoes.pronta(nome)) avisar("Procurando tópicos de " + nome);
    sugestao = { ...await Sugestoes.sugerir(nome), nome, ...mais }; ir("#/areas/sugestao");
  }
  function telaSugestao() {
    const s = sugestao; if (!s) return naoAchei("Não há sugestão aberta.", "#/areas", "Ver as áreas");
    const de = s.origem === "app" ? "Estes tópicos já estão no app." : s.origem === "pronta" ? `Sugestão do app${Sugestoes.chave(s.titulo) === Sugestoes.chave(s.nome) ? "" : `, com base em ${esc(s.titulo)}`}. Compare com o programa do seu curso ou edital.` : s.origem === "wikipedia" ? `Montamos esta lista com assuntos da Wikipédia (<a href="https://pt.wikipedia.org/wiki/${encodeURIComponent(s.titulo.replace(/ /g, "_"))}" target="_blank" rel="noopener">${esc(s.titulo)}</a>) e um roteiro geral de estudo. Confira se tudo faz sentido para você.` : `${s.falhou ? "Não foi possível pesquisar agora" : "Não encontramos assuntos específicos desta área"}, então este é um roteiro geral. Depois, adicione os tópicos próprios dela.`;
    const vai = (t) => (s.meta ? t.nivel < 3 && (!t.id || base().sit.get(t.id) !== "dominado") : 1);
    return `<div class="topo"><a href="${s.meta ? "#/plano" : "#/areas"}">${s.meta ? "Plano" : "Áreas"}</a><h1>Sugestão: ${esc(s.nome)}</h1><p class="fraco">${de}</p></div>
    <form data-f="sugestao" class="cartao"><div class="acoes"><div class="lado"><button class="bt pri">${s.meta ? "Usar no meu plano" : s.area ? "Adicionar tópicos" : "Criar área"}</button><a class="bt leve" href="${s.meta ? "#/plano/" + (s.meta.id ? esc(s.meta.id) + "?editar=1" : "novo") : s.area ? "#/areas/" + esc(s.area) : "#/areas"}">Cancelar</a></div><p class="erro" role="alert" hidden></p></div>
    <p>${s.meta ? "Marcamos os níveis básico e médio para o plano. Marque os outros se quiser ir além. " + (s.origem === "app" ? "" : "Todos ficam guardados em Áreas.") : "Desmarque o que você não quer estudar."}</p>
    ${[1, 2, 3, 4, 5].map((n) => { const ts = s.topicos.map((t, i) => ({ ...t, i })).filter((t) => t.nivel === n); return ts.length ? `<fieldset class="sugestao"><legend>${NOMES[n]}</legend>${ts.map((t) => `<label class="marcar"><input type="checkbox" name="sug" value="${t.i}" ${vai(t) ? "checked" : ""}><span><b>${esc(t.nome)}</b>${t.subs.length ? `<small class="fraco">${esc(t.subs.join(", "))}</small>` : ""}</span></label>`).join("")}</fieldset>` : ""; }).join("")}</form>`;
  }
  function telaArea(id, q) {
    const b = base(), a = b.areas.find((x) => x.id === id);
    if (!a) return naoAchei("Essa área não existe mais.", "#/areas", "Ver as áreas");
    const so = q.get("so") || "todos", aberto = q.get("t"), ns = niveisDe(a), ed = a.edital && Dados.um("editais", a.edital);
    const nv = (aberto && b.tops.get(aberto)?.nivel) || (ns.includes(+q.get("n")) ? +q.get("n") : nivelAtual(a)), varios = ns.length > 1;
    const tops = varios ? doNivel(a, nv) : a.topicos, assunto = ed?.grade ? "" : a.nome;
    const lista = tops.filter((t) => { const s = b.sit.get(t.id); return so === "faltam" ? s !== "dominado" : so === "dominado" ? s === "dominado" : true; });
    const sel = new Set(escolhidos()), n = contagem(a), end = (k, f) => `#/areas/${esc(id)}?n=${k}${f === "todos" ? "" : "&so=" + f}`;
    return `<div class="topo">${ed ? `<a href="#/provas/edital/${esc(ed.id)}">${esc(ed.nome)}</a>` : '<a href="#/areas">Áreas</a>'}<div class="lado titulo">${cod(a)}<h1>${esc(a.nome)}</h1>${lapis("editar-area", `data-area="${esc(id)}"`, a.nome)}</div><p class="fraco">${n === a.topicos.length && n ? "Você domina todos os tópicos." : `Você domina ${n} de ${plural(a.topicos.length, "tópico", "tópicos")}. Faltam ${a.topicos.length - n}.`}</p>
    <div class="lado"><button class="bt" data-a="novo-top" data-area="${esc(id)}" data-nivel="${nv}">Adicionar tópico</button>${a.minha && !ed ? `<button class="bt" data-a="sugerir" data-area="${esc(id)}">Sugerir tópicos</button>` : ""}<button class="bt" data-a="mapa-area" data-area="${esc(id)}" data-nivel="${nv}">Criar mapa mental ${varios ? "deste nível" : "desta área"}</button></div></div>
    ${sel.size ? `<div class="fixa"><b>${plural(sel.size, "tópico escolhido", "tópicos escolhidos")}</b><div class="lado"><button class="bt leve" data-a="limpar-sel">Limpar</button><a class="bt" href="#/simulados?sel=1">Fazer simulado</a><a class="bt pri" href="#/plano/novo?sel=1">Montar plano</a></div></div>` : ""}
    ${varios ? `<nav class="niveis" aria-label="Nível" style="--cor:${a.cor}">${ns.map((k) => { const ts = doNivel(a, k), d = ts.filter((t) => b.sit.get(t.id) === "dominado").length; return `<a href="${end(k, so)}" ${k === nv ? 'aria-current="true"' : ""}><span class="pt ${resumoSit(ts)}" aria-hidden="true"></span><b>${NOMES[k]}</b><small class="num">${d} de ${ts.length}</small></a>`; }).join("")}</nav>` : ""}
    <section class="sec"><div class="lado entre"><div><h2>${varios ? "Tópicos do nível " + NOMES[nv].toLowerCase() : "Tópicos"}</h2>${varios ? `<p class="fraco">${NIVEIS[nv][1]}.</p>` : ""}</div><div class="abas">${[["todos", "Todos"], ["faltam", "Faltam"], ["dominado", "Dominados"]].map(([k, r]) => `<a class="bt ${so === k ? "pri" : ""}" ${so === k ? 'aria-current="true"' : ""} href="${end(nv, k)}">${r}</a>`).join("")}</div></div>
    ${lista.length ? `<div class="lado"><button class="bt leve" data-a="sel-todos" data-area="${esc(id)}" data-nivel="${varios ? nv : 0}">Escolher todos os que faltam${varios ? " neste nível" : ""}</button></div><ul class="linha" style="--cor:${a.cor}">${lista.map((t) => {
      const s = b.sit.get(t.id), d = b.des.get(t.id), v = b.vistos.get(t.id), st = marcado(t.id, v), nq = (b.porTop.get(t.id) || []).length, yt = (x) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(x + " aula");
      const notas = Dados.todos("resumos").filter((r) => r.top === t.id), ref = t.ref && b.tops.get(t.ref);
      return `<li id="t-${esc(t.id)}"><span class="pt ${s}" aria-hidden="true"></span><div class="cab"><div class="nome"><h3>${esc(t.nome)}</h3>${t.desc ? `<p class="fraco pq">${esc(t.desc)}</p>` : ""}</div>${s === "falta" ? "" : et(s)}
        <label class="agora"><input type="checkbox" data-c="agora" data-id="${esc(t.id)}" ${sel.has(t.id) ? "checked" : ""}> Estudar agora</label>
        <select data-c="st" data-id="${esc(t.id)}" aria-label="Situação de ${esc(t.nome)}">${[["falta", "Falta estudar"], ["estudando", "Estudando"], ["dominado", "Já sei"]].map(([k, r]) => `<option value="${k}" ${st === k ? "selected" : ""} ${k === "falta" && v ? "disabled" : ""}>${r}</option>`).join("")}</select></div>
        <details ${aberto === t.id ? "open" : ""}><summary>${t.subs.length ? `${plural(t.subs.length, "subtópico", "subtópicos")}${v ? ", " + plural(v, "visto", "vistos") : ""}, e onde estudar` : "Onde estudar"}</summary><div class="sec">
        <div class="lado">${nq ? `<button class="bt" data-a="praticar" data-id="${esc(t.id)}">Praticar</button>` : ""}<button class="bt" data-a="novo-sub" data-id="${esc(t.id)}">Adicionar subtópico</button><button class="bt" data-a="nova-perg" data-id="${esc(t.id)}">Criar questões</button><button class="bt" data-a="novo-resumo" data-id="${esc(t.id)}">Escrever resumo</button>${t.meu ? `<button class="bt mal" data-a="tirar-top" data-id="${esc(t.id)}">Remover tópico</button>` : ""}</div>
        ${t.subs.length ? `<ul class="subs">${t.subs.map((x) => `<li><label class="marcar"><input type="checkbox" data-c="sub" data-id="${esc(x.id)}" ${Dados.um("subs", x.id) ? "checked" : ""}> <span>${esc(x.nome)}</span></label><a href="${esc(yt(x.nome + " " + (x.nome.length > 40 ? "" : t.nome.length < 60 ? t.nome : assunto)))}" target="_blank" rel="noopener" aria-label="Aulas sobre ${esc(x.nome)}">Aulas</a>${x.extra ? `<button class="bt leve" data-a="tirar-sub" data-id="${esc(x.extra)}" aria-label="Remover ${esc(x.nome)}">Remover</button>` : ""}</li>`).join("")}</ul><p class="fraco pq">Marque o que você já estudou.</p>` : ""}
        ${links([["Videoaulas no YouTube", yt(assunto + " " + t.nome), "Busca por este tópico"], ["Wikipédia", "https://pt.wikipedia.org/w/index.php?search=" + encodeURIComponent(t.nome.replace(/:.*/, "")), "Leitura de apoio"], ...(t.nivel > 2 ? [["Google Acadêmico", "https://scholar.google.com.br/scholar?hl=pt-BR&q=" + encodeURIComponent(t.nome + " " + assunto), "Artigos e teses"], ["Teses e dissertações", "https://bdtd.ibict.br/vufind/Search/Results?lookfor=" + encodeURIComponent(t.nome), "Biblioteca digital do Ibict"]] : []), ...a.links.slice(0, 2)])}
        ${ref ? `<p class="fraco">Parecido com <a href="#/areas/${esc(ref.area.id)}?t=${esc(ref.id)}">${esc(ref.nome)}</a>, em ${esc(ref.area.nome)}. As questões vêm de lá. <button class="bt leve" data-a="sem-ref" data-area="${esc(id)}" data-id="${esc(t.id)}">Não é este assunto</button></p>` : ""}
        <p class="fraco">${d.n ? `Você acertou ${d.ok} de ${d.n} questões deste tópico.` : nq ? `Há ${plural(nq, "questão", "questões")} para praticar.` : "Ainda não há questões deste tópico. Você pode criar as suas."}</p>
        ${notas.length ? `<p>Resumos: ${notas.map((r) => `<a href="#/caderno/resumo/${esc(r.id)}">${esc(r.titulo || "Sem título")}</a>`).join(", ")}</p>` : ""}</div></details></li>`;
    }).join("")}</ul>` : `<div class="vazio"><p>${so === "faltam" ? "Nada falta por aqui." : "Nenhum tópico dominado ainda. Acerte 80% das questões de um tópico, com pelo menos 3 respondidas, e ele aparece aqui."}</p></div>`}</section>
    ${a.links.length ? `<section class="cartao"><h2>Plataformas para estudar</h2>${links(a.links)}</section>` : ""}
    ${a.fontes?.length ? `<details><summary>De onde vieram os tópicos</summary><div class="sec"><p class="fraco">Os tópicos se apoiam nestas grades, ementas e editais. Os níveis mestre e doutor são uma introdução aos temas, não o programa de um curso.</p>${links(a.fontes.map(([t, u]) => [t, u, "Documento oficial ou material de preparação"]))}</div></details>` : ""}
`;
  }
  const naoAchei = (t, h, r) => `<div class="vazio"><h1>${t}</h1><a class="bt" href="${h}">${r}</a></div>`;

  T.provas = (tipo = "concurso", q, sub) => {
    if (tipo === "ler") return telaLer(q);
    if (tipo === "edital") return telaEdital(sub);
    /* Provas e plano são uma tela só. O endereço antigo continua valendo. */
    return T.plano("", new URLSearchParams({ tipo: TRILHAS[tipo] ? tipo : "" }));
  };
  function cartaoMeta(m) {
    const tops = m.tops.filter((t) => base().tops.has(t)), ok = tops.filter((t) => base().sit.get(t) === "dominado").length;
    const falta = Math.round((Plano.deIso(m.data) - Plano.deIso(hoje())) / 864e5);
    return `<a class="cartao area" href="#/plano/${esc(m.id)}"><h2>${esc(m.nome)}</h2><div class="barra"><i style="width:${tops.length ? (100 * ok) / tops.length : 0}%"></i></div><p class="fraco">${ok} de ${tops.length} tópicos dominados. ${falta > 0 ? (falta === 1 ? "Falta 1 dia." : `Faltam ${falta} dias.`) : "Prazo encerrado."}</p></a>`;
  }

  /* ---------- editais ---------- */
  function cartaoEdital(e) {
    const ts = areasDoEdital(e.id).flatMap((a) => a.topicos), ok = ts.filter((t) => base().sit.get(t.id) === "dominado").length;
    return `<a class="cartao area" href="#/provas/edital/${esc(e.id)}"><h2>${esc(e.nome)}</h2>${e.cargo ? `<p>${esc(e.cargo)}</p>` : ""}<div class="barra"><i style="width:${ts.length ? (100 * ok) / ts.length : 0}%"></i></div><p class="fraco">${ok} de ${plural(ts.length, "tópico dominado", "tópicos dominados")}${e.data ? ". Prova em " + dataBr(e.data) : ""}</p></a>`;
  }
  function telaEdital(id) {
    const e = Dados.um("editais", id); if (!e) return naoAchei("Esse documento não existe mais.", "#/plano", "Ver meus planos");
    const as = areasDoEdital(id), ts = as.flatMap((a) => a.topicos), falta = ts.filter((t) => base().sit.get(t.id) !== "dominado").length;
    const ms = Dados.todos("metas").filter((m) => m.edital === id);
    return `<div class="topo"><a href="#/plano?tipo=${esc(e.tipo)}">Plano</a><h1>${esc(e.nome)}</h1>${e.cargo ? `<p>${esc(e.cargo)}</p>` : ""}<p class="fraco">Faltam ${falta} de ${plural(ts.length, "tópico", "tópicos")}.</p>
    <div class="lado"><a class="bt pri" href="#/plano/novo?edital=${esc(id)}">Montar plano</a><a class="bt" href="#/simulados?edital=${esc(id)}">Fazer simulado</a><button class="bt mal" data-a="tirar-edital" data-id="${esc(id)}">Excluir ${nomeDoc(e)}</button></div></div>
    ${e.info.length ? `<section class="cartao"><h2>Informações ${e.tipo === "faculdade" ? "da prova" : "do edital"}</h2><dl class="ficha">${e.info.map((x) => `<div><dt>${esc(x.rotulo)}</dt><dd>${esc(x.valor)}</dd></div>`).join("")}</dl><p class="fraco pq">Lidas pelo app no documento. Confira datas e valores no edital oficial e nas retificações.</p></section>` : ""}
    ${ms.length ? `<section class="sec"><h2>Planos</h2><div class="grade">${ms.map(cartaoMeta).join("")}</div></section>` : ""}
    <section class="sec"><h2>${e.grade ? "Semestres" : "Disciplinas"}</h2><div class="grade">${as.map(cartaoArea).join("")}</div></section>`;
  }
  let leitura = null, guardado = "";
  function telaLer(q) {
    const grade = leitura ? leitura.grade : q.get("tipo") === "grade", tipo = grade ? "faculdade" : TRILHAS[q.get("tipo")] ? q.get("tipo") : leitura?.tipo || "concurso", fac = tipo === "faculdade", nome = grade ? "grade curricular" : fac ? "ementa" : "edital";
    if (!leitura) return `<div class="topo"><a href="#/plano?tipo=${tipo}">Plano</a><h1>Adicionar ${nome}</h1><p class="fraco">O app lê o documento neste aparelho, encontra ${grade ? "os semestres e as disciplinas" : "as disciplinas"} e cria os tópicos. O arquivo não é enviado a ninguém.</p></div>
      <form data-f="ler" data-tipo="${tipo}" ${grade ? 'data-grade="1"' : ""} class="cartao">
      <div class="acoes"><div class="lado"><button class="bt pri">Ler ${nome}</button><a class="bt leve" href="#/plano?tipo=${tipo}">Cancelar</a></div><p class="erro" role="alert" hidden></p><p id="lendo" class="fraco" role="status"></p></div>
      ${fac ? "" : `<fieldset><legend>É para</legend><div class="pilulas">${["concurso", "vestibular"].map((k) => `<label><input type="radio" name="tipo" value="${k}" ${k === tipo ? "checked" : ""}><span>${TRILHAS[k].nome}</span></label>`).join("")}</div></fieldset>`}
      <label class="campo">Arquivo ${fac ? "da" : "do"} ${nome}<input type="file" name="arq" accept=".pdf,.txt,application/pdf,text/plain"><small>PDF ou texto. ${grade ? "Procure por matriz curricular ou estrutura curricular na página do curso. Se o arquivo trouxer as ementas, elas viram subtópicos." : "Escolha o documento que traz o conteúdo programático. Às vezes ele vem em um anexo separado."}</small></label>
      <label class="campo">Ou cole o texto<textarea name="texto" rows="8" placeholder="${grade ? "1º semestre&#10;Cálculo I&#10;Introdução à Filosofia&#10;2º semestre&#10;Cálculo II" : fac ? "1. Limites&#10;2. Derivadas&#10;3. Integrais" : "LÍNGUA PORTUGUESA: 1 Interpretação de textos. 2 Concordância verbal e nominal..."}">${esc(guardado)}</textarea></label></form>`;
    const l = leitura, op = Edital.opcoes(l.disciplinas), rotulo = (c) => [c.cargo || c.bloco, c.cargo && op.cargos.some((x) => x !== c && x.cargo === c.cargo) ? c.bloco : ""].filter(Boolean).join(", ");
    const total = l.disciplinas.length, vale = l.disciplinas.map((d) => discVale(l, op, d));
    return `<div class="topo"><h1>Confira o que o app encontrou</h1><p class="fraco">${l.grade ? `${plural(l.disciplinas.reduce((s, d) => s + d.topicos.length, 0), "disciplina encontrada", "disciplinas encontradas")}` : plural(total, "disciplina encontrada", "disciplinas encontradas")}. Corrija o que precisar antes de criar os tópicos.</p></div>
    <form data-f="criar-edital" class="sec">
      <div class="acoes"><div class="lado"><button class="bt pri">Criar tópicos</button><button type="button" class="bt leve" data-a="ler-outro">Voltar e ler outro</button></div><p class="erro" role="alert" hidden></p></div>
      <section class="cartao"><div class="dois"><label class="campo">Nome<input name="nome" required maxlength="80" value="${esc(l.nome)}" placeholder="${l.grade ? "Ex.: Direito" : fac ? "Ex.: Cálculo I" : "Ex.: Concurso do TJ"}"></label>${l.grade ? "" : `<label class="campo">Data da prova<input type="date" name="data" value="${esc(l.data || "")}"><small>${l.data ? "Encontrada no documento. Confira." : "Deixe vazio se ainda não souber."}</small></label>`}</div>
      ${l.info.length ? `<dl class="ficha">${l.info.filter((x) => x.rotulo !== "Data da prova").map((x) => `<div><dt>${esc(x.rotulo)}</dt><dd>${esc(x.valor)}</dd></div>`).join("")}</dl><p class="fraco pq">Lidas pelo app no documento. Confira no edital oficial.</p>` : ""}
      ${op.cargos.length > 1 || op.niveis.length > 1 ? `<div class="dois">${op.cargos.length > 1 ? `<label class="campo">Seu cargo<select name="cargo" data-c="ed-cargo"><option value="">Escolha o cargo</option>${op.cargos.map((c, i) => `<option value="${i}" ${l.cargo === i ? "selected" : ""}>${esc(rotulo(c))}</option>`).join("")}</select><small>Mostra só as disciplinas dele.</small></label>` : ""}${op.niveis.length > 1 ? `<label class="campo">Escolaridade do cargo<select name="nivel" data-c="ed-nivel"><option value="">Todas</option>${op.niveis.map((n) => `<option ${l.nivel === n ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>` : ""}</div>` : ""}</section>
      <section class="sec"><h2>${l.grade ? "Semestres" : "Disciplinas"}</h2><p class="fraco">${l.grade ? "Desmarque os semestres que você já fez ou não quer agora. Dentro de cada um, escreva uma disciplina por linha e comece os assuntos dela com um traço." : "Desmarque o que não cai para você. Em cada disciplina, escreva um tópico por linha e comece os subtópicos com um traço."}</p>
      <div class="escolha livre">${l.disciplinas.map((d, i) => `<details data-area="d${i}" data-i="${i}" ${vale[i] === null ? "hidden" : ""} ${total === 1 ? "open" : ""}><summary><input type="checkbox" name="usar" value="${i}" ${vale[i] ? "checked" : ""} aria-label="Usar ${esc(d.nome || "disciplina")}"> <span>${esc(d.nome || "Disciplina")}${d.nivel || (op.cargos.length > 1 && (d.cargo || d.bloco)) ? ` <small class="fraco">${esc([d.nivel, d.cargo || d.bloco].filter(Boolean).join(", "))}</small>` : ""}</span><span class="q num">${l.grade ? plural(d.topicos.length, "disciplina", "disciplinas") : plural(d.topicos.length, "tópico", "tópicos")}</span></summary><div class="ops sec"><label class="campo">${l.grade ? "Semestre" : "Disciplina"}<input name="d${i}" maxlength="90" value="${esc(d.nome)}"></label><label class="campo">${l.grade ? "Disciplinas" : "Tópicos"}<textarea name="t${i}" rows="10">${esc(Edital.paraTexto(d.topicos))}</textarea></label></div></details>`).join("")}</div></section></form>`;
  }
  /* true: marcada; false: aparece desmarcada; null: não é deste cargo ou nível. */
  function discVale(l, op, d) {
    if (l.grade) return !d.fora;
    if (!Edital.vale(d, op.cargos[l.cargo] || (op.cargos.length === 1 ? op.cargos[0] : null), l.nivel)) return null;
    return !(op.cargos.length > 1 && l.cargo === null && (d.cargo || d.bloco)) && !Edital.duvida(l.disciplinas, d);
  }
  function filtrarEdital() {
    const op = Edital.opcoes(leitura.disciplinas);
    $$('[data-f="criar-edital"] details[data-i]').forEach((x) => { const v = discVale(leitura, op, leitura.disciplinas[+x.dataset.i]); x.hidden = v === null; $("[name=usar]", x).checked = !!v; });
  }
  async function textoDoArquivo(f) {
    if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") return f.text();
    const pasta = new URL("bibliotecas/pdfjs/", document.baseURI).href, pdf = await import(pasta + "pdf.min.mjs");
    pdf.GlobalWorkerOptions.workerSrc = pasta + "pdf.worker.min.mjs";
    return Edital.lerPdf(new Uint8Array(await f.arrayBuffer()), pdf, (n, t) => { const e = $("#lendo"); if (e) e.textContent = `Lendo a página ${n} de ${t}…`; });
  }

  /* ---------- plano ---------- */
  T.plano = (id, q) => {
    if (id === "novo") return formMeta(null, q);
    if (id) { const m = Dados.um("metas", id); return !m ? naoAchei("Esse plano não existe mais.", "#/plano", "Ver meus planos") : q.get("editar") ? formMeta(m, q) : telaMeta(m); }
    const abas = [["", "Tudo"], ["livre", "Assunto"], ["concurso", "Concurso"], ["vestibular", "Vestibular"], ["faculdade", "Faculdade"]];
    const tipo = abas.some(([k]) => k === q.get("tipo")) ? q.get("tipo") || "" : "", tr = TRILHAS[tipo], doTipo = (x) => !tipo || (x.tipo || "livre") === tipo;
    const ms = Dados.todos("metas").filter(doTipo).sort((a, b) => a.data.localeCompare(b.data)), eds = Dados.todos("editais").filter(doTipo).sort((a, b) => b.t - a.t);
    const as = (tr?.areas || []).map((id) => base().areas.find((a) => a.id === id)), fac = tipo === "faculdade";
    return `<div class="topo"><h1>Plano de estudo</h1><p class="fraco">Provas, concursos, faculdade ou um assunto que você quer aprender. Cada objetivo vira uma agenda de estudo.</p></div>
    <div class="lado"><a class="bt pri" href="#/plano/novo${tipo ? "?tipo=" + tipo : ""}">Novo plano</a>${tipo === "livre" ? "" : `<a class="bt" href="#/provas/ler?tipo=${tipo || "concurso"}">Adicionar ${fac ? "ementa" : "edital"}</a>${!tipo || fac ? '<a class="bt" href="#/provas/ler?tipo=grade">Adicionar grade curricular</a>' : ""}`}</div>
    <div class="abas">${abas.map(([k, n]) => `<a class="bt ${k === tipo ? "pri" : ""}" ${k === tipo ? 'aria-current="true"' : ""} href="#/plano${k ? "?tipo=" + k : ""}">${n}</a>`).join("")}</div>
    ${ms.length ? `<section class="sec"><h2>Meus planos</h2><div class="grade">${ms.map(cartaoMeta).join("")}</div></section>` : `<div class="vazio"><p>${tipo ? "Nenhum plano aqui ainda." : "Você ainda não tem um plano."} ${tipo === "livre" ? "Diga o que quer aprender, e o app sugere os tópicos." : fac ? "Envie a grade do curso ou a ementa de uma disciplina, e o app monta os tópicos." : "Crie um pelo objetivo, ou envie o edital para o app encontrar as disciplinas e os tópicos."}</p></div>`}
    ${eds.length ? `<section class="sec"><h2>${fac ? "Minhas grades e ementas" : tipo ? "Meus editais" : "Meus editais e grades"}</h2><div class="grade">${eds.map(cartaoEdital).join("")}</div></section>` : ""}
    ${as.length ? `<section class="sec"><div class="lado entre"><h2>Disciplinas mais comuns</h2><a href="#/simulados?tipo=${tipo}">Simulado com todas</a></div><div class="grade">${as.map(cartaoArea).join("")}</div>${tipo === "concurso" ? '<p class="fraco">Cada concurso tem seu edital. Confira nele as disciplinas e os conteúdos cobrados.</p>' : ""}</section>` : ""}
    ${tr ? `<section class="cartao"><h2>Provas anteriores e cursos</h2>${links(tr.links)}</section>` : ""}`;
  };
  function formMeta(m, q) {
    const ed = Dados.um("editais", m?.edital || q.get("edital") || ""), tipo = m?.tipo || ed?.tipo || (TRILHAS[q.get("tipo")] ? q.get("tipo") : "livre"), tr = TRILHAS[tipo];
    let tops = m?.tops || [], abrir = [];
    if (!m && q.get("sel")) tops = escolhidos();
    else if (!m && q.get("area")) { const a = base().areas.find((x) => x.id === q.get("area")); tops = a ? a.topicos.map((t) => t.id) : []; }
    /* Grade curricular: começa pelo primeiro semestre com algo a estudar. */
    else if (!m && ed?.grade) tops = areasDoEdital(ed.id).map((a) => a.topicos.filter((t) => base().sit.get(t.id) !== "dominado").map((t) => t.id)).find((x) => x.length) || [];
    else if (!m && ed) tops = areasDoEdital(ed.id).flatMap((a) => a.topicos).filter((t) => base().sit.get(t.id) !== "dominado").map((t) => t.id);
    else if (!m && tr) tops = base().areas.filter((a) => tr.areas.includes(a.id)).flatMap((a) => a.topicos).filter((t) => t.nivel < 3).filter((t) => base().sit.get(t.id) !== "dominado").map((t) => t.id);
    if (!tr) abrir = [...new Set(tops.map((t) => base().tops.get(t)?.area.id))];
    const dias = m?.dias || [1, 2, 3, 4, 5], nivel = m?.nivel || "basico";
    return `<div class="topo"><a href="#/plano">Plano</a><h1>${m ? "Editar plano" : "Novo plano"}</h1></div>
    <form data-f="meta" data-id="${esc(m?.id || "")}" data-edital="${esc(ed?.id || "")}" class="cartao">
      <div class="acoes"><div class="lado"><button class="bt pri">${m ? "Salvar mudanças" : "Calcular meu plano"}</button><a class="bt leve" href="#/plano${m ? "/" + esc(m.id) : ""}">Cancelar</a></div><p class="erro" role="alert" hidden></p></div>
      <fieldset><legend>Tipo</legend><div class="pilulas">${[["livre", "Aprender um assunto"], ...Object.entries(TRILHAS).map(([k, t]) => [k, t.nome])].map(([k, r]) => `<label><input type="radio" name="tipo" value="${k}" ${tipo === k ? "checked" : ""}><span>${r}</span></label>`).join("")}</div></fieldset>
      <div class="dois"><label class="campo">Qual é o objetivo?<input name="nome" required maxlength="80" value="${esc(m?.nome || ed?.nome || "")}" placeholder="Ex.: Entender arte moderna"></label>
      <label class="campo">Até quando?<input type="date" name="data" required min="${Plano.somar(hoje(), 1)}" value="${esc(m?.data || (ed?.data > hoje() ? ed.data : Plano.somar(hoje(), 60)))}"></label></div>
      <fieldset><legend>Quanto você já sabe?</legend><div class="pilulas">${[["zero", "Começo do zero"], ["basico", "Sei o básico"], ["revisao", "Só revisar"]].map(([k, r]) => `<label><input type="radio" name="nivel" value="${k}" ${nivel === k ? "checked" : ""}><span>${r}</span></label>`).join("")}</div></fieldset>
      <fieldset><legend>Em quais dias você estuda?</legend><div class="pilulas">${DIAS.map((d, i) => `<label><input type="checkbox" name="dias" value="${i}" ${dias.includes(i) ? "checked" : ""}><span>${d}</span></label>`).join("")}</div></fieldset>
      <label class="campo" style="max-width:340px">Máximo de minutos por dia<input type="number" name="max" min="15" max="720" step="5" value="${m?.max || ""}" placeholder="Sem limite"><small>Deixe vazio para o app dizer quanto é preciso.</small></label>
      <fieldset><legend>O que precisa estudar?</legend>${tr && !m && !ed && tr.areas.length ? '<p class="fraco">Já marcamos os níveis básico e médio. Marque os outros se quiser ir além.</p>' : '<p class="fraco">Não sabe quais tópicos escolher? Deixe todos desmarcados, e o app sugere a partir do seu objetivo.</p>'}${escolha(tops, abrir)}</fieldset></form>`;
  }
  let verAgenda = false;
  function telaMeta(m) {
    const p = planoDe(m), venceu = m.data <= hoje();
    const grupos = verAgenda ? p.agenda : p.agenda.slice(0, 7);
    const areasUsadas = base().areas.map((a) => ({ a, t: a.topicos.filter((t) => m.tops.includes(t.id)) })).filter((x) => x.t.length);
    return `<div class="topo"><a href="#/plano">Plano</a><h1>${esc(m.nome)}</h1><p class="fraco">Prazo: ${dataBr(m.data)}</p>
    <div class="lado"><a class="bt" href="#/simulados?meta=${esc(m.id)}">Fazer simulado</a>${Dados.um("editais", m.edital) ? `<a class="bt" href="#/provas/edital/${esc(m.edital)}">Ver ${nomeDoc(Dados.um("editais", m.edital))}</a>` : ""}<a class="bt" href="#/plano/${esc(m.id)}?editar=1">Editar</a><button class="bt mal" data-a="tirar-meta" data-id="${esc(m.id)}">Excluir</button></div></div>
    ${venceu ? `<div class="faixa"><p>O prazo deste objetivo já passou.</p><a class="bt" href="#/plano/${esc(m.id)}?editar=1">Mudar o prazo</a></div>` : p.nec === null ? `<div class="faixa"><p>Não há nenhum dia de estudo antes do prazo.</p><a class="bt" href="#/plano/${esc(m.id)}?editar=1">Mudar dias ou prazo</a></div>` : `
    <section class="cartao"><div class="dados"><div><span class="grande num">${tempo(p.porDia)}</span><span class="fraco">por dia de estudo</span></div><div><span class="grande num">${p.nDias}</span><span class="fraco">${p.nDias === 1 ? "dia de estudo" : "dias de estudo"} até o prazo</span></div><div><span class="grande num">${Math.round(p.total / 60)} h</span><span class="fraco">de estudo ao todo, com revisão</span></div></div>
    <p class="fraco pq">Conta estimada: ${String(Plano.HORAS[m.nivel]).replace(".", ",")} h por tópico básico, com mais tempo nos níveis acima, e 15% para revisão. Ela muda conforme seus simulados, os subtópicos vistos e o que você já estudou.</p></section>
    ${p.cabe ? "" : `<div class="faixa"><p><b>O tempo não basta.</b> ${m.max ? `Seriam necessários ${tempo(p.nec)} por dia, e seu limite é ${tempo(m.max)}. No seu ritmo, você terminaria em ${dataBr(p.termina)}.` : `Seriam necessários ${tempo(p.nec)} por dia. Com 2 horas por dia, você terminaria em ${dataBr(p.termina)}.`} Aumente o prazo ou escolha menos tópicos.</p><a class="bt" href="#/plano/${esc(m.id)}?editar=1">Ajustar</a></div>`}
    <section class="cartao"><h2>Hoje</h2>${blocosHoje(m, p)}</section>
    <section class="cartao"><div class="lado entre"><h2>Próximos dias</h2>${p.agenda.length > 7 ? `<button class="bt" data-a="ver-agenda">${verAgenda ? "Mostrar menos" : "Ver a agenda toda"}</button>` : ""}</div><div>${grupos.filter((d) => d.dia !== hoje()).map((d) => `<div class="dia"><b>${dataBr(d.dia, { weekday: "short", day: "numeric", month: "short" })}</b><ul>${d.blocos.map((x) => `<li><span>${x.rev ? "Revisão e simulado" : esc(base().tops.get(x.id).nome)}</span><span class="fraco num">${tempo(x.min)}</span></li>`).join("")}</ul></div>`).join("") || '<p class="fraco">Nenhum outro dia antes do prazo.</p>'}</div></section>`}
    <section class="cartao"><h2>Tópicos deste objetivo</h2>${areasUsadas.map(({ a, t }) => `<details><summary>${cod(a)} ${esc(a.nome)}: ${t.filter((x) => base().sit.get(x.id) === "dominado").length} de ${t.length}</summary><div>${t.map((x) => `<div class="bloco"><span class="nome">${esc(x.nome)}</span>${et(base().sit.get(x.id))}</div>`).join("")}</div></details>`).join("")}</section>`;
  }

  /* ---------- simulados ---------- */
  const PROVA = () => "trilha:prova:" + Dados.dono;
  let prova = null, relogio = null;
  const lerProva = () => { try { return JSON.parse(localStorage.getItem(PROVA())); } catch { return null; } };
  const guardarProva = () => { try { prova ? localStorage.setItem(PROVA(), JSON.stringify(prova)) : localStorage.removeItem(PROVA()); } catch { /* sem espaço: a prova segue só na memória */ } };

  T.simulados = (id, q) => {
    if (id === "fazer") return prova ? telaQuestao() : naoAchei("Nenhum simulado em andamento.", "#/simulados", "Montar simulado");
    if (id) { const s = Dados.um("simulados", id); return s ? telaResultado(s) : naoAchei("Esse resultado não existe mais.", "#/simulados", "Ver simulados"); }
    let tops = [], abrir = [];
    if (q.get("meta")) tops = Dados.um("metas", q.get("meta"))?.tops || [];
    else if (q.get("sel")) tops = escolhidos();
    else if (q.get("focar")) tops = [...base().sit].filter(([, s]) => s === "focar").map(([i]) => i);
    else if (q.get("edital")) tops = areasDoEdital(q.get("edital")).flatMap((a) => a.topicos.map((t) => t.id));
    else if (TRILHAS[q.get("tipo")]) tops = base().areas.filter((a) => TRILHAS[q.get("tipo")].areas.includes(a.id)).flatMap((a) => a.topicos.filter((t) => t.nivel < 3).map((t) => t.id));
    if (tops.length && tops.length < 20) abrir = [...new Set(tops.map((t) => base().tops.get(t)?.area.id))];
    const hist = Dados.todos("simulados").sort((a, b) => b.t - a.t);
    return `<div class="topo"><h1>Simulados</h1><p class="fraco">Escolha os tópicos. No fim, o app mostra o que você já domina e onde precisa focar.</p></div>
    ${prova ? `<div class="faixa"><p>Você tem um simulado em andamento.</p><div class="lado"><a class="bt pri" href="#/simulados/fazer">Continuar</a><button class="bt" data-a="descartar">Descartar</button></div></div>` : ""}
    <form data-f="simulado" class="cartao"><div class="acoes"><div class="lado"><button class="bt pri">Começar simulado</button><button type="button" class="bt" data-a="nova-perg" data-id="">Criar minhas questões</button></div><p class="erro" role="alert" hidden></p></div><fieldset><legend>Tópicos</legend>${escolha(tops, abrir)}</fieldset>
      <fieldset><legend>Quantas questões?</legend><div class="pilulas">${[10, 20, 40, 90].map((n, i) => `<label><input type="radio" name="n" value="${n}" ${i ? "" : "checked"}><span>${n}</span></label>`).join("")}<label><input type="radio" name="n" value="outra"><span>Outra</span></label></div>
      <label class="campo outra" hidden>Quantidade de questões<input type="number" name="nx" min="1" max="200" step="1" inputmode="numeric" placeholder="Ex.: 15"></label>
      <label class="marcar"><input type="checkbox" name="mais" value="1" checked><span>Completar com tópicos próximos quando faltarem questões</span></label><p class="fraco" id="conta-q" role="status"></p></fieldset>
      <div class="dois"><label class="campo">Correção<select name="modo"><option value="fim">Só no fim, como na prova</option><option value="hora">A cada questão</option></select></label>
      <label class="campo">Tempo<select name="tempo"><option value="0">Sem limite</option><option value="2">2 minutos por questão</option><option value="3">3 minutos por questão</option></select></label></div></form>
    ${hist.length ? `<section class="cartao"><h2>Resultados anteriores</h2><div>${hist.slice(0, 20).map((s) => `<div class="bloco"><span class="tempo num">${Math.round((100 * s.ok) / s.tot)}%</span><a class="nome" href="#/simulados/${esc(s.id)}">${s.ok} de ${s.tot} certas</a><span class="fraco">${new Date(s.t).toLocaleDateString("pt-BR")}</span></div>`).join("")}</div></section>` : ""}`;
  };
  /* Tópicos das mesmas áreas, começando pelos do mesmo nível. */
  function proximos(tops) {
    const b = base(), tem = new Set(tops), r = new Map();
    for (const id of tops) {
      const t = b.tops.get(b.tops.get(id)?.ref) || b.tops.get(id); if (!t) continue;
      for (const x of b.areas.find((a) => a.id === t.area.id).topicos) if (!tem.has(x.id) && b.porTop.has(x.id)) r.set(x.id, Math.min(r.get(x.id) ?? 9, Math.abs(x.nivel - t.nivel)));
    }
    return r;
  }
  function sortear(tops, n, mais) {
    /* Reveza os tópicos e começa pelas questões nunca feitas e pelas erradas. */
    const peso = (p) => { const r = Dados.um("respostas", p.id); return !r ? 0 : r.ok ? 2 : 1; };
    const r = new Set(); // dois tópicos de edital podem usar as mesmas questões
    const tirar = (ids) => {
      const filas = embaralhar(ids).map((t) => embaralhar(base().porTop.get(t) || []).sort((a, b) => peso(a) - peso(b))).filter((f) => f.length);
      while (r.size < n && filas.some((f) => f.length)) for (const f of filas) if (f.length && r.size < n) r.add(f.shift());
    };
    tirar(tops); const doPedido = r.size;
    if (mais && r.size < n) { const px = [...proximos(tops)]; for (let d = 0; d < 5; d++) tirar(px.filter(([, x]) => x === d).map(([id]) => id)); }
    return { ps: [...r], doPedido };
  }
  function comecar(tops, n, modo, min, mais) {
    const { ps, doPedido } = sortear(tops, n, mais);
    if (!ps.length) return false;
    prova = { i: 0, modo, fim: min ? Date.now() + min * ps.length * 6e4 : 0, qs: ps.map((p, i) => ({ id: p.id, ordem: embaralhar(p.ops.map((_, i) => i)), r: null, ...(i < doPedido ? {} : { mais: 1 }) })) };
    guardarProva(); ir("#/simulados/fazer");
    return true;
  }
  const quantas = (d) => (d.get("n") === "outra" ? +d.get("nx") : +d.get("n"));
  /* Diz, antes de começar, quantas questões o simulado terá. */
  function contarQuestoes() {
    const f = $('[data-f="simulado"]'); if (!f) return;
    const d = new FormData(f), n = quantas(d), tops = d.getAll("top"), p = $("#conta-q"); $(".outra", f).hidden = d.get("n") !== "outra";
    if (!tops.length || !(n > 0)) { p.textContent = ""; return; }
    const { ps, doPedido } = sortear(tops, n, d.get("mais")), um = tops.length === 1, x = ps.length - doPedido;
    if (doPedido >= n) p.textContent = `O simulado terá ${plural(n, "questão", "questões")}.`;
    else {
      const tem = doPedido ? `${um ? "O tópico escolhido tem" : "Os tópicos escolhidos têm"} ${plural(doPedido, "questão", "questões")}.` : `${um ? "O tópico escolhido ainda não tem" : "Os tópicos escolhidos ainda não têm"} questões.`;
      const resto = !x ? "" : doPedido ? (x === 1 ? " A outra virá" : ` As outras ${x} virão`) + " de tópicos próximos, da mesma área." : " Elas virão de tópicos próximos, da mesma área.";
      p.textContent = tem + resto + (ps.length && ps.length < n ? ` O simulado terá ${ps.length} ao todo.` : "");
    }
  }
  const perg = (id) => base().pergs.find((p) => p.id === id);
  function telaQuestao() {
    const q = prova.qs[prova.i], p = perg(q.id), n = prova.qs.length, vis = prova.modo === "hora" && q.r !== null, resp = prova.qs.filter((x) => x.r !== null).length;
    if (!p) { prova.qs.splice(prova.i, 1); prova.i = Math.max(0, Math.min(prova.i, prova.qs.length - 1)); if (!prova.qs.length) prova = null; guardarProva(); return prova ? telaQuestao() : naoAchei("As questões deste simulado foram apagadas.", "#/simulados", "Montar outro"); }
    const t = base().tops.get(p.top);
    return `<div class="acoes"><div class="lado entre"><h1 class="num" style="font-size:1.3rem">Questão ${prova.i + 1} de ${n}</h1>${prova.fim ? '<b class="num" id="relogio" role="timer"></b>' : ""}</div>
    <div class="lado"><button class="bt" data-a="q-ir" data-i="${prova.i - 1}" ${prova.i ? "" : "disabled"}>Anterior</button>${prova.i < n - 1 ? `<button class="bt pri" data-a="q-ir" data-i="${prova.i + 1}">Próxima</button><button class="bt leve" data-a="terminar">Terminar agora</button>` : `<button class="bt pri" data-a="terminar">Terminar simulado</button>`}</div></div>
    <details data-area="nums"><summary>Todas as questões</summary><div class="nums">${prova.qs.map((x, i) => `<button class="num ${x.r !== null ? "r" : ""}" ${i === prova.i ? 'aria-current="true"' : ""} data-a="q-ir" data-i="${i}" aria-label="Questão ${i + 1}${x.r !== null ? ", respondida" : ""}">${i + 1}</button>`).join("")}</div></details>
    <div class="barra"><i style="width:${(100 * resp) / n}%"></i></div>
    <section class="sec"><div class="lado">${cod(t.area)}<span class="fraco">${esc(t.nome)}${q.mais ? " (tópico próximo)" : ""}</span></div><p class="enun">${esc(p.q)}</p>
    <div class="alts" role="radiogroup" aria-label="Alternativas">${q.ordem.map((o, i) => `<button class="alt ${vis ? (o === 0 ? "certa" : o === q.r ? "errada" : "") : ""}" role="radio" aria-checked="${q.r === o}" data-a="responder" data-o="${o}" ${vis ? "disabled" : ""}><b>${"ABCDE"[i]}</b><span>${esc(p.ops[o])}</span></button>`).join("")}</div>
    ${vis ? `<div class="cartao" role="status"><p><b>${q.r === 0 ? "Certa." : "Errada. A resposta é: " + esc(p.ops[0]) + "."}</b> ${esc(p.exp)}</p></div>` : ""}</section>`;
  }
  function corrigir() {
    const itens = prova.qs.filter((q) => perg(q.id)).map((q) => ({ id: q.id, r: q.r }));
    const s = { t: Date.now(), tot: itens.length, ok: itens.filter((i) => i.r === 0).length, itens };
    prova = null; guardarProva();
    for (const i of itens) if (i.r !== null) Dados.por("respostas", { id: i.id, ok: i.r === 0 ? 1 : 0 });
    ir("#/simulados/" + Dados.por("simulados", s).id);
  }
  function telaResultado(s) {
    const g = new Map();
    for (const i of s.itens) { const p = perg(i.id); if (!p) continue; if (!g.has(p.top)) g.set(p.top, []); g.get(p.top).push({ ...i, p }); }
    const grupos = { focar: [], praticar: [], dominado: [], estudando: [], falta: [] };
    for (const [t, is] of g) grupos[base().sit.get(t)].push([t, is.filter((i) => i.r === 0).length, is.length]);
    const bloco = (tit, txt, l) => l.length ? `<section class="cartao"><h2>${tit}</h2><p class="fraco">${txt}</p><div>${l.map(([t, ok, n]) => `<div class="bloco">${topicoLinha(t)}<span class="fraco num">${ok} de ${n} neste simulado</span></div>`).join("")}</div></section>` : "";
    const branco = s.itens.filter((i) => i.r === null).length;
    return `<div class="topo"><a href="#/simulados">Simulados</a><h1>Resultado</h1>
    <div class="lado">${grupos.focar.length ? `<button class="bt pri" data-a="focar-nestes" data-ids="${esc(grupos.focar.map((x) => x[0]).join(" "))}">Estudar os tópicos fracos</button>` : ""}<a class="bt" href="#/simulados">Fazer outro</a></div></div>
    <section class="cartao"><div class="dados"><div><span class="grande num">${Math.round((100 * s.ok) / s.tot)}%</span><span class="fraco">${s.ok} de ${s.tot} certas${branco ? `, ${branco} em branco` : ""}</span></div></div></section>
    ${bloco("Onde focar", "Menos da metade das questões certas.", grupos.focar)}
    ${bloco("Praticar mais", "Você está no caminho, mas ainda erra parte das questões.", grupos.praticar)}
    ${bloco("Já domina", "80% ou mais de acertos, ou marcado por você como já sabido.", grupos.dominado)}
    ${bloco("Ainda sem conclusão", "É preciso responder pelo menos 3 questões do tópico para medir o domínio.", [...grupos.estudando, ...grupos.falta])}
    <section class="cartao"><h2>Correção</h2><div>${s.itens.map((i, k) => { const p = perg(i.id); return p ? `<div class="resq"><p><b>${k + 1}. ${esc(p.q)}</b></p><p>${i.r === 0 ? '<span class="et dominado">Certa</span>' : `<span class="et focar">${i.r === null ? "Em branco" : "Errada"}</span>`} ${i.r ? `Você marcou: ${esc(p.ops[i.r])}.` : ""} ${i.r === 0 ? esc(p.ops[0]) : "Resposta: " + esc(p.ops[0])}.</p><p class="fraco">${esc(p.exp)}</p></div>` : ""; }).join("")}</div></section>`;
  }

  /* ---------- caderno ---------- */
  const porNome = (a, b) => a.nome.localeCompare(b.nome, "pt-BR", { numeric: true });
  const pastas = () => Dados.todos("pastas").sort(porNome);
  const pastaDe = (r) => (r?.pasta && Dados.um("pastas", r.pasta)) || null;
  /* As pastas guardam resumos e mapas mentais: "c" é a coleção e "r" é o registro. */
  const itens = () => ["resumos", "mapas"].flatMap((c) => Dados.todos(c).map((r) => ({ c, r }))).sort((a, b) => b.r.u - a.r.u);
  const itensDe = (id) => itens().filter(({ r }) => (pastaDe(r)?.id || "") === id);
  const conta = (l) => { const m = l.filter((x) => x.c === "mapas").length, n = l.length - m; return !l.length ? "Vazia" : [n && plural(n, "resumo", "resumos"), m && plural(m, "mapa mental", "mapas mentais")].filter(Boolean).join(" e "); };
  const escolhePasta = (atual, at) => `<label class="campo">Pasta<select ${at}><option value="">Sem pasta</option>${pastas().map((p) => `<option value="${esc(p.id)}" ${p.id === atual ? "selected" : ""}>${esc(p.nome)}</option>`).join("")}</select></label>`;
  const cartaoResumo = (r) => `<a class="cartao item folha" ${Resumo.atributos({ ...r.est, tam: "", esp: "", folha: "" })} href="#/caderno/resumo/${esc(r.id)}"><h3>${esc(r.titulo || "Sem título")}</h3><p class="fraco pq">${esc(Resumo.limpo(r.txt).slice(0, 160) || "Vazio")}</p></a>`;
  const cartaoMapa = (r) => `<a class="cartao item" href="#/caderno/mapa/${esc(r.id)}"><h3>${esc(r.raiz.t || "Sem título")}</h3><p class="fraco pq">Mapa mental com ${plural(contar(r.raiz) - 1, "ramo", "ramos")}</p></a>`;
  const cartaoItem = ({ c, r }) => (c === "mapas" ? cartaoMapa(r) : cartaoResumo(r));
  T.caderno = (aba = "resumos", q, sub) => {
    if (aba === "resumo") return telaResumo(sub, q);
    if (aba === "mapa") return telaMapa(sub, q.get("editar"));
    if (aba === "pasta") return telaPasta(sub);
    const mapas = aba === "mapas", ps = pastas(), ms = mapas ? [] : Dados.todos("modelos").sort(porNome), soltos = itensDe("").filter((x) => (x.c === "mapas") === mapas);
    const topo = `<div class="topo"><h1>Caderno</h1></div><div class="lado entre"><div class="abas">${[["resumos", "Resumos"], ["mapas", "Mapas mentais"]].map(([k, r]) => `<a class="bt ${(k === "mapas") === mapas ? "pri" : ""}" ${(k === "mapas") === mapas ? 'aria-current="true"' : ""} href="#/caderno/${k}">${r}</a>`).join("")}</div><div class="lado"><button class="bt" data-a="nova-pasta">Nova pasta</button>${mapas ? '<button class="bt" data-a="novo-mapa">Novo mapa</button>' : '<button class="bt" data-a="novo-resumo">Novo resumo</button>'}</div></div>`;
    const lista = soltos.length ? `<div class="grade">${soltos.map(cartaoItem).join("")}</div>` : "";
    return `${topo}
    ${ps.length ? `<section class="sec"><h2>Pastas</h2><div class="grade">${ps.map((p) => `<div class="com-lapis"><a class="cartao item pasta" href="#/caderno/pasta/${esc(p.id)}">${figPasta(p)}<span><h3>${esc(p.nome)}</h3><p class="fraco pq">${conta(itensDe(p.id))}</p></span></a>${lapis("nova-pasta", `data-id="${esc(p.id)}"`, p.nome)}</div>`).join("")}</div></section>${lista ? `<section class="sec"><h2>Sem pasta</h2>${lista}</section>` : ""}`
    : lista || `<div class="vazio"><p>${mapas ? "Um mapa mental começa com uma ideia no centro. Você também pode criar um a partir de qualquer área." : "Escreva com as suas palavras o que aprendeu. Isso ajuda a fixar."}</p></div>`}
    ${ms.length ? `<section class="sec"><h2>Meus modelos</h2><ul class="modelos cartao">${ms.map((m) => `<li class="lado entre"><b>${esc(m.nome)}</b><span class="lado"><button class="bt" data-a="novo-resumo" data-modelo="${esc(m.id)}" aria-label="Usar modelo ${esc(m.nome)}">Usar</button><button class="bt mal" data-a="tirar-modelo" data-id="${esc(m.id)}" aria-label="Excluir modelo ${esc(m.nome)}">Excluir</button></span></li>`).join("")}</ul></section>` : ""}`;
  };
  function telaPasta(id) {
    const p = Dados.um("pastas", id);
    if (!p) return naoAchei("Essa pasta não existe mais.", "#/caderno", "Ver caderno");
    const l = itensDe(id);
    return `<div class="topo"><a href="#/caderno">Caderno</a><div class="lado titulo">${figPasta(p)}<h1>${esc(p.nome)}</h1>${lapis("nova-pasta", `data-id="${esc(id)}"`, p.nome)}</div><p class="fraco">${conta(l)}</p></div>
    <div class="lado"><button class="bt pri" data-a="novo-resumo" data-pasta="${esc(id)}">Novo resumo</button><button class="bt" data-a="novo-mapa" data-pasta="${esc(id)}">Novo mapa</button><button class="bt" data-a="encher-pasta" data-id="${esc(id)}">Adicionar do caderno</button></div>
    ${l.length ? `<div class="grade">${l.map(cartaoItem).join("")}</div>` : '<div class="vazio"><p>Esta pasta está vazia. Crie um resumo ou um mapa aqui, ou adicione os que você já tem.</p></div>'}`;
  }
  const marcaItens = (l, id) => l.map(({ c, r }) => { const o = pastaDe(r), nota = [c === "mapas" && "Mapa mental", o && o.id !== id && "Está em " + o.nome].filter(Boolean).join(". "); return `<label class="marcar"><input type="checkbox" name="r" value="${c + ":" + esc(r.id)}" ${o && o.id === id ? "checked" : ""}> <span>${esc((c === "mapas" ? r.raiz.t : r.titulo) || "Sem título")}${nota ? ` <small class="fraco">${esc(nota)}</small>` : ""}</span></label>`; }).join("");
  const porItens = (l, id, f) => { const sim = new Set(f.getAll("r")); for (const x of l) { const era = pastaDe(x.r)?.id === id; if (sim.has(x.c + ":" + x.r.id) !== era) guardarEm(x, era ? "" : id); } };
  const guardarEm = ({ c, r }, pasta) => Dados.por(c, { ...r, pasta });
  const contar = (n) => 1 + (n.f || []).reduce((s, x) => s + contar(x), 0);
  const visualPadrao = () => Dados.um("gostos", "resumo")?.est;
  function telaResumo(id, q) {
    const r = Dados.um("resumos", id);
    if (!r) return naoAchei("Esse resumo não existe mais.", "#/caderno", "Ver caderno");
    const ver = q.get("ler") ? "ler" : q.get("visual") ? "visual" : "", v = Resumo.visual(r.est), aqui = "#/caderno/resumo/" + esc(id);
    const folha = `<article class="cartao folha" ${Resumo.atributos(v)}><h1>${esc(r.titulo || "Sem título")}</h1><div class="texto" data-id="${esc(id)}">${Resumo.formatar(r.txt)}</div></article>`;
    return `<div class="lado entre nao-imprimir"><span class="lado"><a href="#/caderno">Caderno</a>${pastaDe(r) ? `<a href="#/caderno/pasta/${esc(r.pasta)}">${esc(pastaDe(r).nome)}</a>` : ""}</span><div class="abas">${[["", "Escrever"], ["visual", "Personalizar"], ["ler", "Ler"]].map(([k, n]) => `<a class="bt ${ver === k ? "pri" : ""}" ${ver === k ? 'aria-current="true"' : ""} href="${aqui}${k ? `?${k}=1` : ""}">${n}</a>`).join("")}</div></div>
    ${ver === "ler" ? `<div class="lado nao-imprimir"><button class="bt" data-a="imprimir">Imprimir ou salvar em PDF</button><button class="bt" data-a="baixar-resumo" data-id="${esc(id)}">Baixar texto</button></div>${folha}`
    : ver === "visual" ? `<div class="topo"><h1>Personalizar resumo</h1><p class="fraco">As mudanças são salvas na hora.</p></div>
    <div class="lado entre"><fieldset class="opcoes"><legend>Onde usar este visual</legend>${[["este", "Usar apenas neste"], ["proximos", "Usar nos próximos resumos"], ["todos", "Usar em todos"]].map(([k, n]) => `<label><input type="radio" name="alcance" value="${k}" data-c="r-alcance" data-id="${esc(id)}" ${alcance === k ? "checked" : ""}>${n}</label>`).join("")}</fieldset><button class="bt leve" data-a="visual-limpar" data-id="${esc(id)}">Voltar ao original</button></div>
    <div class="ajustes"><form class="cartao" data-f="nada" data-id="${esc(id)}">${Object.entries(Resumo.OPCOES).map(([k, [nome, ops]]) => `<fieldset class="opcoes"><legend>${nome}</legend>${Object.entries(ops).map(([o, n]) => `<label><input type="radio" name="${k}" value="${o}" data-c="r-visual" ${v[k] === o ? "checked" : ""}>${/^(cor|tom)$/.test(k) ? `<span class="folha amostra" data-${k}="${o}" aria-hidden="true"></span>` : ""}${n}</label>`).join("")}</fieldset>`).join("")}</form>
    <section class="sec previa"><h2>Como fica</h2>${folha}</section></div>`
    : `<div class="lado"><button class="bt" data-a="salvar-modelo" data-id="${esc(id)}">Salvar como modelo</button><button class="bt mal" data-a="tirar-resumo" data-id="${esc(id)}">Excluir resumo</button></div>
    <form class="cartao" data-id="${esc(id)}" data-f="nada"><label class="campo">Título<input data-c="r-titulo" maxlength="120" value="${esc(r.titulo)}"></label>
    <div class="tudo2"><label class="campo">Tópico<select data-c="r-top"><option value="">Nenhum</option>${base().areas.map((a) => `<optgroup label="${esc(a.nome)}">${a.topicos.map((t) => `<option value="${esc(t.id)}" ${r.top === t.id ? "selected" : ""}>${esc(t.nome)}</option>`).join("")}</optgroup>`).join("")}</select></label>
    ${escolhePasta(pastaDe(r)?.id, 'data-c="r-pasta"')}</div></form>
    <section class="sec escrita"><h2 id="r-rot">Resumo</h2><div class="formata" role="group" aria-label="Formatar texto">${Object.entries(Resumo.BOTOES).map(([k, [n, longo]]) => `<button type="button" class="bt" data-a="formata" data-q="${k}" aria-pressed="false" ${longo ? `aria-label="${longo}"` : ""}><span>${n}</span></button>`).join("")}</div>
    <article class="cartao folha" ${Resumo.atributos(v)}><div id="r-txt" class="texto" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="r-rot" aria-describedby="r-aj" spellcheck="true" data-id="${esc(id)}"></div></article><p id="r-aj" class="fraco pq">Escolha um trecho e toque em um botão, ou toque no botão e escreva. Tudo é salvo enquanto você escreve.</p></section>`}`;
  }
  const listaModelos = () => [...Object.entries(Resumo.MODELOS).map(([id, [nome, txt]]) => ({ id, nome, txt })), ...Dados.todos("modelos").sort((a, b) => a.nome.localeCompare(b.nome))];
  /* Onde o visual vale: neste resumo, também nos próximos ou em todos. Volta para "este" sempre que a tela é aberta. */
  let alcance = "este";
  function mudarVisual(id, est) {
    for (const r of alcance === "todos" ? Dados.todos("resumos") : [Dados.um("resumos", id)]) if (r) Dados.por("resumos", { ...r, est });
    if (alcance !== "este") Dados.por("gostos", { ...Dados.um("gostos", "resumo"), id: "resumo", est });
  }

  /* mapa mental */
  let mp = { id: null, no: null, v: null };
  const cores = () => { const s = getComputedStyle(document.documentElement); return { papel: s.getPropertyValue("--papel").trim(), tinta: s.getPropertyValue("--tinta").trim(), foco: s.getPropertyValue("--foco").trim() }; };
  /* O mapa abre para ver. A edição grava a cada mudança, e "Salvar mapa" volta para a visualização. */
  function telaMapa(id, editar) {
    const m = Dados.um("mapas", id);
    if (!m) return naoAchei("Esse mapa não existe mais.", "#/caderno/mapas", "Ver mapas");
    if (mp.id !== id) mp = { id, no: m.raiz.id, v: null };
    return `<div class="lado entre"><span class="lado"><a href="#/caderno/mapas">Mapas mentais</a>${pastaDe(m) ? `<a href="#/caderno/pasta/${esc(m.pasta)}">${esc(pastaDe(m).nome)}</a>` : ""}</span><h1 style="font-size:1.3rem">${esc(m.raiz.t || "Sem título")}</h1></div>
${editar ? `<div class="lado"><button class="bt pri" data-a="salvar-mapa">Salvar mapa</button><button class="bt mal" data-a="tirar-mapa">Excluir mapa</button></div>
    <form data-f="no" class="sec"><input id="no-txt" maxlength="140" aria-label="Texto do ramo escolhido" autocomplete="off"><div class="lado tres"><button type="button" class="bt" data-a="no-filho">Novo ramo</button><button type="button" class="bt" data-a="no-irmao">Ramo ao lado</button><button type="button" class="bt mal" data-a="no-tirar">Apagar ramo</button></div></form>` : `<div class="lado"><button class="bt pri" data-a="editar-mapa">Editar mapa</button><button class="bt" data-a="mapa-png">Baixar imagem</button></div>`}
    <div class="lado tres"><button class="bt" data-a="zoom" data-z="0.8">Aproximar</button><button class="bt" data-a="zoom" data-z="1.25">Afastar</button><button class="bt" data-a="zoom" data-z="0">Ver tudo</button></div>
    <div class="quadro ${editar ? "" : "ver"}" id="quadro"><svg xmlns="http://www.w3.org/2000/svg" aria-label="Mapa mental"></svg></div>
    <p class="fraco pq">${editar ? "Toque em um ramo para mudar o texto. Arraste o fundo para se mover pelo mapa." : "Arraste para se mover pelo mapa."}</p>
    ${editar && pastas().length ? `<div class="pasta-mapa">${escolhePasta(pastaDe(m)?.id, 'data-c="m-pasta"')}</div>` : ""}`;
  }
  const mapaAtual = () => Dados.um("mapas", mp.id);
  function pintarMapa(ajustar) {
    const m = mapaAtual(), svg = $("#quadro svg");
    if (!m || !svg) return;
    if (!Mapa.achar(m.raiz, mp.no)) mp.no = m.raiz.id;
    const inp = $("#no-txt"), d = Mapa.desenhar(m.raiz, inp ? mp.no : null, cores());
    svg.innerHTML = inp ? d.svg : d.svg.replace(/ role="button" tabindex="0" aria-pressed="false"/g, "");
    if (ajustar || !mp.v) {
      const c = $("#quadro").getBoundingClientRect(), k = Math.max(d.w / c.width, d.h / c.height, 0.75);
      mp.v = [d.x - (c.width * k - d.w) / 2, d.y - (c.height * k - d.h) / 2, c.width * k, c.height * k];
    }
    svg.setAttribute("viewBox", mp.v.join(" "));
    if (!inp) return;
    if (document.activeElement !== inp) inp.value = Mapa.achar(m.raiz, mp.no).no.t;
    $('[data-a="no-irmao"]').disabled = $('[data-a="no-tirar"]').disabled = mp.no === m.raiz.id;
  }
  function mudarMapa(f) {
    const m = structuredClone(mapaAtual());
    f(m.raiz, Mapa.achar(m.raiz, mp.no)); Dados.por("mapas", m);
  }
  function escolherNo(id) { if (!$("#no-txt")) return; mp.no = id; $("#no-txt").blur(); pintarMapa(); }
  function novoNo(irmao) {
    const n = { id: Dados.novoId(), t: "Nova ideia", f: [] };
    mudarMapa((r, { no, pai }) => { const p = irmao && pai ? pai : no; p.f = p.f || []; p.f.splice(irmao && pai ? pai.f.indexOf(no) + 1 : p.f.length, 0, n); });
    mp.no = n.id; pintarMapa(true); const i = $("#no-txt"); i.value = n.t; i.focus(); i.select();
  }
  function ligarQuadro() {
    const q = $("#quadro"), dedos = new Map();
    let andou = 0, dist = 0;
    const escala = () => mp.v[2] / q.clientWidth;
    q.addEventListener("pointerdown", (e) => { dedos.set(e.pointerId, [e.clientX, e.clientY]); andou = dedos.size > 1 ? 99 : 0; dist = 0; });
    q.addEventListener("pointermove", (e) => {
      const a = dedos.get(e.pointerId); if (!a) return;
      const dx = e.clientX - a[0], dy = e.clientY - a[1];
      dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (dedos.size === 1) {
        andou += Math.abs(dx) + Math.abs(dy); if (andou < 6) return;
        if (!q.hasPointerCapture(e.pointerId)) q.setPointerCapture(e.pointerId);
        mp.v[0] -= dx * escala(); mp.v[1] -= dy * escala();
      } else {
        const [p, r] = [...dedos.values()], d = Math.hypot(p[0] - r[0], p[1] - r[1]);
        if (dist) zoom(dist / d, (p[0] + r[0]) / 2, (p[1] + r[1]) / 2);
        dist = d;
      }
      $("svg", q).setAttribute("viewBox", mp.v.join(" "));
    });
    const solta = (e) => {
      const no = e.type === "pointerup" && dedos.has(e.pointerId) && andou < 6 && e.target.closest?.("[data-no]");
      dedos.delete(e.pointerId); dist = 0;
      if (no) escolherNo(no.dataset.no);
    };
    q.addEventListener("pointerup", solta); q.addEventListener("pointercancel", solta); q.addEventListener("pointerleave", solta);
    q.addEventListener("wheel", (e) => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.12 : 0.89, e.clientX, e.clientY); }, { passive: false });
    q.addEventListener("keydown", (e) => { const n = e.target.closest("[data-no]"); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); const id = n.dataset.no; escolherNo(id); $("#no-txt").focus(); $("#no-txt").select(); } });
  }
  function zoom(z, cx, cy) {
    const q = $("#quadro"), r = q.getBoundingClientRect(), v = mp.v, k = v[2] / r.width;
    if ((k * z > 8 && z > 1) || (k * z < 0.3 && z < 1)) return;
    const px = v[0] + ((cx ?? r.left + r.width / 2) - r.left) * k, py = v[1] + ((cy ?? r.top + r.height / 2) - r.top) * k;
    mp.v = [px - (px - v[0]) * z, py - (py - v[1]) * z, v[2] * z, v[3] * z];
    $("svg", q).setAttribute("viewBox", mp.v.join(" "));
  }
  async function baixarPng() {
    const m = mapaAtual(), c = cores(), d = Mapa.desenhar(m.raiz, null, c), k = Math.min(2, 6000 / Math.max(d.w, d.h));
    const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${d.w * k}" height="${d.h * k}" viewBox="${d.x} ${d.y} ${d.w} ${d.h}"><style>text{font:600 14px system-ui,sans-serif}</style><rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" fill="${c.papel}"/>${d.svg}</svg>`;
    const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); await img.decode();
    const cv = document.createElement("canvas"); cv.width = d.w * k; cv.height = d.h * k; cv.getContext("2d").drawImage(img, 0, 0);
    cv.toBlob((b) => baixar(b, (m.raiz.t || "mapa") + ".png"));
  }

  /* ---------- conta ---------- */
  const temaSalvo = () => { try { return localStorage.getItem("trilha:tema") || ""; } catch { return ""; } };
  const rotuloTema = () => (document.documentElement.dataset.tema === "escuro" ? "Modo claro" : "Modo escuro");
  function mudarTema(t) {
    try { t ? localStorage.setItem("trilha:tema", t) : localStorage.removeItem("trilha:tema"); } catch { /* sem espaço: vale só até fechar */ }
    aplicarTema(t); const b = $(".tema span"); if (b) b.textContent = rotuloTema(); pintarMapa();
  }
  let usuario = null, semConta = localStorage.getItem("trilha:sem-conta") === "1", estado = "", instalar = null;
  const naTela = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  T.conta = () => `<div class="topo"><h1>Conta</h1><p><a href="privacidade.html">Privacidade dos seus dados</a></p></div>
    <section class="cartao">${usuario ? `<div class="lado entre"><h2>${esc(usuario.email)}</h2><div class="lado"><button class="bt" data-a="sincronizar">Sincronizar agora</button><button class="bt" data-a="sair">Sair</button></div></div><p id="estado" class="fraco">${esc(estado)}</p>`
      : Nuvem.pronta ? `<div class="lado entre"><h2>Você está sem conta</h2><button class="bt pri" data-a="ir-entrar">Entrar ou criar conta</button></div><p>Seus estudos ficam só neste aparelho. Entre para usar no celular e no computador. O que você já fez vai junto.</p>`
      : `<h2>Login ainda não ligado</h2><p>Falta conectar este site a um projeto Firebase, seguindo o passo a passo do README. Até lá, seus estudos ficam só neste aparelho.</p>`}</section>
    <section class="cartao"><fieldset><legend><h2>Aparência</h2></legend><div class="pilulas">${[["claro", "Claro"], ["escuro", "Escuro"], ["", "Igual ao aparelho"]].map(([k, r]) => `<label><input type="radio" name="tema" data-c="tema" data-id="${k}" value="${k}" ${temaSalvo() === k ? "checked" : ""}><span>${r}</span></label>`).join("")}</div></fieldset></section>
    <section class="cartao"><div class="lado entre"><h2>Instalar no celular</h2>${!naTela() && instalar ? '<button class="bt pri" data-a="instalar">Instalar aplicativo</button>' : ""}</div>${naTela() ? "<p>O app já está instalado neste aparelho.</p>" : instalar ? '<p>Instale para abrir pela tela inicial e usar sem internet.</p>' : "<p><b>Android:</b> no Chrome, abra o menu e toque em Instalar aplicativo ou Adicionar à tela inicial.</p><p><b>iPhone:</b> no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.</p>"}</section>
    <section class="cartao"><div class="lado entre"><h2>Cópia dos seus dados</h2><div class="lado"><button class="bt" data-a="exportar">Baixar cópia</button><button class="bt" data-a="importar">Recuperar cópia</button><input type="file" id="arq" accept="application/json,.json" hidden></div></div><p>Baixe um arquivo com tudo o que você fez ou recupere uma cópia.</p></section>
    <section class="cartao"><div class="lado entre"><h2>${usuario ? "Excluir conta" : "Apagar tudo"}</h2><button class="bt mal" data-a="${usuario ? "excluir-conta" : "apagar-tudo"}">${usuario ? "Excluir minha conta" : "Apagar meus dados"}</button></div><p>${usuario ? "Apaga sua conta e todos os seus dados, aqui e na internet." : "Apaga todos os dados deste aparelho."}</p></section>`;

  let criando = false;
  const telaEntrada = () => `<div class="entrada"><div class="cartaz"><div class="marca" style="padding:0"><img src="icones/icone.svg" alt=""> Trilha de Estudos</div><h1>Saiba o que falta estudar.</h1>
    <svg viewBox="0 0 460 190" aria-hidden="true" fill="none" stroke-width="12" stroke-linecap="round"><path d="M10 40h190a40 40 0 0 1 40 40v20a40 40 0 0 0 40 40h170" stroke="#ff6f91"/><path d="M10 100h440" stroke="#ffc62e"/><path d="M10 160h110a40 40 0 0 0 40-40V80a40 40 0 0 1 40-40h250" stroke="#5fd39a"/><g fill="#1f1e1c" stroke="#fff" stroke-width="7"><circle cx="60" cy="40" r="12"/><circle cx="60" cy="160" r="12"/><circle cx="160" cy="100" r="12"/><circle cx="240" cy="100" r="12"/><circle cx="340" cy="40" r="12"/><circle cx="350" cy="140" r="12"/></g><circle cx="430" cy="100" r="16" fill="#fff"/></svg></div>
    <div class="porta"><button class="tema" data-a="tema"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/></svg><span>${rotuloTema()}</span></button><h2>${criando ? "Criar conta" : "Entrar"}</h2>${window.FIREBASE_CONFIG.google ? '<button class="bt" data-a="google">Continuar com Google</button>' : ""}
    <form data-f="${criando ? "criar" : "entrar"}"><label class="campo">E-mail<input type="email" name="email" required autocomplete="email"></label><label class="campo">Senha<input type="password" name="senha" required minlength="6" autocomplete="${criando ? "new-password" : "current-password"}">${criando ? "<small>Pelo menos 6 caracteres.</small>" : ""}</label><p class="erro" role="alert" hidden></p><button class="bt pri">${criando ? "Criar conta" : "Entrar"}</button></form>
    <div class="lado entre"><button class="bt leve" style="width:auto" data-a="alternar">${criando ? "Já tenho conta" : "Criar conta"}</button>${criando ? "" : '<button class="bt leve" style="width:auto" data-a="esqueci">Esqueci a senha</button>'}</div>
    <button class="bt leve" data-a="sem-conta">Usar sem conta neste aparelho</button><p class="pq"><a href="privacidade.html">Privacidade</a></p></div></div>`;
  const ERROS = { "auth/invalid-credential": "E-mail ou senha incorretos.", "auth/user-not-found": "E-mail ou senha incorretos.", "auth/wrong-password": "E-mail ou senha incorretos.", "auth/email-already-in-use": "Já existe uma conta com esse e-mail. Tente entrar.", "auth/weak-password": "Use uma senha com pelo menos 6 caracteres.", "auth/invalid-email": "Confira o e-mail digitado.", "auth/network-request-failed": "Sem conexão. Tente de novo quando a internet voltar.", "auth/too-many-requests": "Muitas tentativas. Espere alguns minutos.", "auth/popup-blocked": "O navegador bloqueou a janela do Google. Permita pop-ups ou entre com e-mail.", "auth/unauthorized-domain": "Este endereço ainda não foi autorizado no Firebase.", "auth/operation-not-allowed": "Esta forma de login ainda não foi ativada no Firebase." };
  const erroLogin = (e) => ERROS[e.code] || (/popup-closed|cancelled-popup/.test(e.code) ? "" : "Não deu certo. Tente de novo.");

  let ocupado = false, espera = null;
  function dizer(t) { estado = t; const e = $("#estado"); if (e) e.textContent = t; }
  async function sincronizar(tudo) {
    if (!usuario) return true;
    if (ocupado) { agendar(); return false; }
    ocupado = true; dizer("Sincronizando…");
    const uid = usuario.uid, cs = tudo ? Dados.COLECOES : [...Dados.sujas];
    let mudou = false;
    try {
      for (const c of cs) {
        Dados.sujas.delete(c);
        try { const j = await Nuvem.sincronizar(uid, c, () => Dados.bruto(c), Dados.juntar, Dados.iguais); if (Dados.dono !== uid) return false; mudou = Dados.receber(c, j) || mudou; }
        catch (e) { if (Dados.dono === uid) Dados.sujas.add(c); throw e; }
      }
      dizer("Sincronizado às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + ".");
      if (mudou) { cache = null; if (!digitando()) desenhar(true); }
      return true;
    } catch (e) {
      console.warn("sincronizar", e);
      dizer(navigator.onLine ? "Não foi possível sincronizar. Seus dados estão salvos neste aparelho." : "Sem internet. Seus dados estão salvos neste aparelho e sobem quando a conexão voltar.");
      return false;
    } finally { ocupado = false; }
  }
  const agendar = () => { if (!usuario) return; clearTimeout(espera); espera = setTimeout(() => sincronizar(), 2500); };
  const digitando = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "") || document.activeElement?.isContentEditable || $("#janela").open || /^#\/(plano\/novo|caderno\/mapa\/|simulados\/?($|\?)|simulados\/fazer|provas\/ler)/.test(location.hash) || location.hash.includes("editar=1");

  /* ---------- janelas e avisos ---------- */
  let tAviso;
  function avisar(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("on"), 3500); }
  function janela(html, ok, onde = {}) {
    const j = $("#janela"); if (j.open) j.close();
    j.innerHTML = `<form method="dialog">${html}<p class="erro" role="alert" hidden></p><div class="lado"><button class="bt ${onde.mal ? "mal" : "pri"}" value="ok">${onde.ok || "Salvar"}</button><button class="bt leve" value="nao" formnovalidate>Cancelar</button></div></form>`;
    $("form", j).onsubmit = async (e) => {
      if (e.submitter?.value === "nao") return;
      e.preventDefault(); const b = e.submitter || $(".bt", j); b.disabled = true;
      const er = await ok(new FormData(e.target)); b.disabled = false;
      if (er) { const p = $(".erro", j); p.textContent = er; p.hidden = false; } else j.close();
    };
    j.showModal(); $(".icones input:checked", j)?.parentElement.scrollIntoView({ block: "nearest" }); j.scrollTop = 0;
  }
  const confirmar = (t, d, ok, r) => janela(`<h2>${esc(t)}</h2><p>${esc(d)}</p>`, ok, { ok: r, mal: 1 });
  function baixar(b, nome) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nome.replace(/[\\/:*?"<>|]/g, " "); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  const linhas = (t) => [...new Set(String(t).split(/\n|;/).map((l) => l.replace(/^\s*(?:[-•*]|\d+(?:\.\d+)*[.)]?)\s+/, "").trim()).filter(Boolean))].slice(0, 200);

  /* ---------- ações ---------- */
  const A = {
    "esc-todos": (e) => marcarCaixas(e, () => true), "esc-nenhum": (e) => marcarCaixas(e, () => false), "esc-nivel": (e) => { $$("input[name=top]", e.closest(".grupo")).forEach((c) => (c.checked = true)); contarCaixas(e.closest("details")); }, "esc-faltam": (e) => marcarCaixas(e, (c) => c.dataset.sit !== "dominado"),
    "sel-todos": (e) => { base().areas.find((a) => a.id === e.dataset.area).topicos.filter((t) => (!+e.dataset.nivel || t.nivel === +e.dataset.nivel) && base().sit.get(t.id) !== "dominado").forEach((t) => marcar(t.id, { sel: 1 })); desenhar(true); },
    "limpar-sel": () => { escolhidos().forEach((id) => marcar(id, { sel: 0 })); desenhar(true); },
    voltar: () => { const i = passoAntes(); i >= 0 ? history.go(i - aqui) : ir("#/inicio"); },
    "nova-area": () => janela(`<h2>Criar área</h2><label class="campo">Nome<input name="nome" required maxlength="60" autocomplete="off" placeholder="Ex.: Física nuclear"></label><label class="campo">Tópicos, se você já souber<textarea name="t" rows="6"></textarea><small>Um por linha. Se deixar em branco, o app sugere tópicos e subtópicos, do básico ao doutor.</small></label>`, async (f) => {
      const nome = f.get("nome").trim(), t = linhas(f.get("t")); if (!nome) return "Escreva o nome da área.";
      if (t.length) return void ir("#/areas/" + criarArea(nome, t.map((nome) => ({ nome }))).id);
      const ja = mesmaArea(nome); if (ja) return `${ja.nome} já está em Áreas. Abra a área para ver os tópicos ou use outro nome.`;
      await abrirSugestao(nome);
    }, { ok: "Continuar" }),
    sugerir: async (e) => { e.disabled = true; await abrirSugestao(base().areas.find((a) => a.id === e.dataset.area).nome, { area: e.dataset.area }); },
    tema: () => { mudarTema(document.documentElement.dataset.tema === "escuro" ? "claro" : "escuro"); const r = $(`[name=tema][value="${temaSalvo()}"]`); if (r) r.checked = true; },
    "ler-outro": () => { leitura = null; desenhar(); },
    "tirar-edital": (e) => confirmar("Excluir do app?", "As disciplinas e os tópicos dele saem do app e dos seus planos. Os resumos continuam no caderno.", () => { areasDoEdital(e.dataset.id).forEach((a) => Dados.tirar("areas", a.id)); Dados.tirar("editais", e.dataset.id); ir("#/plano"); }, "Excluir"),
    "sem-ref": (e) => { const a = structuredClone(Dados.um("areas", e.dataset.area)), t = a.topicos.find((x) => x.id === e.dataset.id); delete t.ref; Dados.por("areas", a); desenhar(true); },
    "novo-top": (e) => { const niveis = !base().areas.find((a) => a.id === e.dataset.area).edital; janela(`<h2>Adicionar tópicos</h2>${niveis ? `<label class="campo">Nível<select name="nivel">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === +e.dataset.nivel ? "selected" : ""}>${NOMES[n]}</option>`).join("")}</select></label>` : ""}<label class="campo">Tópicos<textarea name="t" rows="7" required placeholder="Arte indígena&#10;- Cerâmica marajoara&#10;- Pintura corporal"></textarea><small>Um por linha. Para criar subtópicos, comece a linha com um traço.</small></label>`, (f) => { const t = Edital.deTexto(f.get("t")); if (!t.length) return "Escreva pelo menos um tópico."; const nivel = +f.get("nivel") || 1; t.forEach((x) => Dados.por("extras", { area: e.dataset.area, nome: x.nome, subs: x.subs, nivel })); avisar(plural(t.length, "tópico adicionado", "tópicos adicionados")); if (niveis && nivel !== +e.dataset.nivel) ir(`#/areas/${e.dataset.area}?n=${nivel}`); else desenhar(true); }, { ok: "Adicionar" }); },
    "novo-sub": (e) => { const t = base().tops.get(e.dataset.id); janela(`<h2>Adicionar subtópicos</h2><p class="fraco">${esc(t.nome)}</p><label class="campo">Subtópicos<textarea name="t" rows="5" required></textarea><small>Um por linha.</small></label>`, (f) => { const ja = new Set(t.subs.map((x) => slug(x.nome))), ls = linhas(f.get("t")).filter((x) => slug(x) && !ja.has(slug(x))); if (!ls.length) return "Escreva pelo menos um subtópico que ainda não esteja na lista."; ls.forEach((nome) => Dados.por("extras", { area: t.area.id, pai: t.id, nome: nome.slice(0, 160) })); desenhar(true); }, { ok: "Adicionar" }); },
    "tirar-sub": (e) => { Dados.tirar("extras", e.dataset.id); desenhar(true); },
    "tirar-top": (e) => confirmar("Remover tópico?", "Seus resumos continuam no caderno.", () => { Dados.tirar("extras", e.dataset.id); desenhar(true); }, "Remover"),
    "tirar-area": (e) => confirmar("Remover área?", "A área e os tópicos dela saem dos seus planos. Os resumos continuam no caderno.", () => { Dados.tirar("areas", e.dataset.area); if (Dados.um("gostos", "icone-" + e.dataset.area)) Dados.tirar("gostos", "icone-" + e.dataset.area); ir("#/areas"); }, "Remover"),
    praticar: (e) => comecar([e.dataset.id], 10, "hora", 0),
    "nova-perg": (e) => janela(`<h2>Criar questões</h2><label class="campo">Tópico<select name="top" required>${base().areas.map((a) => `<optgroup label="${esc(a.nome)}">${a.topicos.map((t) => `<option value="${esc(t.id)}" ${t.id === e.dataset.id ? "selected" : ""}>${esc(t.nome)}</option>`).join("")}</optgroup>`).join("")}</select></label><label class="campo">Questões<textarea name="t" rows="10" required placeholder="? Qual é a capital do Brasil?&#10;+ Brasília | Rio de Janeiro | Salvador | São Paulo&#10;= Brasília é a capital desde 1960."></textarea><small>Comece a pergunta com ?, as alternativas com + e a explicação com =. A primeira alternativa é a certa; o app mistura a ordem. Você pode colar várias de uma vez.</small></label>`, (f) => {
      const ps = lerConteudo(f.get("t"), "").perguntas;
      if (!ps.length) return "Não encontrei perguntas. Comece cada uma com ?";
      const ruim = ps.findIndex((p) => p.ops.length < 2 || p.ops.length > 5 || p.ops.some((o) => !o) || new Set(p.ops).size !== p.ops.length);
      if (ruim >= 0) return `A questão ${ruim + 1} precisa de 2 a 5 alternativas diferentes, separadas por " | ".`;
      ps.forEach((p) => Dados.por("perguntas", { top: f.get("top"), q: p.q, ops: p.ops, exp: p.exp })); avisar(plural(ps.length, "questão criada", "questões criadas")); if (!location.hash.startsWith("#/simulados")) desenhar(true);
    }),
    estudei: (e) => { const { meta, top, min } = e.dataset; Dados.por("sessoes", { dia: hoje(), meta, top: top || null, min: +min }); if (top && !Dados.um("topicos", top)?.st) marcar(top, { st: "estudando" }); desenhar(true); avisar("Estudo registrado"); },
    desfazer: (e) => { Dados.tirar("sessoes", e.dataset.id); desenhar(true); },
    "ver-agenda": () => { verAgenda = !verAgenda; desenhar(true); },
    "tirar-meta": (e) => confirmar("Excluir plano?", "A agenda dele some. Seu progresso nos tópicos continua.", () => { Dados.tirar("metas", e.dataset.id); ir("#/plano"); }, "Excluir"),
    descartar: () => { prova = null; guardarProva(); desenhar(true); },
    responder: (e) => { prova.qs[prova.i].r = +e.dataset.o; guardarProva(); desenhar(true); (prova.modo === "hora" ? $('main [data-a="q-ir"].pri, main [data-a="terminar"]') : $('.alt[aria-checked="true"]'))?.focus({ preventScroll: true }); },
    "q-ir": (e) => { prova.i = +e.dataset.i; guardarProva(); desenhar(); },
    terminar: () => { const f = prova.qs.filter((q) => q.r === null).length; f ? confirmar("Terminar simulado?", f === 1 ? "1 questão está em branco e conta como não acertada." : f + " questões estão em branco e contam como não acertadas.", corrigir, "Terminar") : corrigir(); },
    "focar-nestes": (e) => { escolhidos().forEach((id) => marcar(id, { sel: 0 })); e.dataset.ids.split(" ").forEach((id) => marcar(id, { sel: 1 })); ir("#/plano/novo?sel=1"); },
    "novo-resumo": (e) => {
      const t = base().tops.get(e.dataset.id), ms = listaModelos(), g = Dados.um("gostos", "resumo"), qual = e.dataset.modelo || g?.modelo;
      janela(`<h2>Novo resumo</h2><label class="campo">Título<input name="t" maxlength="120" value="${esc(t ? t.nome : "")}"></label><label class="campo">Modelo<select name="m">${ms.map((m) => `<option value="${esc(m.id)}" ${m.id === qual ? "selected" : ""}>${esc(m.nome)}</option>`).join("")}</select><small>O modelo já traz os títulos para você preencher. Dá para mudar tudo depois.</small></label>${pastas().length ? escolhePasta(e.dataset.pasta, 'name="p"') : ""}`, (f) => {
        const m = ms.find((x) => x.id === f.get("m")) || ms[0];
        Dados.por("gostos", { ...g, id: "resumo", modelo: m.id });
        ir("#/caderno/resumo/" + Dados.por("resumos", { titulo: f.get("t").trim(), pasta: f.get("p") || "", top: t ? t.id : "", txt: m.txt, est: Resumo.visual(m.est || visualPadrao()) }).id);
      }, { ok: "Criar resumo" });
    },
    "salvar-modelo": (e) => { const r = Dados.um("resumos", e.dataset.id); janela(`<h2>Salvar como modelo</h2><p>O texto e o visual deste resumo viram um ponto de partida para outros.</p><label class="campo">Nome do modelo<input name="n" required maxlength="60"></label>`, (f) => { if (!f.get("n").trim()) return "Escreva um nome."; Dados.por("modelos", { nome: f.get("n").trim(), txt: r.txt || "", est: Resumo.visual(r.est) }); avisar("Modelo salvo no caderno"); }); },
    "tirar-modelo": (e) => confirmar("Excluir modelo?", "Os resumos feitos com ele continuam no caderno.", () => { Dados.tirar("modelos", e.dataset.id); desenhar(true); }, "Excluir"),
    "visual-limpar": (e) => { mudarVisual(e.dataset.id, Resumo.visual()); desenhar(true); },
    "editar-area": (e) => {
      const a = base().areas.find((x) => x.id === e.dataset.area), ed = a.edital && Dados.um("editais", a.edital), nome = a.minha && !ed, oque = ed ? (ed.grade ? "semestre" : "disciplina") : "área";
      janela(`<h2>Editar ${oque}</h2>${nome ? `<label class="campo">Nome<input name="n" required maxlength="60" value="${esc(a.nome)}"></label>` : `<p class="fraco">${esc(a.nome)}</p>`}${escolheVisual(iconeDe(a), a.cor, a.cod, a.corInicial)}${a.minha ? `<button type="button" class="bt mal" data-a="tirar-area" data-area="${esc(a.id)}">Remover ${oque}</button>` : ""}`, (f) => {
        if (nome) { const n = f.get("n").trim(); if (!n) return "Escreva um nome."; if (n !== a.nome) Dados.por("areas", { ...Dados.um("areas", a.id), nome: n }); }
        Dados.por("gostos", { id: "icone-" + a.id, icone: f.get("i") || "", cor: f.get("c") || "" });
        desenhar(true);
      });
    },
    /* Cria ou edita: nome, ícone, cor e resumos na mesma janela. */
    "nova-pasta": (e) => {
      const p = Dados.um("pastas", e.dataset.id), l = itens();
      janela(`<h2>${p ? "Editar pasta" : "Nova pasta"}</h2><label class="campo">Nome da pasta<input name="n" required maxlength="60" autocomplete="off" value="${esc(p ? p.nome : "")}"></label>${escolheVisual(ICONES.has(p?.icone) ? p.icone : "folder", p?.cor, "", corPasta(p))}
        <fieldset><legend>Resumos e mapas mentais</legend>${p ? "" : '<label class="marcar"><input type="checkbox" name="novo" value="1"><span>Criar um resumo novo nesta pasta</span></label>'}${l.length ? `<div class="lista-res">${marcaItens(l, p?.id)}</div>` : p ? '<p class="fraco">Você ainda não tem resumos nem mapas.</p>' : ""}</fieldset>${p ? `<button type="button" class="bt mal" data-a="tirar-pasta" data-id="${esc(p.id)}">Excluir pasta</button>` : ""}`, (f) => {
        const nome = f.get("n").trim(); if (!nome) return "Escreva um nome.";
        if (pastas().some((x) => x.id !== p?.id && x.nome.toLowerCase() === nome.toLowerCase())) return "Já existe uma pasta com esse nome.";
        const n = Dados.por("pastas", { ...p, nome, icone: f.get("i") || "folder", cor: f.get("c") || "" });
        porItens(l, n.id, f); if (p) return void desenhar(true);
        if (f.get("novo")) addEventListener("hashchange", () => A["novo-resumo"]({ dataset: { pasta: n.id } }), { once: true });
        ir("#/caderno/pasta/" + n.id);
      }, { ok: p ? "Salvar" : "Criar pasta" });
    },
    "encher-pasta": (e) => {
      const id = e.dataset.id, l = itens(); if (!l.length) return avisar("Você ainda não tem resumos nem mapas");
      janela(`<h2>Adicionar do caderno</h2><p>Marque o que fica nesta pasta. Cada resumo ou mapa fica em uma pasta só.</p><div class="sec">${marcaItens(l, id)}</div>`, (f) => {
        porItens(l, id, f);
        desenhar(true);
      });
    },
    "tirar-pasta": (e) => confirmar("Excluir pasta?", "Os resumos e mapas dela não são apagados. Eles voltam para o caderno, sem pasta.", () => { const id = e.dataset.id; itensDe(id).forEach((x) => guardarEm(x, "")); Dados.tirar("pastas", id); ir("#/caderno"); }, "Excluir pasta"),
    formata: (e) => Folha.formatar(e.dataset.q),
    "tirar-resumo": (e) => confirmar("Excluir resumo?", "Isso não pode ser desfeito.", () => { const p = pastaDe(Dados.um("resumos", e.dataset.id)); Dados.tirar("resumos", e.dataset.id); ir(p ? "#/caderno/pasta/" + p.id : "#/caderno"); }, "Excluir"),
    imprimir: () => print(),
    "baixar-resumo": (e) => { const r = Dados.um("resumos", e.dataset.id); baixar(new Blob([(r.titulo || "Resumo") + "\n\n" + Resumo.puro(r.txt)], { type: "text/plain" }), (r.titulo || "resumo") + ".txt"); },
    "novo-mapa": (e) => janela(`<h2>Novo mapa mental</h2><label class="campo">Ideia central<input name="t" required maxlength="140"></label>${pastas().length ? escolhePasta(e.dataset.pasta, 'name="p"') : ""}`, (f) => { ir("#/caderno/mapa/" + Dados.por("mapas", { pasta: f.get("p") || "", raiz: { id: Dados.novoId(), t: f.get("t"), f: [] } }).id + "?editar=1"); }, { ok: "Criar mapa" }),
    "mapa-area": (e) => { const a = base().areas.find((x) => x.id === e.dataset.area); ir("#/caderno/mapa/" + Dados.por("mapas", { raiz: { id: Dados.novoId(), t: a.nome + (niveisDe(a).length > 1 ? ": " + NOMES[+e.dataset.nivel].toLowerCase() : ""), f: (niveisDe(a).length > 1 ? doNivel(a, +e.dataset.nivel) : a.topicos).slice(0, 40).map((t) => ({ id: Dados.novoId(), t: t.nome, f: t.subs.slice(0, 12).map((x) => ({ id: Dados.novoId(), t: x.nome, f: [] })) })) } }).id + "?editar=1"); },
    "salvar-mapa": () => { ir("#/caderno/mapa/" + mp.id); avisar("Mapa salvo"); },
    "editar-mapa": () => ir("#/caderno/mapa/" + mp.id + "?editar=1"),
    "no-filho": () => novoNo(false), "no-irmao": () => novoNo(true),
    "no-tirar": () => { const tira = () => { let p; mudarMapa((r, { no, pai }) => { pai.f.splice(pai.f.indexOf(no), 1); p = pai.id; }); mp.no = p; $("#no-txt").blur(); pintarMapa(true); }; const n = contar(Mapa.achar(mapaAtual().raiz, mp.no).no) - 1; n ? confirmar("Apagar ramo?", `${plural(n, "ramo ligado", "ramos ligados")} a ele também ${n === 1 ? "some" : "somem"}.`, tira, "Apagar") : tira(); },
    zoom: (e) => (+e.dataset.z ? zoom(+e.dataset.z) : pintarMapa(true)),
    "mapa-png": () => baixarPng().catch(() => avisar("Não foi possível criar a imagem")),
    "tirar-mapa": () => confirmar("Excluir mapa?", "Isso não pode ser desfeito.", () => { const p = pastaDe(mapaAtual()); Dados.tirar("mapas", mp.id); ir(p ? "#/caderno/pasta/" + p.id : "#/caderno/mapas"); }, "Excluir"),
    exportar: () => baixar(new Blob([Dados.exportar()], { type: "application/json" }), "trilha-de-estudos-" + hoje() + ".json"),
    importar: () => $("#arq").click(),
    "apagar-tudo": () => confirmar("Apagar todos os dados?", "Tudo o que você fez neste aparelho some e não pode ser recuperado.", () => { prova = null; guardarProva(); Dados.esquecer("local"); Dados.abrir("local"); cache = null; desenhar(true); avisar("Dados apagados"); }, "Apagar"),
    sincronizar: () => sincronizar(true),
    instalar: async () => { instalar.prompt(); await instalar.userChoice; instalar = null; desenhar(true); },
    "ir-entrar": () => { semConta = false; localStorage.removeItem("trilha:sem-conta"); desenhar(); },
    "sem-conta": () => { semConta = true; localStorage.setItem("trilha:sem-conta", "1"); desenhar(); },
    alternar: () => { const v = $("[name=email]").value; criando = !criando; desenhar(); $("[name=email]").value = v; },
    google: () => Nuvem.google().catch((e) => mostrarErro($("form"), erroLogin(e))),
    esqueci: async () => { const m = $("[name=email]"); if (!m.reportValidity()) return; try { await Nuvem.senha(m.value.trim()); avisar("Se houver conta com esse e-mail, você vai receber um link"); } catch (e) { mostrarErro($("form"), erroLogin(e)); } },
    sair: async () => {
      const fim = async () => { const uid = usuario.uid; clearTimeout(espera); prova = null; guardarProva(); await Nuvem.sair(); Dados.esquecer(uid); };
      if (await sincronizar(true)) return fim();
      confirmar("Sair sem sincronizar?", "O que você fez desde a última sincronização será perdido.", fim, "Sair mesmo assim");
    },
    "excluir-conta": () => confirmarExclusao(),
  };
  function confirmarExclusao() {
    janela(`<h2>Excluir conta?</h2><p>Todos os seus dados serão apagados e não podem ser recuperados.</p>${usuario.google ? "<p>Você vai confirmar com o Google.</p>" : '<label class="campo">Sua senha<input type="password" name="senha" required autocomplete="current-password"></label>'}`, async (f) => {
      const uid = usuario.uid; clearTimeout(espera);
      try { await Nuvem.excluirConta(Dados.COLECOES, f.get("senha")); prova = null; localStorage.removeItem("trilha:prova:" + uid); Dados.esquecer(uid); avisar("Conta excluída"); } catch (e) { return erroLogin(e) || "Confirmação cancelada."; }
    }, { ok: "Excluir conta", mal: 1 });
  }
  const criarArea = (nome, ts) => Dados.por("areas", { nome: nome.trim(), topicos: ts.map((t) => ({ ...t, id: Dados.novoId() + Math.random().toString(36).slice(2, 6), nome: t.nome.slice(0, 160) })) });
  function marcarCaixas(e, f) { const d = e.closest("details"); $$("input[name=top]", d).forEach((c) => (c.checked = f(c))); contarCaixas(d); }
  function contarCaixas(d) { const c = $$("input[name=top]", d), n = c.filter((x) => x.checked).length; $(".q", d).textContent = n ? n + " de " + c.length : ""; contarQuestoes(); }
  function mostrarErro(f, t) { const p = $(".erro", f); p.textContent = t; p.hidden = !t; }

  const F = {
    async ler(f, d) {
      const arq = d.get("arq"), tipo = d.get("tipo") || f.dataset.tipo;
      let texto = String(d.get("texto") || "").trim(); guardado = texto;
      if (arq?.size) try { texto = await textoDoArquivo(arq); } catch (e) { console.warn("pdf", e); $("#lendo").textContent = ""; return e.name === "PasswordException" ? "Este PDF tem senha. Abra o arquivo, copie o texto e cole aqui." : "Não consegui abrir este arquivo. Confira se é um PDF ou cole o texto."; }
      $("#lendo").textContent = "";
      if (!texto) return "Escolha um arquivo ou cole o texto.";
      if (arq?.size && texto.replace(/\s/g, "").length < 400) return "Este PDF parece ser uma imagem escaneada, sem texto para ler. Procure outra versão ou cole o conteúdo.";
      const grade = !!f.dataset.grade, r = grade ? Grade.ler(texto) : Edital.ler(texto);
      if (grade && !r.disciplinas.length) return "Não encontrei as disciplinas. Cole o texto com o nome do semestre em uma linha e uma disciplina em cada linha abaixo.";
      if (!r.disciplinas.length) return "Não encontrei o conteúdo programático. Ele pode estar em outro anexo. Procure o arquivo certo no site da banca ou cole só essa parte.";
      const v = (n) => r.info.find((x) => x.rotulo === n)?.valor;
      leitura = { ...r, grade, tipo, cargo: null, nivel: "", data: r.prova, nome: (grade ? r.curso : tipo === "faculdade" ? r.disciplinas[0].nome : v("Órgão ou instituição") || "").slice(0, 80) };
      guardado = ""; desenhar();
    },
    "criar-edital"(f, d) {
      const l = leitura, op = Edital.opcoes(l.disciplinas), pede = f.elements.cargo;
      if (pede && l.cargo === null) return "Escolha o seu cargo.";
      const escolhidas = $$("details[data-i]:not([hidden]) [name=usar]:checked", f).map((c) => +c.value).map((i) => ({ nome: d.get("d" + i).trim() || d.get("nome").trim(), tops: Edital.deTexto(d.get("t" + i)) })).filter((x) => x.tops.length);
      if (!escolhidas.length) return "Marque pelo menos uma disciplina com tópicos.";
      const c = op.cargos[l.cargo] || (op.cargos.length === 1 ? op.cargos[0] : null), data = d.get("data") || null;
      const info = l.info.filter((x) => x.rotulo !== "Data da prova"); if (data) info.push({ rotulo: "Data da prova", valor: data.split("-").reverse().join("/") });
      const e = Dados.por("editais", { nome: d.get("nome").trim(), tipo: l.tipo, cargo: c ? c.cargo || c.bloco : "", grade: l.grade ? 1 : 0, data, info, t: Date.now() });
      const daGrade = l.grade && Grade.ligar(AREAS);
      escolhidas.forEach((x, ordem) => {
        const b = l.grade ? null : Edital.areaDe(x.nome), app = b && AREAS.find((a) => a.id === b), liga = daGrade || (app && Edital.ligador(app));
        Dados.por("areas", { nome: x.nome, edital: e.id, ordem, base: b, topicos: x.tops.map((t, i) => { const ref = liga?.(t), o = { id: Dados.novoId() + i.toString(36) + Math.random().toString(36).slice(2, 5), nome: t.nome, subs: t.subs }; if (ref) o.ref = ref; return o; }) });
      });
      leitura = null; ir("#/provas/edital/" + e.id); avisar(l.grade ? "Grade curricular criada" : plural(escolhidas.reduce((s, x) => s + x.tops.length, 0), "tópico criado", "tópicos criados"));
    },
    async meta(f, d) {
      const tops = d.getAll("top"), dias = d.getAll("dias").map(Number);
      if (!dias.length) return "Escolha pelo menos um dia da semana.";
      const antes = Dados.um("metas", f.dataset.id);
      const dados = { ...(antes || { criada: hoje() }), nome: d.get("nome").trim(), tipo: d.get("tipo"), data: d.get("data"), nivel: d.get("nivel"), dias, max: +d.get("max") || null, edital: f.dataset.edital || null };
      /* Sem tópicos escolhidos, o app sugere pelo objetivo. */
      if (!tops.length) {
        const nome = Sugestoes.assunto(dados.nome).slice(0, 60); if (!nome) return "Escolha um tópico ou diga no objetivo o que quer aprender.";
        const a = mesmaArea(nome) || (Sugestoes.pronta(nome) && mesmaArea(Sugestoes.pronta(nome).nome));
        if (a?.topicos.length) { sugestao = { origem: "app", nome: a.nome, titulo: a.nome, topicos: a.topicos.map((t) => ({ id: t.id, nivel: t.nivel, nome: t.nome, subs: t.subs.map((x) => x.nome) })), meta: dados }; return void ir("#/areas/sugestao"); }
        return void await abrirSugestao(nome[0].toUpperCase() + nome.slice(1), { meta: dados, ...(a ? { area: a.id } : {}) });
      }
      const m = Dados.por("metas", { ...dados, tops });
      if (!antes) escolhidos().filter((t) => tops.includes(t)).forEach((t) => marcar(t, { sel: 0 }));
      verAgenda = false; ir("#/plano/" + m.id);
    },
    sugestao(f, d) {
      const s = sugestao, quer = new Set(d.getAll("sug").map(Number)); if (!quer.size) return "Marque pelo menos um tópico.";
      const usar = s.topicos.filter((t, i) => s.meta || quer.has(i)), limpos = usar.map(({ nivel, nome, subs }) => ({ nivel, nome, subs })); let ids, area = s.area;
      if (s.origem === "app") ids = usar.map((t) => t.id);
      else if (area) {
        const ja = new Map(base().areas.find((a) => a.id === area).topicos.map((t) => [slug(t.nome), t.id]));
        ids = limpos.map((t) => ja.get(slug(t.nome)) || Dados.por("extras", { area, ...t }).id);
      } else { const a = criarArea(s.nome, limpos); area = a.id; ids = a.topicos.map((t) => t.id); }
      sugestao = null;
      if (!s.meta) { avisar(s.area ? "Tópicos adicionados" : "Área criada"); return void ir("#/areas/" + area); }
      const m = Dados.por("metas", { ...s.meta, tops: ids.filter((_, i) => quer.has(i)) }); verAgenda = false; ir("#/plano/" + m.id);
    },
    simulado(f, d) {
      const tops = d.getAll("top");
      if (!tops.length) return "Escolha pelo menos um tópico.";
      const n = quantas(d), mais = d.get("mais"); if (!(Number.isInteger(n) && n >= 1 && n <= 200)) return "Escreva uma quantidade de 1 a 200 questões.";
      const vai = () => comecar(tops, n, d.get("modo"), +d.get("tempo"), mais);
      if (!sortear(tops, 1, mais).ps.length) return "Esses tópicos ainda não têm questões. Crie as suas ou escolha outros.";
      if (prova) confirmar("Começar outro simulado?", "O que está em andamento será descartado.", () => { vai(); }, "Começar"); else vai();
    },
    async entrar(f, d) { try { await Nuvem.entrar(d.get("email").trim(), d.get("senha")); } catch (e) { return erroLogin(e); } },
    async criar(f, d) { try { await Nuvem.criar(d.get("email").trim(), d.get("senha")); } catch (e) { return erroLogin(e); } },
    no() { const m = mapaAtual(), a = Mapa.achar(m.raiz, mp.no); novoNo(a.no !== m.raiz); },
    nada() {},
  };

  document.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b && A[b.dataset.a]) A[b.dataset.a](b); });
  document.addEventListener("submit", async (e) => {
    const f = e.target, k = f.dataset.f; if (!k) return;
    e.preventDefault(); const b = $("button.pri", f); if (b) b.disabled = true;
    const er = await F[k](f, new FormData(f)); if (b) b.disabled = false; if (er !== undefined && $(".erro", f)) mostrarErro(f, er);
  });
  document.addEventListener("change", (e) => {
    const t = e.target, c = t.dataset.c;
    if (t.name === "top" && t.closest(".escolha")) contarCaixas(t.closest("details"));
    if (t.name === "n" || t.name === "nx" || t.name === "mais") { contarQuestoes(); if (t.value === "outra") $("[name=nx]").focus(); }
    if (c === "sub") { const id = t.dataset.id; t.checked ? Dados.por("subs", { id }) : Dados.tirar("subs", id); desenhar(true); }
    if (c === "ed-cargo") { const er = $(".erro", t.form); if (er) er.textContent = ""; leitura.cargo = t.value === "" ? null : +t.value; filtrarEdital(); }
    if (c === "ed-nivel") { leitura.nivel = t.value; filtrarEdital(); }
    if (c === "tema") mudarTema(t.value);
    if (c === "cor") t.closest(".visual").style.setProperty("--cor", t.value);
    if (c === "agora") { marcar(t.dataset.id, { sel: t.checked ? 1 : 0 }); desenhar(true); }
    if (c === "st") { marcar(t.dataset.id, { st: t.value }); desenhar(true); if (t.value === "dominado" && base().sit.get(t.dataset.id) === "focar") avisar("O simulado ainda mostra dificuldade neste tópico"); }
    if (t.id === "arq" && t.files[0]) t.files[0].text().then((x) => { Dados.importar(x); desenhar(true); avisar("Cópia recuperada"); }).catch(() => avisar("Este arquivo não é uma cópia da Trilha"));
    if (c === "r-top" || c === "r-pasta") salvarResumo(t);
    if (c === "m-pasta") { guardarEm({ c: "mapas", r: mapaAtual() }, t.value); desenhar(true); avisar(t.value ? "Mapa guardado na pasta" : "Mapa fora das pastas"); }
    if (c === "r-visual") { const r = Dados.um("resumos", t.form.dataset.id); if (r) { mudarVisual(r.id, Resumo.visual({ ...Resumo.visual(r.est), [t.name]: t.value })); $(".previa .folha").dataset[t.name] = t.value; } }
    if (c === "r-alcance") {
      const usar = () => { alcance = t.value; const r = Dados.um("resumos", t.dataset.id); if (r && alcance !== "este") mudarVisual(r.id, Resumo.visual(r.est)); };
      if (t.value !== "todos") { usar(); avisar(alcance === "este" ? "As próximas mudanças valem só neste resumo" : "Os próximos resumos vão começar assim"); }
      else { let sim = false; confirmar("Usar em todos os resumos?", "O visual de cada resumo será trocado por este, e os próximos também começam assim. Os textos não mudam.", () => { sim = true; usar(); avisar("Visual usado em todos os resumos"); }, "Usar em todos"); $("#janela").addEventListener("close", () => { if (!sim) $(`[data-c="r-alcance"][value="${alcance}"]`).checked = true; }, { once: true }); }
    }
    if (c === "r-tarefa") { const r = Dados.um("resumos", t.closest(".texto").dataset.id); if (r) Dados.por("resumos", { ...r, txt: Resumo.marcarTarefa(r.txt, +t.dataset.linha, t.checked) }); }
  });
  document.addEventListener("input", (e) => {
    if (e.target.dataset.c === "r-titulo") salvarResumo(e.target);
    if (e.target.id === "no-txt") { mudarMapa((r, { no }) => (no.t = e.target.value)); pintarMapa(); }
  });
  function salvarResumo(el) { const r = Dados.um("resumos", el.closest("form").dataset.id); if (r) Dados.por("resumos", { ...r, [el.dataset.c.slice(2)]: el.value }); }

  /* ---------- navegação ---------- */
  /* Seta de voltar: cada passo do histórico guarda a sua tela, para pular abas e filtros da mesma tela. */
  const lerPassos = () => { try { return JSON.parse(sessionStorage.getItem("trilha:passos")) || []; } catch { return []; } };
  let passos = lerPassos(), aqui = 0;
  const caminho = () => location.hash.replace(/^#\/?/, "").split("?")[0].replace(/^$/, "inicio").replace(/^caderno\/(?:resumos|mapas)$/, "caderno").replace(/^provas(?:\/(?:concurso|vestibular|faculdade))?$/, "plano");
  function anotarPasso() {
    if (Number.isInteger(history.state?.passo) && passos.length) aqui = history.state.passo;
    else { aqui = passos.length ? aqui + 1 : 0; passos.length = aqui; history.replaceState({ passo: aqui }, ""); }
    passos[aqui] = caminho();
    try { sessionStorage.setItem("trilha:passos", JSON.stringify(passos)); } catch { /* sem espaço: a seta leva ao início */ }
  }
  /* Telas que já acabaram ou foram excluídas não valem como volta. */
  function valeVoltar(c) {
    if (!c) return false;
    const [t, a, b] = c.split("/").map(decodeURIComponent), [x, y] = passos[aqui].split("/");
    if (c === "areas/sugestao" || (t === "simulados" && a === "fazer" && !prova)) return false;
    if (c === "plano/novo") return !(x === "plano" && y);
    if (c === "provas/ler") return !(x === "provas" && y === "edital");
    if (t === "areas" && a) return base().areas.some((k) => k.id === a);
    if (t === "caderno" && b) return !!Dados.um({ pasta: "pastas", resumo: "resumos", mapa: "mapas" }[a], b);
    if (t === "plano" && a) return !!Dados.um("metas", a);
    if (t === "provas" && a === "edital") return !!Dados.um("editais", b);
    return true;
  }
  function passoAntes() { for (let i = aqui - 1; i >= 0; i--) if (passos[i] !== passos[aqui] && valeVoltar(passos[i])) return i; return -1; }
  function ir(h) { if (location.hash === h) desenhar(); else location.hash = h; }
  let carregando = Nuvem.pronta;
  function desenhar(ficar) {
    const app = $("#app"); if (!ficar) alcance = "este";
    if (carregando) { app.innerHTML = '<main><p class="fraco" role="status">Abrindo seus estudos…</p></main>'; return; }
    if (Nuvem.pronta && !usuario && !semConta) { app.innerHTML = telaEntrada(); return; }
    const [cam, qs] = location.hash.replace(/^#\/?/, "").split("?"), [tela, id, sub] = cam.split("/").map(decodeURIComponent), q = new URLSearchParams(qs);
    const nome = T[tela] ? tela : "inicio", rol = scrollY;
    const abertos = ficar ? $$("main details[open]").map((d) => d.closest("li")?.id || d.dataset.area).filter(Boolean) : [];
    const foco = ficar && document.activeElement?.dataset?.c ? [document.activeElement.dataset.c, document.activeElement.dataset.id, document.activeElement.getBoundingClientRect().top] : null;
    const html = T[nome](id, q, sub);
    app.innerHTML = `<div class="casca"><nav class="menu" aria-label="Principal"><div class="marca"><img src="icones/icone.svg" alt=""> Trilha</div><button class="tema" data-a="tema"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/></svg><span>${rotuloTema()}</span></button><div class="itens">${MENU.map(([k, r]) => `<a class="it ${k === "conta" ? "conta" : ""}" href="#/${k}" ${k === (nome === "provas" ? "plano" : nome) ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>${r}</a>`).join("")}</div></nav><main tabindex="-1">${passoAntes() >= 0 || nome !== "inicio" ? `<button class="voltar" data-a="voltar" aria-label="Voltar à tela anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5.500L4.500 12l6.500 6.500"/></svg><span>Voltar</span></button>` : ""}${html}</main></div>`;
    document.title = ($("h1")?.textContent || $('[data-c="r-titulo"]')?.value || "Início") + " | Trilha de Estudos";
    if (ficar) { $$("main details").forEach((d) => { if (abertos.includes(d.closest("li")?.id || d.dataset.area)) d.open = true; }); scrollTo(0, rol); if (foco) { const x = $$(`[data-c="${foco[0]}"]`).find((x) => x.dataset.id === foco[1]); if (x) { x.focus({ preventScroll: true }); scrollBy(0, x.getBoundingClientRect().top - foco[2]); } } }
    else { scrollTo(0, 0); $("main").focus({ preventScroll: true }); if (q.get("t")) document.getElementById("t-" + q.get("t"))?.scrollIntoView({ block: "center" }); }
    if ($("#r-txt")) { const id = $("#r-txt").dataset.id; Folha.ligar($("#r-txt"), Dados.um("resumos", id).txt, (txt) => { const r = Dados.um("resumos", id); if (r && r.txt !== txt) Dados.por("resumos", { ...r, txt }); }); }
    contarQuestoes();
    if ($("#quadro")) { ligarQuadro(); pintarMapa(!ficar); }
    clearInterval(relogio);
    if ($("#relogio")) {
      const bate = () => { const s = Math.max(0, Math.round((prova.fim - Date.now()) / 1000)), e = $("#relogio"); if (e) e.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); if (!s) { clearInterval(relogio); if ($("#janela").open) $("#janela").close(); avisar("Tempo esgotado"); corrigir(); } };
      relogio = setInterval(bate, 1000); bate();
    }
  }

  Dados.quandoMudar(() => { cache = null; agendar(); });
  Dados.quandoEncher(() => avisar("Este aparelho está sem espaço para salvar"));
  Dados.abrir("local"); prova = lerProva();
  addEventListener("hashchange", () => { anotarPasso(); if ($("#janela").open) $("#janela").close(); if (!location.hash.startsWith("#/provas/ler")) leitura = null; if (location.hash !== "#/areas/sugestao") sugestao = null; desenhar(); });
  addEventListener("online", () => sincronizar(true));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sincronizar(true); else if (Dados.sujas.size) sincronizar(); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => mudarTema(temaSalvo()));
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); instalar = e; if (location.hash === "#/conta") desenhar(true); });
  document.fonts?.load(Mapa.FONTE).then(() => pintarMapa()).catch(() => {});
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    /* Versão nova: recarrega sozinho, menos no meio de um texto ou formulário. */
    const sw = navigator.serviceWorker; let nova = false, tinha = !!sw.controller;
    const recarregar = () => { if (nova && !$("#janela").open && !$("#r-txt") && !$("main form") && !leitura && !sugestao) location.reload(); };
    sw.addEventListener("controllerchange", () => { if (tinha) { nova = true; recarregar(); } tinha = true; });
    addEventListener("hashchange", recarregar);
    sw.register("sw.js", { updateViaCache: "none" }).then((r) => {
      const ver = () => r.update().catch(() => {});
      document.addEventListener("visibilitychange", () => { if (!document.hidden) { recarregar(); ver(); } }); setInterval(ver, 30 * 6e4);
    }).catch(() => {});
  }
  if (Nuvem.pronta) {
    Nuvem.observar(async (u) => {
      usuario = u; carregando = false; cache = null;
      Dados.abrir(u ? u.uid : "local");
      if (u) Dados.adotarLocal();
      prova = lerProva(); desenhar();
      if (u) await sincronizar(true);
    });
  }
  if (!Number.isInteger(history.state?.passo)) passos = [];
  anotarPasso(); desenhar();
})();
