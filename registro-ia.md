# Diário de Prompts Healthabits

* **Disciplina:** Informática Aplicada a Web — 3º Ano
* **Equipe:** Alan, Jerberson, F° Cauê e Davi
* **Ferramenta de IA utilizada:** Gemini


## [IA #01] Estrutura de múltiplas telas e acessibilidade (`index.html`)
* **Prompt:** "quero fazer 3 telas no mesmo html: inicio, checkin e historico mas o professor proibiu onclick no html, como faço pra esconder e mostrar elas de um jeito certo e acessível?"
* **Resposta resumida:** O Gemini sugeriu separar as telas em blocos dentro do `<main>` usando o atributo `hidden` do próprio HTML5 para alternar a visibilidade pelo JavaScript, além de colocar `aria-live="polite"` nas partes que mudam de valor sozinhas.
* **Aceito / Alterado / Rejeitado:** Aceitamos a ideia do atributo `hidden` e do `aria-live`. Criamos os IDs `#tela-inicio`, `#tela-checkin` e `#tela-historico` e fizemos a função `abrirTela()` no `app.js` para trocar entre elas.

## [IA #02] Validação nativa e alerta acessível no formulário (`index.html`)
* **Prompt:** "como faço pro input number aceitar meio em meio, tipo 1.5 horas de estudo, e como deixo a mensagem de erro certa pra acessibilidade?"
* **Resposta resumida:** O Gemini explicou que o atributo `step="0.5"` (e `step="0.1"` para litros) libera números quebrados no input, junto com `min` e `max`, e recomendou colocar `role="alert"` no parágrafo onde aparece o erro.
* **Aceito / Alterado / Rejeitado:** Aceitamos os atributos, colocamos limite máximo de `24` horas para estudo/sono e `15` litros para água, e depois adicionamos uma checagem extra no JavaScript para bloquear valores negativos digitados manualmente.

## [IA #03] Sistema de Tema Claro/Escuro com Variáveis CSS (`style.css`)
* **Prompt:** "qual o jeito mais facil de fazer botao de tema escuro no css sem ter que reescrever o codigo todo de novo?"
* **Resposta resumida:** O Gemini orientou criar variáveis de cor dentro do `:root` (como `--cor-fundo` e `--cor-texto`) e depois só mudar o valor dessas variáveis dentro de uma classe `body.tema-escuro`.
* **Aceito / Alterado / Rejeitado:** Aceitamos a dica das variáveis CSS e escolhemos nossa própria paleta de cores estilo pixel art combinando com a logo do projeto.

## [IA #04] Cabeçalho fixo e adaptação responsiva (`style.css`)
* **Prompt:** "coloquei position fixed no meu header e ele ficou por cima dos cards de resumo no celular e no pc, como arrumo isso?"
* **Resposta resumida:** O Gemini explicou que o `position: fixed` tira o cabeçalho do fluxo normal da tela, então é preciso colocar `padding-top` no `body` com um tamanho maior que a altura do header e aumentar esse valor no `@media` quando o menu quebrar linha no celular.
* **Aceito / Alterado / Rejeitado:** Aceitamos a solução e fomos testando no navegador até acertar `150px` no computador e `170px` em telas menores que `768px`.

## [IA #05] Acessibilidade de foco pelo teclado (`style.css`)
* **Prompt:** "como deixo uma borda laranja aparecendo nos botoes e inputs só quando a pessoa usa a tecla Tab, sem ficar marcado quando clica com o mouse?"
* **Resposta resumida:** O Gemini recomendou usar a pseudoclasse `:focus-visible` com `outline` e `outline-offset` no lugar do `:focus` comum.
* **Aceito / Alterado / Rejeitado:** Aceitamos e aplicamos `outline: 3px solid var(--cor-secundaria)` nos botões, inputs e no select de filtro.

## [IA #06] Leitura segura do `localStorage` (`app.js`)
* **Prompt:** "se der algum erro nos dados salvos do localStorage o site trava tudo, como protejo o JSON.parse pra não quebrar?"
* **Resposta resumida:** O Gemini sugeriu colocar o `JSON.parse(localStorage.getItem(...))` dentro de um bloco `try/catch` e retornar um array vazio `[]` no `catch` caso os dados estejam corrompidos.
* **Aceito / Alterado / Rejeitado:** Aceitamos e colocamos essa proteção logo no começo do `app.js`, dentro da função `carregarDados()`.

## [IA #07] Proteção contra XSS em Template Literals (`app.js`)
* **Prompt:** "estou montando os cards do historico com template string e innerHTML, como evito que alguem digite tags html na observacao e quebre o card?"
* **Resposta resumida:** O Gemini explicou o risco de XSS ao usar `innerHTML` direto e passou uma função com `.replace()` para trocar caracteres como `<`, `>`, `&` e aspas por entidades HTML seguras antes de exibir na tela.
* **Aceito / Alterado / Rejeitado:** Aceitamos a função e chamamos `escaparHTML(r.obs)` dentro de `criarCardItem()` na parte das observações do dia.

## [IA #08] Cálculo de sequência consecutiva e fuso horário (`app.js`)
* **Prompt:** "minha data ta voltando um dia atras por causa do fuso horario e não sei como contar quantos dias seguidos o usuario fez check-in no js"
* **Resposta resumida:** O Gemini orientou quebrar a data com `.split('-')` para criar `new Date(ano, mes - 1, dia)` sem erro de UTC, dividir a diferença entre as datas por `86400000` (milissegundos de 1 dia) com `Math.round()` e percorrer a lista ordenada vendo se a diferença entre um dia e outro é igual a `1`.
* **Aceito / Alterado / Rejeitado:** Aceitamos a lógica de separar a data e o cálculo com `86400000`, e adaptamos para a sequência continuar valendo tanto se o último registro for de hoje (`0`) quanto de ontem (`1`).

## [IA #09] Delegação de eventos na exclusão de cards (`app.js`)
* **Prompt:** "o botao de excluir dentro dos cards do historico para de funcionar toda vez que eu filtro a lista, como resolvo?"
* **Resposta resumida:** O Gemini explicou que como os cards são recriados no DOM toda hora, o evento de clique deve ficar no elemento pai (`#lista-registros`) usando `e.target.closest('button[data-acao="excluir"]')` e `e.stopPropagation()`.
* **Aceito / Alterado / Rejeitado:** Aceitamos a delegação de eventos e usamos o `data-id` de cada botão para filtrar o registro excluído e atualizar o `localStorage`.