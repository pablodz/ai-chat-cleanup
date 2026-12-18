# ai-chat-cleanup

[English](../README.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · **Français**

![Trois bulles de conversation en papier cochées à côté d’une corbeille](images/cover.webp)

Sélectionnez et supprimez des conversations de ChatGPT, Claude et Gemini depuis un même panneau dans le navigateur. Le script détecte le service et s’exécute comme un snippet dans les outils de développement de Chrome.

## Utilisation

1. Connectez-vous et ouvrez la vue indiquée ci-dessous.
2. Ouvrez [`chat-cleanup.js`](../chat-cleanup.js), cliquez sur **Raw** et copiez le code.
3. Dans les outils de développement de Chrome, ouvrez **Sources → Extraits** (**Sources → Snippets**). Créez un extrait, collez le code et lancez-le avec **Ctrl + Entrée** ou **⌘ + Entrée**. Enregistrez l’extrait pour le réutiliser. [Guide de Chrome](https://developer.chrome.com/docs/devtools/javascript/snippets?hl=fr)
4. Dans **Clean up chats**, sélectionnez les conversations à supprimer, cliquez sur **Delete** et confirmez. La suppression est définitive.

| Service | Vue |
| --- | --- |
| [ChatGPT](https://chatgpt.com/) | Ouvrez n’importe quelle page. Le panneau liste toutes vos conversations, y compris celles de Codex, avec la même API que l’application web. Il ignore la conversation ouverte et les conversations épinglées. |
| [Claude](https://claude.ai/) | Développez **Chats and tasks** ou ouvrez le tableau des conversations récentes (**Recents**). |
| [Gemini](https://gemini.google.com/app) | Développez **Récentes** dans la barre latérale. |

Pour afficher davantage de conversations, faites défiler l’historique du service et cliquez sur **Refresh**. **Stop** interrompt la suppression avant de confirmer une autre conversation. Les suppressions déjà demandées peuvent se terminer.

Le panneau indique à quelle étape il s’est arrêté si une commande est introuvable ou si une suppression n’a pas pu être vérifiée. Dans ChatGPT, les fichiers envoyés ou créés dans une conversation supprimée sont conservés. [Aide de ChatGPT](https://help.openai.com/en/articles/8809935-deleting-and-archiving-chats-in-chatgpt)

Avec ChatGPT, le panneau fonctionne dans toutes les langues. Avec Claude et Gemini, il fonctionne en anglais, en espagnol, en français ou en portugais. Dans une autre langue, il s’arrête avant toute suppression, faute de trouver l’option de suppression.

## Avertissement

ai-chat-cleanup n’est affilié ni à OpenAI, ni à Anthropic, ni à Google. Le script clique dans l’interface de chaque service : il peut cesser de fonctionner si cette interface change. Lisez le code avant de l’exécuter dans les outils de développement. Vous l’utilisez à vos propres risques.

## Licence

[MIT](../LICENSE)
