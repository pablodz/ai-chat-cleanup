# ai-chat-cleanup

**English** · [Español](docs/README.es.md) · [Português (Brasil)](docs/README.pt-BR.md) · [Français](docs/README.fr.md)

![Three paper chat bubbles with selection checkmarks next to a trash bin](docs/images/cover.webp)

Select and delete chats from ChatGPT, Claude, and Gemini in one browser panel. The script detects the service and runs as a Chrome DevTools snippet.

## How to use it

1. Sign in and open the view listed below.
2. Open [`chat-cleanup.js`](chat-cleanup.js), click **Raw**, and copy the code.
3. In Chrome DevTools, open **Sources → Snippets**. Create a snippet, paste the code, and run it with **Ctrl + Enter** or **⌘ + Enter**. Save the snippet to reuse it. [Chrome guide](https://developer.chrome.com/docs/devtools/javascript/snippets)
4. In **Clean up chats**, select the chats you want to remove, click **Delete**, and confirm. Deletion is permanent.

| Service | View |
| --- | --- |
| [ChatGPT](https://chatgpt.com/) | Open any page. The panel lists all your chats, including Codex chats, through the same API the web app uses. It skips the open chat and pinned chats. |
| [Claude](https://claude.ai/) | Expand **Chats and tasks** or open the **Recents** table. |
| [Gemini](https://gemini.google.com/app) | Expand **Recent** in the sidebar. |

To see more chats, scroll through the service's history and click **Refresh**. **Stop** ends the batch before another chat is confirmed. Deletions already submitted can finish.

The panel shows where it stopped if a control is missing or a deletion cannot be verified. In ChatGPT, files uploaded to or created in a deleted chat are kept. [ChatGPT Help](https://help.openai.com/en/articles/8809935-deleting-and-archiving-chats-in-chatgpt)

With ChatGPT the panel works in any language. With Claude and Gemini it works in English, Spanish, French, or Portuguese. In other languages it stops before deleting anything because it cannot find the Delete option.

## Disclaimer

ai-chat-cleanup is not affiliated with OpenAI, Anthropic, or Google. The script clicks through each service's interface, so it can stop working when that interface changes. Read the code before you run it in DevTools. You use it at your own risk.

## License

[MIT](LICENSE)
