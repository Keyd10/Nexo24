"use strict";

const configuracion = JSON.parse(document.getElementById("config-publica")?.textContent || "{}");
const aviso = document.querySelector("#request-form");
const pieFijo = document.querySelector(".pie-fijo");
const botonMenu = document.querySelector(".menu-boton");
const menu = document.getElementById("menu-principal");
const indiceCasos = document.querySelector(".indice-casos");
if (indiceCasos) {
  const enlaces = [...indiceCasos.querySelectorAll("a[href^='#']")];
  const casos = [...document.querySelectorAll(".expediente")];
  const destacar = id => {
    for (const enlace of enlaces) {
      if (enlace.hash === "#" + id) enlace.setAttribute("aria-current", "location");
      else enlace.removeAttribute("aria-current");
    }
  };
  let seleccionado;
  const actualizarIndice = () => {
    const referencia = window.innerHeight * .3;
    const actual = casos.find(caso => caso.getBoundingClientRect().bottom > referencia) || casos.at(-1);
    if (actual && seleccionado !== actual.id) {
      seleccionado = actual.id;
      destacar(seleccionado);
    }
  };
  window.addEventListener("scroll", actualizarIndice, {passive:true});
  window.addEventListener("resize", actualizarIndice);
  actualizarIndice();
}
if (botonMenu && menu) {
  const compacto = matchMedia("(max-width: 760px)");
  function desplegar(abierto) {
    botonMenu.hidden = !compacto.matches;
    botonMenu.setAttribute("aria-expanded", String(abierto));
    menu.hidden = compacto.matches && !abierto;
  }
  desplegar(false);
  compacto.addEventListener("change", () => desplegar(false));
  botonMenu.addEventListener("click", () => desplegar(menu.hidden));
  menu.addEventListener("click", evento => {
    if (evento.target.closest("a")) desplegar(false);
  });
  document.addEventListener("keydown", evento => {
    if (evento.key === "Escape" && compacto.matches && !menu.hidden) {
      desplegar(false);
      botonMenu.focus();
    }
  });
}
// Solo se establece conexión con Instagram cuando se solicita el vídeo.
const portada = document.querySelector(".reel-portada");
if (portada) {
  portada.addEventListener("click", evento => {
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();
    const video = document.createElement("iframe");
    video.title = "H&D GLOBAL SERVICES S.L. en Instagram";
    video.src = new URL("embed/", portada.href).href;
    video.allow = "fullscreen; picture-in-picture";
    video.referrerPolicy = "no-referrer";
    portada.replaceWith(video);
    video.focus();
  });
}
if (pieFijo && "ResizeObserver" in window) {
  const barra = pieFijo.querySelector(".barra-contacto");
  const ajustarPie = () => {
    const fijo = getComputedStyle(pieFijo).position === "fixed" ? pieFijo : barra;
    document.documentElement.style.setProperty("--alto-pie", fijo.offsetHeight + "px");
  };
  ajustarPie();
  const observador = new ResizeObserver(ajustarPie);
  observador.observe(pieFijo);
  observador.observe(barra);
}

// El adaptador solo actúa en la versión con medición configurada.
// La web no descarga etiquetas externas ni envía el texto de la consulta.
function registrarConversion(canal) {
  if (!configuracion.medicion) return;
  const eventos = {telefono:"click_telefono", correo:"click_correo", whatsapp:"click_whatsapp", aviso_recibido:"generate_lead"};
  if (!Object.hasOwn(eventos, canal)) return;
  if (canal !== "aviso_recibido") {
    fetch("/api/eventos", {method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({evento:canal}), keepalive:true}).catch(() => {});
  }
  // La integración futura debe indicar el consentimiento antes de utilizar gtag.
  if (window.hdConsentimientoAnalitica === true && typeof window.gtag === "function") {
    try { window.gtag("event", eventos[canal]); }
    catch { /* Una incidencia en analítica no debe afectar al aviso. */ }
  }
}

for (const enlace of document.querySelectorAll('[data-canal], a[href^="mailto:"], a[href^="tel:"]')) {
  if (enlace.getAttribute("href") === "tel:112") continue;
  enlace.addEventListener("click", () => {
    if (enlace.dataset.canal === "whatsapp" && aviso) {
      const datos = new FormData(aviso);
      const texto = ["Hola, necesito asistencia de H&D GLOBAL SERVICES S.L.", datos.get("inmueble"), datos.get("prioridad"),
        datos.get("zona"), datos.get("incidencia")].filter(Boolean).join(" · ");
      const url = new URL(enlace.href);
      url.searchParams.set("text", texto);
      enlace.href = url.href;
    }
    registrarConversion(enlace.dataset.canal || (enlace.protocol === "mailto:" ? "correo" : "telefono"));
  });
}

