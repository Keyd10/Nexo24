import test from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {readFile,readdir,rm,mkdtemp} from "node:fs/promises";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {preparar} from "../preparar.mjs";
import {paginas} from "../seo.mjs";
import {oficios} from "../oficios.mjs";
import {renderizar} from "../empresa.mjs";

const leer = nombre => readFile(new URL("../"+nombre,import.meta.url),"utf8");

test("La marca y la titular unipersonal se identifican en todas las páginas públicas", async () => {
  const e=JSON.parse(await leer("empresa.ejemplo.json"));
  const titular="H&amp;D 2025 GLOBAL SERVICES S.L. (sociedad unipersonal)";
  for (const ruta of paginas) {
    const html=await leer(ruta);
    const pie=html.split("<!--contacto-pie-->")[1].split("<!--/contacto-pie-->")[0];
    for (const dato of [titular,e.domicilio,e.nif]) assert.ok(pie.includes(dato),ruta);
    assert.doesNotMatch(html,/\b\d{8}[A-Z]\b|logo-hd\.png|H(?:&amp;|&)D GLOBAL SERVICES S\.L\./i,ruta);
    if (ruta==="index.html" || ruta.startsWith("servicios/")) {
      const datos=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
      const entidad=datos.provider || datos;
      assert.equal(entidad.name,"H&D Global Services");
      assert.equal(entidad.legalName,"H&D 2025 GLOBAL SERVICES S.L.");
      assert.equal(entidad.taxID,"B21804851");
    }
  }
  for (const ruta of ["aviso-legal.html","privacidad.html","cookies.html"]) {
    const html=await leer(ruta);
    const texto=html.split("</article>")[0];
    assert.ok(texto.includes(titular),ruta);
    assert.ok(texto.includes(e.domicilio),ruta);
    if (ruta==="aviso-legal.html") {
      assert.match(texto,/sección 8\.ª, hoja M-853116, inscripción 1\.ª/);
      assert.ok(texto.includes(e.borme));
    }
  }
});

test("El servidor reemplaza la ficha legal y omite identificadores privados de configuración", async () => {
  const e={...JSON.parse(await leer("empresa.ejemplo.json")), dominio:"https://example.invalid", activa:true,
    titular:"Entidad de prueba",unipersonal:false,nif:"PRUEBA",registro:"Inscripción de prueba",borme:"",
    representante:"dato-privado-de-prueba",dni:"identificador-privado-de-prueba"};
  for (const ruta of ["aviso-legal.html","privacidad.html","cookies.html","index.html"]) {
    const html=renderizar(await leer(ruta),"/"+ruta,e);
    assert.match(html,/Entidad de prueba/);
    assert.doesNotMatch(html,/privado-de-prueba|B21804851|sociedad unipersonal|M-853116|2025 GLOBAL SERVICES/);
    if (ruta==="aviso-legal.html") assert.match(html,/Inscripción de prueba/);
  }
});

test("La portada agrupa las fotos por oficio y conserva un catálogo accesible", async () => {
  const fotos = runInNewContext(await leer("galerias.js") + "\n;fotosPorPagina", {
    URL, document:{currentScript:{src:"https://example.invalid/galerias.js"},querySelectorAll:()=>[]}
  });
  const portada = await leer("index.html");
  const datos = html => JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  const ofertas = datos(portada).hasOfferCatalog.itemListElement;
  assert.equal(ofertas.length, Object.keys(oficios).length);
  const archivos = new Set();
  for (const [clave,nombre] of Object.entries(oficios)) {
    const ruta = "servicios/"+clave+".html";
    assert.ok(portada.includes('data-oficio="'+clave+'"'));
    const ficha = await leer(ruta);
    const servicio = datos(ficha);
    assert.equal(servicio.name,nombre);
    assert.ok(servicio.description);
    assert.ok(ofertas.some(o => o.itemOffered.name === nombre && o.itemOffered.url === servicio.url));
    assert.equal(ficha.includes('href="#titulo-galeria"'), fotos[clave].length > 0, ruta);
    assert.equal(!!servicio.image, fotos[clave].length > 0, ruta);
    for (const foto of fotos[clave]) {
      assert.ok(foto.descripcion.trim());
      archivos.add(foto.archivo);
    }
  }
  assert.deepEqual(new Set(fotos.index.map(f=>f.archivo)), archivos);
  assert.equal(fotos.index.length,archivos.size);
});

