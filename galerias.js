// Las rutas parten de media/fotos/. Consulta el ejemplo de publicación en README.md.
const fotosAlbanileria = [
  { archivo: "albanileria1.webp", miniatura: "albanileria1-mini.webp", descripcion: "Suelo de la estancia con materiales y herramientas durante los trabajos." },
  { archivo: "albanileria2.webp", miniatura: "albanileria2-mini.webp", descripcion: "Pilar central y paredes de la estancia durante la intervención." },
  { archivo: "albanileria3.webp", miniatura: "albanileria3-mini.webp", descripcion: "Vista general del interior acabado, con suelo claro y paredes oscuras." },
  { archivo: "albanileria4.webp", miniatura: "albanileria4-mini.webp", descripcion: "Detalle del pavimento y de la iluminación de pared en la entrada." },
  { archivo: "albanileria5.webp", miniatura: "albanileria5-mini.webp", descripcion: "Paso entre pilares hacia la zona de acceso." },
  { archivo: "albanileria6.webp", miniatura: "albanileria6-mini.webp", descripcion: "Estancia con el revestimiento de las paredes retirado y el suelo despejado." },
  { archivo: "albanileria7.webp", miniatura: "albanileria7-mini.webp", descripcion: "Habitación con el suelo en obras y una ventana al fondo." },
  { archivo: "albanileria8.webp", miniatura: "albanileria8-mini.webp", descripcion: "Vista desde el hueco de la puerta hacia el salón en obras y la terraza." },
  { archivo: "albanileria9.webp", miniatura: "albanileria9-mini.webp", descripcion: "Detalle del ladrillo visto y las tomas de agua tras retirar el revestimiento." }
];
const fotosFontaneria = [
  { archivo: "fontaneria1.webp", miniatura: "fontaneria1-mini.webp", descripcion: "Termo eléctrico de agua caliente instalado en la pared." },
  { archivo: "fontaneria2.webp", miniatura: "fontaneria2-mini.webp", descripcion: "Detalle de los latiguillos y las conexiones de agua bajo el termo." },
  { archivo: "fontaneria3.webp", miniatura: "fontaneria3-mini.webp", descripcion: "Conexiones flexibles en el extremo de un termo horizontal." },
  { archivo: "fontaneria4.webp", miniatura: "fontaneria4-mini.webp", descripcion: "Vista del termo horizontal a través de la abertura del falso techo." },
  { archivo: "fontaneria5.webp", miniatura: "fontaneria5-mini.webp", descripcion: "Tuberías de agua con codos y uniones junto al techo." },
  { archivo: "fontaneria6.webp", miniatura: "fontaneria6-mini.webp", descripcion: "Termo de agua apoyado sobre su base de embalaje." },
  { archivo: "fontaneria7.webp", miniatura: "fontaneria7-mini.webp", descripcion: "Termo en posición horizontal con sus tomas de agua a la vista." },
  { archivo: "fontaneria8.webp", miniatura: "fontaneria8-mini.webp", descripcion: "Termo instalado en el hueco junto a un conducto metálico." },
  { archivo: "fontaneria9.webp", miniatura: "fontaneria9-mini.webp", descripcion: "Detalle de las conexiones de agua en el espacio bajo el depósito." }
];
const fotosCerrajeria = [
  { archivo: "cerrajeria7.webp", miniatura: "cerrajeria7-mini.webp", descripcion: "Canto de una puerta de entrada con cerradura de varios puntos." },
  { archivo: "cerrajeria8.webp", miniatura: "cerrajeria8-mini.webp", descripcion: "Detalle del marco metálico y los alojamientos del cierre en la entrada." },
  { archivo: "cerrajeria4.webp", miniatura: "cerrajeria4-mini.webp", descripcion: "Detalle de la placa del tirador desprendida de una puerta de madera." },
  { archivo: "cerrajeria5.webp", miniatura: "cerrajeria5-mini.webp", descripcion: "Puerta metálica con daños en la zona de la cerradura." },
  { archivo: "cerrajeria6.webp", miniatura: "cerrajeria6-mini.webp", descripcion: "Vista de cerca de la chapa deformada junto al bombín." },
  { archivo: "caja-fuerte.webp", miniatura: "caja-fuerte-mini.webp", descripcion: "Frontal de una caja fuerte con teclado electrónico." },
  { archivo: "cerradura1.webp", miniatura: "cerradura1-mini.webp", descripcion: "Vista interior del mecanismo de cierre de una caja fuerte." },
  { archivo: "cierre-comercial.webp", miniatura: "cierre-comercial-mini.webp", descripcion: "Escaparate y acceso de un local comercial con un refuerzo diagonal." }
];

