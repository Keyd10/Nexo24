"use strict";

const configuracion = JSON.parse(document.getElementById("config-publica")?.textContent || "{}");
const aviso = document.querySelector("#request-form");

// El acceso flotante toma el relevo cuando el contacto de la cabecera sale de la pantalla.
const contactoFlotante = document.querySelector(".barra-contacto");
const contactoCabecera = document.querySelector(".header .canales a, .header .header-action");
if (contactoFlotante && contactoCabecera && "IntersectionObserver" in window) {
  const observador = new IntersectionObserver(([entrada]) => {
    contactoFlotante.classList.toggle("en-reposo", entrada.isIntersecting);
  });
  observador.observe(contactoCabecera);
}

for (const enlace of document.querySelectorAll("[data-canal]")) {
  enlace.addEventListener("click", () => {
    if (enlace.dataset.canal === "whatsapp" && aviso) {
      const datos = new FormData(aviso);
      const texto = ["Hola, necesito asistencia de Nexo 24.", datos.get("inmueble"), datos.get("prioridad"),
        datos.get("zona"), datos.get("incidencia")].filter(Boolean).join(" · ");
      const url = new URL(enlace.href);
      url.searchParams.set("text", texto);
      enlace.href = url.href;
    }
    if (configuracion.medicion) {
      fetch("/api/eventos", {method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({evento:enlace.dataset.canal}), keepalive:true}).catch(() => {});
    }
  });
}

if (aviso) iniciarFormulario(aviso);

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
    if (!configuracion.envio) {
      informar("Prueba completada. El formulario es válido. No se ha enviado ningún aviso.");
      return;
    }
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
