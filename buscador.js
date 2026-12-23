"use strict";

// Las consultas se comparan en el dispositivo y nunca se envían.
const normalizar = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .toLowerCase().replace(/[^a-z0-9]+/g," ").trim();

const ejemplos = [
  "Sin luz", "Fuga de agua", "Llaves dentro", "Garaje inundado",
  "Agua por el techo", "Rama sobre una valla", "Robo en un local",
  "Piscina con fugas", "Desagüe atascado", "Puerta blindada",
  "Ventana de madera rota", "Falso techo dañado", "Riego averiado",
  "Limpieza tras un desalojo", "Grieta en la pared", "El fregadero no traga", "Váter atascado"
];

const especialidades = {
  pipe: "fontaneria fontanero tuberia grifo cisterna termo lavabo fontanera goteo radiador latiguillo ducha charco caneria fregadero vater inodoro retrete sumidero desatascador",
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

// Distancia de una pulsación: omisión, tecla de más, sustitución o intercambio.
function unaErrata(a,b) {
  if (Math.abs(a.length-b.length)>1) return false;
  if (a.length>b.length) return unaErrata(b,a);
  let i=0;
  while (i<a.length && a[i]===b[i]) i++;
  if (a.length!==b.length) return a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}

const vocabulario = new Set([
  ...Object.values(especialidades).join(" ").split(" "),
  "fregadero","inodoro","vater","atascado","atascada","garaje","inundado",
  "puerta","cerrada","cerrado","inundada","techo","llaves","tuberias","gotera","contadores","perdido"
]);
function corregir(palabra) {
  if (palabra.length<5 || vocabulario.has(palabra)) return palabra;
  // No convertir un plural correcto en un término parecido.
  if (vocabulario.has(palabra.replace(/s$/,"")) || vocabulario.has(palabra.replace(/es$/,""))) return palabra;
  const candidatos = [...vocabulario].filter(t => t.length>=5 && unaErrata(t,palabra));
  return candidatos.length===1 ? candidatos[0] : palabra;
}

// Este aviso tiene prioridad sobre cualquier coincidencia de oficios.
function detectarPeligro(consulta) {
  const frase = normalizar(consulta);
  if (/\b(gas|gass|gaz|butano|propano|monoxido|gases)\b/.test(frase)) return "gas";
  if (/\b(humo|humareda|fuego|llamas|incendio\w*|ardiendo|explosion\w*|electrocut\w*|atrapad[oa]s?|inconsciente\w*|herid[oa]s?)\b|olor a quemado|huele a quemado|se esta quemando|riesgo de derrumbe|se esta derrumbando|me estan robando|estan entrando a robar/.test(frase)) return "riesgo";
  if (frase.split(" ").some(p => p.length>=5 && ["incendio","ardiendo","explosion","monoxido"].some(t => unaErrata(p,t)))) return "riesgo";
  if (/\b(agua|inundacion|fuga|gotea|mojado|mojada)\b/.test(frase) &&
      /\b(enchufes?|chispas?|cuadro electrico|cables?|electrificad[oa])\b/.test(frase)) return "riesgo";
  return "";
}

function orientar(consulta) {
  const texto = normalizar(consulta);
  if (!texto || detectarPeligro(texto)) return [];
  const frase = texto.split(" ").map(corregir).join(" ");
  const contiene = expresion => expresion.test(texto) || expresion.test(frase);
  const piscina = contiene(/\bpiscin|\bdepuradora/);
  const resultados = new Set();
  const incluir = (...ids) => ids.forEach(id => resultados.add(id));
  if (contiene(/\brobo\b|robad|robar|forza\w* (?:el |la )?(?:entrada|puerta|cierre)/)) incluir("key","wall");
  if (contiene(/rama|arbol/) && contiene(/valla|verja|muro/)) incluir("garden","key","wall");
  const bajoAgua = contiene(/garaje|pozo|sotano|parking/) && contiene(/inund|aneg|encharc|agua|balsa/);
  const atasco = contiene(/no (?:se )?(?:traga|vacia|va el agua|desagua|drena)|atasc|embozad|taponad|obstruid|rebosa/);
  if (bajoAgua) incluir("drain","clean");
  if (atasco && contiene(/fregadero|lavabo|vater|inodoro|retrete|ducha|pila de la cocina/)) incluir("pipe","drain");
  if (contiene(/agua|fuga|goter|humedad|filtracion/) && !piscina) {
    if (contiene(/techo|pared/)) incluir("pipe","wall");
    else if (!contiene(/atasc|desag|rebosa|riego|arqueta|inund|aneg/)) incluir("pipe");
    if (contiene(/cuarto cerrado|contadores cerrado|sin acceso|bajo llave/)) incluir("key");
  }
  if (contiene(/salta el automatico/)) incluir("bolt");
  if (contiene(/\brozas?\b|agujero en el muro/)) incluir("wall");
  if (contiene(/inund|aneg/) && !resultados.size) incluir("pipe","clean");
  if ((atasco || contiene(/mal olor/)) && !contiene(/puerta|cerradura|persiana/)) incluir("drain");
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
  const aviso = buscador.querySelector("#aviso-peligro");
  const indicacion = buscador.querySelector("#indicacion-peligro");
  const oficios = document.getElementById("oficios");
  const tarjetas = Array.from(document.querySelectorAll("#oficios .service-unit"), elemento => ({
    elemento, nombre: elemento.querySelector("strong").textContent, id: elemento.querySelector("[data-icon]").dataset.icon
  }));

  // El acceso directo funciona después de buscar sin transmitir la consulta.
  const contacto = buscador.querySelector("#contacto-busqueda");
  const telefono = document.querySelector(".llamada-ayuda a.llamar");
  if (telefono) {
    const llamar = telefono.cloneNode(true);
    llamar.textContent = "Llamar al " + telefono.textContent;
    contacto.append(llamar);
  }

  function actualizar() {
    const texto = normalizar(entrada.value);
    const peligro = detectarPeligro(texto);
    limpiar.hidden = !entrada.value;
    contacto.hidden = !texto || !!peligro || !telefono;
    aviso.hidden = !peligro;
    oficios.hidden = !!peligro;
    document.body.classList.toggle("riesgo-detectado", !!peligro);
    if (peligro) {
      const mensaje = peligro === "gas"
        ? "Si sospechas una fuga de gas, no uses el teléfono en el interior. Llama al 112 desde el exterior, en un lugar seguro."
        : "Ante un incendio o riesgo para las personas, llama desde un lugar seguro y sigue las indicaciones de emergencias.";
      if (indicacion.textContent !== mensaje) indicacion.textContent = mensaje;
      estado.textContent = "";
      sugerencias.hidden = true;
      return;
    }
    const ids = orientar(texto);
    const nombres = [];
    for (const {elemento, id, nombre} of tarjetas) {
      elemento.hidden = !!texto && !ids.includes(id);
      if (!elemento.hidden) nombres.push(nombre);
    }
    estado.textContent = !texto ? "" : nombres.length ? "Servicios relacionados · " +
      new Intl.ListFormat("es").format(nombres) + "." : "Cuéntanos la avería por teléfono y te orientaremos.";
    const filtro = texto.split(" ").map(corregir).join(" ");
    const opciones = ejemplos.filter(ej => !filtro || normalizar(ej).includes(filtro)).slice(0,4);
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
  window.addEventListener("pageshow", actualizar);
  limpiar.addEventListener("click", () => buscar(""));
  actualizar();
  buscador.hidden = false;
}

const buscador = document.getElementById("buscador");
if (buscador) iniciarBuscador(buscador);