const fotosElectricidad = [
  { archivo: "electricidad1.webp", miniatura: "electricidad1-mini.webp", descripcion: "Motor eléctrico con la carcasa abierta y la placa de control a la vista." },
  { archivo: "electricidad-placa.webp", miniatura: "electricidad-placa-mini.webp", descripcion: "Detalle de la placa de control con su pantalla y sus conexiones eléctricas." }
];
const fotosJardineria = [
  { archivo: "jardineria1.webp", miniatura: "jardineria1-mini.webp", descripcion: "Césped junto al camino de un jardín durante la siega." },
  { archivo: "jardineria2.webp", miniatura: "jardineria2-mini.webp", descripcion: "Ramas cortadas en la zona de paso de un jardín junto al porche." },
  { archivo: "jardineria3.webp", miniatura: "jardineria3-mini.webp", descripcion: "Ramas y hojas recogidas junto a una terraza de baldosas." },
  { archivo: "jardineria4.webp", miniatura: "jardineria4-mini.webp", descripcion: "Vista general del jardín y de la estructura de la pérgola sobre la zona de descanso." },
  { archivo: "jardineria5.webp", miniatura: "jardineria5-mini.webp", descripcion: "Técnico soldando el soporte de un poste junto a la tarima del jardín." },
  { archivo: "jardineria6.webp", miniatura: "jardineria6-mini.webp", descripcion: "Vista superior del anclaje metálico sobre la base de hormigón." },
  { archivo: "jardineria7.webp", miniatura: "jardineria7-mini.webp", descripcion: "Ajuste del soporte metálico al pie de uno de los postes de la pérgola." },
  { archivo: "jardineria8.webp", miniatura: "jardineria8-mini.webp", descripcion: "Trabajo en el hueco de la tarima junto al muro de piedra del jardín." },
  { archivo: "jardineria9.webp", miniatura: "jardineria9-mini.webp", descripcion: "Detalle del poste con el refuerzo metálico instalado junto a la tarima." }
];
const fotosPorPagina = {
  "como-trabajamos": [],
  "casos-de-intervencion": [],
  cobertura: [],
  fontaneria: fotosFontaneria,
  albanileria: fotosAlbanileria,
  electricidad: fotosElectricidad,
  cerrajeria: fotosCerrajeria,
  poceria: [],
  carpinteria: [],
  puertas: [],
  pladur: [],
  piscinas: [],
  jardineria: fotosJardineria,
  limpieza: [],
  "aviso-legal": [],
  privacidad: [],
  cookies: []
};

const destacadas = [fotosAlbanileria[2], fotosJardineria[0], fotosFontaneria[4], fotosCerrajeria[1], fotosElectricidad[0]];
const fotosDeOficios = Object.values(fotosPorPagina).flat();
fotosPorPagina.index = [...new Set([...destacadas.filter(foto => fotosDeOficios.includes(foto)), ...fotosDeOficios])];

const carpetaFotos = new URL("media/fotos/", document.currentScript.src);
for (const galeria of document.querySelectorAll("[data-galeria]")) {
  iniciarGaleria(galeria);
}

function fotoParaVisor(foto) {
  return {
    src: new URL(foto.archivo, carpetaFotos).href,
    mini: new URL(foto.miniatura || foto.archivo, carpetaFotos).href,
    descripcion: foto.descripcion
  };
}

