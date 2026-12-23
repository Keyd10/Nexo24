import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";
import {paginas} from "../seo.mjs";
import {crearServidor} from "../servidor.mjs";
import {cargarEmpresa} from "../empresa.mjs";

const leer = nombre => readFile(new URL("../"+nombre,import.meta.url),"utf8");

test("una señal de peligro prevalece sobre la recomendación de un oficio",async ()=>{
  const contexto = {document:{getElementById:()=>null}};
  const {orientar,detectarPeligro} = runInNewContext(await leer("buscador.js")+"\n;({orientar,detectarPeligro})",contexto);
  for (const texto of ["fuga de gas", "huele a GAS y no hay luz", "escape de butano", "Olor a monóxido"]) {
    assert.equal(detectarPeligro(texto),"gas",texto);
    assert.equal(orientar(texto).length,0,texto);
  }
  for (const texto of ["hay un incendio","incendoi en la cocina","sale humo del cuadro","agua en el enchufe","se está quemando la puerta","me están robando"]) {
    assert.equal(detectarPeligro(texto),"riesgo",texto);
    assert.equal(orientar(texto).length,0,texto);
  }
  for (const texto of ["fugas de agua", "puerta cortafuegos", "me han robado las llaves", "cambio de grifo"]) {
    assert.equal(detectarPeligro(texto),"",texto);
  }
});

test("cada página ofrece una vista previa única y cada especialidad tiene preguntas y migas",async ()=>{
  const imagenes = new Set();
  for (const pagina of paginas) {
    const texto = await leer(pagina);
    const ruta = texto.match(/property="og:image" content="[^"]*\/(media\/compartir\/[a-z-]+\.png)"/)[1];
    imagenes.add(ruta);
    const bytes = await readFile(new URL("../"+ruta,import.meta.url));
    assert.equal(bytes.readUInt32BE(16),1200);
    assert.equal(bytes.readUInt32BE(20),630);
    if (pagina.startsWith("servicios/")) {
      assert.equal(texto.match(/<summary>[^<]+\?<\/summary>/g)?.length,3,pagina);
      const datos = [...texto.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
      assert.equal(datos.find(d=>d["@type"]==="BreadcrumbList").itemListElement.at(-1).item, datos[0].url);
    }
  }
  assert.equal(imagenes.size,paginas.length);
});

test("el buscador diferencia incidencias y combina oficios sin enviar consultas",async ()=>{
  const contexto = {document:{getElementById:()=>null}};
  const {orientar, ejemplos} = runInNewContext(await leer("buscador.js")+"\n;({orientar, ejemplos})",contexto);
  const consultas = [
    ["sin luz",["bolt"]],
    ["Se me han quedado las llaves dentro",["key"]],
    ["Me han entrado a robar en el local",["key","wall"]],
    ["Hay agua por el techo",["pipe","wall"]],
    ["Fuga en el cuarto de contadores cerrado",["pipe","key"]],
    ["Una avería eléctrica y rozas",["wall","bolt"]],
    ["Se me ha inundado el garaje",["drain","clean"]],
    ["Se ha caído una rama sobre la valla",["garden","key","wall"]],
    ["Piscina con fuga de agua",["pool"]],
    ["Ventana de madera rota",["wood"]],
    ["Puerta acorazada",["door"]],
    ["Falso techo dañado",["panel"]],
    ["SÍNDROME de Diógenes",["clean"]],
    ["El váter no traga",["pipe","drain"]],
    ["El fregadero no traga",["pipe","drain"]],
    ["Agua en el garaje",["pipe","drain","clean"]],
    ["Cerajero",["key"]],
    ["Electrisista",["bolt"]],
    ["fontanreo",["pipe"]],
    ["fregadro atascado",["pipe","drain"]],
    ["",[]],["nevera",[]]
  ];
  for (const [texto,esperado] of consultas) {
    assert.deepEqual([...orientar(texto)].sort(),esperado.sort(),texto);
  }
  for(const frase of ejemplos) assert.ok(orientar(frase).length,frase);
  const portada = await leer("index.html");
  const tarjetas = [...portada.matchAll(/data-icon="([^"]+)"[^>]*>.*?<strong>(.*?)<\/strong>/g)];
  assert.equal(tarjetas.length,11);
  for (const [,oficio,titulo] of tarjetas) assert.ok(orientar(titulo).includes(oficio),titulo);
});

test("los enlaces, anclas y recursos locales existen en todas las páginas",async ()=>{
  const cache = new Map();
  for (const ruta of paginas) cache.set("/"+ruta,await leer(ruta));
  for (const [ruta,html] of cache) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,ruta);
    for(const [,destino] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const enlace = new URL(destino,"https://prueba.invalid"+ruta);
      if (enlace.origin!=="https://prueba.invalid") continue;
      const archivo=enlace.pathname;
      if (!cache.has(archivo)) {
        await readFile(new URL(".."+archivo,import.meta.url));
      } else if (enlace.hash) {
        assert.ok(cache.get(archivo).includes('id="'+enlace.hash.slice(1)+'"'),ruta+" → "+destino);
      }
    }
  }
});

test("una dirección desconocida ofrece ayuda con estado 404 y mantiene las rutas de API separadas",async t=>{
  const servidor=crearServidor({empresa:cargarEmpresa({})});
  await new Promise(resolve=>servidor.listen(0,"127.0.0.1",resolve));
  t.after(()=>new Promise(resolve=>{servidor.close(resolve);servidor.closeAllConnections();}));
  const origen="http://127.0.0.1:"+servidor.address().port;
  const r=await fetch(origen+"/servicios/no-existe.html",{headers:{Accept:"text/html"}});
  assert.equal(r.status,404);
  const html=await r.text();
  assert.ok(html.includes('<base href="/">'));
  assert.ok(html.includes('href="tel:+34603326111"'));
  assert.ok(html.includes('name="robots" content="noindex"'));
  assert.equal((await fetch(origen+"/buscador.js")).status,200);
  assert.equal((await fetch(origen+"/media/icono-hd.svg")).headers.get("content-type"),"image/svg+xml");
  const api=await fetch(origen+"/api/avisos",{headers:{Accept:"text/html"}});
  assert.match(api.headers.get("content-type"),/application\/json/);
});
