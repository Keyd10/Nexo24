"use strict";

// Se puede buscar por el síntoma aunque el visitante desconozca el oficio.
const buscador = document.querySelector("#buscador");
if (buscador) {
  const entrada = buscador.querySelector("input");
  const estado = buscador.querySelector("[role=status]");
  const sintomas = {
    pipe: "agua inundación goteo grifo desagüe tubería rota pierde escape charco",
    wall: "desperfecto muro roto grieta pared tabique techo ladrillo azulejo caído",
    bolt: "sin luz apagón enchufe chispas cortocircuito diferencial saltan los plomos corriente",
    key: "puerta cerrada llaves dentro he perdido las llaves bombín bloqueo persiana atascada robo cerradura rota puerta forzada",
    drain: "pocero atasco arqueta atascada alcantarilla saneamiento desagüe desborda mal olor tubería atascada",
    wood: "carpintero carpinteros ventana rota marco hinchado puerta descolgada cierra",
    door: "instalar montaje puerta blindada acorazada anti okupas antiokupa seguridad cambio",
    panel: "pladur yeso escayola gotera techo roto humedad tabique agujero",
    pool: "piscina pierde agua fuga depuradora funciona rota averiada bomba filtro filtración",
    garden: "jardín jardines jardinero jardineros riego automático roto aspersor goteo césped poda podar setos arbustos rama caída ramas caídas árbol mantenimiento viento temporal tormenta valla",
    clean: "limpiar casas viviendas okupas ocupas okupación desalojadas desalojo vaciado basura suciedad enseres residuos síndrome diógenes pozos inundados inundación garajes trasteros barro lodo"
  };
  const normalizar = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const tarjetas = Array.from(document.querySelectorAll("#oficios .service-unit"), elemento => ({
    elemento,
    texto: normalizar(elemento.textContent + " " + sintomas[elemento.querySelector("[data-icon]").dataset.icon])
  }));
  const comunes = new Set(["que","con","del","por","una","los","las","hay","tengo","esta","sin","necesito","urgente","urgencia","para","quiero"]);
  buscador.hidden = false;
  entrada.addEventListener("input", () => {
    const palabras = (normalizar(entrada.value).match(/[a-z0-9]+/g) || []).filter(p => p.length > 2 && !comunes.has(p));
    const coincidencias = tarjetas.map(tarjeta => palabras.filter(p => tarjeta.texto.includes(p)).length);
    const maximo = Math.max(0, ...coincidencias);
    let total = 0;
    for (const [indice, tarjeta] of tarjetas.entries()) {
      tarjeta.elemento.hidden = palabras.length > 0 && (!maximo || coincidencias[indice] < maximo);
      if (!tarjeta.elemento.hidden) total++;
    }
    estado.textContent = !palabras.length ? "" : total ? "Servicios relacionados: " + total : "No encontramos esa avería. Puedes explicarla por teléfono.";
  });
}

// Los casos siguen siendo legibles como artículos si JavaScript está desactivado.
const enlacesCasos = [...document.querySelectorAll("[data-case]")];
const casos = [...document.querySelectorAll(".case-panel")];

function mostrarCaso(id) {
  for (const caso of casos) caso.hidden = caso.id !== id;
  for (const enlace of enlacesCasos) {
    if (enlace.hash === "#" + id) enlace.setAttribute("aria-current", "true");
    else enlace.removeAttribute("aria-current");
  }
}

function leerCaso() {
  const id = location.hash.slice(1);
  if (casos.some(caso => caso.id === id)) mostrarCaso(id);
}

mostrarCaso("caso-1");
leerCaso();
window.addEventListener("hashchange", leerCaso);
for (const enlace of enlacesCasos) {
  enlace.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    mostrarCaso(enlace.hash.slice(1));
    history.replaceState(null, "", enlace.hash);
  });
}

