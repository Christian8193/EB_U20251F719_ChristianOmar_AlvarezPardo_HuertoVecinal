document.addEventListener("DOMContentLoaded", () => {
  // Función auxiliar de prevención de errores en búsquedas
  function validarEntradaBusqueda(valor) {
    const limpio = valor.trim();
    if (limpio.length === 0) {
      return { valido: true, mensaje: "" };
    }
    if (/[^a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s:]/.test(limpio)) {
      return {
        valido: false,
        mensaje: "Entrada no válida: evita símbolos especiales. Escribe solo letras o horarios (ej. pala, Lechuga, 10:00)."
      };
    }
    if (limpio.length === 1) {
      return {
        valido: false,
        mensaje: "Escribe al menos 2 letras para realizar una búsqueda precisa."
      };
    }
    return { valido: true, mensaje: "" };
  }

  // =========================================================================
  // 1. SEGMENTO 1 (index.html): Buscador de herramientas con prevención de error
  // =========================================================================
  const inputBuscadorHerramientas = document.getElementById("buscador-herramientas");
  const itemsHerramientas = document.querySelectorAll("#lista-herramientas-ocupadas .item-herramienta");
  const mensajeVacioHerramientas = document.getElementById("sin-resultados-busqueda");

  if (inputBuscadorHerramientas && itemsHerramientas.length > 0) {
    let alertaHerramientas = document.getElementById("alerta-error-herramientas");
    if (!alertaHerramientas) {
      alertaHerramientas = document.createElement("p");
      alertaHerramientas.id = "alerta-error-herramientas";
      alertaHerramientas.className = "alerta-error";
      alertaHerramientas.setAttribute("role", "alert");
      alertaHerramientas.hidden = true;
      inputBuscadorHerramientas.insertAdjacentElement("afterend", alertaHerramientas);
    }

    inputBuscadorHerramientas.addEventListener("input", (evento) => {
      const valor = evento.target.value;
      const validacion = validarEntradaBusqueda(valor);

      if (!validacion.valido) {
        alertaHerramientas.textContent = validacion.mensaje;
        alertaHerramientas.hidden = false;
        return;
      }

      alertaHerramientas.hidden = true;
      const termino = valor.toLowerCase().trim();
      let visibles = 0;

      itemsHerramientas.forEach((item) => {
        const coincide = item.textContent.toLowerCase().includes(termino);
        item.hidden = !coincide;
        if (coincide) visibles++;
      });

      if (mensajeVacioHerramientas) {
        if (visibles === 0 && termino.length > 0) {
          mensajeVacioHerramientas.textContent = `No encontramos "${valor}". Verifica que esté bien escrito (ej. pala, tijeras, Camila).`;
          mensajeVacioHerramientas.hidden = false;
        } else {
          mensajeVacioHerramientas.hidden = true;
        }
      }
    });
  }

  // Confirmación del formulario grupal (index.html)
  const formRegistro = document.getElementById("form-registro-grupal");
  const mensajeConfirmacion = document.getElementById("mensaje-confirmacion");

  if (formRegistro && mensajeConfirmacion) {
    formRegistro.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const fecha = document.getElementById("input-fecha")?.value || "";
      const lugar = document.getElementById("input-lugar")?.value || "";
      const hora = document.getElementById("input-hora")?.value || "";
      mensajeConfirmacion.textContent = `Planificación guardada para el ${fecha} en ${lugar} (${hora}).`;
    });
  }

  // =========================================================================
  // 2. SEGMENTO 2 (PersonasPocaExperencia.html): Buscador de plantas + Clasificación
  // =========================================================================
  const inputBuscadorPlantas = document.getElementById("buscador-plantas");
  const alertaPlantas = document.getElementById("alerta-error-plantas");
  const tarjetasPlantas = document.querySelectorAll("#grid-resultados-plantas .card-planta");
  const botonesFiltro = document.querySelectorAll(".btn-filtro");
  let categoriaActiva = "todas";

  function filtrarPlantas() {
    if (!inputBuscadorPlantas || tarjetasPlantas.length === 0) return;

    const valor = inputBuscadorPlantas.value;
    const validacion = validarEntradaBusqueda(valor);

    if (!validacion.valido) {
      if (alertaPlantas) {
        alertaPlantas.textContent = validacion.mensaje;
        alertaPlantas.hidden = false;
      }
      return;
    }

    const termino = valor.toLowerCase().trim();
    let visibles = 0;

    tarjetasPlantas.forEach((card) => {
      const catCard = card.getAttribute("data-categoria");
      const coincideCat = categoriaActiva === "todas" || catCard === categoriaActiva;
      const coincideTexto = card.textContent.toLowerCase().includes(termino);
      const mostrar = coincideCat && coincideTexto;

      card.hidden = !mostrar;
      if (mostrar) visibles++;
    });

    if (alertaPlantas) {
      if (visibles === 0 && termino.length > 0) {
        alertaPlantas.textContent = `No hay coincidencias para "${valor}". Revisa la ortografía o prueba con "Lechuga", "Menta" o "Rabanito".`;
        alertaPlantas.hidden = false;
      } else {
        alertaPlantas.hidden = true;
      }
    }
  }

  if (inputBuscadorPlantas) {
    inputBuscadorPlantas.addEventListener("input", filtrarPlantas);
  }

  botonesFiltro.forEach((btn) => {
    btn.addEventListener("click", () => {
      botonesFiltro.forEach((b) => b.classList.remove("activo"));
      btn.classList.add("activo");
      categoriaActiva = btn.getAttribute("data-categoria") || "todas";
      filtrarPlantas();
    });
  });

  // Barra de progreso interactiva (PersonasPocaExperencia.html)
  const checkboxesTareas = document.querySelectorAll(".check-tarea");
  const barraProgreso = document.getElementById("barra-progreso-trabajo");
  const textoPorcentaje = document.getElementById("porcentaje-progreso");

  function actualizarProgreso() {
    if (!barraProgreso || checkboxesTareas.length === 0) return;
    const total = checkboxesTareas.length;
    const completadas = Array.from(checkboxesTareas).filter((c) => c.checked).length;
    const porcentaje = Math.round((completadas / total) * 100);

    barraProgreso.value = porcentaje;
    barraProgreso.textContent = `${porcentaje}%`;
    if (textoPorcentaje) {
      textoPorcentaje.textContent = `${porcentaje}% completado`;
    }
  }

  checkboxesTareas.forEach((check) => {
    check.addEventListener("change", actualizarProgreso);
  });

  // =========================================================================
  // 3. SEGMENTO 3 (PersonasPocaDisponibilidad.html): Filtro trabajo + Mostrar progreso
  // =========================================================================
  const filtroHora = document.getElementById("filtro-hora");
  const filtroLugar = document.getElementById("filtro-lugar");
  const filtroTerreno = document.getElementById("filtro-terreno");
  const itemsHorarios = document.querySelectorAll("#lista-horarios-disponibles .item-horario");
  const sinHorariosMsg = document.getElementById("sin-horarios-filtro");
  const resumenFiltro = document.getElementById("resumen-filtro-activo");

  function filtrarHorariosDisponibles() {
    if (!filtroHora || !filtroLugar || !filtroTerreno || itemsHorarios.length === 0) return;

    const valHora = filtroHora.value;
    const valLugar = filtroLugar.value;
    const valTerreno = filtroTerreno.value;
    let visibles = 0;

    itemsHorarios.forEach((item) => {
      const h = item.getAttribute("data-hora");
      const l = item.getAttribute("data-lugar");
      const t = item.getAttribute("data-terreno");

      const okHora = valHora === "todos" || h === valHora;
      const okLugar = valLugar === "todos" || l === valLugar;
      const okTerreno = valTerreno === "todos" || t === valTerreno;

      const mostrar = okHora && okLugar && okTerreno;
      item.hidden = !mostrar;
      if (mostrar) visibles++;
    });

    if (sinHorariosMsg) {
      sinHorariosMsg.hidden = visibles > 0;
    }

    if (resumenFiltro) {
      resumenFiltro.textContent = `Filtros aplicados — Hora: ${valHora}, Lugar: ${valLugar}, Terreno: ${valTerreno} (${visibles} horario(s) disponible(s)).`;
    }
  }

  [filtroHora, filtroLugar, filtroTerreno].forEach((selectEl) => {
    if (selectEl) {
      selectEl.addEventListener("change", filtrarHorariosDisponibles);
    }
  });

  const btnMostrarProgreso = document.getElementById("btn-mostrar-progreso");
  const panelProgresoTiempo = document.getElementById("panel-progreso-tiempo");

  if (btnMostrarProgreso && panelProgresoTiempo) {
    btnMostrarProgreso.addEventListener("click", () => {
      const estaOculto = panelProgresoTiempo.hidden;
      panelProgresoTiempo.hidden = !estaOculto;
      btnMostrarProgreso.setAttribute("aria-expanded", String(estaOculto));
      btnMostrarProgreso.textContent = estaOculto ? "Ocultar progreso" : "Mostrar progreso";
    });
  }

  // =========================================================================
  // 4. WIDGET FLOTANTE DE IA (Segmento 1: Comparador | Segmento 2: Orientador)
  // =========================================================================
  const btnIaFlotante = document.getElementById("btn-ia-flotante");
  const panelIaFlotante = document.getElementById("panel-ia-flotante");
  const btnCerrarIa = document.getElementById("btn-cerrar-ia");

  if (btnIaFlotante && panelIaFlotante) {
    btnIaFlotante.addEventListener("click", () => {
      const estaOculto = panelIaFlotante.hidden;
      panelIaFlotante.hidden = !estaOculto;
      btnIaFlotante.setAttribute("aria-expanded", String(estaOculto));
    });
  }

  if (btnCerrarIa && panelIaFlotante && btnIaFlotante) {
    btnCerrarIa.addEventListener("click", () => {
      panelIaFlotante.hidden = true;
      btnIaFlotante.setAttribute("aria-expanded", "false");
      btnIaFlotante.focus();
    });
  }

  // Interacción Segmento 1: Actualizar comparativa de situación con los datos escritos
  const btnRecalcularIa = document.getElementById("btn-recalcular-ia");
  const resultadoIaDinamico = document.getElementById("resultado-ia-dinamico");

  if (btnRecalcularIa && resultadoIaDinamico) {
    btnRecalcularIa.addEventListener("click", () => {
      const participantesVal = document.getElementById("input-participantes")?.value.trim() || "";
      const herramientasVal = document.getElementById("input-herramientas")?.value.trim() || "";
      const lugarVal = document.getElementById("input-lugar")?.value.trim() || "la parcela";
      const cantidadPersonas = participantesVal ? participantesVal.split(",").filter(Boolean).length : 0;

      resultadoIaDinamico.textContent = `Comparación actualizada: Para ${cantidadPersonas} persona(s) en ${lugarVal} usando "${herramientasVal}", la carga de trabajo está equilibrada (aprox. 45 min por bancal).`;
    });
  }

  // Interacción Segmento 2: Preguntas rápidas del Asistente Orientador
  const botonesOpcionIa = document.querySelectorAll(".btn-opcion-ia");
  const respuestaOrientadorIa = document.getElementById("respuesta-orientador-ia");

  const respuestasGuia = {
    riego: "<strong>Guía de riego:</strong> Toca la tierra a 2 cm de profundidad. Si está seca, riega despacio en la base durante 10 segundos con regadera fina. Evita encharcar.",
    maleza: "<strong>Identificación sencilla:</strong> Las plantas cultivadas crecen en fila ordenada y tienen tallos firmes; si ves brotes aislados fuera del surco con raíces muy superficiales, retíralos con suavidad.",
    siguiente: "<strong>Siguiente paso recomendado:</strong> Como ya completaste el primer riego, revisa hoy la humedad de tu Lechuga Crespa y retira cualquier hoja amarillenta de la base."
  };

  botonesOpcionIa.forEach((boton) => {
    boton.addEventListener("click", () => {
      const clave = boton.getAttribute("data-consejo");
      if (respuestaOrientadorIa && clave && respuestasGuia[clave]) {
        respuestaOrientadorIa.innerHTML = `<p>${respuestasGuia[clave]}</p>`;
      }
    });
  });

});
