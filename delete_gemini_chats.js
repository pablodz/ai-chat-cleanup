async function borrarTodosLosChats() {
  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // Espera activa: avanza en cuanto aparece el elemento en el DOM
  async function esperarElemento(selectorFn, timeout = 1000, interval = 30) {
    const inicio = Date.now();
    while (Date.now() - inicio < timeout) {
      const el = selectorFn();
      if (el) return el;
      await delay(interval);
    }
    return null;
  }

  let borrados = 0;
  console.log("🚀 Iniciando eliminación ultra rápida...");

  while (true) {
    const chats = document.querySelectorAll('gem-nav-list-item[data-test-id="conversation"]');

    if (chats.length === 0) {
      console.log("✅ No quedan más conversaciones por borrar.");
      break;
    }

    const chat = chats[0];

    // Intenta obtener el botón de menú directamente
    let botonMenu = chat.querySelector('button[data-test-id="actions-menu-button"], button[aria-label*="Más opciones"]');

    if (!botonMenu) {
      chat.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      chat.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      botonMenu = await esperarElemento(() =>
        chat.querySelector('button[data-test-id="actions-menu-button"], button[aria-label*="Más opciones"]'), 200
      );
    }

    if (!botonMenu) {
      console.warn("⚠️ No se encontró el botón de menú. Saltando...");
      break;
    }

    botonMenu.click();

    // Espera activa a que abra el menú desplegable
    const botonEliminar = await esperarElemento(() => {
      const items = document.querySelectorAll('.mat-mdc-menu-item, .mat-menu-item, button[role="menuitem"], [role="menu"] button');
      return Array.from(items).find(el => {
        const texto = el.textContent.trim().toLowerCase();
        return texto.includes('eliminar') || texto.includes('borrar') || texto.includes('delete');
      });
    }, 600);

    if (botonEliminar) {
      botonEliminar.click();

      // Espera activa al botón de confirmación del modal
      const botonConfirmar = await esperarElemento(() => {
        const dialogBtns = document.querySelectorAll('mat-dialog-actions button, [role="dialog"] button');
        return Array.from(dialogBtns).find(el => {
          const texto = el.textContent.trim().toLowerCase();
          return ['eliminar', 'borrar', 'confirmar', 'delete'].includes(texto);
        });
      }, 600);

      if (botonConfirmar) {
        botonConfirmar.click();
        borrados++;
        console.log(`🗑️ Chat #${borrados} eliminado.`);
        // Pausa breve para refresco del DOM antes de la siguiente iteración
        await delay(200);
      }
    } else {
      console.warn("⚠️ No se encontró la opción 'Eliminar'. Cerrando menú...");
      document.body.click();
      await delay(200);
      break;
    }
  }

  console.log(`🎉 Proceso completado. Se borraron ${borrados} chats.`);
}

borrarTodosLosChats();
