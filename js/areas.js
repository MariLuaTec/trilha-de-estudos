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

  /* Transforma o texto de conteúdo em tópicos e questões. */
  function lerConteudo(texto, areaId) {
    const topicos = [], perguntas = [];
    let top = null, q = null;
    for (const bruta of String(texto).split("\n")) {
      const l = bruta.trim();
      if (!l) continue;
      const resto = l.slice(1).trim();
      if (l[0] === "#") {
        const [slug, nome, desc] = resto.split("|");
        top = { id: areaId + "." + slug, nome, desc, n: 0 };
        topicos.push(top);
      } else if (l[0] === "?") {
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
    AREAS.push({ id, cod, nome, cor, links, topicos: c.topicos });
    PERGUNTAS.push(...c.perguntas);
  }

  const TRILHAS = {
    concurso: { nome: "Concurso", desc: "Disciplinas que aparecem na maioria dos editais.", areas: ["portugues", "raciocinio", "constitucional", "administrativo", "informatica"], links: [P.pci, P.qc, P.kultiviConc, P.saberes, P.evg], cola: "edital" },
    vestibular: { nome: "Vestibular e Enem", desc: "Linguagens, matemática, humanas e natureza.", areas: ["portugues", "literatura", "artes", "matematica", "historia", "geografia", "filosofia", "sociologia", "fisica", "quimica", "biologia"], links: [P.inep, P.fuvest, P.kultiviEnem, P.khan], cola: "edital" },
    faculdade: { nome: "Prova de faculdade", desc: "Cole a ementa da disciplina e o app monta os tópicos.", areas: [], links: [P.eaulas, P.univesp, P.khan], cola: "ementa" },
  };
  Object.assign(globalThis, { AREAS, PERGUNTAS, TRILHAS, lerConteudo });
})();
