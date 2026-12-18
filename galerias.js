// Las rutas parten de media/fotos/. Consulta el ejemplo de publicación en README.md.
const fotosAlbanileria = [
  { archivo: "albanileria1.jpeg", descripcion: "Suelo de la estancia con materiales y herramientas durante los trabajos." },
  { archivo: "albanileria2.jpeg", descripcion: "Pilar central y paredes de la estancia durante la intervención." },
  { archivo: "albanileria3.jpeg", descripcion: "Vista general del interior acabado, con suelo claro y paredes oscuras." },
  { archivo: "albanileria4.jpeg", descripcion: "Detalle del pavimento y de la iluminación de pared en la entrada." },
  { archivo: "albanileria5.jpeg", descripcion: "Paso entre pilares hacia la zona de acceso." },
  { archivo: "albanileria6.jpeg", descripcion: "Estancia con el revestimiento de las paredes retirado y el suelo despejado." },
  { archivo: "albanileria7.jpeg", descripcion: "Habitación con el suelo en obras y una ventana al fondo." },
  { archivo: "albanileria8.jpeg", descripcion: "Vista desde el hueco de la puerta hacia el salón en obras y la terraza." },
  { archivo: "albanileria9.jpeg", descripcion: "Detalle del ladrillo visto y las tomas de agua tras retirar el revestimiento." }
];
const fotosFontaneria = [
  { archivo: "fontaneria1.jpeg", descripcion: "Termo eléctrico de agua caliente instalado en la pared." },
  { archivo: "fontaneria2.jpeg", descripcion: "Detalle de los latiguillos y las conexiones de agua bajo el termo." },
  { archivo: "fontaneria3.jpeg", descripcion: "Conexiones flexibles en el extremo de un termo horizontal." },
  { archivo: "fontaneria4.jpeg", descripcion: "Vista del termo horizontal a través de la abertura del falso techo." },
  { archivo: "fontaneria5.jpeg", descripcion: "Tuberías de agua con codos y uniones junto al techo." },
  { archivo: "fontaneria6.jpeg", descripcion: "Termo de agua apoyado sobre su base de embalaje." },
  { archivo: "fontaneria7.jpeg", descripcion: "Termo en posición horizontal con sus tomas de agua a la vista." },
  { archivo: "fontaneria8.jpeg", descripcion: "Termo instalado en el hueco junto a un conducto metálico." },
  { archivo: "fontaneria9.jpeg", descripcion: "Detalle de las conexiones de agua en el espacio bajo el depósito." }
];
const fotosCerrajeria = [
  { archivo: "cerrajeria7.jpeg", descripcion: "Canto de una puerta de entrada con cerradura de varios puntos." },
  { archivo: "cerrajeria8.jpeg", descripcion: "Detalle del marco metálico y los alojamientos del cierre en la entrada." },
  { archivo: "cerrajeria4.jpeg", descripcion: "Detalle de la placa del tirador desprendida de una puerta de madera." },
  { archivo: "cerrajeria5.jpeg", descripcion: "Puerta metálica con daños en la zona de la cerradura." },
  { archivo: "cerrajeria6.jpeg", descripcion: "Vista de cerca de la chapa deformada junto al bombín." },
  { archivo: "caja-fuerte.jpeg", descripcion: "Frontal de una caja fuerte con teclado electrónico." },
  { archivo: "cerradura1.jpeg", descripcion: "Vista interior del mecanismo de cierre de una caja fuerte." },
  { archivo: "cierre-comercial.jpeg", descripcion: "Escaparate y acceso de un local comercial con un refuerzo diagonal." }
];

