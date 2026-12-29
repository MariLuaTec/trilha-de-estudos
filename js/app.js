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
  function areas() {
    const extras = Dados.todos("extras");
    return [
      ...AREAS.map((a) => ({ ...a, topicos: [...a.topicos, ...extras.filter((e) => e.area === a.id).map((e) => ({ id: e.id, nome: e.nome, desc: "Tópico seu", meu: 1 }))] })),
      ...Dados.todos("areas").sort((a, b) => a.nome.localeCompare(b.nome)).map((a) => ({
        id: a.id, cod: a.nome.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase() || "ME", nome: a.nome, cor: "#3F5B7A", minha: 1, links: [],
        topicos: [...a.topicos.map((t) => ({ ...t, desc: "" })), ...extras.filter((e) => e.area === a.id).map((e) => ({ id: e.id, nome: e.nome, desc: "", meu: 1 }))],
      })),
    ];
  }
  let cache = null;
  function base() {
    if (cache) return cache;
    const as = areas(), tops = new Map();
    for (const a of as) for (const t of a.topicos) tops.set(t.id, { ...t, area: a });
    const pergs = [...PERGUNTAS, ...Dados.todos("perguntas")].filter((p) => tops.has(p.top));
    const porTop = new Map();
    for (const p of pergs) { if (!porTop.has(p.top)) porTop.set(p.top, []); porTop.get(p.top).push(p); }
    const des = new Map(), sit = new Map();
    for (const id of tops.keys()) {
      const d = Plano.desempenho((porTop.get(id) || []).map((p) => Dados.um("respostas", p.id)).filter(Boolean));
      des.set(id, d); sit.set(id, Plano.situacao(Dados.um("topicos", id)?.st, d));
    }
    return (cache = { areas: as, tops, pergs, porTop, des, sit });
  }
  const escolhidos = () => Dados.todos("topicos").filter((t) => t.sel && base().tops.has(t.id)).map((t) => t.id);
  const marcar = (id, m) => Dados.por("topicos", { ...(Dados.um("topicos", id) || {}), id, ...m });
  const contagem = (a) => a.topicos.filter((t) => base().sit.get(t.id) === "dominado").length;

  /* ---------- pedaços de tela ---------- */
  const I = {
    inicio: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', areas: '<circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.500 18H12a3 3 0 0 0 3-3V9a3 3 0 0 1 1.500-2.600"/>',
    provas: '<path d="M6 3h9l4 4v14H6zM9 12l2 2 4-4"/>', simulados: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    plano: '<path d="M4 6h16v15H4zM4 10h16M8 3v4M16 3v4"/>', caderno: '<path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 3v18M12 8h4M12 12h4"/>', conta: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  };
  const MENU = [["inicio", "Início"], ["areas", "Áreas"], ["provas", "Provas"], ["simulados", "Simulados"], ["plano", "Plano"], ["caderno", "Caderno"], ["conta", "Conta"]];
  const cod = (a) => `<span class="cod" style="--cor:${a.cor}" aria-hidden="true">${esc(a.cod)}</span>`;
  const via = (a) => `<div class="via" style="--cor:${a.cor}" aria-hidden="true">${a.topicos.slice(0, 16).map((t) => `<span class="pt ${base().sit.get(t.id)}"></span>`).join("")}</div>`;
  const et = (s) => `<span class="et ${s}">${SIT[s]}</span>`;
  const links = (ls) => `<ul class="links">${ls.map(([n, u, d]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a><small>${esc(d)}</small></li>`).join("")}</ul>`;
  const cartaoArea = (a) => { const n = contagem(a), f = a.topicos.length - n; return `<a class="cartao area" href="#/areas/${esc(a.id)}"><div class="lado">${cod(a)}<h2>${esc(a.nome)}</h2></div>${via(a)}<p class="fraco">${f ? "Faltam " + f + " de " + a.topicos.length + " tópicos" : "Todos os tópicos dominados"}</p></a>`; };
  const topicoLinha = (id) => { const t = base().tops.get(id); return t ? `${cod(t.area)} <span class="nome">${esc(t.nome)}</span>` : ""; };

  function escolha(marcados, abrir = []) {
    const m = new Set(marcados);
    return `<div class="escolha">${base().areas.map((a) => {
      const n = a.topicos.filter((t) => m.has(t.id)).length;
      return `<details data-area="${esc(a.id)}" ${abrir.includes(a.id) ? "open" : ""}><summary>${cod(a)} ${esc(a.nome)} <span class="q num">${n ? n + " de " + a.topicos.length : ""}</span></summary><div class="ops">
      <div class="lado"><button type="button" class="bt leve" data-a="esc-todos">Todos</button><button type="button" class="bt leve" data-a="esc-faltam">Só os que faltam</button><button type="button" class="bt leve" data-a="esc-nenhum">Nenhum</button></div>
      ${a.topicos.map((t) => `<label class="marcar"><input type="checkbox" name="top" value="${esc(t.id)}" data-sit="${base().sit.get(t.id)}" ${m.has(t.id) ? "checked" : ""}> ${esc(t.nome)}</label>`).join("")}</div></details>`;
    }).join("")}</div>`;
  }

  /* ---------- telas ---------- */
  const T = {};
  const planoDe = (meta) => Plano.planejar({ ...meta, tops: meta.tops.filter((t) => base().tops.has(t)) }, {
    hoje: hoje(), area: (id) => base().tops.get(id).area.id, sit: (id) => base().sit.get(id),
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
    ${focar.length ? `<section class="sec"><h2>Onde focar mais</h2><div class="cartao"><div>${focar.slice(0, 6).map((id) => `<div class="bloco">${topicoLinha(id)}<span class="fraco num">${b.des.get(id).ok} de ${b.des.get(id).n} certas</span></div>`).join("")}</div><div><a class="bt" href="#/simulados?focar=1">Praticar estes tópicos</a></div></div></section>` : ""}
    <section class="sec"><div class="lado entre"><h2>${mexidas.length ? "Suas áreas" : "Escolha por onde começar"}</h2><a href="#/areas">Todas as áreas</a></div><div class="grade">${(mexidas.length ? mexidas : b.areas).slice(0, 6).map(cartaoArea).join("")}</div></section>`;
  };

  T.areas = (id, q) => {
    if (id) return telaArea(id, q);
    return `<div class="topo"><h1>Áreas de estudo</h1><p class="fraco">Escolha uma área para ver tudo o que falta estudar e onde aprender de graça.</p></div>
    <div class="grade">${base().areas.map(cartaoArea).join("")}</div>
    <div class="lado"><button class="bt" data-a="nova-area">Criar uma área minha</button></div>`;
  };
  function telaArea(id, q) {
    const b = base(), a = b.areas.find((x) => x.id === id);
    if (!a) return naoAchei("Essa área não existe mais.", "#/areas", "Ver as áreas");
    const so = q.get("so") || "todos", aberto = q.get("t");
    const lista = a.topicos.filter((t) => { const s = b.sit.get(t.id); return so === "faltam" ? s !== "dominado" : so === "dominado" ? s === "dominado" : true; });
    const sel = new Set(escolhidos()), n = contagem(a);
    return `<div class="topo"><a href="#/areas">Áreas</a><div class="lado">${cod(a)}<h1>${esc(a.nome)}</h1></div><p class="fraco">${n === a.topicos.length && n ? "Você domina todos os tópicos." : `Você domina ${n} de ${a.topicos.length} tópicos. Faltam ${a.topicos.length - n}.`}</p></div>
    ${a.links.length ? `<section class="cartao"><h2>Plataformas para estudar</h2>${links(a.links)}</section>` : ""}
    <section class="sec"><div class="lado entre"><h2>Tópicos</h2><div class="abas">${[["todos", "Todos"], ["faltam", "Faltam"], ["dominado", "Dominados"]].map(([k, r]) => `<a class="bt ${so === k ? "pri" : ""}" ${so === k ? 'aria-current="true"' : ""} href="#/areas/${esc(id)}?so=${k}">${r}</a>`).join("")}</div></div>
    ${lista.length ? `<div class="lado"><button class="bt leve" data-a="sel-todos" data-area="${esc(id)}">Escolher todos os que faltam</button></div><ul class="linha" style="--cor:${a.cor}">${lista.map((t) => {
      const s = b.sit.get(t.id), d = b.des.get(t.id), st = Dados.um("topicos", t.id)?.st || "falta", nq = (b.porTop.get(t.id) || []).length, busca = encodeURIComponent(a.nome + " " + t.nome);
      const notas = Dados.todos("resumos").filter((r) => r.top === t.id);
      return `<li id="t-${esc(t.id)}"><span class="pt ${s}" aria-hidden="true"></span><div class="cab"><div class="nome"><h3>${esc(t.nome)}</h3>${t.desc ? `<p class="fraco pq">${esc(t.desc)}</p>` : ""}</div>${s === "falta" ? "" : et(s)}
        <label class="agora"><input type="checkbox" data-c="agora" data-id="${esc(t.id)}" ${sel.has(t.id) ? "checked" : ""}> Estudar agora</label>
        <select data-c="st" data-id="${esc(t.id)}" aria-label="Situação de ${esc(t.nome)}">${[["falta", "Falta estudar"], ["estudando", "Estudando"], ["dominado", "Já sei"]].map(([k, r]) => `<option value="${k}" ${st === k ? "selected" : ""}>${r}</option>`).join("")}</select></div>
        <details ${aberto === t.id ? "open" : ""}><summary>Onde estudar</summary><div class="sec">${links([["Videoaulas no YouTube", "https://www.youtube.com/results?search_query=" + busca + "%20aula", "Busca por este tópico"], ["Wikipédia", "https://pt.wikipedia.org/w/index.php?search=" + encodeURIComponent(t.nome.replace(/:.*/, "")), "Leitura de apoio"], ...a.links.slice(0, 2)])}
        <p class="fraco">${d.n ? `Você acertou ${d.ok} de ${d.n} questões deste tópico.` : nq ? `Há ${plural(nq, "questão", "questões")} para praticar.` : "Ainda não há questões deste tópico. Você pode criar as suas."}</p>
        <div class="lado">${nq ? `<button class="bt" data-a="praticar" data-id="${esc(t.id)}">Praticar</button>` : ""}<button class="bt" data-a="nova-perg" data-id="${esc(t.id)}">Criar questões</button><button class="bt" data-a="novo-resumo" data-id="${esc(t.id)}">Escrever resumo</button>${t.meu ? `<button class="bt mal" data-a="tirar-top" data-id="${esc(t.id)}">Remover tópico</button>` : ""}</div>
        ${notas.length ? `<p>Resumos: ${notas.map((r) => `<a href="#/caderno/resumo/${esc(r.id)}">${esc(r.titulo || "Sem título")}</a>`).join(", ")}</p>` : ""}</div></details></li>`;
    }).join("")}</ul>` : `<div class="vazio"><p>${so === "faltam" ? "Nada falta por aqui." : "Nenhum tópico dominado ainda. Acerte 80% das questões de um tópico, com pelo menos 3 respondidas, e ele aparece aqui."}</p></div>`}
    <div class="lado"><button class="bt" data-a="novo-top" data-area="${esc(id)}">Adicionar tópico</button><button class="bt" data-a="mapa-area" data-area="${esc(id)}">Criar mapa mental desta área</button>${a.minha ? `<button class="bt mal" data-a="tirar-area" data-area="${esc(id)}">Remover área</button>` : ""}</div></section>
    ${sel.size ? `<div class="fixa"><b>${plural(sel.size, "tópico escolhido", "tópicos escolhidos")}</b><div class="lado"><button class="bt leve" data-a="limpar-sel">Limpar</button><a class="bt" href="#/simulados?sel=1">Fazer simulado</a><a class="bt pri" href="#/plano/novo?sel=1">Montar plano</a></div></div>` : ""}`;
  }
  const naoAchei = (t, h, r) => `<div class="vazio"><h1>${t}</h1><a class="bt" href="${h}">${r}</a></div>`;

  T.provas = (tipo = "concurso") => {
    const tr = TRILHAS[tipo] || TRILHAS.concurso; if (!TRILHAS[tipo]) tipo = "concurso";
    const ms = Dados.todos("metas").filter((m) => m.tipo === tipo).sort((a, b) => a.data.localeCompare(b.data));
    const as = tr.areas.map((id) => base().areas.find((a) => a.id === id));
    return `<div class="topo"><h1>Provas</h1><p class="fraco">${tr.desc}</p></div>
    <div class="abas">${Object.entries(TRILHAS).map(([k, t]) => `<a class="bt ${k === tipo ? "pri" : ""}" ${k === tipo ? 'aria-current="true"' : ""} href="#/provas/${k}">${t.nome}</a>`).join("")}</div>
    <section class="sec"><h2>Minhas provas</h2>${ms.length ? `<div class="grade">${ms.map(cartaoMeta).join("")}</div>` : `<p class="fraco">Nenhuma prova cadastrada aqui.</p>`}
    <div class="lado"><a class="bt pri" href="#/plano/novo?tipo=${tipo}">Cadastrar prova e montar plano</a><button class="bt" data-a="colar" data-tipo="${tipo}">Colar ${tr.cola}</button></div></section>
    ${as.length ? `<section class="sec"><div class="lado entre"><h2>Disciplinas mais comuns</h2><a href="#/simulados?tipo=${tipo}">Simulado com todas</a></div><div class="grade">${as.map(cartaoArea).join("")}</div>${tipo === "concurso" ? '<p class="fraco">Cada concurso tem seu edital. Confira nele as disciplinas e os conteúdos cobrados.</p>' : ""}</section>` : ""}
    <section class="cartao"><h2>Provas anteriores e cursos</h2>${links(tr.links)}</section>`;
  };
  function cartaoMeta(m) {
    const tops = m.tops.filter((t) => base().tops.has(t)), ok = tops.filter((t) => base().sit.get(t) === "dominado").length;
    const falta = Math.round((Plano.deIso(m.data) - Plano.deIso(hoje())) / 864e5);
    return `<a class="cartao area" href="#/plano/${esc(m.id)}"><h2>${esc(m.nome)}</h2><div class="barra"><i style="width:${tops.length ? (100 * ok) / tops.length : 0}%"></i></div><p class="fraco">${ok} de ${tops.length} tópicos dominados. ${falta > 0 ? (falta === 1 ? "Falta 1 dia." : `Faltam ${falta} dias.`) : "Prazo encerrado."}</p></a>`;
  }

  /* ---------- plano ---------- */
  T.plano = (id, q) => {
    if (id === "novo") return formMeta(null, q);
    if (id) { const m = Dados.um("metas", id); return !m ? naoAchei("Esse plano não existe mais.", "#/plano", "Ver meus planos") : q.get("editar") ? formMeta(m, q) : telaMeta(m); }
    const ms = Dados.todos("metas").sort((a, b) => a.data.localeCompare(b.data));
    return `<div class="topo"><h1>Plano de estudo</h1><p class="fraco">Cada objetivo vira uma agenda com o tempo de estudo de cada dia.</p></div>
    ${ms.length ? `<div class="grade">${ms.map(cartaoMeta).join("")}</div><div><a class="bt pri" href="#/plano/novo">Novo objetivo</a></div>` : `<div class="vazio"><h2>Qual é o seu objetivo?</h2><p>Pode ser aprender um assunto, passar em um concurso ou ir bem em uma prova da faculdade.</p><a class="bt pri" href="#/plano/novo">Criar objetivo</a></div>`}`;
  };
  function formMeta(m, q) {
    const tipo = m?.tipo || (TRILHAS[q.get("tipo")] ? q.get("tipo") : "livre"), tr = TRILHAS[tipo];
    let tops = m?.tops || [], abrir = [];
    if (!m && q.get("sel")) tops = escolhidos();
    else if (!m && q.get("area")) { const a = base().areas.find((x) => x.id === q.get("area")); tops = a ? a.topicos.map((t) => t.id) : []; }
    else if (!m && tr) tops = base().areas.filter((a) => tr.areas.includes(a.id)).flatMap((a) => a.topicos).filter((t) => base().sit.get(t.id) !== "dominado").map((t) => t.id);
    if (!tr) abrir = [...new Set(tops.map((t) => base().tops.get(t)?.area.id))];
    const dias = m?.dias || [1, 2, 3, 4, 5], nivel = m?.nivel || "basico";
    return `<div class="topo"><a href="#/plano">Plano</a><h1>${m ? "Editar objetivo" : "Novo objetivo"}</h1></div>
    <form data-f="meta" data-id="${esc(m?.id || "")}" class="cartao">
      <fieldset><legend>Tipo</legend><div class="pilulas">${[["livre", "Aprender um assunto"], ...Object.entries(TRILHAS).map(([k, t]) => [k, t.nome])].map(([k, r]) => `<label><input type="radio" name="tipo" value="${k}" ${tipo === k ? "checked" : ""}><span>${r}</span></label>`).join("")}</div></fieldset>
      <div class="dois"><label class="campo">Qual é o objetivo?<input name="nome" required maxlength="80" value="${esc(m?.nome || "")}" placeholder="Ex.: Entender arte moderna"></label>
      <label class="campo">Até quando?<input type="date" name="data" required min="${Plano.somar(hoje(), 1)}" value="${esc(m?.data || Plano.somar(hoje(), 60))}"></label></div>
      <fieldset><legend>Quanto você já sabe?</legend><div class="pilulas">${[["zero", "Começo do zero"], ["basico", "Sei o básico"], ["revisao", "Só revisar"]].map(([k, r]) => `<label><input type="radio" name="nivel" value="${k}" ${nivel === k ? "checked" : ""}><span>${r}</span></label>`).join("")}</div></fieldset>
      <fieldset><legend>Em quais dias você estuda?</legend><div class="pilulas">${DIAS.map((d, i) => `<label><input type="checkbox" name="dias" value="${i}" ${dias.includes(i) ? "checked" : ""}><span>${d}</span></label>`).join("")}</div></fieldset>
      <label class="campo" style="max-width:340px">Máximo de minutos por dia<input type="number" name="max" min="15" max="720" step="5" value="${m?.max || ""}" placeholder="Sem limite"><small>Deixe vazio para o app dizer quanto é preciso.</small></label>
      <fieldset><legend>O que precisa estudar?</legend>${escolha(tops, abrir)}</fieldset>
      <p class="erro" role="alert" hidden></p>
      <div class="lado"><button class="bt pri">${m ? "Salvar mudanças" : "Calcular meu plano"}</button><a class="bt leve" href="#/plano${m ? "/" + esc(m.id) : ""}">Cancelar</a></div></form>`;
  }
  let verAgenda = false;
  function telaMeta(m) {
    const p = planoDe(m), venceu = m.data <= hoje();
    const grupos = verAgenda ? p.agenda : p.agenda.slice(0, 7);
    const areasUsadas = base().areas.map((a) => ({ a, t: a.topicos.filter((t) => m.tops.includes(t.id)) })).filter((x) => x.t.length);
    return `<div class="topo"><a href="#/plano">Plano</a><h1>${esc(m.nome)}</h1><p class="fraco">Prazo: ${dataBr(m.data)}</p></div>
    ${venceu ? `<div class="faixa"><p>O prazo deste objetivo já passou.</p><a class="bt" href="#/plano/${esc(m.id)}?editar=1">Mudar o prazo</a></div>` : p.nec === null ? `<div class="faixa"><p>Não há nenhum dia de estudo antes do prazo.</p><a class="bt" href="#/plano/${esc(m.id)}?editar=1">Mudar dias ou prazo</a></div>` : `
    <section class="cartao"><div class="dados"><div><span class="grande num">${tempo(p.porDia)}</span><span class="fraco">por dia de estudo</span></div><div><span class="grande num">${p.nDias}</span><span class="fraco">${p.nDias === 1 ? "dia de estudo" : "dias de estudo"} até o prazo</span></div><div><span class="grande num">${Math.round(p.total / 60)} h</span><span class="fraco">de estudo ao todo, com revisão</span></div></div>
    <p class="fraco pq">Conta estimada: ${String(Plano.HORAS[m.nivel]).replace(".", ",")} h por tópico, mais 15% para revisão. Ela muda conforme seus simulados e o que você já estudou.</p></section>
    ${p.cabe ? "" : `<div class="faixa"><p><b>O tempo não basta.</b> ${m.max ? `Seriam necessários ${tempo(p.nec)} por dia, e seu limite é ${tempo(m.max)}. No seu ritmo, você terminaria em ${dataBr(p.termina)}.` : `Seriam necessários ${tempo(p.nec)} por dia. Com 2 horas por dia, você terminaria em ${dataBr(p.termina)}.`} Aumente o prazo ou escolha menos tópicos.</p><a class="bt" href="#/plano/${esc(m.id)}?editar=1">Ajustar</a></div>`}
    <section class="cartao"><h2>Hoje</h2>${blocosHoje(m, p)}</section>
    <section class="cartao"><h2>Próximos dias</h2><div>${grupos.filter((d) => d.dia !== hoje()).map((d) => `<div class="dia"><b>${dataBr(d.dia, { weekday: "short", day: "numeric", month: "short" })}</b><ul>${d.blocos.map((x) => `<li><span>${x.rev ? "Revisão e simulado" : esc(base().tops.get(x.id).nome)}</span><span class="fraco num">${tempo(x.min)}</span></li>`).join("")}</ul></div>`).join("") || '<p class="fraco">Nenhum outro dia antes do prazo.</p>'}</div>${p.agenda.length > 7 ? `<div><button class="bt" data-a="ver-agenda">${verAgenda ? "Mostrar menos" : "Ver a agenda toda"}</button></div>` : ""}</section>`}
    <section class="cartao"><h2>Tópicos deste objetivo</h2>${areasUsadas.map(({ a, t }) => `<details><summary>${cod(a)} ${esc(a.nome)}: ${t.filter((x) => base().sit.get(x.id) === "dominado").length} de ${t.length}</summary><div>${t.map((x) => `<div class="bloco"><span class="nome">${esc(x.nome)}</span>${et(base().sit.get(x.id))}</div>`).join("")}</div></details>`).join("")}</section>
    <div class="lado"><a class="bt" href="#/simulados?meta=${esc(m.id)}">Fazer simulado</a><a class="bt" href="#/plano/${esc(m.id)}?editar=1">Editar</a><button class="bt mal" data-a="tirar-meta" data-id="${esc(m.id)}">Excluir</button></div>`;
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
    else if (TRILHAS[q.get("tipo")]) tops = base().areas.filter((a) => TRILHAS[q.get("tipo")].areas.includes(a.id)).flatMap((a) => a.topicos.map((t) => t.id));
    if (tops.length && tops.length < 20) abrir = [...new Set(tops.map((t) => base().tops.get(t)?.area.id))];
    const hist = Dados.todos("simulados").sort((a, b) => b.t - a.t);
    return `<div class="topo"><h1>Simulados</h1><p class="fraco">Escolha os tópicos. No fim, o app mostra o que você já domina e onde precisa focar.</p></div>
    ${prova ? `<div class="faixa"><p>Você tem um simulado em andamento.</p><div class="lado"><a class="bt pri" href="#/simulados/fazer">Continuar</a><button class="bt" data-a="descartar">Descartar</button></div></div>` : ""}
    <form data-f="simulado" class="cartao"><fieldset><legend>Tópicos</legend>${escolha(tops, abrir)}</fieldset>
      <fieldset><legend>Quantas questões?</legend><div class="pilulas">${[10, 20, 40, 90].map((n, i) => `<label><input type="radio" name="n" value="${n}" ${i ? "" : "checked"}><span>${n}</span></label>`).join("")}</div></fieldset>
      <div class="dois"><label class="campo">Correção<select name="modo"><option value="fim">Só no fim, como na prova</option><option value="hora">A cada questão</option></select></label>
      <label class="campo">Tempo<select name="tempo"><option value="0">Sem limite</option><option value="2">2 minutos por questão</option><option value="3">3 minutos por questão</option></select></label></div>
      <p class="erro" role="alert" hidden></p><div class="lado"><button class="bt pri">Começar simulado</button><button type="button" class="bt" data-a="nova-perg" data-id="">Criar minhas questões</button></div></form>
    ${hist.length ? `<section class="cartao"><h2>Resultados anteriores</h2><div>${hist.slice(0, 20).map((s) => `<div class="bloco"><span class="tempo num">${Math.round((100 * s.ok) / s.tot)}%</span><a class="nome" href="#/simulados/${esc(s.id)}">${s.ok} de ${s.tot} certas</a><span class="fraco">${new Date(s.t).toLocaleDateString("pt-BR")}</span></div>`).join("")}</div></section>` : ""}`;
  };
  function sortear(tops, n) {
    /* Reveza os tópicos e começa pelas questões nunca feitas e pelas erradas. */
    const peso = (p) => { const r = Dados.um("respostas", p.id); return !r ? 0 : r.ok ? 2 : 1; };
    const filas = embaralhar(tops).map((t) => embaralhar(base().porTop.get(t) || []).sort((a, b) => peso(a) - peso(b))).filter((f) => f.length);
    const r = [];
    while (r.length < n && filas.some((f) => f.length)) for (const f of filas) if (f.length && r.length < n) r.push(f.shift());
    return r;
  }
  function comecar(tops, n, modo, min) {
    const ps = sortear(tops, n);
    if (!ps.length) return false;
    prova = { i: 0, modo, fim: min ? Date.now() + min * ps.length * 6e4 : 0, qs: ps.map((p) => ({ id: p.id, ordem: embaralhar(p.ops.map((_, i) => i)), r: null })) };
    guardarProva(); ir("#/simulados/fazer");
    return true;
  }
  const perg = (id) => base().pergs.find((p) => p.id === id);
  function telaQuestao() {
    const q = prova.qs[prova.i], p = perg(q.id), n = prova.qs.length, vis = prova.modo === "hora" && q.r !== null, resp = prova.qs.filter((x) => x.r !== null).length;
    if (!p) { prova.qs.splice(prova.i, 1); prova.i = Math.max(0, Math.min(prova.i, prova.qs.length - 1)); if (!prova.qs.length) prova = null; guardarProva(); return prova ? telaQuestao() : naoAchei("As questões deste simulado foram apagadas.", "#/simulados", "Montar outro"); }
    const t = base().tops.get(p.top);
    return `<div class="lado entre"><h1 class="num" style="font-size:1.3rem">Questão ${prova.i + 1} de ${n}</h1>${prova.fim ? '<b class="num" id="relogio" role="timer"></b>' : ""}</div>
    <div class="barra"><i style="width:${(100 * resp) / n}%"></i></div>
    <section class="sec"><div class="lado">${cod(t.area)}<span class="fraco">${esc(t.nome)}</span></div><p class="enun">${esc(p.q)}</p>
    <div class="alts" role="radiogroup" aria-label="Alternativas">${q.ordem.map((o, i) => `<button class="alt ${vis ? (o === 0 ? "certa" : o === q.r ? "errada" : "") : ""}" role="radio" aria-checked="${q.r === o}" data-a="responder" data-o="${o}" ${vis ? "disabled" : ""}><b>${"ABCDE"[i]}</b><span>${esc(p.ops[o])}</span></button>`).join("")}</div>
    ${vis ? `<div class="cartao" role="status"><p><b>${q.r === 0 ? "Certa." : "Errada. A resposta é: " + esc(p.ops[0]) + "."}</b> ${esc(p.exp)}</p></div>` : ""}</section>
    <div class="lado entre"><button class="bt" data-a="q-ir" data-i="${prova.i - 1}" ${prova.i ? "" : "disabled"}>Anterior</button>${prova.i < n - 1 ? `<button class="bt pri" data-a="q-ir" data-i="${prova.i + 1}">Próxima</button>` : `<button class="bt pri" data-a="terminar">Terminar simulado</button>`}</div>
    <div class="nums">${prova.qs.map((x, i) => `<button class="num ${x.r !== null ? "r" : ""}" ${i === prova.i ? 'aria-current="true"' : ""} data-a="q-ir" data-i="${i}" aria-label="Questão ${i + 1}${x.r !== null ? ", respondida" : ""}">${i + 1}</button>`).join("")}</div>
    ${prova.i < n - 1 ? '<div><button class="bt leve" data-a="terminar">Terminar agora</button></div>' : ""}`;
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
    return `<div class="topo"><a href="#/simulados">Simulados</a><h1>Resultado</h1></div>
    <section class="cartao"><div class="dados"><div><span class="grande num">${Math.round((100 * s.ok) / s.tot)}%</span><span class="fraco">${s.ok} de ${s.tot} certas${branco ? `, ${branco} em branco` : ""}</span></div></div>
    <div class="lado">${grupos.focar.length ? `<button class="bt pri" data-a="focar-nestes" data-ids="${esc(grupos.focar.map((x) => x[0]).join(" "))}">Estudar os tópicos fracos</button>` : ""}<a class="bt" href="#/simulados">Fazer outro</a></div></section>
    ${bloco("Onde focar", "Menos da metade das questões certas.", grupos.focar)}
    ${bloco("Praticar mais", "Você está no caminho, mas ainda erra parte das questões.", grupos.praticar)}
    ${bloco("Já domina", "80% ou mais de acertos, ou marcado por você como já sabido.", grupos.dominado)}
    ${bloco("Ainda sem conclusão", "É preciso responder pelo menos 3 questões do tópico para medir o domínio.", [...grupos.estudando, ...grupos.falta])}
    <section class="cartao"><h2>Correção</h2><div>${s.itens.map((i, k) => { const p = perg(i.id); return p ? `<div class="resq"><p><b>${k + 1}. ${esc(p.q)}</b></p><p>${i.r === 0 ? '<span class="et dominado">Certa</span>' : `<span class="et focar">${i.r === null ? "Em branco" : "Errada"}</span>`} ${i.r ? `Você marcou: ${esc(p.ops[i.r])}.` : ""} ${i.r === 0 ? esc(p.ops[0]) : "Resposta: " + esc(p.ops[0])}.</p><p class="fraco">${esc(p.exp)}</p></div>` : ""; }).join("")}</div></section>`;
  }

  /* ---------- caderno ---------- */
  T.caderno = (aba = "resumos", q, sub) => {
    if (aba === "resumo") return telaResumo(sub, q);
    if (aba === "mapa") return telaMapa(sub);
    const mapas = aba === "mapas", l = Dados.todos(mapas ? "mapas" : "resumos").sort((a, b) => b.u - a.u);
    return `<div class="topo"><h1>Caderno</h1></div><div class="lado entre"><div class="abas">${[["resumos", "Resumos"], ["mapas", "Mapas mentais"]].map(([k, r]) => `<a class="bt ${(k === "mapas") === mapas ? "pri" : ""}" ${(k === "mapas") === mapas ? 'aria-current="true"' : ""} href="#/caderno/${k}">${r}</a>`).join("")}</div><button class="bt" data-a="${mapas ? "novo-mapa" : "novo-resumo"}">${mapas ? "Novo mapa" : "Novo resumo"}</button></div>
    ${l.length ? `<div class="grade">${l.map((r) => `<a class="cartao item" href="#/caderno/${mapas ? "mapa" : "resumo"}/${esc(r.id)}"><h3>${esc((mapas ? r.raiz.t : r.titulo) || "Sem título")}</h3><p class="fraco pq">${mapas ? plural(contar(r.raiz) - 1, "ramo", "ramos") : esc((r.txt || "").replace(/^(#{1,2} |- ?)/gm, "").replace(/\*/g, "").replace(/\s+/g, " ").trim().slice(0, 160) || "Vazio")}</p></a>`).join("")}</div>` : `<div class="vazio"><p>${mapas ? "Um mapa mental começa com uma ideia no centro. Você também pode criar um a partir de qualquer área." : "Escreva com as suas palavras o que aprendeu. Isso ajuda a fixar."}</p></div>`}`;
  };
  const contar = (n) => 1 + (n.f || []).reduce((s, x) => s + contar(x), 0);
  function formatar(t) {
    const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>");
    let h = "", lista = "";
    const fecha = () => { if (lista) { h += `</${lista}>`; lista = ""; } };
    for (const l of t.split("\n")) {
      const m = l.match(/^(#{1,2}) (.+)/), u = l.match(/^[-•] (.+)/), o = l.match(/^\d+[.)] (.+)/);
      if (m) { fecha(); h += `<h${m[1].length + 1}>${inl(m[2])}</h${m[1].length + 1}>`; }
      else if (u || o) { const k = u ? "ul" : "ol"; if (lista !== k) { fecha(); h += `<${k}>`; lista = k; } h += `<li>${inl((u || o)[1])}</li>`; }
      else { fecha(); if (l.trim()) h += `<p>${inl(l)}</p>`; }
    }
    fecha(); return h || '<p class="fraco">Este resumo está vazio.</p>';
  }
  function telaResumo(id, q) {
    const r = Dados.um("resumos", id);
    if (!r) return naoAchei("Esse resumo não existe mais.", "#/caderno", "Ver caderno");
    const ler = q.get("ler");
    return `<div class="lado entre nao-imprimir"><a href="#/caderno">Caderno</a><div class="abas"><a class="bt ${ler ? "" : "pri"}" href="#/caderno/resumo/${esc(id)}">Escrever</a><a class="bt ${ler ? "pri" : ""}" href="#/caderno/resumo/${esc(id)}?ler=1">Ler</a></div></div>
    ${ler ? `<article class="cartao"><h1>${esc(r.titulo || "Sem título")}</h1><div class="texto">${formatar(r.txt || "")}</div></article><div class="lado nao-imprimir"><button class="bt" data-a="imprimir">Imprimir ou salvar em PDF</button><button class="bt" data-a="baixar-resumo" data-id="${esc(id)}">Baixar texto</button></div>` : `
    <form class="cartao" data-id="${esc(id)}" data-f="nada"><label class="campo">Título<input data-c="r-titulo" maxlength="120" value="${esc(r.titulo)}"></label>
    <label class="campo">Tópico<select data-c="r-top"><option value="">Nenhum</option>${base().areas.map((a) => `<optgroup label="${esc(a.nome)}">${a.topicos.map((t) => `<option value="${esc(t.id)}" ${r.top === t.id ? "selected" : ""}>${esc(t.nome)}</option>`).join("")}</optgroup>`).join("")}</select></label>
    <label class="campo">Resumo<textarea data-c="r-txt" rows="16">${esc(r.txt)}</textarea><small>Use # para título, - para lista e **negrito**. Tudo é salvo enquanto você escreve.</small></label></form>
    <div><button class="bt mal" data-a="tirar-resumo" data-id="${esc(id)}">Excluir resumo</button></div>`}`;
  }

  /* mapa mental */
  let mp = { id: null, no: null, v: null };
  const cores = () => { const s = getComputedStyle(document.documentElement); return { papel: s.getPropertyValue("--papel").trim(), tinta: s.getPropertyValue("--tinta").trim(), foco: s.getPropertyValue("--foco").trim() }; };
  function telaMapa(id) {
    const m = Dados.um("mapas", id);
    if (!m) return naoAchei("Esse mapa não existe mais.", "#/caderno/mapas", "Ver mapas");
    if (mp.id !== id) mp = { id, no: m.raiz.id, v: null };
    return `<div class="lado entre"><a href="#/caderno/mapas">Mapas mentais</a><h1 style="font-size:1.3rem">${esc(m.raiz.t || "Sem título")}</h1></div>
    <form data-f="no" class="lado"><input id="no-txt" style="flex:1 1 220px;width:auto" maxlength="140" aria-label="Texto do ramo escolhido" autocomplete="off"><button type="button" class="bt pri" data-a="no-filho">Novo ramo</button><button type="button" class="bt" data-a="no-irmao">Ramo ao lado</button><button type="button" class="bt mal" data-a="no-tirar">Apagar ramo</button></form>
    <div class="quadro" id="quadro"><svg xmlns="http://www.w3.org/2000/svg" aria-label="Mapa mental"></svg></div>
    <div class="lado"><button class="bt" data-a="zoom" data-z="0.8">Aproximar</button><button class="bt" data-a="zoom" data-z="1.25">Afastar</button><button class="bt" data-a="zoom" data-z="0">Ver tudo</button><button class="bt" data-a="mapa-png">Baixar imagem</button><button class="bt mal" data-a="tirar-mapa">Excluir mapa</button></div>
    <p class="fraco pq">Toque em um ramo para mudar o texto. Arraste o fundo para se mover pelo mapa.</p>`;
  }
  const mapaAtual = () => Dados.um("mapas", mp.id);
  function pintarMapa(ajustar) {
    const m = mapaAtual(), svg = $("#quadro svg");
    if (!m || !svg) return;
    if (!Mapa.achar(m.raiz, mp.no)) mp.no = m.raiz.id;
    const d = Mapa.desenhar(m.raiz, mp.no, cores());
    svg.innerHTML = d.svg;
    if (ajustar || !mp.v) {
      const c = $("#quadro").getBoundingClientRect(), k = Math.max(d.w / c.width, d.h / c.height, 0.75);
      mp.v = [d.x - (c.width * k - d.w) / 2, d.y - (c.height * k - d.h) / 2, c.width * k, c.height * k];
    }
    svg.setAttribute("viewBox", mp.v.join(" "));
    const inp = $("#no-txt");
    if (document.activeElement !== inp) inp.value = Mapa.achar(m.raiz, mp.no).no.t;
    $('[data-a="no-irmao"]').disabled = $('[data-a="no-tirar"]').disabled = mp.no === m.raiz.id;
  }
  function mudarMapa(f) {
    const m = structuredClone(mapaAtual());
    f(m.raiz, Mapa.achar(m.raiz, mp.no)); Dados.por("mapas", m);
  }
  function escolherNo(id) { mp.no = id; $("#no-txt").blur(); pintarMapa(); }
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
  let usuario = null, semConta = localStorage.getItem("trilha:sem-conta") === "1", estado = "", instalar = null;
  const naTela = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  T.conta = () => `<div class="topo"><h1>Conta</h1></div>
    <section class="cartao">${usuario ? `<h2>${esc(usuario.email)}</h2><p id="estado" class="fraco">${esc(estado)}</p><div class="lado"><button class="bt" data-a="sincronizar">Sincronizar agora</button><button class="bt" data-a="sair">Sair</button></div>`
      : Nuvem.pronta ? `<h2>Você está sem conta</h2><p>Seus estudos ficam só neste aparelho. Entre para usar no celular e no computador. O que você já fez vai junto.</p><div><button class="bt pri" data-a="ir-entrar">Entrar ou criar conta</button></div>`
      : `<h2>Login ainda não ligado</h2><p>Falta conectar este site a um projeto Firebase, seguindo o passo a passo do README. Até lá, seus estudos ficam só neste aparelho.</p>`}</section>
    <section class="cartao"><h2>Instalar no celular</h2>${naTela() ? "<p>O app já está instalado neste aparelho.</p>" : instalar ? '<p>Instale para abrir pela tela inicial e usar sem internet.</p><div><button class="bt pri" data-a="instalar">Instalar aplicativo</button></div>' : "<p><b>Android:</b> no Chrome, abra o menu e toque em Instalar aplicativo ou Adicionar à tela inicial.</p><p><b>iPhone:</b> no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.</p>"}</section>
    <section class="cartao"><h2>Cópia dos seus dados</h2><p>Baixe um arquivo com tudo o que você fez ou recupere uma cópia.</p><div class="lado"><button class="bt" data-a="exportar">Baixar cópia</button><button class="bt" data-a="importar">Recuperar cópia</button><input type="file" id="arq" accept="application/json,.json" hidden></div></section>
    <section class="cartao"><h2>${usuario ? "Excluir conta" : "Apagar tudo"}</h2><p>${usuario ? "Apaga sua conta e todos os seus dados, aqui e na internet." : "Apaga todos os dados deste aparelho."}</p><div><button class="bt mal" data-a="${usuario ? "excluir-conta" : "apagar-tudo"}">${usuario ? "Excluir minha conta" : "Apagar meus dados"}</button></div></section>`;

  let criando = false;
  const telaEntrada = () => `<div class="entrada"><div class="cartaz"><div class="marca" style="padding:0"><img src="icones/icone.svg" alt=""> Trilha de Estudos</div><h1>Saiba o que falta estudar.</h1>
    <svg viewBox="0 0 460 190" aria-hidden="true" fill="none" stroke-width="12" stroke-linecap="round"><path d="M10 40h190a40 40 0 0 1 40 40v20a40 40 0 0 0 40 40h170" stroke="#ff6f91"/><path d="M10 100h440" stroke="#ffc62e"/><path d="M10 160h110a40 40 0 0 0 40-40V80a40 40 0 0 1 40-40h250" stroke="#6fb1ff"/><g fill="#14213a" stroke="#fff" stroke-width="7"><circle cx="60" cy="40" r="12"/><circle cx="60" cy="160" r="12"/><circle cx="160" cy="100" r="12"/><circle cx="240" cy="100" r="12"/><circle cx="340" cy="40" r="12"/><circle cx="350" cy="140" r="12"/></g><circle cx="430" cy="100" r="16" fill="#fff"/></svg></div>
    <div class="porta"><h2>${criando ? "Criar conta" : "Entrar"}</h2>${window.FIREBASE_CONFIG.google ? '<button class="bt" data-a="google">Continuar com Google</button>' : ""}
    <form data-f="${criando ? "criar" : "entrar"}"><label class="campo">E-mail<input type="email" name="email" required autocomplete="email"></label><label class="campo">Senha<input type="password" name="senha" required minlength="6" autocomplete="${criando ? "new-password" : "current-password"}">${criando ? "<small>Pelo menos 6 caracteres.</small>" : ""}</label><p class="erro" role="alert" hidden></p><button class="bt pri">${criando ? "Criar conta" : "Entrar"}</button></form>
    <div class="lado entre"><button class="bt leve" style="width:auto" data-a="alternar">${criando ? "Já tenho conta" : "Criar conta"}</button>${criando ? "" : '<button class="bt leve" style="width:auto" data-a="esqueci">Esqueci a senha</button>'}</div>
    <button class="bt leve" data-a="sem-conta">Usar sem conta neste aparelho</button></div></div>`;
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
  const digitando = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "") || $("#janela").open || /^#\/(plano\/novo|caderno\/mapa\/|simulados\/?($|\?)|simulados\/fazer)/.test(location.hash) || location.hash.includes("editar=1");

  /* ---------- janelas e avisos ---------- */
  let tAviso;
  function avisar(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("on"), 3500); }
  function janela(html, ok, onde = {}) {
    const j = $("#janela");
    j.innerHTML = `<form method="dialog">${html}<p class="erro" role="alert" hidden></p><div class="lado"><button class="bt ${onde.mal ? "mal" : "pri"}" value="ok">${onde.ok || "Salvar"}</button><button class="bt leve" value="nao" formnovalidate>Cancelar</button></div></form>`;
    $("form", j).onsubmit = async (e) => {
      if (e.submitter?.value === "nao") return;
      e.preventDefault(); const b = e.submitter || $(".bt", j); b.disabled = true;
      const er = await ok(new FormData(e.target)); b.disabled = false;
      if (er) { const p = $(".erro", j); p.textContent = er; p.hidden = false; } else j.close();
    };
    j.showModal();
  }
  const confirmar = (t, d, ok, r) => janela(`<h2>${esc(t)}</h2><p>${esc(d)}</p>`, ok, { ok: r, mal: 1 });
  function baixar(b, nome) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nome.replace(/[\\/:*?"<>|]/g, " "); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  const linhas = (t) => [...new Set(String(t).split(/\n|;/).map((l) => l.replace(/^\s*(?:[-•*]|\d+(?:\.\d+)*[.)]?)\s+/, "").trim()).filter(Boolean))].slice(0, 200);

  /* ---------- ações ---------- */
  const A = {
    "esc-todos": (e) => marcarCaixas(e, () => true), "esc-nenhum": (e) => marcarCaixas(e, () => false), "esc-faltam": (e) => marcarCaixas(e, (c) => c.dataset.sit !== "dominado"),
    "sel-todos": (e) => { base().areas.find((a) => a.id === e.dataset.area).topicos.filter((t) => base().sit.get(t.id) !== "dominado").forEach((t) => marcar(t.id, { sel: 1 })); desenhar(true); },
    "limpar-sel": () => { escolhidos().forEach((id) => marcar(id, { sel: 0 })); desenhar(true); },
    "nova-area": () => janela(`<h2>Criar área</h2><label class="campo">Nome<input name="nome" required maxlength="60"></label><label class="campo">Tópicos<textarea name="t" rows="8" required></textarea><small>Um por linha.</small></label>`, (f) => { const t = linhas(f.get("t")); if (!t.length) return "Escreva pelo menos um tópico."; ir("#/areas/" + criarArea(f.get("nome"), t).id); }),
    colar: (e) => { const ementa = e.dataset.tipo === "faculdade"; janela(`<h2>Colar ${ementa ? "ementa" : "edital"}</h2><label class="campo">Nome da disciplina<input name="nome" required maxlength="60"></label><label class="campo">Conteúdos<textarea name="t" rows="9" required></textarea><small>Um tópico por linha ou separados por ponto e vírgula.</small></label>`, (f) => { const t = linhas(f.get("t")); if (!t.length) return "Cole pelo menos um tópico."; const a = criarArea(f.get("nome"), t); ir(`#/plano/novo?tipo=${e.dataset.tipo}&area=${a.id}`); }, { ok: "Criar tópicos" }); },
    "novo-top": (e) => janela(`<h2>Adicionar tópicos</h2><label class="campo">Tópicos<textarea name="t" rows="5" required></textarea><small>Um por linha.</small></label>`, (f) => { const t = linhas(f.get("t")); if (!t.length) return "Escreva pelo menos um tópico."; t.forEach((nome) => Dados.por("extras", { area: e.dataset.area, nome })); desenhar(true); }),
    "tirar-top": (e) => confirmar("Remover tópico?", "Seus resumos continuam no caderno.", () => { Dados.tirar("extras", e.dataset.id); desenhar(true); }, "Remover"),
    "tirar-area": (e) => confirmar("Remover área?", "A área e os tópicos dela saem dos seus planos. Os resumos continuam no caderno.", () => { Dados.tirar("areas", e.dataset.area); ir("#/areas"); }, "Remover"),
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
    "tirar-meta": (e) => confirmar("Excluir objetivo?", "A agenda dele some. Seu progresso nos tópicos continua.", () => { Dados.tirar("metas", e.dataset.id); ir("#/plano"); }, "Excluir"),
    descartar: () => { prova = null; guardarProva(); desenhar(true); },
    responder: (e) => { prova.qs[prova.i].r = +e.dataset.o; guardarProva(); desenhar(true); (prova.modo === "hora" ? $('main [data-a="q-ir"].pri, main [data-a="terminar"]') : $('.alt[aria-checked="true"]'))?.focus({ preventScroll: true }); },
    "q-ir": (e) => { prova.i = +e.dataset.i; guardarProva(); desenhar(); },
    terminar: () => { const f = prova.qs.filter((q) => q.r === null).length; f ? confirmar("Terminar simulado?", f === 1 ? "1 questão está em branco e conta como não acertada." : f + " questões estão em branco e contam como não acertadas.", corrigir, "Terminar") : corrigir(); },
    "focar-nestes": (e) => { escolhidos().forEach((id) => marcar(id, { sel: 0 })); e.dataset.ids.split(" ").forEach((id) => marcar(id, { sel: 1 })); ir("#/plano/novo?sel=1"); },
    "novo-resumo": (e) => { const t = base().tops.get(e.dataset.id); ir("#/caderno/resumo/" + Dados.por("resumos", { titulo: t ? t.nome : "", top: t ? t.id : "", txt: "# Ideia principal\n\n\n# Pontos importantes\n- \n\n# Dúvidas\n- " }).id); },
    "tirar-resumo": (e) => confirmar("Excluir resumo?", "Isso não pode ser desfeito.", () => { Dados.tirar("resumos", e.dataset.id); ir("#/caderno"); }, "Excluir"),
    imprimir: () => print(),
    "baixar-resumo": (e) => { const r = Dados.um("resumos", e.dataset.id); baixar(new Blob([(r.titulo || "Resumo") + "\n\n" + r.txt], { type: "text/plain" }), (r.titulo || "resumo") + ".txt"); },
    "novo-mapa": () => janela(`<h2>Novo mapa mental</h2><label class="campo">Ideia central<input name="t" required maxlength="140"></label>`, (f) => { ir("#/caderno/mapa/" + Dados.por("mapas", { raiz: { id: Dados.novoId(), t: f.get("t"), f: [] } }).id); }, { ok: "Criar mapa" }),
    "mapa-area": (e) => { const a = base().areas.find((x) => x.id === e.dataset.area); ir("#/caderno/mapa/" + Dados.por("mapas", { raiz: { id: Dados.novoId(), t: a.nome, f: a.topicos.map((t) => ({ id: Dados.novoId(), t: t.nome, f: [] })) } }).id); },
    "no-filho": () => novoNo(false), "no-irmao": () => novoNo(true),
    "no-tirar": () => { const tira = () => { let p; mudarMapa((r, { no, pai }) => { pai.f.splice(pai.f.indexOf(no), 1); p = pai.id; }); mp.no = p; $("#no-txt").blur(); pintarMapa(true); }; const n = contar(Mapa.achar(mapaAtual().raiz, mp.no).no) - 1; n ? confirmar("Apagar ramo?", `${plural(n, "ramo ligado", "ramos ligados")} a ele também ${n === 1 ? "some" : "somem"}.`, tira, "Apagar") : tira(); },
    zoom: (e) => (+e.dataset.z ? zoom(+e.dataset.z) : pintarMapa(true)),
    "mapa-png": () => baixarPng().catch(() => avisar("Não foi possível criar a imagem")),
    "tirar-mapa": () => confirmar("Excluir mapa?", "Isso não pode ser desfeito.", () => { Dados.tirar("mapas", mp.id); ir("#/caderno/mapas"); }, "Excluir"),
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
  const criarArea = (nome, ts) => Dados.por("areas", { nome: nome.trim(), topicos: ts.map((t) => ({ id: Dados.novoId() + Math.random().toString(36).slice(2, 6), nome: t.slice(0, 160) })) });
  function marcarCaixas(e, f) { const d = e.closest("details"); $$("input[name=top]", d).forEach((c) => (c.checked = f(c))); contarCaixas(d); }
  function contarCaixas(d) { const c = $$("input[name=top]", d), n = c.filter((x) => x.checked).length; $(".q", d).textContent = n ? n + " de " + c.length : ""; }
  function mostrarErro(f, t) { const p = $(".erro", f); p.textContent = t; p.hidden = !t; }

  const F = {
    meta(f, d) {
      const tops = d.getAll("top"), dias = d.getAll("dias").map(Number);
      if (!dias.length) return "Escolha pelo menos um dia da semana.";
      if (!tops.length) return "Escolha pelo menos um tópico.";
      const antes = Dados.um("metas", f.dataset.id);
      const m = Dados.por("metas", { ...(antes || { criada: hoje() }), nome: d.get("nome").trim(), tipo: d.get("tipo"), data: d.get("data"), nivel: d.get("nivel"), dias, max: +d.get("max") || null, tops });
      if (!antes) escolhidos().filter((t) => tops.includes(t)).forEach((t) => marcar(t, { sel: 0 }));
      verAgenda = false; ir("#/plano/" + m.id);
    },
    simulado(f, d) {
      const tops = d.getAll("top");
      if (!tops.length) return "Escolha pelo menos um tópico.";
      const vai = () => comecar(tops, +d.get("n"), d.get("modo"), +d.get("tempo"));
      if (!tops.some((t) => base().porTop.has(t))) return "Esses tópicos ainda não têm questões. Crie as suas ou escolha outros.";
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
    if (c === "agora") { marcar(t.dataset.id, { sel: t.checked ? 1 : 0 }); desenhar(true); }
    if (c === "st") { marcar(t.dataset.id, { st: t.value }); desenhar(true); if (t.value === "dominado" && base().sit.get(t.dataset.id) === "focar") avisar("O simulado ainda mostra dificuldade neste tópico"); }
    if (t.id === "arq" && t.files[0]) t.files[0].text().then((x) => { Dados.importar(x); desenhar(true); avisar("Cópia recuperada"); }).catch(() => avisar("Este arquivo não é uma cópia da Trilha"));
    if (c === "r-top") salvarResumo(t);
  });
  document.addEventListener("input", (e) => {
    if (/^r-(titulo|txt)$/.test(e.target.dataset.c || "")) salvarResumo(e.target);
    if (e.target.id === "no-txt") { mudarMapa((r, { no }) => (no.t = e.target.value)); pintarMapa(); }
  });
  function salvarResumo(el) { const r = Dados.um("resumos", el.closest("form").dataset.id); if (r) Dados.por("resumos", { ...r, [el.dataset.c.slice(2)]: el.value }); }

  /* ---------- navegação ---------- */
  function ir(h) { if (location.hash === h) desenhar(); else location.hash = h; }
  let carregando = Nuvem.pronta;
  function desenhar(ficar) {
    const app = $("#app");
    if (carregando) { app.innerHTML = '<main><p class="fraco" role="status">Abrindo seus estudos…</p></main>'; return; }
    if (Nuvem.pronta && !usuario && !semConta) { app.innerHTML = telaEntrada(); return; }
    const [cam, qs] = location.hash.replace(/^#\/?/, "").split("?"), [tela, id, sub] = cam.split("/").map(decodeURIComponent), q = new URLSearchParams(qs);
    const nome = T[tela] ? tela : "inicio", rol = scrollY;
    const abertos = ficar ? $$("main details[open]").map((d) => d.closest("li")?.id || d.dataset.area).filter(Boolean) : [];
    const foco = ficar && document.activeElement?.dataset?.c ? [document.activeElement.dataset.c, document.activeElement.dataset.id] : null;
    const html = T[nome](id, q, sub);
    app.innerHTML = `<div class="casca"><nav class="menu" aria-label="Principal"><div class="marca"><img src="icones/icone.svg" alt=""> Trilha</div>${MENU.map(([k, r]) => `<a class="it ${k === "conta" ? "conta" : ""}" href="#/${k}" ${k === nome ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>${r}</a>`).join("")}</nav><main tabindex="-1">${html}</main></div>`;
    document.title = ($("h1")?.textContent || "Início") + " | Trilha de Estudos";
    if (ficar) { $$("main details").forEach((d) => { if (abertos.includes(d.closest("li")?.id || d.dataset.area)) d.open = true; }); scrollTo(0, rol); if (foco) $$(`[data-c="${foco[0]}"]`).find((x) => x.dataset.id === foco[1])?.focus({ preventScroll: true }); }
    else { scrollTo(0, 0); $("main").focus({ preventScroll: true }); if (q.get("t")) document.getElementById("t-" + q.get("t"))?.scrollIntoView({ block: "center" }); }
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
  addEventListener("hashchange", () => { if ($("#janela").open) $("#janela").close(); desenhar(); });
  addEventListener("online", () => sincronizar(true));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sincronizar(true); else if (Dados.sujas.size) sincronizar(); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => pintarMapa());
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); instalar = e; if (location.hash === "#/conta") desenhar(true); });
  document.fonts?.load(Mapa.FONTE).then(() => pintarMapa()).catch(() => {});
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (Nuvem.pronta) {
    Nuvem.observar(async (u) => {
      usuario = u; carregando = false; cache = null;
      Dados.abrir(u ? u.uid : "local");
      if (u) Dados.adotarLocal();
      prova = lerProva(); desenhar();
      if (u) await sincronizar(true);
    });
  }
  desenhar();
})();