// Pictogramas vectoriales locales. Las coordenadas usan una cuadrícula de 24 unidades.
const pictogramas = {
  clean: "M9 4Q9 12 2 13Q9 14 9 22Q10 14 17 13Q10 12 9 4ZM18 2V8M15 5H21M19 16V22M16 19H22",
  garden: "M12 21V13Q12 4 22 3Q22 13 12 13M12 17Q2 17 2 7Q12 7 12 17M6 21H18",
  panel: "M3 3H21V21H3ZM12 3V21M9 7H9.2M15 7H15.2M9 17H9.2M15 17H15.2",
  pool: "M6 15V5a3 3 0 0 1 6 0M15 15V5a3 3 0 0 1 6 0M6 8H15M6 12H15M2 17Q5 15 8 17T14 17T22 17M2 21Q5 19 8 21T14 21T22 21",
  pipe: "M3 4H11V7H3ZM5 7V11Q5 16 10 16H15V20H21V16H23V12H12Q9 12 9 10V7M14 12V16M15 20H22",
  bolt: "M14 2L5 14H11L10 22L20 9H13Z",
  drain: "M3 6H21M5 6V10H19V6M3 13Q5 11 8 13T14 13T21 13M3 17Q5 15 8 17T14 17T21 17M3 21Q5 19 8 21T14 21T21 21M9 7V9M14 7V9",
  wall: "M2 5H22V19H2ZM2 12H22M8 5V12M16 5V12M12 12V19",
  wood: "M3 14L15 3L22 10L10 21L3 14ZM6 14L14 7M10 15L15 10M13 16L18 11",
  door: "M3 21H21M5 21V3H19V21M8 20V6L16 8V21M13.5 14H14.5",
  key: "M13 12A5.5 5.5 0 1 1 18 14L11 21H7V17L13 12ZM17.5 7.5A1 1 0 1 0 19.5 7.5A1 1 0 1 0 17.5 7.5"
};
for (const elemento of document.querySelectorAll("[data-icon]")) {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 72;
  const ctx = lienzo.getContext("2d");
  if (!ctx) continue;
  ctx.scale(3, 3);
  ctx.strokeStyle = "#244844";
  ctx.lineWidth = 1.5;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.stroke(new Path2D(pictogramas[elemento.dataset.icon]));
  elemento.append(lienzo);
}

