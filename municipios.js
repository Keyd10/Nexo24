"use strict";

function normalizarMunicipio(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
}

function buscarMunicipios(municipios, consulta) {
  const clave = normalizarMunicipio(consulta);
  if (!clave) return [];
  const exacto = municipios.find(nombre => normalizarMunicipio(nombre) === clave);
  if (exacto) return [exacto];
  const palabras = clave.split(" ");
  return municipios.filter(nombre => {
    const terminos = normalizarMunicipio(nombre).split(" ");
    return palabras.every(palabra => terminos.some(termino => termino.startsWith(palabra)));
  });
}

function activarMunicipios(panel) {
  const entrada = panel.querySelector("#municipio");
  const limpiar = panel.querySelector("#borrar-municipio");
  const estado = panel.querySelector("#estado-municipio");
  const opciones = panel.querySelector("#opciones-municipio");
  const contacto = panel.querySelector("#contacto-municipio");
  const municipios = Array.from(document.querySelectorAll("#municipios li"), li => li.textContent);
  const origen = document.querySelector('.barra-contacto [data-canal="whatsapp"]');
  const chat = origen?.cloneNode(true);
  if (chat) {
    chat.removeAttribute("aria-label");
    chat.querySelector("span").textContent = "Abrir WhatsApp";
    contacto.prepend(chat);
    chat.addEventListener("click", () => registrarConversion("whatsapp"));
  }

  function actualizar() {
    limpiar.hidden = !entrada.value;
    contacto.hidden = true;
    chat?.removeAttribute("href");
    opciones.replaceChildren();
    const clave = normalizarMunicipio(entrada.value);
    const resultados = buscarMunicipios(municipios, clave);
    if (!clave) {
      estado.textContent = "";
    } else if (!resultados.length) {
      estado.textContent = "No encontramos ese nombre. Prueba con el municipio en lugar del barrio o llámanos para consultarlo.";
    } else if (resultados.length === 1 && normalizarMunicipio(resultados[0]) === clave) {
      const municipio = resultados[0];
      estado.textContent = "Atendemos en " + municipio + " las 24 horas.";
      if (chat) {
        const url = new URL(origen.href);
        url.searchParams.set("text", "Hola, necesito asistencia en " + municipio + ".");
        chat.href = url.href;
        contacto.hidden = false;
      }
    } else {
      estado.textContent = resultados.length > 6 ? "Hay " + resultados.length + " coincidencias. Escribe más letras para acotar la búsqueda." : "Elige tu municipio.";
      for (const nombre of resultados.slice(0, 6)) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = nombre;
        boton.addEventListener("click", () => {
          entrada.value = nombre;
          actualizar();
          (chat || entrada).focus();
        });
        opciones.append(boton);
      }
    }
  }

  entrada.addEventListener("input", actualizar);
  limpiar.addEventListener("click", () => {
    entrada.value = "";
    actualizar();
    entrada.focus();
  });
  window.addEventListener("pageshow", actualizar);
  actualizar();
  panel.hidden = false;
}

const panelMunicipios = document.getElementById("busca-municipio");
if (panelMunicipios) activarMunicipios(panelMunicipios);
