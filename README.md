# ai-chat-cleanup

Un panel para seleccionar y borrar chats de ChatGPT, Claude y Gemini desde el navegador. El mismo script detecta el servicio y se ejecuta como un fragmento de Chrome DevTools.

## Cómo usarlo

1. Inicia sesión en el servicio y abre la vista indicada abajo.
2. Abre [`chat-cleanup.js`](chat-cleanup.js), pulsa **Raw** y copia el código.
3. En DevTools, ve a **Fuentes → Fragmentos** (**Sources → Snippets**), crea un fragmento, pega el código y ejecútalo con **Ctrl + Enter** o **⌘ + Enter**. Puedes guardar el fragmento para volver a usarlo. [Guía de Chrome](https://developer.chrome.com/docs/devtools/javascript/snippets).
4. En **Limpiar chats**, marca los chats que quieras borrar, pulsa **Borrar** y confirma. El borrado es permanente.

| Servicio | Vista |
| --- | --- |
| [ChatGPT](https://chatgpt.com/) | Barra lateral abierta. El panel omite el chat abierto y los fijados que detecta. |
| [Claude](https://claude.ai/) | **Chats and tasks** desplegado o la tabla de Recientes abierta. |
| [Gemini](https://gemini.google.com/app) | **Recientes** visible en la barra lateral. |

El panel muestra los chats cargados en la vista. Para encontrar más, desplázate por el historial y pulsa **Actualizar**. **Detener** interrumpe el lote antes de confirmar otro chat. Las confirmaciones ya enviadas pueden completarse.

Si falta un control o un chat confirmado sigue en la lista, el panel se detiene e indica el paso. En ChatGPT también se detiene si hay una opción adicional marcada en el diálogo de borrado, como la eliminación de archivos adjuntos. [Ayuda de ChatGPT](https://help.openai.com/en/articles/8809935-deleting-and-archiving-chats-in-chatgpt).
