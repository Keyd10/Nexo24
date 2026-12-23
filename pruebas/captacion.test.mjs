import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import http from "node:http";
import {readFile} from "node:fs/promises";
import {crearServidor} from "../servidor.mjs";
import {cargarEmpresa,oficios,renderizar} from "../empresa.mjs";
import {mapa, metadatos, robots} from "../seo.mjs";

const piloto = cargarEmpresa({});
const empresa = {...piloto, activa:true,envio:true,medicion:true,titular:"Titular de prueba",nif:"PRUEBA",domicilio:"Domicilio de prueba",
  correo:"prueba@example.invalid",dominio:"https://example.invalid",telefono:"+34999999999",whatsapp:"+34999999999",
  zonas:[{nombre:"Municipio de prueba",detalle:"Cobertura simulada para esta prueba.",slug:"municipio-de-prueba"}]};
function aviso(){
  const f=new FormData();
  for(const [k,v] of Object.entries({referencia:randomUUID(),inmueble:"Vivienda",prioridad:"Hoy",telefono:"600000000",zona:"Prueba",incidencia:"Descripción ficticia"})) f.set(k,v);
  return f;
}
async function escuchar(t,s){
  await new Promise((ok,no)=>{s.once("error",no);s.listen(0,"127.0.0.1",ok);});
  t.after(()=>new Promise(ok=>{s.close(ok);s.closeAllConnections();}));
  return "http://127.0.0.1:"+s.address().port;
}
function post(url,f,origin=empresa.dominio){
  return fetch(url+"/api/avisos",{method:"POST",headers:{Origin:origin},body:f});
}
test("GitHub Pages ofrece contacto directo sin recogida de avisos",async t=>{
  const url=await escuchar(t,crearServidor({empresa:piloto}));
  const html=await (await fetch(url)).text();
  assert.doesNotMatch(html,/<form id="request-form"/);assert.match(html,/mailto:hyd.globalservice@gmail.com/);
  assert.match(html,/href="tel:\+34603326111"/);
  assert.match(html,/href="tel:\+34603331984"/);
  assert.match(html,/id="sobre-nosotros"/);
  assert.match(html,/https:\/\/www.instagram.com\/reel\/DhFutAEAgsY\//);
  assert.doesNotMatch(html,/<iframe\b/);
  assert.doesNotMatch(html,/Número de ejemplo/);assert.match(html,/https:\/\/wa\.me\/34603326111\?text=/);
  assert.equal((await post(url,aviso())).status,503);
  assert.equal((await fetch(url+"/empresa.ejemplo.json")).status,404);
  assert.equal((await fetch(url+"/.git/config")).status,404);
  assert.equal((await fetch(url+"/zonas/municipio-de-prueba.html")).status,404);
});
test("envío HTTP con foto, prioridad y ubicación, acuse y deduplicación",async t=>{
  const entregados=[],eventos=[];
  const receptor=http.createServer(async(req,res)=>{
    const chunks=[];for await(const chunk of req)chunks.push(chunk);
    entregados.push([req.headers,JSON.parse(Buffer.concat(chunks).toString())]);res.writeHead(204);res.end();
  });
  const destino=await escuchar(t,receptor);
  const url=await escuchar(t,crearServidor({empresa,webhook:destino,registrar:s=>eventos.push(JSON.parse(s))}));
  const f=aviso();f.append("fotos",new Blob([Buffer.from("89504e470d0a1a0a00000000","hex")],{type:"image/png"}),"mi-foto.png");
  f.set("ubicacion",JSON.stringify({lat:40,lng:-3}));
  const r=await post(url,f);assert.equal(r.status,201);assert.equal((await r.json()).referencia,f.get("referencia"));
  assert.equal((await post(url,f)).status,200);assert.equal(entregados.length,1);
  const [headers,payload]=entregados[0];
  assert.equal(headers["idempotency-key"],payload.referencia);assert.deepEqual(payload.ubicacion,{lat:40,lng:-3});
  assert.equal(payload.fotos[0].nombre,"foto-1.png");assert.equal(payload.prioridad,"Hoy");
  assert.deepEqual(eventos.map(x=>Object.keys(x)),[["dia","evento"]]);
});
test("validación del origen, datos y tamaño; webhook fallido y reintento",async t=>{
  let recibe=false;
  const url=await escuchar(t,crearServidor({empresa,webhook:"https://example.invalid",enviar:async()=>new Response(null,{status:recibe?204:500}),registrar:()=>{}}));
  const f=aviso();assert.equal((await post(url,f,"https://otro.invalid")).status,403);
  f.set("telefono","invalido");assert.equal((await post(url,f)).status,422);f.set("telefono","600000000");
  f.set("ubicacion",'{"lat":95,"lng":12}');assert.equal((await post(url,f)).status,422);f.delete("ubicacion");
  f.append("fotos",new Blob(["texto"],{type:"image/jpeg"}),"x.jpg");assert.equal((await post(url,f)).status,422);f.delete("fotos");
  f.append("fotos",new Blob([new Uint8Array(2*1024*1024+1)],{type:"image/png"}),"x.png");assert.equal((await post(url,f)).status,422);f.delete("fotos");
  assert.equal((await post(url,f)).status,502);recibe=true;assert.equal((await post(url,f)).status,201);
});
test("eventos, páginas de zona y datos de negocio local solo al activar",async t=>{
  const eventos=[];
  const url=await escuchar(t,crearServidor({empresa,registrar:s=>eventos.push(JSON.parse(s))}));
  const visitas=await fetch(url+"/api/eventos",{method:"POST",headers:{Origin:empresa.dominio},body:'{"evento":"whatsapp","telefono":"omitir"}'});
  assert.equal(visitas.status,200);assert.deepEqual(Object.keys(eventos[0]),["dia","evento"]);
  const zona=await (await fetch(url+"/zonas/municipio-de-prueba.html")).text();
  assert.match(zona,/<h1>Asistencia urgente en Municipio de prueba<\/h1>/);
  assert.match(zona,/application\/ld\+json/);
  assert.ok(zona.includes('rel="canonical" href="https://example.invalid/zonas/municipio-de-prueba.html"'));
  assert.doesNotMatch(zona,/github\.io/);
  const mapaActivo=await (await fetch(url+"/sitemap.xml")).text();
  assert.equal(mapaActivo,mapa(empresa.dominio,empresa.zonas));
  assert.match(mapaActivo,/zonas\/municipio-de-prueba\.html/);
  assert.equal(await (await fetch(url+"/robots.txt")).text(),robots(empresa.dominio));
  const html=await (await fetch(url)).text();assert.match(html,/Enviar aviso/);assert.match(html,/href="tel:/);
  assert.match(html,/class="barra-contacto"/);assert.match(html,/https:\/\/wa.me/);
  const legal=await (await fetch(url+"/aviso-legal.html")).text();assert.match(legal,/Titular de prueba/);
  const plantilla=await readFile(new URL("../index.html",import.meta.url),"utf8");
  assert.doesNotMatch(renderizar(plantilla,"/",piloto),/HomeAndConstructionBusiness/);
  assert.match(renderizar(plantilla,"/",piloto),/"@type":"Organization"/);
});
test("un piloto sin configuración real no puede habilitarse por error",()=>{
  assert.throws(()=>cargarEmpresa({HD_GLOBAL_ACTIVA:"1"}),/Falta configurar/);
});

const paginas=["index","aviso-legal","privacidad","cookies","cobertura","casos-de-intervencion","como-trabajamos",
  ...Object.keys(oficios).map(s=>"servicios/"+s)];

test("el sitemap y las fichas para compartir coinciden con las páginas públicas", async ()=>{
  const leer = ruta => readFile(new URL("../"+ruta,import.meta.url),"utf8");
  const xml = await leer("sitemap.xml");
  const destinos = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  const base = destinos[0];
  assert.equal(destinos.length,paginas.length);
  assert.equal(await leer("robots.txt"),robots(base));
  const descripciones = new Set();
  for (const pagina of paginas) {
    const ruta = pagina+".html";
    const html = await leer(ruta);
    const url = new URL(pagina==="index" ? "" : ruta,base).href;
    assert.ok(destinos.includes(url),ruta);
    assert.equal(html.match(/rel="canonical"/g)?.length,1,ruta);
    assert.ok(html.includes('rel="canonical" href="'+url+'"'),ruta);
    assert.equal(metadatos(html,base,ruta,JSON.parse(await leer("empresa.ejemplo.json"))),html,ruta);
    assert.equal(html.match(/<h1\b/g)?.length,1,ruta);
    assert.ok(html.includes('id="menu-principal"'),ruta);
    descripciones.add(html.match(/<meta name="description" content="([^"]+)"/)[1]);
    if (pagina.startsWith("servicios/")) {
      const datos=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
      assert.equal(datos.serviceType,oficios[pagina.split("/")[1]]);
      assert.equal(datos.url,url);
      assert.equal(datos.areaServed[0].name,"Comunidad de Madrid");
      assert.equal(datos.hoursAvailable.opens,"00:00");
      assert.equal(datos.hoursAvailable.closes,"23:59");
    }
  }
  assert.equal(descripciones.size,paginas.length);
});

test("el servidor entrega las fotos y miniaturas de los carruseles", async t=>{
  const base=await escuchar(t,crearServidor({empresa:piloto}));
  const codigo=await readFile(new URL("../galerias.js",import.meta.url),"utf8");
  const fotos=[...codigo.matchAll(/archivo: "([^"]+)", miniatura: "([^"]+)"/g)];
  assert.ok(fotos.length>=37);
  for (const [,archivo,miniatura] of fotos) {
    const pesos=[];
    for (const foto of [archivo,miniatura]) {
      const respuesta=await fetch(base+"/media/fotos/"+foto,{method:"HEAD"});
      assert.equal(respuesta.status,200,foto);
      assert.equal(respuesta.headers.get("content-type"),"image/webp");
      pesos.push(Number(respuesta.headers.get("content-length")));
    }
    assert.ok(pesos[1]>0 && pesos[1]<pesos[0],archivo);
  }
});

test("todas las páginas identifican a la empresa en título, metadatos y logotipos", async ()=>{
  const marca = piloto.titular.replaceAll("&", "&amp;");
  for (const pagina of paginas) {
    const html = await readFile(new URL("../"+pagina+".html",import.meta.url), "utf8");
    assert.ok(html.includes(" · "+marca+"</title>"), pagina);
    assert.ok(html.includes('<meta name="application-name" content="'+marca+'">'), pagina);
    assert.ok(html.includes('<meta property="og:site_name" content="'+marca+'">'), pagina);
    assert.equal(html.split('<span class="nombre-empresa">'+marca+'</span>').length-1, 2, pagina);
  }
});

test("todas las páginas ofrecen la misma central y actualizan el contacto al activar la empresa", async ()=>{
  for (const pagina of paginas) {
    const ruta="/"+pagina+".html";
    const plantilla=await readFile(new URL(".."+ruta,import.meta.url),"utf8");
    const demo=renderizar(plantilla,ruta,piloto);
    for (const lugar of ["cabecera","movil"]) {
      const inicio=demo.indexOf("<!--llamada:"+lugar+"-->");
      assert.notEqual(inicio,-1,ruta);
      const bloque=demo.slice(inicio,demo.indexOf("<!--/llamada-->",inicio));
      assert.match(bloque,/href="tel:\+34603326111"/);
      assert.match(bloque,/href="tel:\+34603331984"/);
      assert.doesNotMatch(bloque,/Número de ejemplo/);
      if (lugar === "movil") {
        const chat = new URL(bloque.match(/href="(https:\/\/wa\.me\/[^"]+)"/)[1]);
        assert.equal(chat.pathname,"/34603326111");
        const oficio = oficios[pagina.split("/")[1]];
        if (oficio) {
          assert.ok(chat.searchParams.get("text").includes(oficio.toLowerCase()), ruta);
          assert.match(demo,/class="actions".*wa\.me/);
        }
      }
    }
    assert.match(demo, /href="[^"]*#sobre-nosotros">Sobre nosotros<\/a>/);
    assert.doesNotMatch(demo, /piloto|demostración|datos ficticios|probar aviso|615 937 615|34615937615/i);
    assert.match(demo, /class="logo-hd"/);
    assert.ok(demo.includes('data-galeria="'+pagina.split("/").pop()+'"'),ruta);
    assert.match(demo, /mailto:hyd.globalservice@gmail.com/);
    const real=renderizar(plantilla,ruta,empresa);
    assert.match(real,/href="tel:\+34999999999"/);
    assert.doesNotMatch(real,/603 326 111|34603326111|603 331 984|34603331984|Número de ejemplo/);
    const doble=renderizar(plantilla,ruta,{...empresa,telefono2:"+34988888888"});
    assert.match(doble,/href="tel:\+34999999999"/);
    assert.match(doble,/href="tel:\+34988888888"/);
    const sinVoz=renderizar(plantilla,ruta,{...empresa,telefono:""});
    assert.doesNotMatch(sinVoz,/href="tel:(?!112")/);
    if (pagina==="index") assert.match(sinVoz,/href="tel:112"/);
    assert.match(sinVoz,/https:\/\/wa.me/);
  }
});

test("WhatsApp, cobertura y seguro sin formulario público ni importes pendientes", async ()=>{
  for (const nombre of [...paginas,"404"]) {
    const html=await readFile(new URL("../"+nombre+".html",import.meta.url),"utf8");
    const chats=[...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)];
    assert.ok(chats.length,nombre);
    for(const [,enlace] of chats) {
      const url=new URL(enlace);
      assert.equal(url.pathname,"/34603326111",nombre);
      assert.ok(url.searchParams.get("text").startsWith("Hola, necesito asistencia"),nombre);
    }
    assert.doesNotMatch(html,/request-form|Preparar aviso|600[. ]?001/);
    if(nombre==="index" || nombre==="cobertura") {
      assert.match(html,/30 minutos/);
      assert.match(html,/seguro de responsabilidad civil/i);
      assert.match(html,/todos los municipios de la Comunidad de Madrid/i);
    }
    if(nombre.startsWith("servicios/")) assert.match(html,/24 h en toda la Comunidad de Madrid/);
  }
  const plantilla=await readFile(new URL("../index.html",import.meta.url),"utf8");
  const sinChat=renderizar(plantilla,"/index.html",{...empresa,envio:false,whatsapp:""});
  assert.doesNotMatch(sinChat,/wa\.me|request-form|WhatsApp/);
  const conServidor=renderizar(plantilla,"/index.html",empresa);
  assert.equal(conServidor.match(/id="request-form"/g).length,1);
});