// Dibujo axonométrico. X e Y recorren la planta y Z indica la altura.
let anchoPlanoDibujado = 0;
function dibujarEdificio() {
  const canvas = document.querySelector("#building");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const escala = Math.min(window.devicePixelRatio || 1, 3) * canvas.clientWidth / 640;
  if (!escala) return;
  const ancho = Math.round(640 * escala);
  if (ancho === anchoPlanoDibujado) return;
  anchoPlanoDibujado = ancho;
  canvas.width = ancho;
  canvas.height = Math.round(452 * escala);
  ctx.scale(canvas.width / 640, canvas.height / 452);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const borde = "#bed7c5", detalle = "#83a99b", naranja = "#ffae76";
  function proyectar([x,y,z]) { return [263 + x*1.20 - y*1.03, 259 + x*.40 + y*.52 - z]; }
  function trazo(puntos, color, grosor = 1, fondo = null) {
    ctx.beginPath();
    puntos.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    if (fondo) { ctx.closePath(); ctx.fillStyle = fondo; ctx.fill(); }
    if (color) { ctx.strokeStyle = color; ctx.lineWidth = grosor; ctx.stroke(); }
  }
  function linea(puntos,color=detalle,grosor=.9) { trazo(puntos.map(proyectar),color,grosor); }
  function cara(puntos,fondo,color=borde,grosor=1.1) { trazo(puntos.map(proyectar),color,grosor,fondo); }
  function bloque(x,y,z,ancho,fondo,alto,colores) {
    const X=x+ancho, Y=y+fondo, Z=z+alto;
    cara([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],colores[0]);
    cara([[X,Y,z],[X,y,z],[X,y,Z],[X,Y,Z]],colores[1]);
    cara([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],colores[2]);
  }
  const losa = ["#385653","#243f40","#668077"];
  const muro = ["#527068","#325451","#88a297"];
  const carpinteria = ["#36534e","#2e4845","#718e7e"];
  // Malla de replanteo y plataforma pavimentada.
  ctx.setLineDash([3,5]);
  for (let x=-55;x<241;x+=25) linea([[x,-43,-6],[x,155,-6]],"#4c7067",.65);
  for (let y=-40;y<163;y+=20) linea([[-55,y,-6],[239,y,-6]],"#4c7067",.65);
  ctx.setLineDash([]);
  bloque(-16,-13,-5,208,141,5,["#3a5650","#2f4d49","#4e6d61"]);
  for(let x=-10;x<190;x+=12) linea([[x,103,0],[x,128,0]],"#7d9888",.65);
  for(let y=-10;y<128;y+=12) linea([[173,y,.2],[192,y,.2]],"#7d9888",.65);

  // Árbol del jardín, detrás de la fachada izquierda.
  const copa = [-55,27,150];
  const [cx,cy] = proyectar(copa);
  linea([[-55,27,0],copa],borde,2);
  for (const [dx,dy,radio] of [[-13,11,15],[12,10,16],[0,-7,19]]) {
    ctx.beginPath();
    ctx.ellipse(cx+dx,cy+dy,radio,radio*1.35,0,0,Math.PI*2);
    ctx.fillStyle = "#426f5c";
    ctx.fill();
    ctx.strokeStyle = borde;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  trazo([[cx-16,cy+9],[cx,cy+29],[cx+14,cy+13]],borde);
  trazo([[cx,cy+30],[cx,cy-16]],borde);
  bloque(0,0,0,174,103,167,muro);
  function ventana(eje,inicio,base,ancho,alto) {
    const punto=(u,z,offset=0)=>eje==="frente"?[u,103+offset,z]:[174+offset,u,z];
    const rect=(a,b,c,d,tinte,offset=0)=>cara([punto(a,b,offset),punto(c,b,offset),punto(c,d,offset),punto(a,d,offset)],tinte);
    rect(inicio,base,inicio+ancho,base+alto,"#a2b3a0",.4);
    rect(inicio+2,base+2,inicio+ancho-2,base+alto-2,"#243f3d",.6);
    linea([punto(inicio+ancho/2,base+2,1),punto(inicio+ancho/2,base+alto-2,1)],borde,1.3);
    linea([punto(inicio+2,base+alto*.72,1),punto(inicio+ancho-2,base+alto*.72,1)],detalle,.75);
    for(let d=0;d<2;d++) linea([punto(inicio+4+d*3,base+alto*.42,1),punto(inicio+9+d*3,base+alto*.65,1)],"#5b7a70",.6);
  }
  // Local comercial, portal y plantas residenciales.
  ventana("frente",7,3,44,36);
  ventana("frente",59,3,33,36);
  ventana("frente",103,3,61,36);
  for(let h=8;h<36;h+=3) linea([[104,104,h],[163,104,h]],"#a7b3a1",.75);
  for(const y of [10,58]) ventana("lateral",y,5,35,34);
  bloque(-1,103,40,176,7,3,losa);
  for(const z of [55,111]){
    for(const x of [9,64,119]) ventana("frente",x,z,40,36);
    for(const y of [9,57]) ventana("lateral",y,z,33,33);
    // Balcón corrido, barandilla de acero y apoyos.
    bloque(4,103,z-4,164,9,3,losa);
    for(let x=5;x<=168;x+=9) linea([[x,112,z],[x,112,z+11]],borde,.9);
    linea([[4,103,z+12],[4,112,z+12],[168,112,z+12],[168,103,z+12]],borde,1.55);
    linea([[4,112,z+6],[168,112,z+6]],detalle,.7);
    linea([[175,0,z-4],[175,103,z-4]],detalle,1.1);
  }
  // Cubierta, peto perimetral y casetón de instalaciones.
  bloque(-3,-3,166,180,109,4,losa);
  bloque(-3,-3,170,180,3,6,carpinteria);
  bloque(-3,0,170,3,106,6,carpinteria);
  for(let x=6;x<174;x+=16) linea([[x,1,170],[x,102,170]],detalle,.65);
  for(let y=10;y<103;y+=15) linea([[1,y,170],[174,y,170]],detalle,.65);
  bloque(27,17,170,62,43,23,muro);
  bloque(25,15,193,66,47,3,losa);
  for(let j=0;j<5;j++) linea([[36,60,176+j*2],[59,60,176+j*2]],"#244a43",1.3);
  bloque(109,28,170,32,28,15,carpinteria);
  for(let j=0;j<6;j++) linea([[112+j*4,31,185],[112+j*4,52,185]],"#375c51",1.2);
  bloque(174,0,170,3,106,6,carpinteria);
  bloque(-3,103,170,180,3,6,carpinteria);
  // Redes destacadas y puntos de conexión de servicios.
  linea([[174.8,20,167],[174.8,20,157],[175,45,157],[175,45,14],[175,51,14]],naranja,2.4);
  linea([[1,104,144],[1,104,44],[22,104,44],[22,104,39]],naranja,2.2);
  linea([[100,104,36],[100,104,40],[165,104,40],[165,104,36]],naranja,2.3);
  // Paño de fábrica visible entre dos plantas de la fachada.
  for (const altura of [94, 98, 102]) {
    linea([[8,104,altura],[32,104,altura]],naranja,1.3);
  }
  linea([[16,104,94],[16,104,98]],naranja,1.2);
  linea([[24,104,98],[24,104,102]],naranja,1.2);
  // Piscina y arqueta en la zona exterior.
  cara([[194,88,0],[259,88,0],[259,141,0],[194,141,0]],"#688d83");
  cara([[199,93,0],[254,93,0],[254,136,0],[199,136,0]],"#275e64");
  for (const y of [100,111,122]) linea([[205,y,0],[248,y,0]],"#91c8be",1.3);
  cara([[12,109,1],[29,109,1],[29,124,1],[12,124,1]],"#193537",naranja);
  for (const x of [16,20,24]) linea([[x,111,1],[x,122,1]],naranja);
  linea([[59,104,4],[59,104,38],[92,104,38],[92,104,4]],naranja,1.6);
  // Las líneas terminan bajo los enlaces HTML del plano, accesibles con teclado.
  function llamada(ancla,codo,extremo) {
    const p=proyectar(ancla);
    trazo([p,codo,extremo],"#e6a47b",.95);
    ctx.beginPath();ctx.arc(...p,3.8,0,Math.PI*2);ctx.fillStyle="#ffab70";ctx.fill();
    ctx.beginPath();ctx.arc(...p,7.3,0,Math.PI*2);ctx.strokeStyle="#ffad7599";ctx.lineWidth=.85;ctx.stroke();
  }
  llamada(copa,[127,53],[16,53]);
  llamada([1,104,144],[114,119],[16,119]);
  llamada([10,104,122],[117,185],[16,185]);
  llamada([20,104,98],[118,251],[16,251]);
  llamada([24,104,22],[118,317],[16,317]);
  llamada([20,116,1],[116,384],[16,384]);
  llamada([174,20,146],[506,83],[624,83]);
  llamada([175,45,128],[509,153],[624,153]);
  llamada([90,104,28],[442,239],[624,239]);
  llamada([165,104,40],[445,356],[624,356]);
  llamada([228,111,0],[521,419],[624,419]);
  // Ejes de referencia de la vista.
  trazo([[53,399],[53,376]],"#9ab2a4");trazo([[53,399],[73,408]],"#9ab2a4");trazo([[53,399],[39,408]],"#9ab2a4");
  ctx.font="9px Consolas, monospace";ctx.textAlign="center";ctx.fillStyle="#b0c5b5";
  ctx.fillText("Z",53,372);ctx.fillText("X",79,412);ctx.fillText("Y",33,412);
}
dibujarEdificio();
if (window.ResizeObserver) new ResizeObserver(dibujarEdificio).observe(document.querySelector(".blueprint"));
else window.addEventListener("resize",dibujarEdificio);
