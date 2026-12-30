# Trilha de Estudos

Aplicativo gratuito, em português, para organizar os estudos. Funciona no navegador do computador e do celular, pode ser instalado na tela inicial e abre sem internet depois do primeiro acesso.

## O que ele faz

- **Áreas:** 16 áreas, 416 tópicos e quase 3 mil subtópicos, em cinco níveis: básico, médio, avançado, mestre e doutor. Mostra o que falta estudar e indica plataformas gratuitas. Você também pode criar áreas e adicionar tópicos e subtópicos às que já existem.
- **Sugestão de tópicos:** crie uma área só com o nome, ou um plano só com o objetivo, e o app sugere tópicos e subtópicos do básico ao doutor. Há trilhas prontas para dezenas de áreas (`js/trilhas.js`, de conhecimento geral, sem substituir o programa de um curso). Para as outras, ele junta assuntos da Wikipédia em português a um roteiro geral, e você confere antes de salvar.
- **Plano de estudo e provas:** ficam na mesma tela. Informe o objetivo e o prazo, e o app calcula o tempo de estudo por dia e monta a agenda. Vale para um assunto, concurso, vestibular e Enem, e prova de faculdade. Envie o PDF do edital, da grade curricular ou da ementa, ou cole o texto, e o app encontra datas, cargos, semestres e disciplinas e cria os tópicos. A leitura acontece no aparelho e o arquivo não é enviado. PDF escaneado, só com imagens, não funciona. Confira sempre os dados no edital oficial.
- **Simulados:** 1.248 questões próprias, com explicação, e você pode adicionar as suas. O resultado mostra o que já domina e onde focar.
- **Caderno:** resumos e mapas mentais. Em cada resumo você escolhe cores, tipo de folha, letra, tamanho e estilo dos títulos, formata o texto por botões pode criar os seus modelos e separar resumos e mapas em pastas.
- **Conta:** login com Google ou e-mail e sincronização entre aparelhos.
- **Aparência:** ícone e cor à escolha em cada área e pasta, modo claro, modo escuro ou igual ao do aparelho.

### Como o domínio é medido

Vale a última resposta dada a cada questão, a partir de 3 questões respondidas no tópico: 80% ou mais é domínio, de 50% a 79% é praticar mais, e menos de 50% é focar. As questões são para revisão e não vêm de provas oficiais. Encontrou um erro? Abra uma issue.

## Colocar no ar

### 1. Site (GitHub Pages)

No repositório, abra **Settings > Pages**, em **Source** escolha **Deploy from a branch**, depois **main** e **/ (root)**, e salve. No plano gratuito do GitHub, o repositório precisa ser público.

### 2. Login e sincronização (Firebase, plano gratuito Spark)

1. Crie um projeto em <https://console.firebase.google.com>. Não precisa de cartão nem do Google Analytics.
2. Em **Authentication**, ative os métodos **Google** e **E-mail/senha**.
3. Ainda em Authentication, em **Configurações > Domínios autorizados**, adicione o endereço do site, como `seu-usuario.github.io`.
4. Em **Firestore Database**, crie um banco no modo de produção. A região `southamerica-east1` fica em São Paulo.
5. Na aba **Regras** do Firestore, cole o conteúdo de [`firestore.rules`](firestore.rules) e publique. Sem isso, a sincronização não funciona.
6. Nas **Configurações do projeto**, em **Seus apps**, adicione um app da Web e copie os valores para [`js/firebase-config.js`](js/firebase-config.js).

Os valores do passo 6 podem ficar públicos. Quem protege os dados são as regras do passo 5: cada pessoa só acessa os próprios dados.

Sem o Firebase, o app funciona normalmente, com os dados guardados só no aparelho.

## Desenvolvimento

O site é HTML, CSS e JavaScript puro, sem etapa de montagem. Só o arquivo de login é gerado.

```
npm install
npm run abrir    # abre em http://localhost:8000
npm run testar
npm run montar   # gera js/nuvem.js a partir de ferramentas/nuvem.src.js
```

Para adicionar conteúdo, veja [CONTRIBUINDO.md](CONTRIBUINDO.md). Os ícones das áreas e das pastas são do [Lucide](https://lucide.dev), com licença [ISC](icones/LICENSE-Lucide.txt). A fonte Overpass usa a licença [OFL](fontes/OFL-Overpass.txt). A leitura de PDF usa o [pdf.js](https://mozilla.github.io/pdf.js/), com licença [Apache 2.0](bibliotecas/pdfjs/LICENSE).
