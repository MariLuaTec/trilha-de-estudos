/* Trilhas prontas para sugerir tópicos de áreas que o app não traz.
   @Nome|outros nomes   e, em cada linha, nível (1 a 5), tópico e subtópicos. */
globalThis.BIBLIOTECA = String.raw`
@Física nuclear|fisica atomica e nuclear;energia nuclear;engenharia nuclear;ciencias nucleares
1 Estrutura do átomo: Prótons, nêutrons e elétrons; Número atômico e número de massa; Isótopos, isóbaros e isótonos; Modelos atômicos; Tabela de nuclídeos
1 Base de física e matemática: Energia e trabalho; Carga elétrica e força de Coulomb; Ondas e radiação eletromagnética; Potências de dez e unidades; Funções exponenciais e logaritmos
1 História da física nuclear: Becquerel e a descoberta da radioatividade; Marie e Pierre Curie; Rutherford e o núcleo; Chadwick e o nêutron; Hahn, Meitner e a fissão
2 Radioatividade: Radiação alfa, beta e gama; Meia-vida; Atividade e becquerel; Séries radioativas; Datação por carbono 14
2 Energia do núcleo: Defeito de massa; Equivalência entre massa e energia; Energia de ligação por núcleon; Fissão nuclear; Fusão nuclear
2 Usos e cuidados: Usinas nucleares; Medicina nuclear; Irradiação de alimentos; Rejeitos radioativos; Acidente com o césio 137 em Goiânia
3 Propriedades e modelos do núcleo: Raio e densidade nuclear; Spin, paridade e momentos nucleares; Modelo da gota líquida; Fórmula semiempírica de massa; Modelo de camadas; Modelos coletivos
3 Decaimentos e reações nucleares: Decaimento alfa e efeito túnel; Decaimento beta e neutrino; Transições gama; Seção de choque; Cinemática das reações; Núcleo composto
3 Radiação e matéria: Perda de energia de partículas carregadas; Efeito fotoelétrico, Compton e produção de pares; Detectores a gás, cintiladores e semicondutores; Dose e proteção radiológica; Estatística de contagem
4 Teoria nuclear: Interação entre dois núcleons; Dêuteron e espalhamento; Teoria de Hartree-Fock nuclear; Emparelhamento; Teoria de Fermi do decaimento beta; Reações diretas
4 Reatores e técnicas experimentais: Difusão e moderação de nêutrons; Cinética de reatores; Aceleradores de partículas; Espectroscopia gama; Simulação por Monte Carlo
5 Estrutura nuclear na fronteira: Métodos ab initio; Teoria de campo efetiva quiral; Núcleos exóticos e com halo; Elementos superpesados; Equação de estado da matéria nuclear
5 Temas atuais de pesquisa: Plasma de quarks e glúons; Astrofísica nuclear e nucleossíntese; Decaimento beta duplo sem neutrinos; Fusão controlada; Cromodinâmica quântica na rede
@Automação|automacao de processos;automacao de tarefas;rpa;n8n;no code;low code
1 Primeiros passos: O que é automação; Tarefas que vale automatizar; Gatilho, condição e ação; Desenho de um processo; Exemplos do dia a dia
1 Base necessária: Lógica; Organização de dados em tabelas; Fórmulas de planilha; Como os sites trocam dados; Senhas e privacidade
2 Automação sem programar: Planilhas automáticas; Formulários e e-mails; Ferramentas como Zapier, Make e n8n; Modelos de documentos; Avisos e lembretes
2 Primeiros programas: Python inicial; Leitura de arquivos; Consumo de APIs; Webhooks; Agendamento de tarefas
3 Automação profissional: Robôs de processos (RPA); Automação de navegador; Bancos de dados; Tratamento de erros; Testes; Segurança de chaves e acessos
3 Processos e IA: Mapeamento de processos com BPMN; Indicadores e retorno; Modelos de linguagem em automações; Leitura automática de documentos; LGPD
4 Métodos avançados: Mineração de processos; Orquestração de fluxos; Sistemas distribuídos; Otimização; Avaliação de confiabilidade
4 Pesquisa em automação: Revisão sistemática; Estudos de caso; Interação entre pessoas e automação; Desenho de experimentos; Ética
5 Temas atuais de pesquisa: Agentes autônomos; Automação de ponta a ponta; Verificação de fluxos; Processos que se adaptam; Supervisão humana
5 Impacto e teoria: Futuro do trabalho; Confiança em sistemas automáticos; Responsabilidade por decisões; Modelos formais de processos; Segurança de agentes
@Automação industrial|clp;controle e automacao;engenharia de controle e automacao;robotica
1 Introdução: História da automação; Partes de um sistema automático; Sensores e atuadores; Segurança; Exemplos na indústria
1 Base necessária: Eletricidade; Lógica; Números binários; Medidas; Leitura de diagramas
2 Comandos e controle: Comandos elétricos; Portas lógicas; Controlador lógico programável; Linguagem Ladder; Pneumática e hidráulica
2 Montagem e robótica: Arduino; Motores; Instrumentação; Manutenção; Robôs simples
3 Engenharia de controle: Sinais e sistemas; Controle PID; Redes industriais; Sistemas supervisórios; Eletrônica de potência
3 Robótica: Cinemática; Dinâmica; Visão computacional; Programação de robôs; Norma NR 12
4 Controle avançado: Espaço de estados; Controle ótimo; Controle preditivo; Identificação de sistemas; Sistemas a eventos discretos
4 Pesquisa aplicada: Robótica móvel; Fusão de sensores; Diagnóstico de falhas; Simulação; Sistemas embarcados
5 Temas atuais de pesquisa: Controle por aprendizado; Robôs colaborativos; Sistemas ciberfísicos; Gêmeos digitais; Manipulação robótica
5 Teoria avançada: Controle robusto; Sistemas não lineares; Sistemas multiagentes; Verificação de segurança; Planejamento sob incerteza
@Física quântica|mecanica quantica;quantica;fisica moderna
1 Origem da física quântica: Limites da física clássica; Corpo negro e Planck; Efeito fotoelétrico; Átomo de Bohr; Fótons
1 Base necessária: Ondas e interferência; Energia e momento; Números complexos; Probabilidade básica; Vetores
2 Ideias fundamentais: Dualidade onda-partícula; Comprimento de onda de de Broglie; Princípio da incerteza; Espectros atômicos; Experimento da dupla fenda
2 Aplicações: Laser; Semicondutores; Ressonância magnética; Microscópio eletrônico; Células solares
3 Equação de Schrödinger: Função de onda; Poço de potencial; Efeito túnel; Oscilador harmônico; Átomo de hidrogênio
3 Formalismo: Espaço de Hilbert; Operadores e observáveis; Notação de Dirac; Momento angular e spin; Partículas idênticas; Teoria de perturbação
4 Mecânica quântica avançada: Integrais de caminho; Teoria do espalhamento; Segunda quantização; Matriz densidade; Simetrias e grupos; Equação de Dirac
4 Informação quântica: Emaranhamento; Desigualdades de Bell; Portas e circuitos quânticos; Algoritmos de Shor e Grover; Decoerência
5 Teoria quântica de campos: Quantização de campos; Renormalização; Teorias de calibre; Diagramas de Feynman; Quebra de simetria
5 Temas atuais de pesquisa: Correção de erros quânticos; Matéria topológica; Sistemas de muitos corpos; Fundamentos e interpretações; Gravidade quântica
@Astronomia|astrofisica;cosmologia;universo
1 Observação do céu: Movimentos da Terra; Fases da Lua e eclipses; Constelações; Coordenadas do céu; Telescópios e binóculos
1 Sistema Solar: Sol; Planetas rochosos; Planetas gigantes; Luas e anéis; Asteroides e cometas
2 Estrelas e galáxias: Brilho e magnitude; Cor e temperatura; Vida das estrelas; Via Láctea; Tipos de galáxias
2 Gravitação e distâncias: Leis de Kepler; Gravitação universal; Paralaxe; Ano-luz e parsec; Lei de Hubble
3 Astrofísica estelar: Diagrama HR; Equilíbrio hidrostático; Fusão nas estrelas; Espectroscopia; Anãs brancas, estrelas de nêutrons e buracos negros
3 Galáxias e cosmologia: Meio interestelar; Dinâmica galáctica; Matéria escura; Big Bang; Radiação cósmica de fundo
4 Métodos avançados: Transferência radiativa; Relatividade geral; Fotometria e espectroscopia; Análise de dados astronômicos; Hidrodinâmica
4 Cosmologia física: Equações de Friedmann; Nucleossíntese primordial; Formação de estruturas; Inflação; Lentes gravitacionais
5 Temas atuais de pesquisa: Natureza da energia escura; Ondas gravitacionais; Atmosferas de exoplanetas; Primeiras galáxias; Tensão de Hubble
5 Pesquisa em astronomia: Grandes levantamentos do céu; Simulações cosmológicas; Inferência bayesiana; Propostas de observação; Astronomia de múltiplos mensageiros
@Medicina|ciencias medicas;clinica medica
1 Corpo humano: Células e tecidos; Sistemas do corpo; Sinais vitais; Vocabulário médico; Hábitos de saúde
1 Base de ciências: Biologia celular; Química das biomoléculas; Microrganismos; Hereditariedade; Imunidade e vacinas
2 Saúde e doença: Doenças infecciosas; Doenças crônicas; Prevenção; Primeiros socorros; Organização do SUS
2 Anatomia e fisiologia iniciais: Coração e circulação; Respiração; Digestão; Sistema nervoso; Rins e hormônios
3 Ciclo básico: Anatomia; Histologia e embriologia; Bioquímica; Fisiologia; Patologia; Farmacologia
3 Ciclo clínico: Semiologia; Clínica médica; Cirurgia; Pediatria; Ginecologia e obstetrícia; Saúde coletiva; Saúde mental
4 Residência e mestrado: Raciocínio clínico avançado; Medicina baseada em evidências; Epidemiologia clínica; Bioestatística; Ética em pesquisa
4 Pesquisa clínica: Desenho de estudos; Ensaios clínicos; Revisão sistemática e metanálise; Avaliação de testes diagnósticos; Protocolos
5 Fronteiras da medicina: Medicina de precisão; Imunoterapia; Terapia gênica e celular; Biomarcadores; Inteligência artificial em diagnóstico
5 Formação do pesquisador: Pesquisa translacional; Estudos multicêntricos; Inferência causal; Publicação científica; Políticas de saúde
@Enfermagem|tecnico em enfermagem
1 Introdução à enfermagem: História e Florence Nightingale; Equipe de enfermagem; Ética profissional; Higiene das mãos; Vocabulário da saúde
1 Corpo humano: Sistemas do corpo; Sinais vitais; Microrganismos; Nutrição; Cálculos básicos
2 Técnicas de enfermagem: Higiene e conforto; Curativos; Vias de administração de medicamentos; Cálculo de medicação e gotejamento; Coleta de exames
2 Saúde pública: SUS; Vacinação; Saúde da família; Vigilância em saúde; Biossegurança
3 Processo de enfermagem: Semiologia; Diagnósticos de enfermagem; Planejamento do cuidado; Registro; Teorias de enfermagem
3 Cuidado por área: Saúde do adulto; Saúde da mulher; Saúde da criança; Saúde mental; Urgência e emergência; Terapia intensiva
4 Prática avançada: Enfermagem baseada em evidências; Segurança do paciente; Gestão de serviços; Epidemiologia; Bioestatística
4 Pesquisa em enfermagem: Pesquisa qualitativa; Pesquisa quantitativa; Revisão integrativa; Validação de instrumentos; Ética em pesquisa
5 Ciência da enfermagem: Desenvolvimento de teorias; Ensaios de intervenções; Ciência da implementação; Tecnologias do cuidado; Políticas de saúde
5 Temas atuais de pesquisa: Enfermagem de prática avançada; Saúde digital; Envelhecimento e cuidados paliativos; Resultados sensíveis à enfermagem; Desigualdades em saúde
@Psicologia|saude mental;ciencia do comportamento
1 Introdução à psicologia: O que a psicologia estuda; História; Emoções; Memória e aprendizagem; Mitos comuns
1 Pessoa e convivência: Personalidade; Desenvolvimento humano; Família e grupos; Comunicação; Saúde mental
2 Grandes abordagens: Psicanálise; Behaviorismo; Gestalt; Humanismo; Psicologia cognitiva
2 Processos psicológicos: Percepção; Atenção; Motivação; Linguagem; Inteligência
3 Formação em psicologia: Psicologia do desenvolvimento; Psicologia social; Psicopatologia; Avaliação psicológica; Neuropsicologia; Ética profissional
3 Áreas de atuação: Clínica; Escolar; Organizacional; Hospitalar; Jurídica; Comunitária
4 Métodos de pesquisa: Delineamento experimental; Estatística aplicada; Psicometria; Pesquisa qualitativa; Revisão sistemática
4 Teorias avançadas: Terapias baseadas em evidências; Cognição social; Teoria do apego; Análise do comportamento; Teorias psicanalíticas pós-freudianas
5 Temas atuais de pesquisa: Processos de mudança em psicoterapia; Modelos transdiagnósticos; Neurociência afetiva; Psicologia cultural; Saúde mental digital
5 Epistemologia e método: Crise de replicação; Modelos de equações estruturais; Estudos longitudinais; Epistemologia da psicologia; Ciência aberta
@Neurociência|neurociencias;cerebro
1 O sistema nervoso: Partes do cérebro; Neurônios e glia; Sentidos; Reflexos; Sono
1 Base necessária: Célula; Íons e eletricidade; Proteínas e genes; Hormônios; História da neurociência
2 Como os neurônios funcionam: Potencial de ação; Sinapses; Neurotransmissores; Plasticidade; Efeito das drogas
2 Cérebro e comportamento: Memória; Emoções; Movimento; Linguagem; Doenças neurológicas
3 Neurociência celular: Canais iônicos; Transmissão sináptica; Potenciação de longa duração; Desenvolvimento neural; Neuroquímica
3 Neurociência de sistemas: Sistema visual; Sistema motor; Sistema límbico; Neuroanatomia funcional; Ritmos biológicos
4 Técnicas de pesquisa: Eletrofisiologia; Ressonância funcional; Eletroencefalografia; Optogenética; Modelos animais e ética
4 Neurociência computacional: Modelo de Hodgkin e Huxley; Redes neurais biológicas; Codificação neural; Tomada de decisão; Análise de sinais
5 Temas atuais de pesquisa: Conectoma; Consciência; Neurodegeneração; Interfaces cérebro-máquina; Neuroimunologia
5 Teoria e integração: Codificação preditiva; Dinâmica de populações neurais; Transcriptômica de célula única; Neurociência translacional; Neuroética
@Anatomia humana|anatomia;fisiologia;anatomia e fisiologia;fisiologia humana
1 Organização do corpo: Posição anatômica; Planos e eixos; Regiões do corpo; Células e tecidos; Sistemas
1 Ossos e músculos: Funções do esqueleto; Principais ossos; Articulações; Principais músculos; Contração muscular
2 Sistemas internos: Circulatório; Respiratório; Digestório; Urinário; Reprodutor
2 Controle do corpo: Sistema nervoso; Sistema endócrino; Homeostase; Sentidos; Pele
3 Anatomia por regiões: Cabeça e pescoço; Tórax; Abdome; Pelve; Membros; Neuroanatomia
3 Fisiologia dos sistemas: Eletrofisiologia; Ciclo cardíaco; Trocas gasosas; Filtração renal; Eixos hormonais
4 Anatomia aplicada: Anatomia por imagem; Anatomia cirúrgica; Variações anatômicas; Biomecânica; Embriologia clínica
4 Fisiologia avançada: Fisiologia do exercício; Regulação da pressão arterial; Integração metabólica; Fisiopatologia; Métodos experimentais
5 Pesquisa morfológica: Reconstrução em três dimensões; Morfometria; Anatomia evolutiva; Engenharia de tecidos; Biobancos e ética
5 Pesquisa em fisiologia: Sinalização celular; Modelagem de sistemas; Fisiologia de extremos; Eixo entre intestino e cérebro; Envelhecimento
@Farmacologia|farmacia;medicamentos;ciencias farmaceuticas
1 Introdução aos medicamentos: Remédio, medicamento e droga; Formas farmacêuticas; Genéricos e similares; Uso racional; Leitura da bula
1 Base de química e biologia: Moléculas orgânicas; Ácidos e bases; Células; Proteínas; Concentração e soluções
2 Caminho do medicamento: Vias de administração; Absorção; Distribuição; Metabolismo; Excreção
2 Grupos de medicamentos: Analgésicos; Antibióticos; Anti-hipertensivos; Antidiabéticos; Psicofármacos
3 Farmacocinética e farmacodinâmica: Meia-vida e depuração; Receptores; Agonistas e antagonistas; Curva dose-resposta; Interações
3 Ciências farmacêuticas: Química farmacêutica; Farmacotécnica; Controle de qualidade; Farmacognosia; Farmácia clínica
4 Pesquisa de fármacos: Planejamento de fármacos; Relação entre estrutura e atividade; Ensaios pré-clínicos; Ensaios clínicos; Toxicologia
4 Farmacologia molecular: Sinalização celular; Canais iônicos; Farmacogenética; Modelagem farmacocinética; Resistência a antimicrobianos
5 Temas atuais de pesquisa: Anticorpos e biofármacos; Degradação dirigida de proteínas; Nanotecnologia farmacêutica; Farmacologia de sistemas; Terapias de RNA
5 Inovação e regulação: Desenvolvimento translacional; Farmacovigilância avançada; Farmacoeconomia; Desenhos adaptativos; Propriedade intelectual
@Nutrição|alimentacao;nutricao humana
1 Alimentos e nutrientes: Carboidratos; Proteínas; Gorduras; Vitaminas e minerais; Água e fibras
1 Alimentação saudável: Guia alimentar brasileiro; Graus de processamento; Rótulos; Higiene dos alimentos; Cultura alimentar
2 Corpo e alimentação: Digestão e absorção; Gasto de energia; Fases da vida; Carências nutricionais; Obesidade e diabetes
2 Nutrição e saúde pública: Segurança alimentar; Alimentação escolar; Avaliação do estado nutricional; Vigilância nutricional; Educação alimentar
3 Formação em nutrição: Bioquímica da nutrição; Técnica dietética; Bromatologia; Avaliação nutricional; Dietoterapia
3 Áreas de atuação: Nutrição clínica; Nutrição esportiva; Nutrição materno-infantil; Alimentação coletiva; Saúde coletiva
4 Métodos avançados: Epidemiologia nutricional; Inquéritos alimentares; Bioestatística; Metabolismo energético; Ensaios de intervenção
4 Nutrição e doença: Nutrição em terapia intensiva; Doença renal; Câncer; Inflamação; Microbiota
5 Temas atuais de pesquisa: Nutrigenômica; Metabolômica; Nutrição de precisão; Crononutrição; Sistemas alimentares sustentáveis
5 Pesquisa e políticas: Inferência causal em nutrição; Avaliação de políticas alimentares; Determinantes comerciais da saúde; Padrões alimentares; Metanálises
@Genética|biologia molecular;biotecnologia;engenharia genetica
1 Introdução à genética: DNA, genes e cromossomos; Hereditariedade; Mendel; Dominante e recessivo; Tipos sanguíneos
1 Célula e divisão: Partes da célula; Núcleo; Mitose; Meiose; Reprodução
2 Herança e informação genética: Segunda lei de Mendel; Herança ligada ao sexo; Replicação; Transcrição e tradução; Mutações
2 Biotecnologia: Transgênicos; Clonagem; Teste de DNA; Células-tronco; Bioética
3 Genética molecular: Regulação gênica; Reparo de DNA; Técnica de PCR; Sequenciamento; Clonagem molecular
3 Genética clássica e de populações: Ligação e mapas; Citogenética; Equilíbrio de Hardy-Weinberg; Genética quantitativa; Evolução molecular
4 Genômica: Montagem de genomas; Estudos de associação; Transcriptômica; Bioinformática; Epigenética
4 Técnicas avançadas: Edição com CRISPR; Modelos animais; Genética reversa; Proteômica; Análise estatística genética
5 Temas atuais de pesquisa: Célula única; Terapia gênica; Biologia sintética; Genoma não codificante; Paleogenômica
5 Integração e ética: Redes gênicas; Inferência causal genética; Escores poligênicos; Governança da edição genética; Diversidade em bancos genômicos
@Veterinária|medicina veterinaria;saude animal
1 Introdução à veterinária: Papel do veterinário; Espécies domésticas; Bem-estar animal; Zoonoses; Vacinas
1 Base biológica: Células e tecidos; Sistemas do corpo; Microrganismos; Parasitas; Alimentação animal
2 Cuidados e manejo: Manejo de cães e gatos; Manejo de bovinos e equinos; Contenção segura; Higiene; Reprodução
2 Saúde pública: Raiva e leishmaniose; Inspeção de alimentos; Vigilância; Antimicrobianos; Saúde única
3 Ciclo básico: Anatomia comparada; Fisiologia veterinária; Patologia; Parasitologia; Farmacologia
3 Clínica e produção: Semiologia; Clínica de pequenos animais; Clínica de grandes animais; Cirurgia; Reprodução animal; Produção animal
4 Aprofundamento clínico: Diagnóstico por imagem; Anestesiologia; Oncologia veterinária; Epidemiologia; Bioestatística
4 Pesquisa veterinária: Desenho experimental; Ética no uso de animais; Imunologia veterinária; Biotecnologia da reprodução; Doenças infecciosas
5 Temas atuais de pesquisa: Resistência a antimicrobianos; Doenças emergentes; Genômica animal; Medicina regenerativa; Conservação da fauna
5 Saúde única avançada: Modelagem de epidemias; Vigilância integrada; Mudança climática e doenças; Vacinas novas; Políticas sanitárias
@Agronomia|agricultura;agropecuaria;engenharia agronomica;tecnico em agropecuaria
1 Introdução à agricultura: História da agricultura; Solo, água e clima; Partes da planta; Ciclo das culturas; Agricultura familiar
1 Base necessária: Fotossíntese; Nutrientes; Ecossistemas; Medidas de área; Ferramentas e segurança
2 Produção vegetal: Preparo do solo; Adubação; Plantio e colheita; Irrigação; Pragas e doenças
2 Produção e mercado: Hortas; Grãos; Criação animal; Cooperativas; Agroecologia
3 Ciências do solo e das plantas: Gênese e classificação do solo; Fertilidade; Fisiologia vegetal; Fitopatologia; Entomologia; Melhoramento de plantas
3 Engenharia e gestão rural: Hidráulica e irrigação; Mecanização; Topografia; Economia rural; Legislação ambiental
4 Pesquisa agronômica: Experimentação agrícola; Estatística; Manejo integrado; Biotecnologia vegetal; Física do solo
4 Agricultura de precisão: Sensoriamento remoto; Geoestatística; Sensores; Modelagem de culturas; Manejo da água
5 Temas atuais de pesquisa: Microbioma do solo; Seleção genômica; Sequestro de carbono; Adaptação ao clima; Edição genética de plantas
5 Sistemas sustentáveis: Integração lavoura, pecuária e floresta; Serviços ecossistêmicos; Segurança alimentar; Bioinsumos; Políticas agrícolas
@Ecologia|meio ambiente;gestao ambiental;ciencias ambientais;engenharia ambiental
1 Introdução à ecologia: Espécie, população e comunidade; Cadeias alimentares; Ecossistemas; Biomas brasileiros; Biodiversidade
1 Ambiente e sociedade: Água; Lixo e reciclagem; Poluição; Energia; Consumo consciente
2 Relações ecológicas: Predação e competição; Mutualismo; Ciclos da matéria; Sucessão ecológica; Dinâmica de populações
2 Problemas ambientais: Desmatamento; Efeito estufa; Extinção; Unidades de conservação; Código Florestal
3 Ecologia teórica e aplicada: Nicho ecológico; Modelos populacionais; Ecologia de comunidades; Biogeografia; Limnologia; Ecologia de paisagens
3 Gestão ambiental: Licenciamento; Avaliação de impacto; Recuperação de áreas; Geoprocessamento; Saneamento
4 Métodos de pesquisa: Amostragem; Estatística multivariada; Modelos de distribuição; Análise em R; Ecologia molecular
4 Conservação: Fragmentação; Manejo de espécies; Serviços ecossistêmicos; Restauração; Planejamento da conservação
5 Temas atuais de pesquisa: Pontos de não retorno; Mudanças globais; Ecologia funcional; Macroecologia; Redes ecológicas
5 Ciência e decisão: Modelagem de cenários; Conhecimento tradicional; Governança ambiental; Economia ecológica; Síntese de evidências
@Geologia|ciencias da terra;geociencias;paleontologia
1 A Terra por dentro: Camadas da Terra; Minerais; Rochas; Placas tectônicas; Tempo geológico
1 Paisagem e tempo: Erosão; Vulcões; Terremotos; Fósseis; Solos
2 Processos geológicos: Ciclo das rochas; Dobras e falhas; Bacias sedimentares; Águas subterrâneas; Datação
2 Vida e recursos: Eras geológicas; Extinções; Dinossauros; Petróleo; Mineração no Brasil
3 Formação em geologia: Mineralogia; Petrologia; Sedimentologia; Estratigrafia; Geologia estrutural; Paleontologia
3 Geologia aplicada: Mapeamento geológico; Hidrogeologia; Geotecnia; Geofísica; Geologia econômica
4 Métodos avançados: Geoquímica isotópica; Geocronologia; Sensoriamento remoto; Modelagem de bacias; Microscopia e análise química
4 Tectônica e evolução: Tectônica global; Metamorfismo; Magmatismo; Paleoclima; Filogenia de fósseis
5 Temas atuais de pesquisa: Início da tectônica de placas; Origem da vida; Dinâmica do manto; Geologia planetária; Antropoceno
5 Recursos e riscos: Minerais críticos; Armazenamento de carbono; Previsão de riscos; Paleobiologia quantitativa; Sistema Terra
@Estatística|probabilidade;probabilidade e estatistica;bioestatistica
1 Primeiros conceitos: População e amostra; Tipos de variáveis; Tabelas e gráficos; Porcentagem; Média, mediana e moda
1 Base matemática: Frações e razões; Potências; Conjuntos; Contagem; Leitura de dados
2 Estatística descritiva: Quartis; Variância e desvio padrão; Histogramas; Correlação; Leitura crítica de pesquisas
2 Probabilidade: Eventos; Probabilidade condicional; Teorema de Bayes; Distribuição binomial; Distribuição normal
3 Inferência: Estimadores; Intervalos de confiança; Testes de hipóteses; Análise de variância; Testes não paramétricos
3 Modelos: Regressão linear; Regressão logística; Séries temporais; Amostragem; Programação em R ou Python
4 Teoria estatística: Verossimilhança; Suficiência; Teoria assintótica; Modelos lineares generalizados; Processos estocásticos
4 Métodos avançados: Inferência bayesiana; Monte Carlo com cadeias de Markov; Análise multivariada; Modelos mistos; Análise de sobrevivência
5 Temas atuais de pesquisa: Alta dimensão; Inferência causal; Métodos não paramétricos bayesianos; Aprendizado estatístico; Dados funcionais
5 Fundamentos avançados: Teoria da medida; Processos empíricos; Teoria da decisão; Concentração de medida; Inferência pós-seleção
@Cálculo|calculo diferencial e integral;analise matematica;calculo 1
1 Base de álgebra: Frações; Potências e raízes; Fatoração; Equações; Desigualdades
1 Funções: Conceito de função; Gráficos; Função linear; Função quadrática; Plano cartesiano
2 Funções importantes: Exponencial; Logarítmica; Trigonométricas; Composta e inversa; Polinômios
2 Ideia de limite: Sequências; Limite por gráfico; Continuidade; Taxa de variação; Reta tangente
3 Cálculo em uma variável: Limites; Derivadas; Regra da cadeia; Otimização; Integrais; Teorema fundamental do cálculo; Técnicas de integração
3 Várias variáveis e séries: Séries de potências; Derivadas parciais; Integrais múltiplas; Teoremas de Green, Stokes e Gauss; Equações diferenciais
4 Análise: Construção dos reais; Topologia da reta; Convergência uniforme; Integral de Lebesgue; Espaços métricos
4 Análise avançada: Análise funcional; Análise complexa; Equações diferenciais parciais; Espaços de Sobolev; Variedades
5 Temas atuais de pesquisa: Regularidade de equações parciais; Análise harmônica; Análise geométrica; Teoria geométrica da medida; Análise estocástica
5 Problemas e aplicações: Navier-Stokes; Transporte ótimo; Teoria espectral; Problemas inversos; Análise numérica avançada
@Programação|desenvolvimento de software;desenvolvimento web;engenharia de software;ciencia da computacao;analise e desenvolvimento de sistemas;logica de programacao;computacao
1 Lógica de programação: Algoritmos; Variáveis; Condições; Repetições; Funções
1 Primeiros programas: Instalar o ambiente; Entrada e saída; Listas; Textos; Encontrar erros
2 Desenvolvimento inicial: HTML e CSS; JavaScript ou Python; Orientação a objetos; Git; Banco de dados e SQL
2 Resolução de problemas: Busca e ordenação; Dicionários; Arquivos; Consumo de APIs; Projeto simples
3 Fundamentos da computação: Estruturas de dados; Complexidade; Sistemas operacionais; Redes; Arquitetura de computadores; Compiladores
3 Engenharia de software: Requisitos; Padrões de projeto; Testes; Arquitetura; Integração contínua; Segurança
4 Computação avançada: Sistemas distribuídos; Teoria da computação; Concorrência; Otimização de desempenho; Métodos formais
4 Pesquisa em software: Engenharia de software experimental; Mineração de repositórios; Análise de programas; Evolução de software; Interação humano-computador
5 Temas atuais de pesquisa: Verificação automática de programas; Síntese de programas; Consistência distribuída; Teoria de tipos; Complexidade computacional
5 Computação na fronteira: Computação quântica; Engenharia de software com IA; Sistemas ciberfísicos; Privacidade computacional; Computação sustentável
@Ciência de dados|analise de dados;data science;big data
1 Introdução aos dados: Tipos de dados; Planilhas; Gráficos; Médias e porcentagens; Perguntas de negócio
1 Base necessária: Lógica de programação; Python inicial; Estatística básica; Organização de arquivos; Privacidade e LGPD
2 Análise de dados: Limpeza de dados; SQL; Pandas; Visualização; Análise exploratória
2 Estatística aplicada: Probabilidade; Amostragem; Correlação; Testes de hipóteses; Painéis e relatórios
3 Modelagem: Regressão; Classificação; Agrupamento; Validação; Seleção de variáveis; Séries temporais
3 Engenharia de dados: Modelagem de bancos; Processos de carga; Processamento distribuído; Nuvem; Publicação de modelos
4 Métodos avançados: Modelos de conjunto; Aprendizado profundo; Inferência bayesiana; Processamento de linguagem; Experimentos controlados
4 Dados e decisão: Inferência causal; Modelos interpretáveis; Viés e justiça; Reprodutibilidade; Otimização
5 Temas atuais de pesquisa: Aprendizado autossupervisionado; Dados em grafos; Quantificação de incerteza; Aprendizado federado; Descoberta causal
5 Teoria e responsabilidade: Teoria do aprendizado; Privacidade diferencial; Mudança de distribuição; Auditoria de algoritmos; Ciência aberta
@Inteligência artificial|machine learning;aprendizado de maquina;ia
1 Introdução à IA: O que é IA; História; Usos no dia a dia; Dados e exemplos; Limites e cuidados
1 Base necessária: Lógica de programação; Python; Vetores e matrizes; Probabilidade; Funções
2 Primeiros modelos: Aprendizado supervisionado; Regressão; Árvores de decisão; Vizinhos próximos; Avaliação de modelos
2 Uso de ferramentas: Modelos de linguagem; Boas instruções; Conferência de respostas; Bibliotecas em Python; Projeto simples
3 Aprendizado de máquina: Descida do gradiente; Regularização; Máquinas de vetores de suporte; Agrupamento; Busca e planejamento
3 Aprendizado profundo: Redes neurais; Retropropagação; Redes convolucionais; Atenção e transformers; Visão computacional; Processamento de linguagem
4 Métodos avançados: Modelos generativos; Aprendizado por reforço; Modelos probabilísticos; Ajuste fino; Interpretabilidade
4 Pesquisa em IA: Desenho de experimentos; Comparação justa de modelos; Otimização; Leitura e reprodução de artigos; Ética
5 Temas atuais de pesquisa: Alinhamento e segurança; Raciocínio em modelos de linguagem; Generalização; Aprendizado contínuo; Causalidade
5 Teoria e impacto: Teoria do aprendizado profundo; Interpretabilidade mecanística; Robustez; Agentes e sistemas múltiplos; Governança da IA
@Segurança da informação|ciberseguranca;seguranca cibernetica;redes de computadores;redes
1 Segurança no dia a dia: Senhas; Verificação em duas etapas; Golpes por mensagem; Cópias de segurança; Privacidade
1 Base de redes: Como a internet funciona; Endereços IP; Roteadores; Navegadores; Sistemas operacionais
2 Conceitos de segurança: Confidencialidade, integridade e disponibilidade; Malware; Firewall; Criptografia básica; LGPD
2 Redes na prática: Modelo TCP/IP; DNS e HTTP; Sub-redes; Redes sem fio; Linux
3 Proteção de sistemas: Criptografia simétrica e assimétrica; Segurança de aplicações web; Controle de acesso; Monitoramento; Resposta a incidentes
3 Gestão e avaliação: Normas ISO 27001 e 27002; Análise de riscos; Testes de invasão autorizados; Perícia digital; Continuidade
4 Métodos avançados: Protocolos criptográficos; Análise de malware; Segurança em nuvem; Detecção de anomalias; Arquitetura de confiança zero
4 Pesquisa em segurança: Modelos de ameaça; Provas de segurança; Privacidade; Segurança de software; Ética e divulgação responsável
5 Temas atuais de pesquisa: Criptografia pós-quântica; Computação sobre dados cifrados; Provas de conhecimento zero; Segurança de IA; Cadeia de fornecimento
5 Sistemas e sociedade: Verificação formal; Segurança de hardware; Anonimato; Segurança centrada nas pessoas; Políticas cibernéticas
@Engenharia civil|construcao civil;tecnico em edificacoes;edificacoes
1 Introdução à construção: Etapas de uma obra; Materiais; Ferramentas; Leitura de plantas; Segurança
1 Base necessária: Áreas e volumes; Trigonometria; Forças; Unidades; Desenho técnico
2 Técnicas construtivas: Fundações simples; Alvenaria; Concreto; Instalações; Orçamento
2 Terreno e projeto: Topografia; Tipos de solo; Desenho por computador; Cronograma; Normas
3 Estruturas e materiais: Resistência dos materiais; Teoria das estruturas; Concreto armado; Estruturas de aço; Materiais de construção
3 Solo, água e transporte: Mecânica dos solos; Fundações; Hidráulica; Hidrologia; Saneamento; Estradas
4 Análise avançada: Método dos elementos finitos; Dinâmica das estruturas; Concreto protendido; Geotecnia avançada; Confiabilidade
4 Gestão e pesquisa: Modelagem da informação da construção; Patologia das construções; Ensaios; Avaliação do ciclo de vida; Construção enxuta
5 Temas atuais de pesquisa: Materiais de baixo carbono; Monitoramento de estruturas; Impressão 3D em construção; Mecânica do dano; Interação entre solo e estrutura
5 Infraestrutura do futuro: Resiliência climática; Gêmeos digitais; Economia circular; Modelagem em várias escalas; Otimização estrutural
@Engenharia elétrica|eletrica;eletronica;eletrotecnica;tecnico em eletrotecnica;eletricidade
1 Eletricidade básica: Corrente, tensão e resistência; Lei de Ohm; Potência; Segurança; Uso do multímetro
1 Base necessária: Equações; Trigonometria; Números complexos; Carga elétrica; Magnetismo
2 Circuitos e instalações: Série e paralelo; Leis de Kirchhoff; Instalações residenciais; Corrente alternada; Norma NBR 5410
2 Eletrônica inicial: Resistores e capacitores; Diodos; Transistores; Portas lógicas; Arduino
3 Fundamentos de engenharia: Análise de circuitos; Eletromagnetismo; Sinais e sistemas; Eletrônica analógica; Eletrônica digital
3 Energia e controle: Máquinas elétricas; Sistemas de potência; Eletrônica de potência; Controle; Telecomunicações
4 Métodos avançados: Controle moderno; Processamento digital de sinais; Estabilidade de sistemas elétricos; Eletromagnetismo computacional; Otimização
4 Pesquisa aplicada: Energias renováveis; Microeletrônica; Acionamentos; Comunicações sem fio; Sistemas embarcados
5 Temas atuais de pesquisa: Redes elétricas inteligentes; Semicondutores de banda larga; Controle robusto; Armazenamento de energia; Fotônica integrada
5 Sistemas do futuro: Redes com inversores; Internet das coisas; Comunicação de sexta geração; Controle por aprendizado; Segurança de sistemas elétricos
@Engenharia mecânica|mecanica;mecanica automotiva;mecatronica;tecnico em mecanica
1 Introdução à mecânica: Máquinas simples; Ferramentas; Medidas e paquímetro; Segurança; Materiais
1 Base necessária: Forças; Energia; Calor; Geometria; Desenho técnico
2 Máquinas e processos: Motores; Transmissão; Lubrificação; Soldagem; Usinagem
2 Manutenção: Manutenção preventiva; Rolamentos; Hidráulica e pneumática; Tolerâncias; Leitura de projetos
3 Ciências da engenharia: Estática e dinâmica; Resistência dos materiais; Termodinâmica; Mecânica dos fluidos; Transferência de calor
3 Projeto e fabricação: Elementos de máquinas; Vibrações; Processos de fabricação; Controle; Projeto assistido por computador
4 Análise avançada: Mecânica do contínuo; Elementos finitos; Fluidodinâmica computacional; Fadiga e fratura; Combustão
4 Pesquisa experimental: Instrumentação; Análise de incertezas; Tribologia; Caracterização de materiais; Otimização de projeto
5 Temas atuais de pesquisa: Manufatura aditiva; Turbulência; Robótica avançada; Metamateriais; Transferência de calor em microescala
5 Energia e sistemas: Hidrogênio; Gêmeos digitais; Mecânica em várias escalas; Eficiência energética; Biomecânica
@Arquitetura|arquitetura e urbanismo;urbanismo;design de interiores
1 Introdução à arquitetura: Espaço, forma e função; Escala; Desenho à mão; Elementos da casa; Arquitetos brasileiros
1 Base visual: Perspectiva; Cor; Luz; Geometria; Proporção
2 Representação e história: Plantas, cortes e fachadas; Maquetes; Arquitetura clássica; Modernismo; Patrimônio
2 Projeto inicial: Programa de necessidades; Fluxos; Conforto; Ergonomia; Acessibilidade
3 Projeto e técnica: Projeto arquitetônico; Sistemas estruturais; Conforto ambiental; Instalações; Modelagem digital
3 Cidade: Urbanismo; Planejamento urbano; Paisagismo; Habitação social; Estatuto da Cidade
4 Teoria e crítica: Teoria da arquitetura; História urbana; Preservação; Fenomenologia do espaço; Métodos de pesquisa
4 Tecnologia e ambiente: Simulação de desempenho; Projeto paramétrico; Morfologia urbana; Avaliação pós-ocupação; Sustentabilidade
5 Temas atuais de pesquisa: Direito à cidade; Urbanismo e clima; Arquitetura decolonial; Fabricação digital; Informalidade urbana
5 Pesquisa avançada: Pesquisa por projeto; Historiografia; Ciência das cidades; Políticas habitacionais; Epistemologia da arquitetura
@Direito penal|penal;direito criminal;processo penal
1 Introdução ao direito penal: Crime e contravenção; Para que serve a pena; Constituição e garantias; Código Penal; Vocabulário jurídico
1 Princípios: Legalidade; Anterioridade; Presunção de inocência; Humanidade das penas; Insignificância
2 Parte geral: Aplicação da lei penal; Tipicidade; Dolo e culpa; Tentativa; Excludentes de ilicitude; Concurso de pessoas
2 Crimes mais cobrados: Homicídio; Lesão corporal; Furto e roubo; Estelionato; Crimes contra a administração pública
3 Teoria do crime e da pena: Culpabilidade; Teoria do erro; Imputação objetiva; Dosimetria; Extinção da punibilidade
3 Processo e leis especiais: Inquérito policial; Ação penal; Provas; Prisões cautelares; Lei de Drogas; Lei Maria da Penha; Execução penal
4 Dogmática avançada: Funcionalismo penal; Autoria e domínio do fato; Bem jurídico; Direito penal econômico; Direito penal comparado
4 Criminologia e pesquisa: Teorias criminológicas; Política criminal; Encarceramento; Pesquisa empírica; Análise de jurisprudência
5 Temas atuais de pesquisa: Legitimidade da pena; Direito penal do risco; Crimes digitais; Justiça restaurativa; Direito penal internacional
5 Teoria e método: Filosofia do direito penal; Garantismo; Criminologia crítica; Responsabilidade da pessoa jurídica; Metodologia dogmática
@Direito civil|civil;processo civil;direito
1 Introdução ao direito: O que é norma; Ramos do direito; Fontes; Código Civil; Vocabulário jurídico
1 Pessoas e bens: Pessoa natural; Capacidade; Pessoa jurídica; Domicílio; Tipos de bens
2 Parte geral: Lei de Introdução às Normas do Direito Brasileiro; Negócio jurídico; Defeitos do negócio; Prescrição e decadência; Prova
2 Direitos do cotidiano: Contratos simples; Direito do consumidor; Posse e propriedade; Casamento e união estável; Herança
3 Obrigações e contratos: Teoria das obrigações; Inadimplemento; Teoria dos contratos; Contratos em espécie; Responsabilidade civil
3 Coisas, família e processo: Direitos reais; Direito de família; Sucessões; Processo de conhecimento; Recursos; Execução
4 Teoria avançada: Constitucionalização do direito civil; Boa-fé objetiva; Função social; Análise econômica do direito; Direito comparado
4 Pesquisa jurídica: Metodologia jurídica; Pesquisa de jurisprudência; Hermenêutica; Direitos da personalidade; Proteção de dados
5 Temas atuais de pesquisa: Contratos digitais; Responsabilidade por inteligência artificial; Novas famílias; Herança digital; Danos ambientais
5 Fundamentos: Teoria do direito privado; História do direito civil; Causalidade; Teorias da justiça; Harmonização internacional
@Direito do trabalho|trabalhista;direito trabalhista;clt
1 Introdução: História dos direitos trabalhistas; CLT; Empregado e empregador; Carteira de trabalho; Direitos na Constituição
1 Direitos básicos: Salário; Jornada; Férias; Décimo terceiro; FGTS
2 Contrato de trabalho: Tipos de contrato; Alteração; Suspensão e interrupção; Rescisão; Aviso prévio
2 Proteções: Horas extras; Adicionais; Estabilidade; Trabalho da mulher; Segurança e saúde
3 Direito individual: Princípios; Relação de emprego; Terceirização; Equiparação salarial; Reforma trabalhista
3 Direito coletivo e processo: Sindicatos; Convenções e acordos coletivos; Greve; Reclamação trabalhista; Recursos trabalhistas
4 Aprofundamento: Direito internacional do trabalho; Convenções da OIT; Direitos fundamentais no trabalho; Direito comparado; Assédio
4 Pesquisa: Sociologia do trabalho; Pesquisa de jurisprudência; Economia do trabalho; Negociação coletiva; Metodologia jurídica
5 Temas atuais de pesquisa: Trabalho por plataformas; Subordinação algorítmica; Trabalho análogo ao escravo; Direito à desconexão; Transição justa
5 Teoria: Futuro da regulação do trabalho; Autonomia coletiva; Cadeias globais; Trabalho de cuidado; Epistemologia jurídica
@Economia|ciencias economicas;microeconomia;macroeconomia
1 Introdução à economia: Escassez e escolha; Oferta e demanda; Moeda; Inflação; PIB
1 Economia do dia a dia: Juros; Orçamento; Impostos; Emprego; Consumo
2 Mercados e governo: Elasticidade; Tipos de mercado; Banco Central; Política fiscal; Comércio exterior
2 Economia brasileira: Industrialização; Plano Real; Desigualdade; Contas públicas; Setores da economia
3 Teoria econômica: Teoria do consumidor; Teoria da firma; Modelo IS-LM; Crescimento; Teoria dos jogos; Economia internacional
3 Métodos e história: Matemática para economia; Econometria; Pensamento econômico; Contabilidade social; Economia do setor público
4 Teoria avançada: Equilíbrio geral; Modelos dinâmicos; Economia da informação; Organização industrial; Economia do trabalho
4 Econometria avançada: Dados em painel; Variáveis instrumentais; Diferenças em diferenças; Séries temporais; Experimentos
5 Temas atuais de pesquisa: Agentes heterogêneos; Economia comportamental; Desenvolvimento; Economia do clima; Desenho de mercados
5 Pesquisa de fronteira: Identificação causal; Modelos estruturais; Aprendizado de máquina em economia; Macrofinanças; Economia política
@Administração|gestao;gestao de empresas;negocios;empreendedorismo;recursos humanos;logistica
1 Introdução à administração: O que é uma organização; Planejar, organizar, dirigir e controlar; Áreas da empresa; Liderança; Atendimento
1 Base necessária: Porcentagem e juros; Comunicação; Planilhas; Organização do tempo; Ética
2 Rotinas de gestão: Finanças; Marketing; Pessoas; Estoque e logística; Plano de negócios
2 Teorias da administração: Taylor e Fayol; Relações humanas; Burocracia; Teoria de sistemas; Contingência
3 Gestão das áreas: Estratégia; Finanças corporativas; Gestão de pessoas; Operações; Marketing; Projetos
3 Decisão e pesquisa: Estatística aplicada; Pesquisa operacional; Contabilidade gerencial; Comportamento organizacional; Sistemas de informação
4 Teoria organizacional: Teoria institucional; Visão baseada em recursos; Cultura e poder; Governança; Inovação
4 Métodos de pesquisa: Estudo de caso; Levantamentos; Análise qualitativa; Modelos estatísticos; Revisão de literatura
5 Temas atuais de pesquisa: Capacidades dinâmicas; Ecossistemas de inovação; Transformação digital; Sustentabilidade; Trabalho e algoritmos
5 Teoria e método: Construção de teoria; Epistemologia; Estudos críticos; Métodos multinível; Grandes desafios sociais
@Contabilidade|ciencias contabeis;contabilidade geral
1 Primeiros conceitos: Para que serve; Bens, direitos e obrigações; Patrimônio líquido; Receitas e despesas; Fluxo de caixa
1 Base necessária: Porcentagem; Juros; Documentos fiscais; Planilhas; Tipos de empresa
2 Escrituração: Contas; Débito e crédito; Partidas dobradas; Livros contábeis; Balancete
2 Demonstrações: Balanço patrimonial; Demonstração do resultado; Fluxo de caixa; Estoques; Depreciação
3 Contabilidade societária: Pronunciamentos do CPC; Ativos e passivos; Consolidação; Análise das demonstrações; Combinação de negócios
3 Outras áreas: Custos; Contabilidade tributária; Contabilidade pública; Auditoria; Perícia; Controladoria
4 Teoria e pesquisa: Teoria da contabilidade; Normas internacionais; Qualidade da informação; Métodos quantitativos; Gerenciamento de resultados
4 Finanças e controle: Avaliação de empresas; Governança; Mercado de capitais; Controle gerencial; Tributação avançada
5 Temas atuais de pesquisa: Relatos de sustentabilidade; Criptoativos; Relevância da informação contábil; Auditoria com dados; Conservadorismo
5 Teoria e método: Teoria positiva; Pesquisa crítica; Incentivos e contratos; Economia da divulgação; Inferência causal
@Marketing|marketing digital;publicidade;publicidade e propaganda;comunicacao;jornalismo
1 Introdução ao marketing: Necessidade e desejo; Público; Produto, preço, praça e promoção; Marca; Ética
1 Comunicação básica: Mensagem e canal; Texto claro; Imagem; Redes sociais; Atendimento
2 Prática inicial: Pesquisa de mercado; Persona; Calendário de conteúdo; Anúncios; E-mail
2 Medição: Funil; Alcance e conversão; Busca orgânica; Testes; Relatórios
3 Estratégia: Segmentação e posicionamento; Gestão de marcas; Preço; Canais; Plano de marketing
3 Consumidor e mídia: Comportamento do consumidor; Pesquisa quantitativa; Planejamento de mídia; Criação; Análise de dados
4 Métodos avançados: Modelagem de marketing; Valor do cliente; Experimentos; Análise conjunta; Pesquisa qualitativa
4 Teoria: Teoria da cultura do consumo; Marketing de serviços; Relacionamento; Semiótica; Teorias da comunicação
5 Temas atuais de pesquisa: Influência e plataformas; Privacidade; Decisões por algoritmo; Consumo sustentável; Neuromarketing
5 Teoria e método: Lógica dominante de serviço; Causalidade em publicidade; Modelos estruturais; Estudos críticos; Consumo e identidade
@Finanças|financas pessoais;educacao financeira;investimentos;mercado financeiro
1 Dinheiro no dia a dia: Orçamento; Dívidas; Reserva de emergência; Juros simples e compostos; Golpes financeiros
1 Base necessária: Porcentagem; Inflação; Planilhas; Bancos e serviços; Metas
2 Produtos financeiros: Poupança e títulos públicos; Renda fixa; Ações; Fundos; Seguros e previdência
2 Risco e retorno: Liquidez; Diversificação; Imposto; Taxas; Perfil de risco
3 Teoria financeira: Valor presente líquido; Taxa interna de retorno; Teoria de carteiras; Modelo CAPM; Análise de demonstrações
3 Mercados e empresas: Estrutura de capital; Derivativos; Avaliação de empresas; Renda fixa avançada; Regulação
4 Finanças avançadas: Apreçamento de ativos; Cálculo estocástico; Modelo de Black e Scholes; Econometria financeira; Governança
4 Pesquisa: Eficiência de mercado; Modelos de fatores; Finanças comportamentais; Estudos de evento; Gestão de risco
5 Temas atuais de pesquisa: Microestrutura de mercado; Risco sistêmico; Finanças climáticas; Intermediação financeira; Finanças digitais
5 Teoria e método: Apreçamento em tempo contínuo; Modelos com fricções; Finanças das famílias; Identificação causal; Aprendizado de máquina em finanças
@Antropologia|cultura;ciencias sociais;etnologia
1 Introdução à antropologia: Cultura; Diversidade; Etnocentrismo e relativismo; Povos indígenas; Trabalho de campo
1 Ser humano: Evolução humana; Linguagem; Família; Rituais; Identidade
2 Temas centrais: Parentesco; Religião e magia; Raça e etnia; Gênero; Patrimônio cultural
2 Brasil: Povos originários; Culturas afro-brasileiras; Quilombos; Darcy Ribeiro; Gilberto Freyre
3 Escolas antropológicas: Evolucionismo; Franz Boas; Funcionalismo de Malinowski; Estruturalismo de Lévi-Strauss; Interpretação de Geertz
3 Método e áreas: Etnografia; Antropologia política; Antropologia urbana; Etnologia indígena; Antropologia econômica
4 Teoria contemporânea: Teoria da prática; Pós-colonialismo; Perspectivismo ameríndio; Antropologia da ciência; Corpo e saúde
4 Pesquisa: Projeto etnográfico; Ética no campo; Escrita etnográfica; Antropologia visual; Arquivos
5 Temas atuais de pesquisa: Virada ontológica; Estudos multiespécies; Antropoceno; Antropologia digital; Infraestruturas
5 Teoria e autoria: Etnografia multissituada; Decolonialidade; Antropologias indígenas; Colaboração com comunidades; Crítica da representação
@Arqueologia|egiptologia;pre historia
1 Introdução à arqueologia: O que a arqueologia estuda; Vestígios; Sítios; Pré-história; Patrimônio
1 Linha do tempo: Paleolítico; Neolítico; Primeiras cidades; Egito antigo; Povoamento das Américas
2 Métodos iniciais: Escavação; Estratigrafia; Datação por carbono 14; Cerâmica e pedra; Registro
2 Arqueologia no Brasil: Serra da Capivara; Lagoa Santa; Sambaquis; Cerâmica marajoara; Legislação do patrimônio
3 Formação em arqueologia: Teoria arqueológica; Análise de materiais; Zooarqueologia; Arqueobotânica; Bioarqueologia
3 Campos: Arqueologia histórica; Clássica; Amazônica; Subaquática; Gestão do patrimônio
4 Métodos avançados: Geoprocessamento; Arqueometria; Análise espacial; Estatística arqueológica; Isótopos
4 Teoria: Processualismo; Pós-processualismo; Arqueologia da paisagem; Gênero; Cultura material
5 Temas atuais de pesquisa: DNA antigo; Urbanismo amazônico; Origem da agricultura; Povoamento americano; Mudança climática e sociedades
5 Ética e teoria: Arqueologia comunitária; Repatriação; Arqueologia indígena; Modelos computacionais; Virada material
@Ciência política|politica;relacoes internacionais;geopolitica;teoria politica
1 Introdução à política: Estado, governo e nação; Democracia; Três poderes; Cidadania; Partidos
1 Política no mundo: Países e fronteiras; ONU; Diplomacia; Guerra e paz; Globalização
2 Instituições: Sistemas de governo; Sistemas eleitorais; Federalismo; Políticas públicas; Grupos de pressão
2 Pensamento político: Maquiavel; Hobbes, Locke e Rousseau; Montesquieu; Liberalismo; Socialismo
3 Formação em ciência política: Teoria política moderna; Política comparada; Política brasileira; Comportamento eleitoral; Análise de políticas públicas
3 Relações internacionais: Realismo; Liberalismo internacional; Construtivismo; Economia política internacional; Direito internacional; Política externa brasileira
4 Métodos de pesquisa: Estudo de casos comparados; Métodos quantitativos; Análise de conteúdo; Escolha racional; Rastreamento de processos
4 Teoria avançada: Teorias da democracia; Representação; Instituições; Justiça; Segurança internacional
5 Temas atuais de pesquisa: Crise da democracia; Populismo; Desinformação; Ordem internacional; Política do clima
5 Teoria e método: Inferência causal; Teoria crítica; Relações internacionais do Sul Global; Economia política comparada; Texto como dado
@Mitologia|mitologia grega;mitologia nordica;mitos
1 Introdução aos mitos: Mito, lenda e fábula; Função dos mitos; Mitos de criação; Heróis; Símbolos
1 Mitologia grega: Titãs; Deuses do Olimpo; Hércules; Perseu e Medusa; Guerra de Troia
2 Outras tradições: Mitologia romana; Nórdica; Egípcia; Orixás; Mitos indígenas brasileiros
2 Leitura das fontes: Ilíada e Odisseia; Teogonia; Metamorfoses; Edas; Livro dos Mortos
3 Estudo dos mitos: Mito e rito; Tragédia grega; Mitologia comparada; Iconografia; Tradição oral
3 Teorias do mito: James Frazer; Mircea Eliade; Lévi-Strauss; Jung e os arquétipos; Joseph Campbell e suas críticas
4 Pesquisa de fontes: Filologia; Crítica textual; Epigrafia; Recepção dos clássicos; Análise de narrativa
4 Contextos históricos: Religião grega; Religiões indo-europeias; Oriente Próximo; Mito e poder; Cosmologias ameríndias
5 Temas atuais de pesquisa: Mito e cognição; Leituras de gênero; Crítica decolonial; Filogenia de narrativas; Mito na cultura digital
5 Teoria avançada: Limites da comparação; Mito e história; Oralidade e escrita; Papiros e novas fontes; Historiografia do mito
@Linguística|estudo das linguas;fonetica
1 Introdução à linguística: Língua e linguagem; Variação; Preconceito linguístico; Sons e letras; Línguas do mundo
1 Base de gramática: Classes de palavras; Frase e oração; Significado; Texto; Alfabeto fonético
2 Níveis da língua: Fonética; Fonologia; Morfologia; Sintaxe; Semântica
2 Língua e sociedade: Português brasileiro; Línguas indígenas; Libras; Aquisição da linguagem; Mudança linguística
3 Teorias linguísticas: Saussure; Gerativismo de Chomsky; Funcionalismo; Sociolinguística; Pragmática
3 Análise: Análise do discurso; Linguística textual; Linguística histórica; Psicolinguística; Linguística de corpus
4 Teoria avançada: Sintaxe minimalista; Semântica formal; Teoria da otimidade; Gramática de construções; Tipologia
4 Pesquisa: Trabalho de campo; Fonética acústica; Experimentos; Estatística; Documentação de línguas
5 Temas atuais de pesquisa: Evolução da linguagem; Neurolinguística; Línguas ameaçadas; Interfaces da gramática; Modelos de linguagem e linguística
5 Teoria e método: Universais e diversidade; Mudança em curso; Modelagem computacional; Línguas de sinais; Linguística e decolonialidade
@Inglês|lingua inglesa;ingles instrumental
1 Primeiros passos: Alfabeto e sons; Cumprimentos; Verbo to be; Números e horas; Vocabulário do dia a dia
1 Gramática inicial: Pronomes; Artigos; Presente simples; Presente contínuo; There is e there are
2 Nível intermediário: Passado simples; Futuro; Comparativos; Verbos modais; Presente perfeito
2 Leitura e conversa: Palavras cognatas e falsos amigos; Interpretação para o Enem; Escuta; Perguntas; E-mails
3 Nível avançado: Condicionais; Voz passiva; Discurso indireto; Phrasal verbs; Expressões; Redação
3 Inglês acadêmico: Leitura de artigos; Resumo; Apresentações; Vocabulário acadêmico; Provas de proficiência
4 Estudos da língua inglesa: Fonologia do inglês; Sintaxe do inglês; Aquisição de segunda língua; Ensino de inglês; Literaturas em inglês
4 Escrita para pesquisa: Estrutura do artigo; Argumentação; Citação e paráfrase; Resposta a pareceres; Tradução
5 Temas atuais de pesquisa: Inglês como língua franca; Variedades do inglês; Avaliação de proficiência; Letramento crítico; Tecnologia no ensino
5 Produção de alto nível: Análise de gêneros acadêmicos; Estilo; Estudos da tradução; Linguística de corpus; Ensino bilíngue
@Espanhol|lingua espanhola;castelhano
1 Primeiros passos: Alfabeto e sons; Cumprimentos; Verbos ser e estar; Números e horas; Vocabulário do dia a dia
1 Gramática inicial: Artigos; Gênero e número; Presente do indicativo; Verbo gustar; Pronomes
2 Nível intermediário: Passados; Futuro; Muy e mucho; Preposições; Imperativo
2 Leitura e conversa: Falsos amigos; Interpretação para o Enem; Escuta; Países hispânicos; Conversas cotidianas
3 Nível avançado: Subjuntivo; Condicionais; Conectores; Perífrases verbais; Expressões; Redação
3 Cultura e literatura: Cervantes; Século de Ouro; Boom latino-americano; Variedades do espanhol; Cinema
4 Estudos hispânicos: Fonologia; Sintaxe; Contraste com o português; Ensino de espanhol; Crítica literária
4 Pesquisa: Escrita acadêmica; Tradução; Análise do discurso; Linguística de corpus; Estudos culturais
5 Temas atuais de pesquisa: Contato entre português e espanhol; Políticas linguísticas; Espanhol nos Estados Unidos; Literaturas de fronteira; Línguas indígenas em contato
5 Teoria avançada: Dialetologia; Transculturação; Crítica decolonial; Memória e testemunho; Aquisição por falantes de português
@Libras|lingua brasileira de sinais;lingua de sinais
1 Primeiros passos: Alfabeto manual; Cumprimentos; Números; Família; Cultura surda
1 Base da língua: Configuração de mãos; Movimento; Localização; Expressão facial; Lei de Libras
2 Conversa cotidiana: Tempo; Perguntas; Lugares; Trabalho e escola; Classificadores iniciais
2 História e direitos: Educação de surdos no Brasil; INES; Acessibilidade; Intérprete; Identidades surdas
3 Linguística da Libras: Fonologia; Morfologia; Sintaxe espacial; Semântica; Variação
3 Ensino e interpretação: Educação bilíngue; Português como segunda língua; Técnicas de interpretação; Ética do intérprete; Escrita de sinais
4 Aprofundamento: Aquisição de línguas de sinais; Estudos surdos; Estudos da tradução; Literatura surda; Corpus de Libras
4 Pesquisa: Transcrição de vídeos; Ética com comunidades; Análise linguística; Avaliação; Materiais didáticos
5 Temas atuais de pesquisa: Simultaneidade e iconicidade; Línguas de sinais emergentes; Tradução automática; Surdocegueira; Neurolinguística dos sinais
5 Políticas e teoria: Políticas linguísticas; Epistemologias surdas; Formação de professores; Terminologia científica em Libras; Direitos linguísticos
@Pedagogia|educacao;licenciatura;magisterio;didatica
1 Introdução à educação: Para que serve a escola; História da educação; Etapas da educação básica; Papel do professor; Brincar e aprender
1 Direitos e convivência: Educação na Constituição; Estatuto da Criança e do Adolescente; Inclusão; Família e escola; Diversidade
2 Bases do ensino: LDB; BNCC; Piaget; Vygotsky; Paulo Freire
2 Prática inicial: Planejamento de aula; Avaliação; Alfabetização; Jogos; Gestão da sala
3 Formação pedagógica: Didática; Currículo; Psicologia da educação; Sociologia da educação; Metodologias de ensino
3 Áreas de atuação: Educação infantil; Anos iniciais; Educação de jovens e adultos; Educação especial; Gestão escolar
4 Pesquisa em educação: Pesquisa-ação; Etnografia escolar; Métodos quantitativos; Políticas educacionais; Formação de professores
4 Teorias avançadas: Teorias do currículo; Pedagogia histórico-crítica; Teorias da aprendizagem; Avaliação em larga escala; Tecnologia educacional
5 Temas atuais de pesquisa: Desigualdades educacionais; Educação antirracista; Efeito de políticas; Plataformas e dados na escola; Trabalho docente
5 Teoria e método: Filosofia da educação; Epistemologia da pesquisa; Educação comparada; Decolonialidade; Estudos longitudinais
@Educação física|treinamento;esportes;musculacao
1 Corpo e movimento: Benefícios da atividade física; Aquecimento; Capacidades físicas; Postura; Hidratação
1 Práticas corporais: Jogos; Esportes; Danças; Lutas; Ginástica
2 Exercício e saúde: Frequência cardíaca; Força; Resistência; Flexibilidade; Prevenção de lesões
2 Esporte e sociedade: Regras; Inclusão; Jogos Olímpicos; Mídia; Educação física na escola
3 Formação: Anatomia; Fisiologia do exercício; Biomecânica; Aprendizagem motora; Treinamento esportivo
3 Atuação: Prescrição de exercícios; Educação física escolar; Avaliação física; Populações especiais; Gestão esportiva
4 Aprofundamento: Periodização; Bioquímica do exercício; Controle motor; Psicologia do esporte; Epidemiologia da atividade física
4 Pesquisa: Desenho experimental; Estatística; Testes de laboratório; Pesquisa qualitativa; Metanálise
5 Temas atuais de pesquisa: Sinalização da hipertrofia; Exercício e envelhecimento; Genética do desempenho; Sensores vestíveis; Exercício e cérebro
5 Teoria e políticas: Sociologia do corpo; Políticas de atividade física; Individualização do treino; Comportamento sedentário; Ética no esporte
@Música|teoria musical;violao;piano;canto
1 Primeiros passos: Som e silêncio; Ritmo e pulsação; Notas; Escuta atenta; Famílias de instrumentos
1 Leitura inicial: Pentagrama; Claves; Figuras; Compasso; Cifras
2 Teoria musical: Escalas; Intervalos; Acordes; Tonalidades; Percepção
2 História e repertório: Música clássica; Samba e choro; Bossa nova; Música do mundo; Formas musicais
3 Formação musical: Harmonia; Contraponto; Análise; Arranjo; Regência; História da música
3 Prática e ensino: Técnica instrumental; Improvisação; Composição; Educação musical; Tecnologia musical
4 Análise avançada: Análise schenkeriana; Música pós-tonal; Orquestração; Etnomusicologia; Performance historicamente informada
4 Pesquisa: Pesquisa artística; Cognição musical; Acústica; Arquivos e edição; Semiótica
5 Temas atuais de pesquisa: Música espectral; Musicologia crítica; Gestualidade na performance; Computação musical; Estudos do som
5 Criação e teoria: Portfólio de composição; Teoria transformacional; Neurociência da música; Decolonialidade; Filosofia da música
@Fotografia|cinema;audiovisual;video
1 Primeiros passos: Como a câmera forma a imagem; Enquadramento; Luz; Foco; Fotografia com celular
1 Olhar e história: Primeiras fotografias; Regra dos terços; Planos; Cor; Direito de imagem
2 Técnica: Abertura; Velocidade; ISO; Lentes; Edição
2 Narrativa visual: Retrato; Fotojornalismo; Roteiro curto; Movimentos de câmera; Som
3 Linguagem e produção: Direção de fotografia; Iluminação de estúdio; Montagem; História do cinema; Produção
3 Projeto autoral: Série fotográfica; Documentário; Curadoria; Impressão; Direitos autorais
4 Teoria da imagem: Barthes e A câmara clara; Walter Benjamin; Semiótica; Teorias do cinema; Análise fílmica
4 Pesquisa: Pesquisa em arte; Arquivos visuais; Cinema brasileiro; Antropologia visual; Metodologia
5 Temas atuais de pesquisa: Imagens geradas por computador; Imagem e memória; Cinema expandido; Vigilância; Arquivos e decolonialidade
5 Teoria e criação: Filosofia da imagem; Pesquisa baseada na prática; Estudos de recepção; Ecologia das imagens; Estética contemporânea
@Design gráfico|design;ui;ux;design de produto;design digital;ilustracao
1 Primeiros passos: O que é design; Forma e espaço; Cor; Letras; Composição
1 Base visual: Contraste; Alinhamento; Repetição; Proximidade; Referências
2 Técnica: Vetor e pixel; Tipografia; Grades; Identidade visual; Preparação para impressão
2 Design digital: Pesquisa com usuários; Fluxos; Protótipos; Acessibilidade; Design adaptado a telas
3 Formação em design: História do design; Metodologia de projeto; Semiótica; Ergonomia; Sistemas de design
3 Prática avançada: Design editorial; Embalagem; Design de interação; Visualização de dados; Portfólio
4 Pesquisa em design: Pesquisa por projeto; Estudos com usuários; Design de serviços; Teoria do design; Avaliação
4 Cultura e sociedade: Design social; Design participativo; Cultura visual; Gestão do design; Sustentabilidade
5 Temas atuais de pesquisa: Design para transições; Design especulativo; Colaboração com IA; Design decolonial; Ética de interfaces
5 Teoria e método: Epistemologia do design; Conhecimento em projeto; Políticas públicas e design; Materialidade; Historiografia
@Gastronomia|culinaria;confeitaria;cozinha
1 Primeiros passos: Utensílios; Higiene; Medidas; Cortes básicos; Conservação de alimentos
1 Ingredientes: Temperos; Grãos; Carnes; Verduras; Ovos e leite
2 Técnicas: Métodos de cocção; Caldos e molhos; Massas; Pães; Sobremesas
2 Cozinhas: Cozinhas regionais brasileiras; Italiana; Francesa; Asiáticas; História da alimentação
3 Formação profissional: Cozinha clássica; Confeitaria; Panificação; Bebidas; Ciência dos alimentos
3 Gestão: Ficha técnica; Custos; Cardápio; Segurança dos alimentos; Serviço
4 Estudos avançados: Química da cozinha; Análise sensorial; Antropologia da alimentação; Patrimônio alimentar; Desenvolvimento de produtos
4 Pesquisa: Métodos sensoriais; Pesquisa histórica; Etnografia da comida; Nutrição e sabor; Sustentabilidade
5 Temas atuais de pesquisa: Fermentação e microbiomas; Proteínas alternativas; Percepção do sabor; Soberania alimentar; Desperdício
5 Teoria: Estudos da alimentação; Identidade e comida; Políticas do patrimônio; Reologia de alimentos; Sistemas alimentares
@Redação|escrita;producao de texto;redacao enem;escrita criativa
1 Base da escrita: Frase clara; Parágrafo; Pontuação; Ortografia; Coesão
1 Tipos de texto: Narração; Descrição; Dissertação; Carta; Notícia
2 Redação para provas: Cinco competências do Enem; Tese; Argumentos; Repertório; Proposta de intervenção
2 Revisão: Concordância; Regência; Repetição de palavras; Coerência; Adequação ao tema
3 Escrita na graduação: Resumo; Resenha; Artigo; Relatório; Citações e normas da ABNT
3 Escrita criativa: Personagem; Ponto de vista; Diálogo; Enredo; Estilo
4 Escrita de pesquisa: Projeto; Revisão de literatura; Dissertação de mestrado; Artigo científico; Ética e plágio
4 Teoria do texto: Gêneros do discurso; Retórica; Argumentação; Linguística textual; Narratologia
5 Escrita de tese: Contribuição original; Estrutura da tese; Diálogo com a literatura; Publicação; Defesa
5 Temas atuais de pesquisa: Letramentos acadêmicos; Autoria e IA; Escrita em várias mídias; Processos de escrita; Retórica digital
`;
