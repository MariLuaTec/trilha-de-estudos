# Como adicionar tópicos e questões

O conteúdo fica em `js/conteudo/`, com um arquivo por área. Cada área é um texto neste formato:

```
*1
#slug|Nome do tópico|Descrição curta
-Primeiro subtópico; segundo subtópico
?Pergunta
+Alternativa certa | errada | errada | errada
=Explicação curta
```

- `*1` a `*5` abre um nível: básico, médio, avançado, mestre e doutor. Vale para os tópicos que vêm depois.
- Não mude o nome de um subtópico já publicado: a marcação das pessoas depende dele.
- A primeira alternativa é sempre a certa. O app mistura a ordem na tela.
- Separe as alternativas com ` | `, com espaço dos dois lados.
- Coloque questões novas no fim do tópico e não mude o `slug`: o progresso das pessoas depende dessa ordem.
- Cada tópico precisa de pelo menos 3 questões.

As áreas, cores e plataformas ficam em `js/areas.js`. Antes de enviar, rode `npm run testar`. Ao mudar arquivos do site, aumente o número em `CACHE`, no `sw.js`.
