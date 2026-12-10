// Las rutas parten de media/fotos/. Consulta el ejemplo de publicación en README.md.
const fotosPorPagina = {
  index: [],
  "como-trabajamos": [],
  "casos-de-intervencion": [],
  cobertura: [],
  fontaneria: [],
  albanileria: [],
  electricidad: [],
  cerrajeria: [],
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
  let actual = 0;

  function mostrar(indice) {
    if (!fotos.length) return;
    actual = (indice + fotos.length) % fotos.length;
    const foto = fotos[actual];
    imagen.hidden = false;
    imagen.alt = foto.descripcion;
    imagen.src = foto.src;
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
    const editor = galeria.querySelector(".editor-galeria");
    editor.hidden = false;
    editor.querySelector("input").addEventListener("change", evento => {
      const nuevas = Array.from(evento.target.files).filter(f => f.type.startsWith("image/"));
      if (!nuevas.length) return;
      const primero = fotos.length;
      for (const f of nuevas) fotos.push({src: URL.createObjectURL(f), descripcion: f.name});
      mostrar(primero);
      evento.target.value = "";
    });
  }
  mostrar(0);
}
