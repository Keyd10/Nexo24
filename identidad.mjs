import {escapar as h} from "./oficios.mjs";

export function identificacion(e) {
  return h(e.titular) + (e.unipersonal ? " (sociedad unipersonal)" : "");
}

export function organizacion(e) {
  return {name:e.marca || e.titular, legalName:e.titular, taxID:e.nif};
}

// Los datos publicados se limitan a los de la sociedad y sus canales de atención.
export function datosLegales(e) {
  const telefonos = [...new Set([e.telefono,e.telefono2].filter(Boolean))].map(n =>
    '<a href="tel:'+h(n)+'">'+h(n.replace(/^\+34(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3"))+'</a>');
  const anuncio = /^https:\/\/www\.boe\.es\/borme\//.test(e.borme)
    ? ' <a href="'+h(e.borme)+'" rel="noopener noreferrer">Ver inscripción en el BORME (PDF)</a>' : "";
  const campos = [
    ["Titular",identificacion(e)],
    ["NIF",h(e.nif)],
    ["Domicilio social y fiscal",h(e.domicilio)],
    ["Inscripción",e.registro && h(e.registro)+anuncio],
    ["Teléfonos",telefonos.join(" · ")],
    ["Correo electrónico",'<a href="mailto:'+h(e.correo)+'">'+h(e.correo)+'</a>']
  ];
  return '<dl class="datos-legales">'+campos.filter(([,valor])=>valor).map(([nombre,valor])=>
    '<div><dt>'+nombre+'</dt><dd>'+valor+'</dd></div>').join("")+'</dl>';
}

export function identidadPublica(html, e) {
  return html
    .replace(/<meta name="description" content="Consulta el NIF,[^"]*">/,
      ()=>'<meta name="description" content="Consulta el NIF, el domicilio, la inscripción mercantil y los datos de contacto de '+identificacion(e)+'.">')
    .replace(/<!--identificacion-->[\s\S]*?<!--\/identificacion-->/g,
      ()=>'<!--identificacion-->'+datosLegales(e)+'<!--/identificacion-->')
    .replace(/<!--responsable-->[\s\S]*?<!--\/responsable-->/g,
      ()=>'<!--responsable--><strong>'+identificacion(e)+'</strong>, con NIF '+h(e.nif)+' y domicilio en '+h(e.domicilio)+'<!--/responsable-->')
    .replace(/(<address class="wrap contacto-empresa">)[\s\S]*?(?=<a\b)/g,
      (_,inicio)=>inicio+'<strong>'+identificacion(e)+'</strong><span>NIF '+h(e.nif)+'</span><span>'+h(e.domicilio)+'</span>');
}
