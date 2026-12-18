# ai-chat-cleanup

[English](../README.md) · **Español** · [Português (Brasil)](README.pt-BR.md) · [Français](README.fr.md)

![Tres burbujas de chat de papel con marcas de selección junto a una papelera](images/cover.webp)

Selecciona y borra chats de ChatGPT, Claude y Gemini desde un mismo panel del navegador. El script detecta el servicio y se ejecuta como un fragmento de Chrome DevTools.

## Cómo usarlo

1. Inicia sesión y abre la vista indicada abajo.
2. Abre [`chat-cleanup.js`](../chat-cleanup.js), pulsa **Raw** y copia el código.
3. En Chrome DevTools, abre **Fuentes → Fragmentos** (**Sources → Snippets**). Crea un fragmento, pega el código y ejecútalo con **Ctrl + Enter** o **⌘ + Enter**. Guarda el fragmento para volver a usarlo. [Guía de Chrome](https://developer.chrome.com/docs/devtools/javascript/snippets?hl=es-419)
4. En **Clean up chats**, marca los chats que quieras borrar, pulsa **Delete** y confirma. El borrado es permanente.

| Servicio | Vista |
| --- | --- |
| [ChatGPT](https://chatgpt.com/) | Abre cualquier página. El panel lista todos tus chats, incluidos los de Codex, con la misma API que usa la web. Omite el chat abierto y los fijados. |
| [Claude](https://claude.ai/) | Despliega **Chats and tasks** o abre la tabla de **Recientes**. |
| [Gemini](https://gemini.google.com/app) | Despliega **Recientes** en la barra lateral. |

Para ver más chats, desplázate por el historial del servicio y pulsa **Refresh**. **Stop** detiene el lote antes de confirmar otro chat. Los borrados ya enviados pueden completarse.

El panel indica en qué paso se detuvo si falta un control o no se puede verificar un borrado. En ChatGPT se conservan los archivos subidos o creados en los chats borrados. [Ayuda de ChatGPT](https://help.openai.com/en/articles/8809935-deleting-and-archiving-chats-in-chatgpt)

Con ChatGPT el panel funciona en cualquier idioma. Con Claude y Gemini funciona en inglés, español, francés o portugués. En otros idiomas se detiene antes de borrar nada porque no encuentra la opción de borrado.

## Aviso

ai-chat-cleanup no está afiliado a OpenAI, Anthropic ni Google. El script hace clic en la interfaz de cada servicio, así que puede dejar de funcionar cuando esa interfaz cambie. Lee el código antes de ejecutarlo en DevTools. Lo usas bajo tu propia responsabilidad.

## Licencia

[MIT](../LICENSE)