const fotosElectricidad = [
  { archivo: "electricidad1.jpeg", descripcion: "Motor eléctrico con la carcasa abierta y la placa de control a la vista." },
  { archivo: "electricidad-placa.jpeg", descripcion: "Detalle de la placa de control con su pantalla y sus conexiones eléctricas." }
];
const fotosJardineria = [
  { archivo: "jardineria1.jpeg", descripcion: "Césped junto al camino de un jardín durante la siega." },
  { archivo: "jardineria2.jpeg", descripcion: "Ramas cortadas en la zona de paso de un jardín junto al porche." },
  { archivo: "jardineria3.jpeg", descripcion: "Ramas y hojas recogidas junto a una terraza de baldosas." },
  { archivo: "jardineria4.jpeg", descripcion: "Vista general del jardín y de la estructura de la pérgola sobre la zona de descanso." },
  { archivo: "jardineria5.jpeg", descripcion: "Técnico soldando el soporte de un poste junto a la tarima del jardín." },
  { archivo: "jardineria6.jpeg", descripcion: "Vista superior del anclaje metálico sobre la base de hormigón." },
  { archivo: "jardineria7.jpeg", descripcion: "Ajuste del soporte metálico al pie de uno de los postes de la pérgola." },
  { archivo: "jardineria8.jpeg", descripcion: "Trabajo en el hueco de la tarima junto al muro de piedra del jardín." },
  { archivo: "jardineria9.jpeg", descripcion: "Detalle del poste con el refuerzo metálico instalado junto a la tarima." }
];
const fotosPorPagina = {
  index: [...new Set([fotosAlbanileria[2], fotosJardineria[0], fotosFontaneria[4], fotosCerrajeria[1], fotosElectricidad[0],
    ...fotosAlbanileria, ...fotosJardineria, ...fotosFontaneria, ...fotosCerrajeria, ...fotosElectricidad])],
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

const carpetaFotos = new URL("media/fotos/", document.currentScript.src);
for (const galeria of document.querySelectorAll("[data-galeria]")) {
  iniciarGaleria(galeria);
}

function iniciarGaleria(galeria) {
  const fotos = (fotosPorPagina[galeria.dataset.galeria] || []).map(foto => ({
    src: new URL(foto.archivo, carpetaFotos).href,
    descripcion: foto.descripcion
  }));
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

  function prepararMiniaturas() {
    siguiente.hidden = fotos.length < 2;
    miniaturas.hidden = fotos.length < 2;
    galeria.classList.toggle("con-fotos", fotos.length > 0);
    if (miniaturas.hidden) return;
    for (let i = miniaturas.childElementCount; i < fotos.length; i++) {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.setAttribute("aria-label", "Ver foto " + (i + 1) + ". " + fotos[i].descripcion);
      const vista = document.createElement("img");
      vista.loading = "lazy";
      vista.alt = "";
      vista.src = fotos[i].src;
      boton.append(vista);
      boton.addEventListener("click", () => mostrar(i));
      miniaturas.append(boton);
    }
  }

  function mostrar(indice) {
    if (!fotos.length) return;
    const anterior = miniaturas.children[actual];
    if (anterior) anterior.removeAttribute("aria-current");
    actual = (indice + fotos.length) % fotos.length;
    const seleccion = miniaturas.children[actual];
    if (seleccion) seleccion.setAttribute("aria-current", "true");
    const foto = fotos[actual];
    if (fotos.length > 1) {
      const proxima = fotos[(actual + 1) % fotos.length];
      vistaSiguiente.src = proxima.src;
      siguiente.setAttribute("aria-label", "Ver siguiente foto. " + proxima.descripcion);
    }
    imagen.hidden = false;
    imagen.alt = foto.descripcion;
    imagen.src = foto.src;
    marco.style.setProperty("--fondo-foto", 'url("' + encodeURI(foto.src) + '")');
    pie.textContent = foto.descripcion;
    cuenta.textContent = (actual + 1) + " de " + fotos.length;
    controles.hidden = fotos.length < 2;
  }
  imagen.addEventListener("error", () => {
    imagen.hidden = true;
    pie.textContent = "Foto no disponible. " + fotos[actual].descripcion;
  });
  galeria.querySelector("[data-anterior]").addEventListener("click", () => mostrar(actual - 1));
  galeria.querySelector("[data-siguiente]").addEventListener("click", () => mostrar(actual + 1));
  galeria.addEventListener("keydown", evento => {
    if (fotos.length < 2 || !["ArrowLeft", "ArrowRight"].includes(evento.key)) return;
    evento.preventDefault();
    mostrar(actual + (evento.key === "ArrowRight" ? 1 : -1));
  });
  let inicio;
  marco.addEventListener("touchstart", evento => { inicio = evento.touches[0]; }, {passive:true});
  marco.addEventListener("touchend", evento => {
    if (!inicio || fotos.length < 2) return;
    const fin = evento.changedTouches[0];
    const dx = fin.clientX - inicio.clientX;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(fin.clientY - inicio.clientY)) mostrar(actual + (dx < 0 ? 1 : -1));
    inicio = null;
  }, {passive:true});
  // En vista de edición se pueden probar imágenes locales antes de publicarlas.
  if (new URLSearchParams(location.search).has("editar")) {
    galeria.hidden = false;
    const editor = galeria.querySelector(".editor-galeria");
    editor.hidden = false;
    editor.querySelector("input").addEventListener("change", evento => {
      const nuevas = Array.from(evento.target.files).filter(f => f.type.startsWith("image/"));
      if (!nuevas.length) return;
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
