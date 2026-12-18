# ai-chat-cleanup

[English](../README.md) · [Español](README.es.md) · **Português (Brasil)** · [Français](README.fr.md)

![Três balões de conversa de papel marcados ao lado de uma lixeira](images/cover.webp)

Selecione e exclua conversas do ChatGPT, Claude e Gemini em um único painel do navegador. O script detecta o serviço e pode ser executado como um snippet no Chrome DevTools.

## Como usar

1. Entre na sua conta e abra a área indicada abaixo.
2. Abra [`chat-cleanup.js`](../chat-cleanup.js), clique em **Raw** e copie o código.
3. No Chrome DevTools, abra **Fontes → Snippets** (**Sources → Snippets**). Crie um snippet, cole o código e execute com **Ctrl + Enter** ou **⌘ + Enter**. Salve o snippet para usá-lo novamente. [Guia do Chrome](https://developer.chrome.com/docs/devtools/javascript/snippets?hl=pt-br)
4. Em **Clean up chats**, selecione as conversas que deseja excluir, clique em **Delete** e confirme. A exclusão é permanente.

| Serviço | Área |
| --- | --- |
| [ChatGPT](https://chatgpt.com/) | Abra qualquer página. O painel lista todas as suas conversas, incluindo as do Codex, com a mesma API que o app web usa. Ele ignora a conversa aberta e as conversas fixadas. |
| [Claude](https://claude.ai/) | Expanda **Chats and tasks** ou abra a tabela de conversas recentes (**Recents**). |
| [Gemini](https://gemini.google.com/app) | Expanda **Recentes** na barra lateral. |

Para ver mais conversas, role o histórico do serviço e clique em **Refresh**. **Stop** interrompe a operação antes de confirmar outra exclusão. As exclusões já enviadas podem ser concluídas.

O painel indica em qual etapa parou se um controle estiver ausente ou se não for possível verificar uma exclusão. No ChatGPT, os arquivos enviados ou criados em uma conversa excluída são mantidos. [Ajuda do ChatGPT](https://help.openai.com/en/articles/8809935-deleting-and-archiving-chats-in-chatgpt)

Com o ChatGPT, o painel funciona em qualquer idioma. Com Claude e Gemini, funciona em inglês, espanhol, francês ou português. Em outros idiomas, ele para antes de excluir qualquer conversa porque não encontra a opção de exclusão.

## Aviso

O ai-chat-cleanup não tem vínculo com a OpenAI, a Anthropic nem o Google. O script clica na interface de cada serviço, então pode parar de funcionar quando essa interface mudar. Leia o código antes de executá-lo no DevTools. O uso é por sua conta e risco.

## Licença

[MIT](../LICENSE)
