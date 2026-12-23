import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {runInNewContext} from "node:vm";
import {paginas} from "../seo.mjs";
import {crearServidor} from "../servidor.mjs";
import {cargarEmpresa} from "../empresa.mjs";

const leer = nombre => readFile(new URL("../"+nombre,import.meta.url),"utf8");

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