function iniciarGaleria(galeria) {
  const editar = !!galeria.querySelector(".editor-galeria") &&
    (location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) &&
    new URLSearchParams(location.search).get("editar") === "1";
  let fotos = (fotosPorPagina[galeria.dataset.galeria] || []).map(fotoParaVisor);
  if (!fotos.length && !editar) return;
  galeria.setAttribute("aria-roledescription", "carrusel");
  const imagen = galeria.querySelector("img");
  const pie = galeria.querySelector("figcaption");
  const controles = galeria.querySelector(".controles-galeria");
  const cuenta = galeria.querySelector("output");
  const marco = galeria.querySelector("figure");
  const siguiente = document.createElement("button");
  siguiente.type = "button";
  siguiente.className = "anticipo";
  const vistaSiguiente = document.createElement("img");
  vistaSiguiente.alt = "";
  vistaSiguiente.loading = "lazy";
  const etiqueta = document.createElement("span");
  etiqueta.textContent = "Ver siguiente →";
  siguiente.append(vistaSiguiente, etiqueta);
  marco.after(siguiente);
  siguiente.addEventListener("click", () => mostrar(actual + 1));
  const miniaturas = document.createElement("div");
  miniaturas.className = "miniaturas";
  miniaturas.setAttribute("role", "group");
  miniaturas.setAttribute("aria-label", "Elegir una fotografía");
  controles.after(miniaturas);
  let actual = 0;
  const ampliar = document.createElement("button");
  ampliar.type = "button";
  ampliar.className = "ampliar";
  ampliar.innerHTML = "<span>Ampliar foto</span>";
  ampliar.setAttribute("aria-haspopup", "dialog");
  const visor = document.createElement("dialog");
  visor.className = "visor";
  visor.setAttribute("aria-label", "Fotografía ampliada");
  visor.innerHTML = `
    <div class="visor-barra">
      <output aria-live="polite"></output>
      <button type="button" class="cerrar" autofocus>Cerrar <span aria-hidden="true">×</span></button>
    </div>
    <img alt="">
    <div class="visor-pie">
      <button type="button" aria-label="Foto anterior">←</button>
      <p></p>
      <button type="button" aria-label="Foto siguiente">→</button>
    </div>`;
  const grande = visor.querySelector("img");
  const [atras, adelante] = visor.querySelectorAll(".visor-pie button");
  const actualizarVisor = () => {
    grande.alt = fotos[actual].descripcion;
    grande.src = fotos[actual].src;
    visor.querySelector("p").textContent = grande.alt;
    visor.querySelector("output").textContent = cuenta.textContent;
    atras.disabled = adelante.disabled = fotos.length < 2;
  };
  if (typeof visor.showModal === "function") {
    marco.insertBefore(ampliar, pie);
    galeria.append(visor);
    ampliar.addEventListener("click", () => {
      actualizarVisor();
      visor.showModal();
    });
    atras.addEventListener("click", () => mostrar(actual - 1));
    adelante.addEventListener("click", () => mostrar(actual + 1));
    visor.querySelector(".cerrar").addEventListener("click", () => visor.close());
    visor.addEventListener("close", () => ampliar.focus({preventScroll:true}));
  }

  function prepararMiniaturas() {
    siguiente.hidden = fotos.length < 2;
    miniaturas.hidden = fotos.length < 2;
    galeria.classList.toggle("con-fotos", fotos.length > 0);
    if (miniaturas.hidden) return;
    for (let i = miniaturas.childElementCount; i < fotos.length; i++) {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.tabIndex = -1;
      boton.setAttribute("aria-label", "Ver foto " + (i + 1) + ". " + fotos[i].descripcion);
      const vista = document.createElement("img");
      vista.loading = "lazy";
      vista.alt = "";
      vista.src = fotos[i].mini || fotos[i].src;
      vista.decoding = "async";
      boton.append(vista);
      boton.addEventListener("click", () => mostrar(i));
      miniaturas.append(boton);
    }
  }

  function mostrar(indice) {
    if (!fotos.length) return;
    const anterior = miniaturas.children[actual];
    if (anterior) {
      anterior.removeAttribute("aria-current");
      anterior.tabIndex = -1;
    }
    actual = (indice + fotos.length) % fotos.length;
    const seleccion = miniaturas.children[actual];
    if (seleccion) {
      seleccion.setAttribute("aria-current", "true");
      seleccion.tabIndex = 0;
      const zona = miniaturas.getBoundingClientRect();
      const boton = seleccion.getBoundingClientRect();
      if (boton.left < zona.left || boton.right > zona.right) {
        miniaturas.scrollLeft += boton.left - zona.left - (zona.width - boton.width) / 2;
      }
    }
    const foto = fotos[actual];
    if (fotos.length > 1) {
      const proxima = fotos[(actual + 1) % fotos.length];
      vistaSiguiente.src = proxima.src;
      siguiente.setAttribute("aria-label", "Ver siguiente foto. " + proxima.descripcion);
    }
    imagen.hidden = false;
    imagen.alt = foto.descripcion;
    imagen.src = foto.src;
    marco.style.setProperty("--fondo-foto", 'url("' + encodeURI(foto.mini || foto.src) + '")');
    pie.textContent = foto.descripcion;
    cuenta.textContent = (actual + 1) + " de " + fotos.length;
    controles.hidden = fotos.length < 2;
    ampliar.hidden = false;
    if (visor.open) actualizarVisor();
  }
  imagen.addEventListener("error", () => {
    imagen.hidden = true;
    ampliar.hidden = true;
    pie.textContent = "Foto no disponible. " + fotos[actual].descripcion;
  });
  galeria.querySelector("[data-anterior]").addEventListener("click", () => mostrar(actual - 1));
  galeria.querySelector("[data-siguiente]").addEventListener("click", () => mostrar(actual + 1));
  galeria.addEventListener("keydown", evento => {
    if (fotos.length < 2 || evento.target.closest("input, .filtros-galeria") || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(evento.key)) return;
    evento.preventDefault();
    mostrar(evento.key === "Home" ? 0 : evento.key === "End" ? fotos.length - 1 : actual + (evento.key === "ArrowRight" ? 1 : -1));
    if (miniaturas.contains(evento.target)) miniaturas.children[actual].focus({preventScroll:true});
  });
  for (const superficie of [marco, grande]) {
    let inicio;
    superficie.addEventListener("touchstart", evento => {
      inicio = evento.touches.length === 1 ? evento.touches[0] : null;
    }, {passive:true});
    superficie.addEventListener("touchend", evento => {
      if (!inicio || fotos.length < 2) return;
      const fin = evento.changedTouches[0];
      const dx = fin.clientX - inicio.clientX;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(fin.clientY - inicio.clientY)) mostrar(actual + (dx < 0 ? 1 : -1));
      inicio = null;
    }, {passive:true});
  }
  // Solo aparecen filtros de especialidades que tienen fotos publicadas.
  const filtros = galeria.querySelector(".filtros-galeria");
  if (filtros && fotos.length) {
    const todas = fotos;
    const botones = [...filtros.querySelectorAll("button")];
    for (const boton of botones) {
      const grupo = boton.dataset.oficio;
      const coleccion = fotosPorPagina[grupo] || [];
      boton.hidden = !coleccion.length;
      boton.addEventListener("click", () => {
        if (boton.getAttribute("aria-pressed") === "true") return;
        for (const otro of botones) otro.setAttribute("aria-pressed", String(otro === boton));
        fotos = grupo === "index" ? todas : coleccion.map(fotoParaVisor);
        miniaturas.replaceChildren();
        actual = 0;
        prepararMiniaturas();
        mostrar(0);
      });
    }
    filtros.hidden = false;
  }
  // En vista de edición se pueden probar imágenes locales antes de publicarlas.
  if (editar) {
    galeria.hidden = false;
    const editor = galeria.querySelector(".editor-galeria");
    editor.hidden = false;
    editor.querySelector("input").addEventListener("change", evento => {
      const nuevas = Array.from(evento.target.files).filter(f => f.type.startsWith("image/"));
      if (!nuevas.length) return;
      filtros?.querySelector('[data-oficio="index"]')?.click();
      const primero = fotos.length;
      for (const f of nuevas) fotos.push({src: URL.createObjectURL(f), descripcion: f.name});
      prepararMiniaturas();
      mostrar(primero);
      evento.target.value = "";
    });
  }
  prepararMiniaturas();
  mostrar(0);
  if (fotos.length) galeria.hidden = false;

  if (fotos.length) galeria.querySelector("[data-fotos-estaticas]")?.remove();
}
