import {readFileSync} from "node:fs";

import {metadatos} from "./seo.mjs";
import {oficios, escapar} from "./oficios.mjs";
export {oficios, escapar};

const formularioAviso = readFileSync(new URL("./formulario.inc", import.meta.url), "utf8");

const jsonHTML = valor => JSON.stringify(valor).replaceAll("<","\\u003c");

export function cargarEmpresa(env = process.env) {
  const archivo = env.HD_GLOBAL_EMPRESA || new URL("./empresa.ejemplo.json", import.meta.url);
  const e = JSON.parse(readFileSync(archivo, "utf8"));
  e.activa = env.HD_GLOBAL_ACTIVA === "1";
  e.envio = e.activa && Boolean(env.HD_GLOBAL_WEBHOOK);
  e.medicion = e.activa && e.analitica === true;
  if (!e.activa) return {...e, zonas:[], telefono:"", telefono2:"", whatsapp:""};
  for (const campo of ["titular","nif","domicilio","correo","dominio","destinatarios","conservacion","transferencias"]) {
    if (typeof e[campo] !== "string" || !e[campo].trim()) throw Error("Falta configurar " + campo);
  }
  if (!/^\S+@\S+\.\S+$/.test(e.correo)) throw Error("Correo de contacto inválido");
  for (const campo of ["telefono","telefono2","whatsapp"]) if (e[campo] && !/^\+[1-9]\d{6,14}$/.test(e[campo])) throw Error("Número internacional inválido: " + campo);
  if (!e.envio && !e.telefono && !e.telefono2 && !e.whatsapp) throw Error("Falta un canal de atención");
  const url = new URL(e.dominio);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || url.pathname !== "/") throw Error("Se requiere el origen HTTPS del sitio");
  e.dominio = url.origin;
  if (e.envio && new URL(env.HD_GLOBAL_WEBHOOK).protocol !== "https:") throw Error("El webhook requiere HTTPS");
  if (!Array.isArray(e.zonas) || !e.zonas.length) throw Error("Se requiere cobertura confirmada");
  const nombres = new Set();
  for (const z of e.zonas) {
    if (!z.nombre?.trim() || !z.detalle?.trim()) throw Error("Cada municipio requiere nombre y condiciones reales");
    z.slug = z.nombre.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    if (!z.slug || nombres.has(z.slug)) throw Error("Municipio duplicado o inválido");
    nombres.add(z.slug);
  }
  return e;
}

