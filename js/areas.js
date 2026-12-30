/* Áreas de estudo e plataformas indicadas. Os tópicos e questões ficam em js/conteudo/. */
(function () {
  const TM = "https://www.todamateria.com.br/";
  const P = {
    univesp: ["Univesp no YouTube", "https://www.youtube.com/channel/UCBL2tfrwhEhX52Dze_aO3zA", "Videoaulas de cursos universitários"],
    eaulas: ["e-Aulas USP", "https://eaulas.usp.br/portal/home", "Aulas gravadas da USP"],
    fflch: ["FFLCH USP no YouTube", "https://www.youtube.com/channel/UCNiH334YQslyClYxjkM0X8A", "Aulas e palestras de humanas"],
    khan: ["Khan Academy", "https://pt.khanacademy.org/", "Aulas e exercícios passo a passo"],
    kultiviEnem: ["Kultivi: Enem", "https://kultivi.com/cursos/enem", "Curso preparatório gratuito"],
    kultiviConc: ["Kultivi: concursos", "https://kultivi.com/cursos/concursos", "Cursos preparatórios gratuitos"],
    saberes: ["Saberes, do Senado", "https://saberes.senado.leg.br/", "Cursos a distância do Instituto Legislativo Brasileiro"],
    evg: ["Escola Virtual de Governo", "https://www.escolavirtual.gov.br/catalogo", "Catálogo de cursos da Enap"],
    bradesco: ["Escola Virtual Bradesco", "https://www.ev.org.br/cursos", "Cursos livres gratuitos de informática e outros temas"],
    constituicao: ["Constituição Federal", "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm", "Texto atualizado no site do Planalto"],
    pci: ["PCI Concursos: provas", "https://www.pciconcursos.com.br/provas/", "Provas anteriores para baixar"],
    qc: ["Qconcursos", "https://www.qconcursos.com/questoes-de-concursos/provas", "Grátis com limite diário de questões"],
    inep: ["Inep: provas do Enem", "https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos", "Provas e gabaritos oficiais"],
    fuvest: ["Fuvest: acervo", "https://www.fuvest.br/acervo-vestibular", "Provas oficiais desde 1977"],
    phetF: ["PhET: física", "https://phet.colorado.edu/pt_BR/simulations/filter?subjects=physics", "Simulações interativas em português"],
    phetQ: ["PhET: química", "https://phet.colorado.edu/pt_BR/simulations/filter?subjects=chemistry", "Simulações interativas em português"],
  };
  const yt = (nome, lista, d) => [nome, "https://www.youtube.com/playlist?list=" + lista, d];
  const tm = (s) => ["Toda Matéria", TM + s + "/", "Textos de revisão para o ensino médio"];

  // [id, código, nome, cor, plataformas]
  const lista = [
    ["artes", "AR", "Artes", "#C2325B", [yt("História da Arte I (Univesp)", "PLxI8Can9yAHdukuAw-kWXuPyEwnYQkbPs", "29 videoaulas universitárias"), ["Google Arts & Culture", "https://artsandculture.google.com/", "Obras e exposições de museus do mundo"], ["Enciclopédia Itaú Cultural", "https://enciclopedia.itaucultural.org.br/", "Artistas e obras do Brasil"], P.eaulas]],
    ["historia", "HI", "História", "#A8481C", [yt("História do Brasil (Univesp)", "PLFBBB07C6B65ECE3E", "15 aulas com professores da USP"), tm("historia"), P.eaulas, P.khan]],
    ["filosofia", "FI", "Filosofia", "#6B4BC4", [yt("Introdução Geral à Filosofia", "PLhuwT6UtzNblojMC8plKOJIH4gyT8HjmL", "Curso anual em playlist"), tm("filosofia"), P.fflch, P.eaulas]],
    ["religioes", "RE", "História das religiões", "#8A6A00", [yt("História das Religiões", "PLMbqJJh4kpQ8MUywWd90NmpZeeup-rHBZ", "Curso em playlist"), P.fflch, P.eaulas]],
    ["literatura", "LI", "Literatura", "#B0307F", [tm("literatura"), ["Brasiliana Digital USP", "https://digital.bbm.usp.br/", "Livros raros digitalizados"], P.univesp, P.eaulas]],
    ["sociologia", "SO", "Sociologia", "#C0392B", [yt("Clássicos da Sociologia", "PLq-0UAeHTJqJ0oEBTqrGCTywT_kH3R74m", "Comte, Durkheim, Weber e Marx"), tm("sociologia"), P.fflch, P.eaulas]],
    ["geografia", "GE", "Geografia", "#2E7D3A", [tm("geografia"), P.kultiviEnem, P.eaulas]],
    ["portugues", "PO", "Português e redação", "#1F6FB8", [tm("lingua-portuguesa"), P.kultiviEnem, P.kultiviConc]],
    ["fisica", "FS", "Física", "#2453D6", [yt("Física Geral I (Univesp)", "PL7581C21F8ADD6C8E", "Mecânica"), yt("Física Geral II (Univesp)", "PL516F59E9AE8F5BF7", "Continuação do curso"), P.phetF, P.khan, tm("fisica"), ["Só Física", "https://www.sofisica.com.br/", "Teoria e exercícios"]]],
    ["quimica", "QU", "Química", "#0B7F78", [yt("Química Geral (Univesp)", "PLxI8Can9yAHc1dgMjA934SUNFnRiFcYIu", "Videoaulas universitárias"), P.phetQ, P.khan, tm("quimica"), ["Só Química", "https://www.soquimica.com.br/", "Teoria e exercícios"]]],
    ["matematica", "MA", "Matemática", "#4A5BC9", [P.khan, ["Só Matemática", "https://www.somatematica.com.br/", "Teoria e exercícios resolvidos"], tm("matematica"), P.kultiviEnem]],
    ["biologia", "BI", "Biologia", "#4C7A12", [P.khan, tm("biologia"), P.kultiviEnem, P.eaulas]],
    ["constitucional", "DC", "Direito Constitucional", "#7A4B2A", [P.constituicao, P.saberes, P.kultiviConc, P.qc]],
    ["administrativo", "DA", "Direito Administrativo", "#5C6470", [P.kultiviConc, P.evg, P.constituicao, P.qc]],
    ["raciocinio", "RL", "Raciocínio lógico", "#9A3FB5", [P.kultiviConc, P.khan, P.qc]],
    ["informatica", "IN", "Informática", "#0E7490", [P.bradesco, P.kultiviConc, P.qc]],
  ];

  /* Grades, ementas e editais lidos para escolher os tópicos. */
  const F = {
    enem: ["Matriz de referência do Enem", "https://download.inep.gov.br/enem/outros_documentos/enem_matriz_de_referencia_v1.pdf"],
    uem: ["Cursinho da UEM", "https://cursinho.uem.br/estrutura-curricular.pdf"],
    utfpr: ["Programa do vestibular da UTFPR 2027", "https://www.utfpr.edu.br/cursos/estudenautfpr/vestibular/guia-do-candidato/programa-de-provas-vestibular-2027.pdf/@@display-file/file"],
    tce: ["Edital verticalizado do TCE-MA 2026", "https://arquivos.voceconcursado.com.br/wp-content/uploads/2026/07/18130620/Edital-Verticalizado-TCE-MA-Tecnico-Estadual-de-Controle-Externo-Tecnico-Administrativa.pdf"],
    usp: ["Projeto do curso de Direito da USP", "https://direito.usp.br/pca/arquivos/e15221fecb5c_ppp-versao-final-.pdf"],
    uff: ["Grade de Ciência da Computação da UFF", "https://www.ic.uff.br/wp-content/uploads/2021/07/grade_curricular_partir_2017.pdf"],
    ifce: ["Ementas da pós em Computação do IFCE", "https://ppgcc.ifce.edu.br/wp-content/uploads/2025/03/Ementas_PPGCC_2024-v2.1.pdf"],
  };
  const FONTES = {
    artes: [F.enem, F.uem, ["História da Arte da UFRJ", "https://eba.ufrj.br/wp-content/uploads/2020/09/NOVO-PPC-Historia-da-Arte-EBA-UFRJ1.pdf"], ["Mestrado em Artes da UERJ", "https://www.ppgartes.uerj.br/wp-content/uploads/2026/04/Ementas_Mestrado.pdf"]],
    historia: [F.enem, F.uem, F.utfpr, ["Grade de História da USP", "https://historia.fflch.usp.br/sites/historia.fflch.usp.br/files/inline-files/Grade%20curricular%20aprovada.docx.pdf"], ["Mestrado e doutorado em História da UFJF", "https://www2.ufjf.br/ppghistoria/wp-content/uploads/sites/157/2025/05/Ement%C3%A1rio-das-Disciplinas-Mestrado-e-Doutorado-1.pdf"]],
    filosofia: [F.enem, F.uem, F.utfpr, ["Grade de Filosofia da UFRJ", "https://filosofia.ifcs.ufrj.br/wp-content/uploads/2024/09/Estrutura-Curricular-detalhada-Bacharelado-a-partir-de-2024.2.pdf"], ["Pós em Filosofia da UFPA", "https://ppgfil.propesp.ufpa.br/ARQUIVOS/Resoluo_n._02-2026_Estrutura_Curricular.pdf"]],
    religioes: [["Ciência da Religião da UFJF", "https://www2.ufjf.br/graduacaocre/sobreocurso/estruturacurricular/"], ["Pós em Ciência da Religião da UFJF", "https://www2.ufjf.br/ppcir/wp-content/uploads/sites/145/2026/12/Ementas_PPCIR_2027-1-1.pdf"]],
    literatura: [F.enem, F.uem, F.utfpr, ["Letras da Unirio", "https://www.unirio.br/escoladeletras/componentes-curriculares/licenciatura-disciplinas-obrigatorias"]],
    sociologia: [F.enem, F.uem, F.utfpr, ["Ciências Sociais da UFSCar", "https://www.prograd.ufscar.br/pt-br/assets/arquivos/cursos/cursos-oferecidos/ciencias-sociais/matriz_curricular_ciencias_sociais_2026.pdf"], ["Doutorado em Sociologia da UFG", "https://files.cercomp.ufg.br/weby/up/109/o/Disciplinas_DOUTORADO_PPGS_.pdf"]],
    geografia: [F.enem, F.uem, F.utfpr, ["Pós em Geografia da UFMG", "https://www.igc.ufmg.br/wp-content/uploads/2022/08/matriz-curricular.pdf"]],
    portugues: [F.enem, F.uem, F.tce, ["Linguística da UFSCar", "https://www.dl.ufscar.br/arquivos/linguistica-matriz-curricular.pdf"], ["Doutorado em Linguística da UFRJ", "https://ppglinguistica.letras.ufrj.br/wp-content/uploads/2024/09/DOUTORADO_Ementario-Novo.pdf"]],
    fisica: [F.enem, F.uem, F.utfpr, ["Grade de Física da UFSCar", "https://www.fisica.ufscar.br/pt-br/assets/arquivos/matriz-curricular-bach-fisica-2022.pdf"], ["Pós em Física da UFMG", "https://www.fisica.ufmg.br/posgraduacao/ementas-das-disciplinas"]],
    quimica: [F.enem, F.uem, F.utfpr, ["Técnico em Química do IFPB", "https://estudante.ifpb.edu.br/media/cursos/386/documentos/quimica.pdf"], ["Grade de Química da UFSCar", "https://www.dq.ufscar.br/matriz-curricular-bq.pdf"], ["Pós em Química da UFJF", "https://www2.ufjf.br/ppgquimica/disciplinas-2/"]],
    matematica: [F.enem, F.uem, F.utfpr, ["Grade de Matemática da UFRRJ", "https://cursos.ufrrj.br/grad/matematica/files/2026/01/Matriz-Curricular-Bacharelado-2023.1.pdf"], ["Pós em Matemática da UFMG", "https://www.mat.ufmg.br/posgrad/wp-content/uploads/2021/09/EMENTAS_GERAIS_20_05.pdf"]],
    biologia: [F.enem, F.uem, F.utfpr, ["Ciências Biológicas da Esalq/USP", "https://www.esalq.usp.br/graduacao/sites/default/files/estrut_curric_bio_bach_2023.pdf"]],
    constitucional: [F.tce, F.usp, ["Pós em Direito Constitucional do IDP", "https://pos.idp.edu.br/cdn/shop/files/PROJETO_PEDAGOGICO_DO_CURSO_-_PPGDC.pdf"]],
    administrativo: [F.tce, F.usp],
    raciocinio: [F.tce, F.uff, F.ifce],
    informatica: [F.tce, ["Técnico em Informática do Ifes", "https://serra.ifes.edu.br/images/stories/matriz-curricular-2025-2.pdf"], ["Técnico em Informática da UFV", "https://sretec.caf.ufv.br/wp-content/uploads/2025/02/MATRIZ_INFORMATICA_INTEGRADO_2025.pdf"], F.uff, F.ifce],
  };
  const NIVEIS = [null, ["Básico", "A base do ensino médio e dos editais"], ["Médio", "Vestibular, curso técnico e concurso"], ["Avançado", "Conteúdo de graduação"], ["Mestre", "Temas de mestrado"], ["Doutor", "Temas de doutorado"]];

  /* Transforma o texto de conteúdo em tópicos e questões. */
  function lerConteudo(texto, areaId) {
    const topicos = [], perguntas = [];
    let top = null, q = null, nivel = 1;
    for (const bruta of String(texto).split("\n")) {
      const l = bruta.trim();
      if (!l) continue;
      const resto = l.slice(1).trim();
      if (l[0] === "#") {
        const [slug, nome, desc] = resto.split("|");
        top = { id: areaId + "." + slug, nome, desc, nivel, subs: [], n: 0 };
        topicos.push(top);
      } else if (l[0] === "*") nivel = +resto || 1;
      else if (l[0] === "-" && top) top.subs = resto.split(";").map((s) => s.trim()).filter(Boolean); else if (l[0] === "?") {
        q = { q: resto, ops: [], exp: "", top: top ? top.id : null };
        q.id = top ? top.id + "." + top.n++ : null;
        perguntas.push(q);
      } else if (l[0] === "+" && q) q.ops = resto.split(" | ").map((s) => s.trim());
      else if (l[0] === "=" && q) q.exp = resto;
    }
    return { topicos, perguntas };
  }

  const AREAS = [], PERGUNTAS = [];
  for (const [id, cod, nome, cor, links] of lista) {
    const c = lerConteudo(globalThis.CONTEUDO[id] || "", id);
    AREAS.push({ id, cod, nome, cor, links, fontes: FONTES[id] || [], topicos: c.topicos });
    PERGUNTAS.push(...c.perguntas);
  }

  const TRILHAS = {
    concurso: { nome: "Concurso", desc: "Disciplinas que aparecem na maioria dos editais.", areas: ["portugues", "raciocinio", "constitucional", "administrativo", "informatica"], links: [P.pci, P.qc, P.kultiviConc, P.saberes, P.evg], cola: "edital" },
    vestibular: { nome: "Vestibular e Enem", desc: "Linguagens, matemática, humanas e natureza.", areas: ["portugues", "literatura", "artes", "matematica", "historia", "geografia", "filosofia", "sociologia", "fisica", "quimica", "biologia"], links: [P.inep, P.fuvest, P.kultiviEnem, P.khan], cola: "edital" },
    faculdade: { nome: "Prova de faculdade", desc: "Envie a grade do curso ou a ementa de uma disciplina e o app monta os tópicos.", areas: [], links: [P.eaulas, P.univesp, P.khan], cola: "ementa" },
  };
  Object.assign(globalThis, { NIVEIS, AREAS, PERGUNTAS, TRILHAS, lerConteudo });
})();
