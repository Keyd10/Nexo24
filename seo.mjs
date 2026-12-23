import {readFile, writeFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {oficios, escapar} from "./oficios.mjs";
import {identidadPublica, organizacion} from "./identidad.mjs";

export const paginas = ["index.html", "como-trabajamos.html", "casos-de-intervencion.html", "cobertura.html",
  ...Object.keys(oficios).map(id => "servicios/"+id+".html"), "aviso-legal.html", "privacidad.html", "cookies.html"];

function direccion(base, ruta) {
  return new URL(ruta.replace(/^\//, "").replace(/^index\.html$/, ""), base).href;
}

export function mapa(base, zonas = []) {
  const rutas = [...paginas, ...zonas.map(z => "zonas/"+z.slug+".html")];
  const entradas = rutas.map(ruta => "  <url><loc>"+escapar(direccion(base,ruta))+"</loc></url>");
  return ['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entradas, "</urlset>", ""].join("\n");
}

export function robots(base) {
  return "User-agent: *\nAllow: /\nSitemap: "+new URL("sitemap.xml",base).href+"\n";
}

export function metadatos(html, base, ruta, empresa) {
  html = identidadPublica(html, empresa);
  const url = direccion(base, ruta);
  const titulo = html.match(/<title>(.*?)<\/title>/)[1];
  const descripcion = html.match(/<meta name="description" content="([^"]*)"/)[1];
  const pagina = ruta.startsWith("/zonas/") ? "cobertura" : ruta.split("/").pop().replace(/\.html$/, "") || "index";
  const imagen = new URL("media/compartir/"+pagina+".png",base).href;
  const etiquetas = [
    '<link rel="canonical" href="'+escapar(url)+'">',
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="es_ES">',
    '<meta property="og:title" content="'+titulo+'">',
    '<meta property="og:description" content="'+descripcion+'">',
    '<meta property="og:url" content="'+escapar(url)+'">',
    '<meta property="og:image" content="'+escapar(imagen)+'">',
    '<meta property="og:image:type" content="image/png">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="'+titulo+'">',
    '<meta name="twitter:card" content="summary_large_image">'
  ];
  const id = new URL("#empresa",base).href;
  const oficio = oficios[ruta.match(/servicios\/([a-z]+)\.html$/)?.[1]];
  const areaServed = (empresa.zonas || []).map(z => ({"@type":"AdministrativeArea",name:z.nombre}));
  const horario = {"@type":"OpeningHoursSpecification", opens:"00:00", closes:"23:59",
    dayOfWeek:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]};
  let datos;
  if (oficio) {
    const foto = html.match(/<img [^>]*src="(?:\.\.\/)?(media\/fotos\/[a-z0-9._-]+)"/i)?.[1];
    datos = {"@type":"Service", name:oficio, description:descripcion.replaceAll("&amp;", "&").replaceAll("&quot;", '"'),
      image:foto ? new URL(foto,base).href : undefined, serviceType:oficio, url, areaServed,
      hoursAvailable:horario, provider:{"@id":id,...organizacion(empresa),"@type":"Organization"}};
  } else if (url === new URL(base).href && !empresa.activa) {
    datos = {"@type":"Organization","@id":id, ...organizacion(empresa), url, logo:new URL("media/icono-hd.svg",base).href,
      address:empresa.domicilio,
      telephone:[empresa.telefono,empresa.telefono2].filter(Boolean), email:empresa.correo, areaServed,
      hasOfferCatalog:{"@type":"OfferCatalog",name:"Servicios de urgencia 24 h",
        itemListElement:Object.entries(oficios).map(([clave,name]) => ({
          "@type":"Offer", itemOffered:{"@type":"Service", name, url:direccion(base,"servicios/"+clave+".html")}
        }))},
      contactPoint:{"@type":"ContactPoint",contactType:"Atención de urgencias",telephone:empresa.telefono,hoursAvailable:horario}};
  }
  if (datos) {
    const json = JSON.stringify({"@context":"https://schema.org",...datos}).replaceAll("<","\\u003c");
    etiquetas.push('<script type="application/ld+json">'+json+'</script>');
  }
  if (oficio) {
    const migas = {
      "@context":"https://schema.org", "@type":"BreadcrumbList",
      itemListElement:[
        {"@type":"ListItem",position:1,name:"Inicio",item:new URL(base).href},
        {"@type":"ListItem",position:2,name:"Servicios",item:new URL("#servicios",base).href},
        {"@type":"ListItem",position:3,name:oficio,item:url}
      ]
    };
    etiquetas.push('<script type="application/ld+json">'+JSON.stringify(migas).replaceAll("<","\\u003c")+'</script>');
  }
  const bloque = ["<!--seo-web-->",...etiquetas,"<!--/seo-web-->"].join("\n  ");
  return html.replace(/<!--seo-web-->[\s\S]*?<!--\/seo-web-->|(?=<!--seo-local-->)/, () => bloque + (html.includes("<!--seo-web-->") ? "" : "\n  "));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = new URL(process.argv[2] || "https://keyd10.github.io/Nexo24/");
  if (base.protocol !== "https:" || base.search || base.hash || !base.pathname.endsWith("/")) throw Error("Usa una URL HTTPS terminada en /");
  const empresa = JSON.parse(await readFile("empresa.ejemplo.json", "utf8"));
  for (const ruta of paginas) {
    const html = await readFile(ruta,"utf8");
    await writeFile(ruta,metadatos(html,base,ruta,empresa));
  }
  const error404 = await readFile("404.html","utf8");
  await writeFile("404.html", error404.replace(/<base href="[^"]+">/, () => '<base href="'+escapar(base.pathname)+'">'));
  await writeFile("sitemap.xml",mapa(base));
  await writeFile("robots.txt",robots(base));
}