export function renderizar(plantilla, ruta, e, zona) {
  let html = plantilla;
  if (!e.activa) return html;
  const h = escapar;
  const reemplazar = (origen, cambio) => { html = html.replace(origen, () => cambio); };
  const oficio = oficios[ruta.match(/servicios\/([a-z]+)\.html$/)?.[1]];
  const saludo = oficio ? "Hola, necesito asistencia de "+oficio.toLowerCase()+"." : "Hola, necesito asistencia de H&D Global Services.";
  const wa = e.whatsapp ? '<a data-canal="whatsapp" aria-label="Escribir por WhatsApp" href="https://wa.me/'+
    h(e.whatsapp.slice(1))+'?text='+encodeURIComponent(saludo)+'" target="_blank" rel="noopener noreferrer"><span>WhatsApp</span></a>' : "";
  const telefonos = [...new Set([e.telefono,e.telefono2].filter(Boolean))];
  const numeroVisible = num => h(num.replace(/^\+34(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3"));
  const tel = telefonos.map(num => '<a class="llamar" data-canal="telefono" aria-label="Llamar al '+numeroVisible(num)+'" href="tel:'+h(num)+'">'+numeroVisible(num)+'</a>').join("");
  const telefonosTexto = telefonos.map(num => '<a data-canal="telefono" href="tel:'+h(num)+'">'+numeroVisible(num)+'</a>').join(" ");
  const pie = [h(e.titular), "NIF " + h(e.nif), h(e.domicilio)].map(texto => "<span>"+texto+"</span>").join("");
  const correo = '<a href="mailto:'+h(e.correo)+'">'+h(e.correo)+'</a>';
  reemplazar(/<!--contacto-pie-->[\s\S]*?<!--\/contacto-pie-->/,
    '<address class="wrap contacto-empresa">'+pie+telefonosTexto+correo+'</address>');
  const canales = tel + wa;
  const formulario = '<a class="header-action" href="/index.html#aviso">Solicitar asistencia</a>';
  const principal = tel || wa || formulario;
  const telefonosHero = telefonos.map((num,indice) => {
    const etiqueta = indice ? "Segunda línea" : "Llamar ahora";
    return '<a class="llamar" data-canal="telefono" aria-label="'+etiqueta+' · '+numeroVisible(num)+'" href="tel:'+h(num)+'"><span><small>'+etiqueta+'</small>'+numeroVisible(num)+'</span></a>';
  }).join("");
  const llamadas = {
    cabecera: canales ? '<div class="canales cabecera-llamada">'+(tel || wa)+'</div>' : formulario,
    movil: '<nav class="barra-contacto" aria-label="Contacto urgente">'+(canales || formulario)+'</nav>',
    principal: telefonosHero + wa || formulario,
    ayuda: principal
  };
  html = html.replace(/<!--llamada:(\w+)-->[\s\S]*?<!--\/llamada-->/g, (_, lugar) => llamadas[lugar]);
  reemplazar(/<!--contacto-aviso-->[\s\S]*?<!--\/contacto-aviso-->/, (canales ? '<div class="canales">'+canales+correo+'</div>' : "") + (e.envio ? formularioAviso : ""));
  if (!wa && !e.envio) reemplazar(/<p data-explicacion>.*?<\/p>/, "<p>Indícanos el municipio y qué ha ocurrido.</p>");
  if (ruta === "/404.html") return html;
  const url = new URL(ruta,e.dominio).href;
  const datos = {
    "@context":"https://schema.org","@type":"HomeAndConstructionBusiness","@id":e.dominio+"/#empresa",
    name:e.titular,legalName:e.titular,url:e.dominio,address:{"@type":"PostalAddress",streetAddress:e.domicilio,addressCountry:"ES"},
    email:e.correo,areaServed:e.zonas.map(z=>({"@type":"AdministrativeArea",name:z.nombre})), ...(telefonos.length ? {telephone:telefonos.length===1 ? telefonos[0] : telefonos} : {})
  };
  reemplazar("<!--seo-local-->", '<script type="application/ld+json">'+jsonHTML(datos)+'</script><script type="application/json" id="config-publica">'+jsonHTML({envio:e.envio,medicion:e.medicion})+'</script>');
  const titular='<p><strong>'+h(e.titular)+'</strong><br>NIF: '+h(e.nif)+'<br>'+h(e.domicilio)+'<br>'+(telefonosTexto ? telefonosTexto+'<br>' : '')+correo+'</p>';
  reemplazar("<!--titular-->", titular+(e.registro?'<p>'+h(e.registro)+'</p>':''));
  const privacidad = '<h2>Responsable del tratamiento</h2>'+titular+'<h2>Finalidad y base jurídica</h2><p>Utilizamos los datos que nos facilitas para valorar y atender tu solicitud de asistencia y adoptar medidas precontractuales a petición tuya. El teléfono permite responderte y el municipio permite comprobar la cobertura.</p><h2>Destinatarios y transferencias</h2><p>'+h(e.destinatarios)+'</p><p>'+h(e.transferencias)+'</p><h2>Conservación y derechos</h2><p>'+h(e.conservacion)+'</p><p>Puedes solicitar acceso, rectificación, supresión, limitación, oposición o portabilidad cuando proceda mediante '+h(e.correo)+'. También puedes reclamar ante la Agencia Española de Protección de Datos.</p>';
  reemplazar("<!--privacidad-real-->",privacidad);
  if (wa) reemplazar("<!--privacidad-whatsapp-->", "<h2>WhatsApp</h2><p>Si eliges escribir por WhatsApp, se abrirá el servicio externo y se aplicará su política de privacidad.</p>");
  reemplazar("<!--medicion-->",'<p>'+(e.medicion?'Se contabilizan clics en llamadas, correo y WhatsApp y avisos confirmados, sin cookies ni datos de contacto en los eventos.':'La medición de conversiones está desactivada.')+'</p>');
  html=html.replace(/<p data-estatico>.*?<\/p>/g,"");
  if (!e.zonas.some(z => z.nombre === "Comunidad de Madrid")) reemplazar(/<!--directorio-->[\s\S]*?<!--\/directorio-->/, "");
  const localidades=e.zonas.map(z=>'<li><a href="/zonas/'+h(z.slug)+'.html">'+h(z.nombre)+'</a></li>').join("");
  reemplazar(/<p data-zonas>.*?<!--zonas-->/,'<p>Zonas de atención las 24 horas.</p><ul>'+localidades+'</ul>');
  reemplazar("<!--solvencia-->",[e.respuesta && '<h2>Tiempo orientativo</h2><p>'+h(e.respuesta)+'</p>',e.seguroRC && '<h2>Seguro de responsabilidad civil</h2><p>'+h(e.seguroRC)+'</p>'].filter(Boolean).join(""));
  if (zona) {
    const titulo="Asistencia urgente en "+zona.nombre;
    // La plantilla de cobertura tiene enlaces relativos al directorio raíz.
    reemplazar("<head>",'<head><base href="/">');
    reemplazar(/<title>.*?<\/title>/,"<title>"+h(titulo)+" · H&amp;D GLOBAL SERVICES S.L.</title>");
    reemplazar(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+h(zona.detalle)+'">');
    reemplazar(/<h1>.*?<\/h1>[\s\S]*?<\/article>/,'<h1>'+h(titulo)+'</h1><p>'+h(zona.detalle)+'</p><h2>Servicios en '+h(zona.nombre)+'</h2><ul>'+Object.entries(oficios).map(([id,t])=>'<li><a href="/servicios/'+id+'.html">'+t+'</a></li>').join("")+'</ul><p><a class="button primary" href="/index.html#aviso">Solicitar asistencia</a></p></article>');
  }
  if (e.envio) {
    reemplazar(/<p data-explicacion>.*?<\/p>/,'<p>Indica qué ocurre y dónde. Al recibir el aviso, el equipo podrá llamarte para confirmar disponibilidad y condiciones.</p>');
    reemplazar(/<p class="info-datos" data-privacidad>.*?<\/p>/,'<p class="info-datos">'+h(e.titular)+' utilizará los datos para atender esta solicitud. Consulta los destinatarios, conservación y derechos en la <a href="privacidad.html">política de privacidad</a>.</p>');
    reemplazar("<!--datos-opcionales-->", "<h2>Datos opcionales</h2><p>Puedes adjuntar fotos y compartir tu ubicación para localizar la incidencia.</p>");
  }
  return metadatos(html, e.dominio, ruta, e);
}