test("La llamada principal y la alternativa se distinguen en la portada, el error y cada ficha", async () => {
  for (const ruta of ["index.html","404.html",...paginas.filter(p=>p.startsWith("servicios/"))]) {
    const acciones = (await leer(ruta)).split("<!--llamada:principal-->")[1].split("<!--/llamada-->")[0];
    assert.match(acciones,/href="tel:\+34603326111"><span><small>Llamar ahora<\/small>603 326 111/,ruta);
    assert.match(acciones,/href="tel:\+34603331984"><span><small>Segunda línea<\/small>603 331 984/,ruta);
    assert.match(acciones,/https:\/\/wa.me\/34603326111\?text=/,ruta);
  }
});

test("179 municipios únicos, búsquedas sin tildes y coincidencias inequívocas", async ()=>{
  const lista=(await leer("cobertura.html")).match(/<ul id="municipios">([\s\S]*?)<\/ul>/)[1];
  const nombres=[...lista.matchAll(/<li>([^<]+)<\/li>/g)].map(m=>m[1]);
  assert.equal(nombres.length,179);
  assert.equal(new Set(nombres).size,179);
  const contexto={document:{getElementById:()=>null}};
  runInNewContext(await leer("municipios.js"),contexto);
  const buscar=texto=>[...contexto.buscarMunicipios(nombres,texto)];
  for(const nombre of nombres) assert.deepEqual(buscar(nombre),[nombre]);
  assert.deepEqual(buscar("  alcala DE HENARES "),["Alcalá de Henares"]);
  assert.deepEqual(buscar("rivas vaciamadrid"),["Rivas-Vaciamadrid"]);
  assert.deepEqual(buscar("Madrid"),["Madrid"]);
  assert.deepEqual(buscar("el alamo"),["El Álamo"]);
  assert.deepEqual(buscar("pozuelo"),["Pozuelo de Alarcón","Pozuelo del Rey"]);
  assert.deepEqual(buscar("Toledo"),[]);
  assert.deepEqual(buscar(""),[]);
});

test("Criterio de conservación coherente y 30 minutos como estimación",async ()=>{
  const empresa=JSON.parse(await leer("empresa.ejemplo.json"));
  assert.match(empresa.conservacion,/sin encargo/);
  assert.ok((await leer("privacidad.html")).includes(empresa.conservacion));
  assert.ok((await leer("cobertura.html")).includes(empresa.respuesta));
  assert.match(await leer("index.html"),/Llegada estimada en 30 minutos/);
});

test("La entrega estática adapta el dominio sin arrastrar archivos internos",async t=>{
  const temporal=await mkdtemp(join(tmpdir(),"hd-pruebas-"));
  t.after(()=>rm(temporal,{recursive:true,force:true}));
  await assert.rejects(preparar("http://example.invalid/", temporal),/HTTPS/);
  for (const prefijo of ["/","/web/"]) {
    const base="https://example.invalid"+prefijo;
    const carpeta=await preparar(base,temporal);
    const archivos=await readdir(carpeta,{recursive:true});
    const contenido=ruta=>readFile(join(carpeta,ruta),"utf8");
    assert.equal(archivos.filter(r=>r.endsWith(".html")).length,paginas.length+1);
    assert.ok(archivos.includes("municipios.js"));
    assert.ok(!archivos.some(r=>/\.pdf$|\.json$|\.mjs$|\.md$|\.env|\.git|\.inc$|pruebas/i.test(r)));
    assert.ok((await contenido("404.html")).includes('<base href="'+prefijo+'">'));
    assert.ok((await contenido("robots.txt")).includes(base+"sitemap.xml"));
    assert.doesNotMatch(await contenido("privacidad.html"),/GitHub Pages/);
    for(const ruta of paginas){
      const html=await contenido(ruta);
      assert.doesNotMatch(html,/editor-galeria|Aún no hay fotos|type="file"/,ruta);
      assert.equal(html.includes("galerias.js"), html.includes("data-galeria="),ruta);
      assert.doesNotMatch(html,/keyd10\.github\.io|\/Nexo24\//i,ruta);
      assert.ok(html.includes('rel="canonical" href="'+base+(ruta==="index.html"?"":ruta)+'"'));
    }
  }
});
