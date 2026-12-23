import {mkdir, mkdtemp, readFile, writeFile} from "node:fs/promises";
import {fileURLToPath, pathToFileURL} from "node:url";
import {dirname, join} from "node:path";
import {paginas, metadatos, mapa, robots} from "./seo.mjs";

const raiz = fileURLToPath(new URL(".", import.meta.url));
const leer = ruta => readFile(join(raiz, ruta), "utf8");

export async function preparar(direccion, carpeta = join(raiz, "dist")) {
  const base = new URL(direccion);
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash ||
      !/^\/(?:[a-zA-Z0-9._-]+\/)*$/.test(base.pathname)) {
    throw Error("Indica una URL HTTPS pública terminada en / y sin credenciales ni parámetros.");
  }
  const empresa = JSON.parse(await leer("empresa.ejemplo.json"));
  const salida = new Map([["robots.txt",robots(base)],["sitemap.xml",mapa(base)]]);
  const recursos = new Set(["app.js","buscador.js","municipios.js","asistencia.js","galerias.js",
    "estilos.css","asistencia.css","servicios/servicios.css","media/logo-hd.png","media/icono-hd.svg"]);
  for (const pagina of paginas) {
    let html = metadatos(await leer(pagina),base,pagina,empresa);
    if (!base.hostname.endsWith(".github.io") && pagina === "privacidad.html") {
      html = html.replace(/ Esta web se aloja en GitHub Pages.*?<\/a>\./, "");
    }
    // La entrega pública prescinde del selector local y de las galerías vacías.
    html = html.replace(/<section class="wrap galeria" data-galeria="[^"]+" hidden[^>]*>[\s\S]*?<\/section>/g, "")
      .replace(/<label class="editor-galeria"[^>]*>[\s\S]*?<\/label>/g, "");
    if (!html.includes("data-galeria=")) html = html.replace(/<script [^>]*src="[^"]*galerias\.js[^"]*"[^>]*><\/script>/g, "");
    salida.set(pagina,html);
    const imagen = html.match(/property="og:image" content="[^"]*\/(media\/compartir\/[a-z-]+\.png)"/);
    if (!imagen) throw Error("Falta portada para "+pagina);
    recursos.add(imagen[1]);
  }
  salida.set("404.html",(await leer("404.html")).replace(/<base href="[^"]+">/,'<base href="'+base.pathname+'">'));
  // Solo se distribuyen fotos seleccionadas para las galerías.
  const fotos = await leer("galerias.js");
  for (const [,archivo] of fotos.matchAll(/\b(?:archivo|miniatura):\s*["']([^"']+)["']/g)) {
    if (!/^[a-z0-9_-]+\.(?:webp|avif|jpe?g|png)$/.test(archivo)) throw Error("Revisa la foto "+archivo);
    recursos.add("media/fotos/"+archivo);
  }
  for (const recurso of recursos) salida.set(recurso,await readFile(join(raiz,recurso)));
  for (const [ruta,html] of salida) {
    if (!ruta.endsWith(".html")) continue;
    for (const [,destino] of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) {
      const enlace = new URL(destino,new URL(ruta,base));
      if (enlace.origin !== base.origin) continue;
      const nombre = enlace.pathname.slice(base.pathname.length) || "index.html";
      if (!enlace.pathname.startsWith(base.pathname) || !salida.has(nombre)) {
        throw Error("Falta un recurso de "+ruta+" → "+destino);
      }
    }
  }
  await mkdir(carpeta,{recursive:true});
  const destino = await mkdtemp(join(carpeta,"web-"));
  for (const [ruta,contenido] of salida) {
    const archivo = join(destino,ruta);
    await mkdir(dirname(archivo),{recursive:true});
    await writeFile(archivo,contenido);
  }
  return destino;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const url = process.argv[2] || (await leer("sitemap.xml")).match(/<loc>(.*?)<\/loc>/)[1];
  console.log("Carpeta de publicación",await preparar(url));
  if (!new URL(url).hostname.endsWith(".github.io")) {
    console.log("Antes de publicar, revisa el proveedor de alojamiento y su tratamiento de datos en privacidad.html.");
  }
}
