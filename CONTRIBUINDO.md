# Como adicionar tópicos e questões

O conteúdo fica em `js/conteudo/`. Cada área é um texto neste formato:

```
#slug|Nome do tópico|Descrição curta
?Pergunta
+Alternativa certa | errada | errada | errada
=Explicação curta
```

- A primeira alternativa é sempre a certa. O app mistura a ordem na tela.
- Separe as alternativas com ` | `, com espaço dos dois lados.
- Coloque questões novas no fim do tópico e não mude o `slug`: o progresso das pessoas depende dessa ordem.
- Cada tópico precisa de pelo menos 3 questões.

As áreas, cores e plataformas ficam em `js/areas.js`. Antes de enviar, rode `npm run testar`. Ao mudar arquivos do site, aumente o número em `CACHE`, no `sw.js`.
