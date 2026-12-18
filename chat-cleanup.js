(() => {
  "use strict";

  const panelId = "ai-chat-cleanup-panel";
  const existingPanel = document.getElementById(panelId);
  if (existingPanel) {
    existingPanel.shadowRoot.querySelector("h2").focus();
    return;
  }

  const actions = 'button[aria-label^="More options for "]';
  // Claude translates the label of its options button. Any menu button in the row is the fallback.
  const menuTrigger = 'button[aria-haspopup="menu"]';
  const claudeTable = `tr[data-hoverable]:has(${actions}), tr[data-hoverable]:has(a[data-primary]):has(${menuTrigger})`;
  const providers = {
    "chatgpt.com": {
      name: "ChatGPT",
      locationHint: "No chats found. Click Refresh to try again.",
      // ChatGPT's sidebar markup changes often, so the panel uses the same API as the web app.
      api: true,
    },
    "claude.ai": {
      name: "Claude",
      locationHint: "Expand Chats and tasks or open the Recents table.",
      rows: 'nav[data-nav-list] [data-recents-list] li[data-row-key^="chat:"]:has(> a[data-row-main-button][href^="/chat/"])',
      table: claudeTable,
      link: 'a[data-primary], a[data-row-main-button][href^="/chat/"]',
      menuButton: actions,
      menuFallback: menuTrigger,
      key: "data-row-key",
      deleteItem: '[data-testid="delete-chat-trigger"]',
    },
    "gemini.google.com": {
      name: "Gemini",
      locationHint: "Open the sidebar and expand Recent.",
      rows: 'gem-nav-list-item[data-test-id="conversation"]',
      link: 'a[href^="/app/"]',
      title: '[data-test-id="conversation-title"], .conversation-title, .gds-label-l',
      menuButton: 'button[data-test-id="actions-menu-button"], button[aria-label*="options"], button[aria-label*="opciones"], button[aria-label*="opções"]',
      key: "data-conversation-id",
      revealMenu: true,
      deleteItem: ".mat-mdc-menu-item, .mat-menu-item",
      dialog: "mat-dialog-actions",
      confirmLabel: /^(?:confirm|confirmar|confirmer)$/i,
    },
  };
  const domain = location.hostname;
  const provider = Object.hasOwn(providers, domain) ? providers[domain] : null;
  if (!provider) {
    console.warn("Open ChatGPT, Claude, or Gemini to use the cleanup panel.");
    return;
  }

  const elements = (root, selector) => [...root.querySelectorAll(selector)];
  const visible = el => el?.isConnected && !el.closest("[hidden], [inert]") &&
    el.getClientRects().length > 0 && getComputedStyle(el).visibility === "visible";
  const actionable = el => visible(el) && !el.matches(':disabled, [aria-disabled="true"]');
  const normalize = text => (text || "").replace(/\s+/g, " ").trim();

  function label(el) {
    if (!el) return "";
    const name = el.getAttribute("aria-label");
    if (name) return normalize(name);
    const text = el.cloneNode(true);
    text.querySelectorAll('[aria-hidden="true"], [hidden], svg, button').forEach(child => child.remove());
    return normalize(text.textContent);
  }

  function chatKey(row, link = row.querySelector(provider.link)) {
    return row.getAttribute(provider.key) || link?.pathname || row;
  }

  function getChats(selector, visibleOnly = true) {
    const chats = new Map();

    for (const row of elements(document, selector)) {
      if (visibleOnly && !visible(row)) continue;

      const link = row.querySelector(provider.link);
      const title = label(link || (provider.title && row.querySelector(provider.title)) || row);
      const key = chatKey(row, link);
      if (!chats.has(key)) chats.set(key, { key, row, title: title || "Untitled chat" });
    }
    return [...chats.values()];
  }

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const stopped = Symbol("stopped");
  // Menu and dialog labels in English, Spanish, French, and Portuguese.
  const deleteText = /^(?:delete|eliminar|borrar|supprimer|excluir|apagar)(?: (?:this |este |esta |la |le |o |a )?(?:chat|conversation|conversación|discussion|conversa|conversação))?$/i;
  const dialogText = /\b(?:delete|eliminar|borrar|supprim\w*|exclu(?:ir|íd[ao])|apag\w*|permanently deleted|eliminará|borrará)\b/i;
  const menuSelector = '[role="menuitem"], [role="menu"] button';
  const deleteSelector = [menuSelector, provider.deleteItem].filter(Boolean).join(", ");
  const modalSelector = '[role="dialog"], [role="alertdialog"], mat-dialog-container';
  const dialogSelector = [modalSelector, provider.dialog].filter(Boolean).join(", ");

  async function waitFor(find, step, run) {
    const deadline = performance.now() + 8000;
    while (performance.now() < deadline) {
      if (run?.stop) throw stopped;
      const match = find();
      if (match) return match;
      await sleep(50);
    }
    throw new Error(step);
  }

  function deleteItems(root) {
    return elements(root, deleteSelector).filter(el =>
      actionable(el) && (deleteText.test(label(el)) ||
        el.matches('[data-testid="delete-chat-trigger"]'))
    );
  }

  function confirmationButtons() {
    const result = new Map();
    for (const dialog of elements(document, dialogSelector).filter(visible)) {
      const confirmsDeletion = dialogText.test(normalize(dialog.textContent));
      for (const button of elements(dialog, "button, [role=button]").filter(actionable)) {
        const text = label(button);
        if (deleteText.test(text) || (confirmsDeletion && provider.confirmLabel?.test(text))) {
          result.set(button, button.closest(modalSelector) || dialog);
        }
      }
    }
    return result;
  }

  function pageHasOpenConfirmation() {
    return confirmationButtons().size > 0 || deleteItems(document).length > 0 ||
      elements(document, '[role="menu"], .mat-mdc-menu-panel, .mat-menu-panel').some(visible);
  }

  async function removeChat(chat, selector, run) {
    const sameTitle = () => getChats(selector, false).filter(candidate => candidate.title === chat.title).length;
    const matchingTitles = typeof chat.key === "string" ? null : sameTitle();

    if (provider.revealMenu && !chat.row.querySelector(provider.menuButton)) {
      for (const name of ["mouseenter", "mouseover"]) {
        chat.row.dispatchEvent(new MouseEvent(name, { bubbles: true }));
      }
    }

    const menuButton = await waitFor(() => {
      const button = chat.row.querySelector(provider.menuButton) ||
        (provider.menuFallback && chat.row.querySelector(provider.menuFallback));
      return actionable(button) ? button : null;
    }, "The chat options button did not appear.", run);

    if (menuButton.getAttribute("aria-expanded") === "true" || pageHasOpenConfirmation()) {
      throw new Error("Close the open menu or dialog and try again.");
    }

    menuButton.click();

    const item = await waitFor(() => {
      const menuId = menuButton.getAttribute("aria-controls");
      const menu = menuId && document.getElementById(menuId);
      const options = deleteItems(menu || document);
      return options.length === 1 ? options[0] : null;
    }, "The Delete option did not appear in the menu.", run);
    item.click();

    const [button, dialog] = await waitFor(() => {
      const buttons = confirmationButtons();
      return buttons.size === 1 ? buttons.entries().next().value : null;
    }, "The confirmation dialog did not appear.", run);

    button.click();
    let absentSince;
    await waitFor(() => {
      const stillListed = matchingTitles === null
        ? elements(document, selector).some(row => chatKey(row) === chat.key)
        : chat.row.isConnected || sameTitle() >= matchingTitles;
      if (visible(dialog) || stillListed) {
        absentSince = undefined;
        return false;
      }
      absentSince ??= performance.now();
      return performance.now() - absentSince >= 150;
    }, "Deletion was submitted. Check the chat list and any open confirmation dialog.");
  }

  let session;

  async function apiFetch(path, options = {}) {
    if (!session) {
      const response = await fetch("/api/auth/session", { credentials: "include" });
      session = response.ok ? await response.json() : null;
    }
    if (!session?.accessToken) {
      session = null;
      throw new Error(`Sign in to ${provider.name} and try again.`);
    }
    const headers = { authorization: `Bearer ${session.accessToken}` };
    if (session.account?.id) headers["chatgpt-account-id"] = session.account.id;
    return fetch(`/backend-api${path}`, { ...options, credentials: "include", headers });
  }

  async function listApiChats() {
    const current = location.pathname.match(/\/c\/([\w-]+)/)?.[1];
    const found = new Map();
    for (let offset = 0, page = 0; page < 100; page++) {
      const response = await apiFetch(`/conversations?offset=${offset}&limit=100&order=updated&is_archived=false`);
      if (!response.ok) throw new Error(`${provider.name} returned ${response.status} while listing chats.`);
      const items = (await response.json()).items || [];
      if (!items.length) break;
      offset += items.length;
      for (const item of items) {
        // Skip the open chat and pinned chats, as the sidebar flow did.
        if (item.id === current || item.pinned_time || found.has(item.id)) continue;
        found.set(item.id, { key: item.id, title: normalize(item.title) || "Untitled chat" });
      }
    }
    return [...found.values()];
  }

  async function deleteApiChat(chat) {
    // Without the artifact flags, files uploaded to or created in the chat are kept.
    const response = await apiFetch(`/conversation/id/${encodeURIComponent(chat.key)}`, { method: "DELETE" });
    if (!response.ok && response.status !== 404) {
      throw new Error(`${provider.name} returned ${response.status} while deleting ${chat.title}.`);
    }
  }

  const host = document.createElement("div");
  host.id = panelId;
  host.setAttribute("lang", "en");
  host.style.cssText = "all:initial!important;position:fixed!important;z-index:2147483647!important;inset:auto 16px 16px auto!important;max-width:calc(100vw - 32px)!important";
  const root = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = `
      *, *::before, *::after { box-sizing: border-box; }
      [hidden] { display: none !important; }
      .panel {
        display: flex; flex-direction: column; width: min(376px, calc(100vw - 32px));
        max-height: calc(100dvh - 32px); overflow: auto; color: #221d18; background: #fffdf9;
        color-scheme: light; font: 14px/1.45 system-ui, sans-serif;
        border: 1px solid #ded3c5; border-radius: 17px;
        box-shadow: 0 12px 40px #20170d33;
      }
      header {
        display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;
        padding: 17px 18px 15px; color: #fff7eb; background: #342a21;
      }
      h2 { margin: 0; font-size: 22px; line-height: 1.2; letter-spacing: -.03em; }
      .provider { margin: 5px 0 0; color: #f0c9a6; font-size: 13px; }
      button {
        min-height: 34px; padding: 5px 12px; border: 1px solid #cfc0ae; border-radius: 8px;
        color: #392d24; background: #fffdf9; font: inherit; font-weight: 600; cursor: pointer;
      }
      button:hover:not(:disabled) { background: #f6ede1; }
      button:disabled { opacity: .5; cursor: default; }
      :focus-visible { outline: 2px solid #845325; outline-offset: 2px; }
      header :focus-visible { outline-color: #ffd1a9; }
      .close {
        flex: 0 0 34px; padding: 0; color: #fff7eb; background: transparent;
        border-color: #907e6e; font-size: 22px; line-height: 1;
      }
      .close:hover:not(:disabled) { background: #534031; }
      .toolbar {
        display: flex; justify-content: space-between; align-items: center; gap: 8px;
        padding: 12px 16px 8px;
      }
      label { display: flex; align-items: center; gap: 9px; cursor: pointer; }
      input {
        appearance: none; display: inline-grid; place-items: center; flex: none; width: 16px; height: 16px;
        margin: 0; border: 1px solid #9e8b76; border-radius: 4px; background: #fffdf9; cursor: pointer;
      }
      input[data-state="checked"], input[data-state="mixed"] {
        border-color: #755032; background: #755032; color: #fffdf9;
      }
      input[data-state="checked"]::after { content: "✓"; font-size: 12px; line-height: 1; }
      input[data-state="mixed"]::after { content: "−"; font: 700 13px/1 system-ui, sans-serif; }
      input:disabled { opacity: .5; cursor: default; }
      .list {
        min-height: 0; max-height: min(245px, 32dvh); overflow: auto; overscroll-behavior: contain;
        margin: 0 16px; padding: 1px; border-block: 1px solid #e6ddd3;
      }
      .list label { min-height: 40px; padding: 6px 7px; border-bottom: 1px solid #eee7de; }
      .list label:last-child { border: 0; }
      .list label:hover, .list label:has(input[data-state="checked"]) { background: #f7eee4; }
      .title { overflow-wrap: anywhere; }
      .empty { margin: 8px 17px; color: #5b5147; }
      footer { padding: 10px 16px 14px; }
      .status { min-height: 20px; margin: 0 0 10px; color: #56483b; overflow-wrap: anywhere; }
      .status[data-error] { color: #972e29; }
      .primary { width: 100%; background: #962f2a; color: #fff8f4; border-color: #962f2a; min-height: 40px; }
      .primary:hover:not(:disabled) { background: #762521; }
      .stop { width: 100%; }
      @media (prefers-color-scheme: dark) {
        .panel { color-scheme: dark; color: #fcf4ea; background: #29221c; border-color: #675344; }
        header { background: #1f1915; }
        button { color: #fcf4ea; background: #33291f; border-color: #786050; }
        button:hover:not(:disabled) { background: #443427; }
        .list, .list label { border-color: #5a4a3e; }
        .list label:hover, .list label:has(input[data-state="checked"]) { background: #382b21; }
        input[data-state="unchecked"] { background: #29221c; border-color: #ac9784; }
        .status, .empty { color: #ead7c5; }
        .status[data-error] { color: #ffb6a9; }
        :focus-visible { outline-color: #ffd1a9; }
      }
  `;

  function element(tag, attributes, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    node.append(...children);
    return node;
  }

  const all = element("input", { class: "all", type: "checkbox" });
  const refresh = element("button", { class: "refresh", type: "button" }, "Refresh");
  const ui = {
    all,
    refresh,
    close: element("button", { class: "close", type: "button", "aria-label": "Close panel" }, "×"),
    toolbar: element("div", { class: "toolbar" },
      element("label", {}, all, " Select all"), refresh),
    list: element("div", { class: "list", role: "group", "aria-label": "Detected chats" }),
    empty: element("p", { class: "empty", hidden: "" }, provider.locationHint),
    status: element("p", { class: "status", role: "status", "aria-live": "polite" }),
    primary: element("button", { class: "primary", type: "button" }, "Delete selected"),
    stop: element("button", { class: "stop", type: "button", hidden: "" }, "Stop"),
  };
  const heading = element("h2", { id: "heading", tabindex: "-1" }, "Clean up chats");
  const header = element("header", {},
    element("div", {}, heading, element("p", { class: "provider" }, provider.name)),
    ui.close);
  const footer = element("footer", {}, ui.status, ui.primary, ui.stop);
  const panel = element("section", { class: "panel", "aria-labelledby": "heading" },
    header, ui.toolbar, ui.list, ui.empty, footer);
  root.append(style, panel);

  let selector = provider.rows;
  let chats = [];
  let activeRun;
  const selected = new Set();

  function report(text, error = false) {
    ui.status.textContent = text;
    ui.status.toggleAttribute("data-error", error);
  }

  function showCheckState(box) {
    box.dataset.state = box.indeterminate ? "mixed" : box.checked ? "checked" : "unchecked";
  }

  function updateSelection() {
    const count = selected.size;
    ui.all.checked = chats.length > 0 && count === chats.length;
    ui.all.indeterminate = count > 0 && count < chats.length;
    showCheckState(ui.all);
    ui.all.disabled = chats.length === 0;
    ui.primary.disabled = count === 0;
    ui.primary.textContent = count ? `Delete ${count} ${count === 1 ? "chat" : "chats"}` : "Delete selected";
    report(`${chats.length} ${chats.length === 1 ? "chat" : "chats"} found · ${count} selected`);
  }

  function renderChats() {
    const fragment = document.createDocumentFragment();
    for (const chat of chats) {
      const row = document.createElement("label");
      const box = document.createElement("input");
      const title = document.createElement("span");
      box.type = "checkbox";
      box.checked = selected.has(chat.key);
      showCheckState(box);
      box.addEventListener("change", () => {
        showCheckState(box);
        if (box.checked) selected.add(chat.key);
        else selected.delete(chat.key);
        updateSelection();
      });
      title.className = "title";
      title.textContent = chat.title;
      row.append(box, title);
      fragment.append(row);
    }
    ui.list.replaceChildren(fragment);
    ui.list.hidden = chats.length === 0;
    ui.empty.hidden = chats.length > 0;
    updateSelection();
  }

  async function scan() {
    if (provider.api) {
      ui.refresh.disabled = true;
      report("Loading chats…");
      try {
        chats = await listApiChats();
      } catch (error) {
        chats = [];
        renderChats();
        report(error.message, true);
        return;
      } finally {
        ui.refresh.disabled = false;
      }
    } else {
      selector = provider.table && elements(document, provider.table).some(visible) ? provider.table : provider.rows;
      chats = getChats(selector);
    }
    const keys = new Set(chats.map(chat => chat.key));
    for (const key of selected) if (!keys.has(key)) selected.delete(key);
    renderChats();
  }

  function setRunning(running) {
    ui.close.disabled = running;
    ui.toolbar.hidden = running;
    ui.list.hidden = running || chats.length === 0;
    ui.empty.hidden = running || chats.length > 0;
    ui.primary.hidden = running;
    ui.stop.hidden = !running;
    ui.stop.disabled = false;
  }

  ui.refresh.addEventListener("click", scan);
  ui.close.addEventListener("click", () => host.remove());
  ui.all.addEventListener("change", () => {
    const mark = ui.all.checked;
    selected.clear();
    if (mark) for (const chat of chats) selected.add(chat.key);
    renderChats();
  });
  ui.stop.addEventListener("click", () => {
    activeRun.stop = true;
    ui.stop.disabled = true;
    report("Stopping…");
  });

  ui.primary.addEventListener("click", async () => {
    if (activeRun || !selected.size) return;
    if (!provider.api && pageHasOpenConfirmation()) {
      report("Close the open menu or dialog before starting.", true);
      return;
    }

    const queue = chats.filter(chat => selected.has(chat.key));
    if (!confirm(`Delete ${queue.length} ${queue.length === 1 ? "chat" : "chats"} from ${provider.name}? Deletion is permanent.`)) return;

    activeRun = { stop: false };
    const runSelector = selector;
    let deleted = 0;
    let omitted = 0;
    let failure = "";
    setRunning(true);
    ui.stop.focus();

    try {
      for (const target of queue) {
        if (activeRun.stop) break;
        if (provider.api) {
          report(`Deleting ${target.title} · ${deleted} of ${queue.length} complete`);
          await deleteApiChat(target);
          selected.delete(target.key);
          deleted++;
          continue;
        }
        const chat = getChats(runSelector).find(candidate => candidate.key === target.key);
        if (!chat || chat.title !== target.title) {
          omitted++;
          selected.delete(target.key);
          continue;
        }

        report(`Deleting ${chat.title} · ${deleted} of ${queue.length} complete`);
        await removeChat(chat, runSelector, activeRun);
        selected.delete(chat.key);
        deleted++;
      }
    } catch (error) {
      if (error !== stopped) failure = error.message;
    } finally {
      const cancelled = activeRun.stop;
      activeRun = null;
      setRunning(false);
      await scan();
      const count = deleted === 1 ? "1 chat deleted." : `${deleted} chats deleted.`;
      const skipped = omitted ? ` Skipped ${omitted} due to changes in the chat list.` : "";
      const summary = cancelled ? `Cleanup stopped. ${count}` : count;
      report(`${summary}${skipped}${failure ? ` ${failure}` : ""}`, Boolean(failure));
      (ui.primary.disabled ? ui.refresh : ui.primary).focus();
    }
  });

  document.body.append(host);
  scan();
  heading.focus({ preventScroll: true });
})();
