(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const waitFor = async (fn, step) => {
    const start = performance.now();
    while (performance.now() - start < 8000) {
      if (window.stopDeleting) throw Error("Stopped");
      const el = fn();
      if (el) return el;
      await sleep(40);
    }
    throw Error(`Timed out waiting for ${step}`);
  };

  const visible = el =>
    el && el.isConnected && !el.closest("[hidden], [inert]") &&
    el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible";

  const actionable = el =>
    visible(el) && !el.matches(':disabled, [aria-disabled="true"]');

  const moreOptions = 'button[aria-label^="More options for "]';
  const tableRows = `tr[data-hoverable]:has(${moreOptions})`;
  const sidebarRows = 'nav[data-nav-list] [data-recents-list] ' +
    'li[data-row-key^="chat:"]:has(> a[data-row-main-button][href^="/chat/"])' +
    `:has(> ${moreOptions})`;
  const deleteTrigger = '[data-testid="delete-chat-trigger"]';
  const dialogs = '[role="dialog"], [role="alertdialog"]';

  function isDelete(el) {
    const label = el.getAttribute("aria-label");
    const content = el.cloneNode(true);
    content.querySelectorAll('[aria-hidden="true"], [hidden], svg').forEach(icon => icon.remove());
    return /^Delete(?: (?:this )?(?:chat|conversation))?$/i
      .test((label || content.textContent).replace(/\s+/g, " ").trim());
  }

  const elements = selector => [...document.querySelectorAll(selector)];
  const openMenu = () => elements('[role="menu"]').find(visible);
  const openDeleteDialog = () => elements(dialogs).find(el =>
    visible(el) && /\bdelete (?:this )?(?:chat|conversation)\b/i.test(el.textContent)
  );

  function findDeleteAction(more, usingTable) {
    const menuId = more.getAttribute("aria-controls");
    const menu = menuId ? document.getElementById(menuId) : openMenu();
    if (visible(menu)) {
      return [...menu.querySelectorAll(`${deleteTrigger}, [role="menuitem"], button`)]
        .find(el => actionable(el) && (el.matches(deleteTrigger) || isDelete(el)));
    }
    if (usingTable) return elements(deleteTrigger).find(actionable);
  }

  if (window.__claudeChatCleanupRunning) {
    console.warn("Chat cleanup is already running.");
    return;
  }
  if (openMenu() || openDeleteDialog() || elements(deleteTrigger).some(visible)) {
    console.warn("Close the open menu or dialog before running.");
    return;
  }

  const usingTable = elements(tableRows).some(visible);
  const rows = () => elements(usingTable ? tableRows : sidebarRows);
  if (!rows().some(visible)) {
    console.warn('No chats found. Open "Chats and tasks" in the sidebar or the Recents list.');
    return;
  }

  const listName = usingTable ? "Recents" : "Chats and tasks";
  if (!confirm(`Continue deleting conversations from the ${listName} list?`)) return;

  window.__claudeChatCleanupRunning = true;
  window.stopDeleting = false;

  let deleted = 0;
  const MAX = 1000;

  try {
    while (deleted < MAX && !window.stopDeleting) {
      const row = rows().find(visible);
      if (!row) break;

      const key = row.getAttribute("data-row-key");
      const link = row.querySelector("a[data-primary], a[data-row-main-button]");
      const title = link?.getAttribute("aria-label") || link?.textContent.trim();
      const more = row.querySelector(moreOptions);
      if (!actionable(more)) throw Error(`Menu unavailable for ${title}`);

      more.click();
      const menuDelete = await waitFor(() => findDeleteAction(more, usingTable), "the Delete menu item");
      menuDelete.click();

      const confirmButton = await waitFor(() => {
        const dialog = openDeleteDialog();
        if (!dialog) return;
        return [...dialog.querySelectorAll("button")]
          .find(el => actionable(el) && isDelete(el));
      }, "the chat deletion confirmation");
      const dialog = confirmButton.closest(dialogs);
      confirmButton.click();

      await waitFor(() => {
        const stillListed = key
          ? rows().some(chat => chat.getAttribute("data-row-key") === key)
          : row.isConnected;
        return !stillListed && !visible(dialog);
      }, `"${title}" to disappear from the list and the dialog to close`);

      deleted++;
      console.log(`✅ ${deleted} deleted: ${title}`);
    }
  } catch (error) {
    console.warn(`Cleanup stopped: ${error.message}`);
  } finally {
    window.__claudeChatCleanupRunning = false;
    console.log(`Finished. Chats deleted: ${deleted}`);
  }
})();
