(async () => {
  "use strict";

  const CFG = {
    intervalo: 15,
    timeout: 2500,
    pausaScroll: 250,
    maxIntentosSinNuevos: 8,
    excluirActual: true,
    excluirFijados: true
  };

  if (window.__cleanerRunning) {
    console.warn("Ya existe una limpieza en ejecución");
    return;
  }

  window.__cleanerRunning = true;
  window.__cleanerStop = false;

  const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

  const texto = el =>
    (el?.textContent || "").replace(/\s+/g, " ").trim();

  const visible = el => {
    if (!el?.isConnected) return false;

    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);

    return r.width > 0 &&
      r.height > 0 &&
      s.display !== "none" &&
      s.visibility !== "hidden";
  };

  async function esperar(fn, nombre, timeout = CFG.timeout) {
    const inicio = performance.now();

    while (performance.now() - inicio < timeout) {
      if (window.__cleanerStop)
        throw new Error("Detenido manualmente");

      const resultado = fn();
      if (resultado) return resultado;

      await sleep(CFG.intervalo);
    }

    throw new Error(`Timeout: ${nombre}`);
  }

  const keyDe = el =>
    el.getAttribute(
      "data-sidebar-chatgpt-conversation-key"
    );

  function todosLosChats() {
    return [...document.querySelectorAll(
      "[data-sidebar-chatgpt-conversation-key]"
    )];
  }

  function chatsElegibles() {
    return todosLosChats().filter(chat => {
      const link = chat.querySelector('a[href*="/c/"]');
      if (!link) return false;

      if (CFG.excluirActual &&
          new URL(link.href).pathname === location.pathname)
        return false;

      if (CFG.excluirFijados) {
        const contenedor = chat.closest(
          '[data-sidebar-chatgpt-conversation-key]'
        );

        if (contenedor?.querySelector(
          '[aria-label="Unpin chat"], [aria-label="Desfijar chat"]'
        )) return false;

        // Identificar sección de fijados si la interfaz
        // la marca mediante encabezados o atributos.
        const seccion = chat.closest(
          '[data-section="pinned"], [data-testid="pinned-chats"]'
        );

        if (seccion) return false;
      }

      return true;
    });
  }

  function clickRealista(el) {
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;

    const tipos = [
      "pointerover", "pointerenter",
      "mouseover", "mouseenter", "mousemove",
      "pointerdown", "mousedown",
      "pointerup", "mouseup"
    ];

    for (const tipo of tipos) {
      const C = tipo.startsWith("pointer")
        ? PointerEvent : MouseEvent;

      el.dispatchEvent(new C(tipo, {
        bubbles: true,
        cancelable: true,
        pointerType: "mouse",
        button: 0,
        buttons: tipo.endsWith("down") ? 1 : 0,
        clientX: x,
        clientY: y
      }));
    }

    el.click();
  }

  const esEliminar = s =>
    /^(Eliminar|Delete)( chat| conversación)?$/i.test(s);

  function buscarEliminar() {
    return [...document.querySelectorAll(
      '[role="menuitem"]'
    )].find(el =>
      visible(el) && esEliminar(texto(el))
    );
  }

  function buscarConfirmar() {
    for (const dialogo of document.querySelectorAll(
      '[role="dialog"], [role="alertdialog"]'
    )) {
      if (!visible(dialogo)) continue;

      if (!/delete|eliminar|borrar/i.test(texto(dialogo)))
        continue;

      const botones = [...dialogo.querySelectorAll("button")]
        .filter(b => visible(b) && !b.disabled);

      return botones.find(b => esEliminar(texto(b))) ||
        botones.find(b =>
          /^(OK|Okay|Aceptar|Confirmar|Confirm)$/i
            .test(texto(b))
        ) || null;
    }

    return null;
  }

  async function esperarCierreDialogo() {
    await esperar(() => {
      const dialogos = [...document.querySelectorAll(
        '[role="dialog"], [role="alertdialog"]'
      )].filter(visible);

      return !dialogos.some(d =>
        /delete|eliminar|borrar/i.test(texto(d))
      );
    }, "cierre del diálogo");
  }

  async function eliminarChat(chat) {
    const key = keyDe(chat);
    const link = chat.querySelector('a[href*="/c/"]');

    const titulo =
      link?.getAttribute("aria-label") ||
      texto(link) ||
      key;

    const menu = chat.querySelector(
      'button[aria-label="Chat actions"]'
    );

    if (!menu)
      throw new Error("Botón Chat actions no encontrado");

    clickRealista(menu);

    const opcion = await esperar(
      buscarEliminar, "opción Eliminar"
    );

    opcion.click();

    const confirmar = await esperar(
      buscarConfirmar, "confirmación"
    );

    confirmar.click();

    await esperarCierreDialogo();

    return titulo;
  }

  // Encuentra el contenedor desplazable de los chats.
  function encontrarScroll() {
    const chat = todosLosChats()[0];
    if (!chat) return null;

    let el = chat.parentElement;

    while (el && el !== document.body) {
      const estilo = getComputedStyle(el);

      if (
        /auto|scroll/i.test(estilo.overflowY) &&
        el.scrollHeight > el.clientHeight
      ) {
        return el;
      }

      el = el.parentElement;
    }

    return document.scrollingElement;
  }

  // Avanza por el historial para activar lazy loading.
  async function cargarMas() {
    const scroll = encontrarScroll();

    if (!scroll) {
      console.warn("Contenedor de scroll no encontrado");
      return false;
    }

    const antes = scroll.scrollTop;
    const alturaAntes = scroll.scrollHeight;

    // Ir directamente al final visible para forzar
    // la carga de las siguientes conversaciones.
    scroll.scrollTop = scroll.scrollHeight;

    scroll.dispatchEvent(new Event("scroll", {
      bubbles: true
    }));

    await sleep(CFG.pausaScroll);

    return (
      scroll.scrollTop !== antes ||
      scroll.scrollHeight !== alturaAntes
    );
  }

  const procesadas = new Set();
  const omitidas = new Set();
  const errores = [];

  let confirmadas = 0;
  let intentosSinNuevos = 0;
  let rondas = 0;

  const inicio = performance.now();

  console.log("🚀 LIMPIEZA CONTINUA INICIADA");
  console.log("🔄 Carga progresiva activada");
  console.log(
    "🛑 Detener: window.__cleanerStop = true"
  );

  try {
    while (
      !window.__cleanerStop &&
      intentosSinNuevos < CFG.maxIntentosSinNuevos
    ) {
      rondas++;

      const disponibles = chatsElegibles().filter(chat => {
        const key = keyDe(chat);

        return !procesadas.has(key) &&
          !omitidas.has(key);
      });

      if (disponibles.length > 0) {
        intentosSinNuevos = 0;

        console.log(
          `📦 Ronda ${rondas}: ` +
          `${disponibles.length} conversaciones disponibles`
        );

        for (const chatInicial of disponibles) {
          if (window.__cleanerStop) break;

          const key = keyDe(chatInicial);

          // Recuperar elemento actualizado, ya que React
          // puede reconstruir la barra lateral.
          const chat = chatsElegibles().find(el =>
            keyDe(el) === key
          );

          if (!chat) {
            omitidas.add(key);
            continue;
          }

          try {
            const titulo = await eliminarChat(chat);

            procesadas.add(key);
            confirmadas++;

            if (confirmadas % 5 === 0) {
              const segundos = (
                (performance.now() - inicio) / 1000
              ).toFixed(1);

              console.log(
                `✅ ${confirmadas} confirmadas | ${segundos}s`
              );
            }

          } catch (error) {
            console.error(
              `❌ Error en ${key}: ${error.message}`
            );

            errores.push({
              key,
              error: error.message
            });

            // Detener el lote: un diálogo sin cerrar
            // podría afectar la siguiente eliminación.
            throw error;
          }
        }
      }

      if (window.__cleanerStop) break;

      // Buscar nuevas conversaciones sin volver a
      // procesar las que ya recibieron confirmación.
      const conocidas = procesadas.size;

      await cargarMas();

      const nuevas = chatsElegibles().filter(chat =>
        !procesadas.has(keyDe(chat)) &&
        !omitidas.has(keyDe(chat))
      );

      if (
        nuevas.length === 0 &&
        procesadas.size === conocidas
      ) {
        intentosSinNuevos++;

        console.log(
          `🔎 Buscando más... ` +
          `${intentosSinNuevos}/${CFG.maxIntentosSinNuevos}`
        );
      } else {
        intentosSinNuevos = 0;
      }
    }
  } catch (error) {
    console.error("Limpieza interrumpida:", error.message);
  } finally {
    window.__cleanerRunning = false;

    const duracion = (
      (performance.now() - inicio) / 1000
    ).toFixed(2);

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🏁 LIMPIEZA TERMINADA");
    console.log(`✅ Confirmaciones: ${confirmadas}`);
    console.log(`🔄 Rondas: ${rondas}`);
    console.log(`⏱️ Duración: ${duracion}s`);
    console.log(`❌ Errores: ${errores.length}`);
    console.log(`📂 Visibles: ${chatsElegibles().length}`);

    if (errores.length) console.table(errores);

    console.log(
      "Nota: las confirmaciones no garantizan " +
      "que el servidor haya completado todas las eliminaciones."
    );
  }
})();