if (aviso && configuracion.envio) iniciarFormulario(aviso);

function iniciarFormulario(formulario) {
  const campos = formulario.querySelector("fieldset");
  const fotos = formulario.elements.fotos;
  const estado = document.querySelector("#status");
  const localizar = document.querySelector("#localizar");
  const quitar = document.querySelector("#quitar");
  const estadoGeo = document.querySelector("#geo-estado");
  let ubicacion = null;
  let referencia = null;
  campos.disabled = false;
  localizar.hidden = !(configuracion.envio && window.isSecureContext && navigator.geolocation);

  function informar(texto) {
    estado.textContent = texto;
    estado.focus();
  }
  function validarFotos() {
    const archivos = Array.from(fotos.files);
    const validas = archivos.length <= 2 && archivos.every(f =>
      ["image/jpeg","image/png"].includes(f.type) && f.size > 0 && f.size <= 2 * 1024 * 1024);
    fotos.setCustomValidity(validas ? "" : "Elige hasta dos fotos JPG o PNG de 2 MB como máximo cada una.");
  }
  fotos.addEventListener("change", validarFotos);
  formulario.addEventListener("input", () => {
    referencia = null;
    estado.textContent = "";
    formulario.elements.telefono.setCustomValidity("");
    formulario.elements.incidencia.setCustomValidity("");
    formulario.elements.zona.setCustomValidity("");
  });
  localizar.addEventListener("click", () => {
    localizar.disabled = true;
    estadoGeo.textContent = "Buscando tu ubicación…";
    navigator.geolocation.getCurrentPosition(pos => {
      ubicacion = {lat:+pos.coords.latitude.toFixed(5), lng:+pos.coords.longitude.toFixed(5)};
      referencia = null;
      localizar.disabled = false;
      quitar.hidden = false;
      estadoGeo.textContent = "Ubicación añadida al aviso.";
    }, () => {
      localizar.disabled = false;
      estadoGeo.textContent = "Puedes continuar indicando solo el municipio.";
    }, {timeout:8000, maximumAge:60000});
  });
  quitar.addEventListener("click", () => {
    ubicacion = null;
    referencia = null;
    quitar.hidden = true;
    estadoGeo.textContent = "Ubicación retirada.";
  });
  formulario.addEventListener("submit", async event => {
    event.preventDefault();
    if (campos.disabled) return;
    if (localizar.disabled) {
      informar("Espera un momento a que termine la búsqueda de ubicación y vuelve a enviar.");
      return;
    }
    validarFotos();
    const tel = formulario.elements.telefono;
    tel.setCustomValidity(/^\+?\d{7,15}$/.test(tel.value.replace(/[\s()-]/g,"")) ? "" : "Introduce un número de teléfono válido.");
    for (const nombre of ["zona","incidencia"]) {
      const campo = formulario.elements[nombre];
      campo.setCustomValidity(campo.value.trim() ? "" : "Completa este campo.");
    }
    if (!formulario.reportValidity()) return;
    const datos = new FormData(formulario);
    if (!fotos.files.length) datos.delete("fotos");
    if (ubicacion) datos.set("ubicacion", JSON.stringify(ubicacion));
    referencia ||= crypto.randomUUID();
    datos.set("referencia", referencia);
    campos.disabled = true;
    estado.textContent = "Enviando el aviso…";
    try {
      const respuesta = await fetch("/api/avisos", {method:"POST", body:datos});
      const recibo = await respuesta.json();
      if (!respuesta.ok || recibo.referencia !== referencia) {
        throw new Error(recibo.error || "No se ha podido confirmar la recepción. Puedes reintentar o contactar por teléfono.");
      }
      informar("Aviso recibido. Tu referencia es " + recibo.referencia + ". El equipo revisará la solicitud.");
      registrarConversion("aviso_recibido");
      formulario.reset();
      ubicacion = null;
      referencia = null;
      quitar.hidden = true;
      estadoGeo.textContent = "";
    } catch (error) {
      informar(error instanceof TypeError || error instanceof SyntaxError
        ? "No se ha podido confirmar la recepción. Conservamos los datos en esta página para que puedas reintentar."
        : error.message);
    } finally {
      campos.disabled = false;
    }
  });
}
