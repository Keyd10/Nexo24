"use strict";

// Las consultas se comparan en el dispositivo y nunca se envían.
const normalizar = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .toLowerCase().replace(/[^a-z0-9]+/g," ").trim();

const ejemplos = [
  "Sin luz", "Fuga de agua", "Llaves dentro", "Garaje inundado",
  "Agua por el techo", "Rama sobre una valla", "Robo en un local",
  "Piscina con fugas", "Desagüe atascado", "Puerta blindada",
  "Ventana de madera rota", "Falso techo dañado", "Riego averiado",
  "Limpieza tras un desalojo", "Grieta en la pared"
];

const especialidades = {
  pipe: "fontaneria fontanero tuberia grifo cisterna termo lavabo fontanera goteo radiador latiguillo ducha charco caneria",
  wall: "albanileria albanil pared muro grieta ladrillo azulejo baldosa revestimiento reforma",
  bolt: "electricidad electricista luz apagon enchufe chispa cortocircuito diferencial plomos corriente cableado cuadro electrico electrica bombilla cable interruptor",
  key: "cerrajeria cerrajero llave bombin persiana cerradura cerrojo cierre",
  drain: "poceria pocero atasco desatasco arqueta alcantarilla saneamiento desague bajante desatascar pozo",
  wood: "carpinteria carpintero ventana madera bisagra mueble armario",
  door: "blindada acorazada antiokupa antiocupacion antiocupa",
  panel: "pladur escayola tabique yeso",
  pool: "piscina depuradora cloro skimmer",
  garden: "jardineria jardin jardines jardinero riego aspersor cesped poda podar seto rama arbol valla",
  clean: "limpieza limpiar desalojo desalojada vaciado basura suciedad enseres sindrome diogenes trastero lodo barro"
};

function orientar(consulta) {
  const frase = normalizar(consulta);
  if (!frase) return [];
  const contiene = expresion => expresion.test(frase);
  const piscina = contiene(/\bpiscin|\bdepuradora/);
  const resultados = new Set();
  const incluir = (...ids) => ids.forEach(id => resultados.add(id));
  if (contiene(/\brobo\b|robad|robar|forza\w* (?:el |la )?(?:entrada|puerta|cierre)/)) incluir("key","wall");
  if (contiene(/rama|arbol/) && contiene(/valla|verja|muro/)) incluir("garden","key","wall");
  if (contiene(/inund|aneg|encharc/) && contiene(/garaje|pozo|sotano|parking/)) incluir("drain","clean");
  if (contiene(/agua|fuga|goter|humedad|filtracion/) && !piscina) {
    if (contiene(/techo|pared/)) incluir("pipe","wall");
    else if (!contiene(/atasc|desag|rebosa|riego|arqueta|inund/)) incluir("pipe");
    if (contiene(/cuarto cerrado|contadores cerrado|sin acceso|bajo llave/)) incluir("key");
  }
  if (contiene(/salta el automatico/)) incluir("bolt");
  if (contiene(/\brozas?\b|agujero en el muro/)) incluir("wall");
  if (contiene(/inund|aneg/) && !resultados.size) incluir("pipe","clean");
  if (contiene(/atasc|rebosa|mal olor/) && !contiene(/puerta|cerradura|persiana/)) incluir("drain");
  if (contiene(/puerta/)) {
    if (contiene(/instal|sustitu|cambi|blind|acoraz|anti ?oku|anti ?ocupa/)) incluir("door");
    else if (!contiene(/madera|bisagra/)) incluir("key");
  }
  if (contiene(/no puedo entrar|me he quedado fuera|no (?:se )?abre/)) incluir("key");
  if (contiene(/falso techo|techo de yeso/)) incluir("panel");
  if (frase === "techo") incluir("wall","panel");
  if (contiene(/caja fuerte|cierre metalico/)) incluir("key");
  const comunes = new Set(["sin","con","para","por","una","del","que","las","los","hay","esta","han","mis","tengo","como","necesito"]);
  const palabrasClave = frase.split(" ").filter(p => p.length >= 3 && !comunes.has(p));
  for (const [id, terminos] of Object.entries(especialidades)) {
    const palabras = terminos.split(" ");
    if (palabrasClave.some(p => palabras.some(t =>
      t.startsWith(p) || p === t + "s" || p === t + "es"))) incluir(id);
  }
  return [...resultados];
}

function iniciarBuscador(buscador) {
  const entrada = buscador.querySelector("input");
  const estado = buscador.querySelector("[role=status]");
  const sugerencias = buscador.querySelector(".sugerencias");
  const limpiar = buscador.querySelector(".limpiar");
  const tarjetas = Array.from(document.querySelectorAll("#oficios .service-unit"), elemento => ({
    elemento, nombre: elemento.querySelector("strong").textContent, id: elemento.querySelector("[data-icon]").dataset.icon
  }));

  function actualizar() {
    const texto = normalizar(entrada.value);
    const ids = orientar(texto);
    const nombres = [];
    for (const {elemento, id, nombre} of tarjetas) {
      elemento.hidden = !!texto && !ids.includes(id);
      if (!elemento.hidden) nombres.push(nombre);
    }
    estado.textContent = !texto ? "" : nombres.length ? "Servicios relacionados · " +
      new Intl.ListFormat("es").format(nombres) + "." : "Cuéntanos la avería por teléfono y te orientaremos.";
    limpiar.hidden = !entrada.value;
    const opciones = ejemplos.filter(ej => !texto || normalizar(ej).includes(texto)).slice(0,4);
    sugerencias.replaceChildren();
    for (const ejemplo of opciones) {
      if (normalizar(ejemplo) === texto) continue;
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = ejemplo;
      boton.addEventListener("click", () => buscar(ejemplo));
      sugerencias.append(boton);
    }
    sugerencias.hidden = !sugerencias.childElementCount;
  }
  function buscar(texto) {
    entrada.value = texto;
    entrada.focus({preventScroll:true});
    actualizar();
  }
  entrada.addEventListener("input", actualizar);
  limpiar.addEventListener("click", () => buscar(""));
  actualizar();
  buscador.hidden = false;
}

const buscador = document.getElementById("buscador");
if (buscador) iniciarBuscador(buscador);
