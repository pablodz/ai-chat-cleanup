
(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const waitFor = async (fn, timeout = 8000) => {
    const start = performance.now();
    while (performance.now() - start < timeout) {
      if (window.stopDeleting) throw Error("Stopped");
      const el = fn();
      if (el) return el;
      await sleep(40);
    }
    throw Error("Timeout");
  };

  window.stopDeleting = false;

  const rows = () => [...document.querySelectorAll(
    'tr[data-hoverable]:has(button[aria-label^="More options for "])'
  )];

  const visible = el =>
    el && el.isConnected && el.getClientRects().length > 0;

  const getDialog = () =>
    [...document.querySelectorAll(
      '[role="dialog"], [role="alertdialog"]'
    )].find(el =>
      visible(el) && /Delete chat\?/i.test(el.textContent)
    );

  // Close any previously open menu/dialog before starting
  if (getDialog()) {
    console.warn("Close the existing delete dialog before running.");
    return;
  }

  let deleted = 0;
  const MAX = 1000;

  if (!confirm("Continue deleting all listed chats?")) return;

  while (deleted < MAX && !window.stopDeleting) {
    const row = rows()[0];
    if (!row) break;

    const title = row.querySelector('a[data-primary]')?.getAttribute('aria-label');

    try {
      const more = row.querySelector(
        'button[aria-label^="More options for "]'
      );

      more.click();

      const menuDelete = await waitFor(() => {
        const el = document.querySelector(
          '[data-testid="delete-chat-trigger"]'
        );
        return visible(el) ? el : null;
      });

      menuDelete.click();

      const confirmButton = await waitFor(() => {
        const dialog = getDialog();
        if (!dialog) return null;

        return [...dialog.querySelectorAll('button')]
          .find(b => b.textContent.trim() === "Delete" && visible(b));
      });

      confirmButton.click();

      // Wait for this specific chat to disappear
      await waitFor(() => !row.isConnected);

      deleted++;
      console.log(`✅ ${deleted} deleted: ${title}`);

      // Wait for modal to finish closing
      await waitFor(() => !getDialog());

    } catch (e) {
      console.warn(`Retrying: ${title}`, e.message);

      // Do not retry while a confirmation dialog is open
      if (getDialog()) {
        console.error("Confirmation dialog remains open. Stopping.");
        break;
      }

      document.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true
        })
      );

      await sleep(500);

      // Prevent infinite retry loops on the same chat
      if (window.lastFailedChat === title) {
        console.error("Repeated failure. Stopping:", title);
        break;
      }

      window.lastFailedChat = title;
      continue;
    }

    window.lastFailedChat = null;
  }

  console.log(`Finished. Additional chats deleted: ${deleted}`);
})();
