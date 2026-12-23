import test from "node:test";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
import {readFile,readdir,rm,mkdtemp} from "node:fs/promises";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {preparar} from "../preparar.mjs";
import {paginas} from "../seo.mjs";

const leer = nombre => readFile(new URL("../"+nombre,import.meta.url),"utf8");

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
    assert.ok(!archivos.some(r=>/\.json$|\.mjs$|\.md$|\.env|\.git|\.inc$|pruebas/.test(r)));
    assert.ok((await contenido("404.html")).includes('<base href="'+prefijo+'">'));
    assert.ok((await contenido("robots.txt")).includes(base+"sitemap.xml"));
    assert.doesNotMatch(await contenido("privacidad.html"),/GitHub Pages/);
    for(const ruta of paginas){
      const html=await contenido(ruta);
      assert.doesNotMatch(html,/keyd10\.github\.io|\/Nexo24\//i,ruta);
      assert.ok(html.includes('rel="canonical" href="'+base+(ruta==="index.html"?"":ruta)+'"'));
    }
  }
});
