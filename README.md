# ai-chat-cleanup

Scripts de JavaScript para borrar conversaciones en lote desde la web de ChatGPT, Claude y Gemini. Se ejecutan en el navegador de escritorio y no requieren instalación.

**El borrado es permanente.** Comprueba la cuenta activa y guarda lo que quieras conservar. ChatGPT y Gemini empiezan al ejecutar el script. Claude pide una confirmación inicial.

## Cómo ejecutar un script

1. Inicia sesión en el servicio y abre la vista indicada.
2. Abre el archivo del script en este repositorio, pulsa **Raw** y copia todo el código.
3. Vuelve a la pestaña del servicio. Abre la consola de Chrome con **Ctrl + Mayús + J** en Windows o Linux, o **⌘ + Opción + J** en macOS.
4. Pega el código y pulsa **Enter**. Revisa el progreso en la consola y el historial al terminar. Para detener el script, recarga la pestaña.

| Servicio y vista | Script | Alcance |
| --- | --- | --- |
| [ChatGPT](https://chatgpt.com/) con la barra lateral abierta | [`delete_chatgpt_chats.js`](delete_chatgpt_chats.js) | Recorre el historial de la barra lateral. Omite el chat abierto y los fijados que detecta. Usa la interfaz en inglés. |
| [Claude](https://claude.ai/) con **Chats and tasks** desplegado en la barra lateral, o con la tabla de [Recientes](https://claude.ai/recents) abierta | [`delete_claude_chats.js`](delete_claude_chats.js) | Borra hasta 1.000 chats por ejecución. En la barra lateral actúa sobre los chats de la lista de recientes. Usa la interfaz en inglés. |
| [Gemini](https://gemini.google.com/app) con **Recientes** abierto | [`delete_gemini_chats.js`](delete_gemini_chats.js) | Borra los chats que aparecen en la barra lateral, incluidos los fijados si están en la lista. |

El script de ChatGPT confirma cada borrado con la selección de archivos que venga marcada en el diálogo. Si quieres conservar esos archivos, usa el borrado manual y revisa la casilla. [Ayuda de ChatGPT](https://help.openai.com/en/articles/8809935-deleting-and-archiving-chats-in-chatgpt).

Los scripts dependen del diseño de cada web. Si se detienen o dejan chats pendientes, comprueba la vista y el idioma antes de volver a ejecutarlos.
