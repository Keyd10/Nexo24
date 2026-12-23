import {mapa, robots} from "./seo.mjs";
import http from "node:http";
import {readFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {cargarEmpresa, oficios, renderizar} from "./empresa.mjs";

const raiz = new URL("./",import.meta.url);
const tipos = {svg:"image/svg+xml",xml:"application/xml; charset=utf-8",txt:"text/plain; charset=utf-8",html:"text/html; charset=utf-8",css:"text/css; charset=utf-8",js:"text/javascript; charset=utf-8",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",avif:"image/avif"};
const publicos = new Set(["sitemap.xml","robots.txt","index.html","como-trabajamos.html","casos-de-intervencion.html","aviso-legal.html",
  "privacidad.html","cookies.html","cobertura.html","servicios/servicios.css","estilos.css","asistencia.css","asistencia.js","app.js","galerias.js","media/logo-hd.png","media/icono-hd.svg","buscador.js","municipios.js",
  ...Object.keys(oficios).map(s=>"servicios/"+s+".html")]);
const maxFoto = 2*1024*1024;
const minuto = 60000;

function fallo(codigo,mensaje) {return Object.assign(new Error(mensaje),{codigo});}
function responder(res,codigo,obj) {
  res.writeHead(codigo,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});
  res.end(JSON.stringify(obj));
}
async function leerCuerpo(req,limite) {
  if (+req.headers["content-length"] > limite) throw fallo(413,"El aviso supera el tamaño permitido.");
  const fragmentos=[]; let longitud=0;
  for await (const parte of req) {
    longitud+=parte.length;
    if(longitud>limite) throw fallo(413,"El aviso supera el tamaño permitido.");
    fragmentos.push(parte);
  }
  return Buffer.concat(fragmentos);
}
function palabra(datos,nombre,max) {
  const x=datos.get(nombre);
  if(typeof x!=="string" || !x.trim() || x.length>max) throw fallo(422,"Revisa el campo "+nombre+".");
  return x.trim();
}
export async function validarAviso(datos) {
  const inmueble=palabra(datos,"inmueble",20), prioridad=palabra(datos,"prioridad",15);
  const telefono=palabra(datos,"telefono",24).replace(/[\s()-]/g,"");
  const referencia=palabra(datos,"referencia",36);
  if(!["Vivienda","Comunidad","Negocio"].includes(inmueble) || !["Urgente","Hoy","Programable"].includes(prioridad) ||
     !/^\+?\d{7,15}$/.test(telefono) || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(referencia))
    throw fallo(422,"Revisa el teléfono, el inmueble y la prioridad.");
  const aviso={referencia,inmueble,prioridad,telefono,zona:palabra(datos,"zona",90),incidencia:palabra(datos,"incidencia",1500),fotos:[]};
  if(datos.has("ubicacion")){
    let p;
    try{p=JSON.parse(palabra(datos,"ubicacion",100));}catch{throw fallo(422,"Ubicación inválida.");}
    if(!Number.isFinite(p?.lat)||!Number.isFinite(p?.lng)||Math.abs(p.lat)>90||Math.abs(p.lng)>180) throw fallo(422,"Ubicación inválida.");
    aviso.ubicacion={lat:p.lat,lng:p.lng};
  }
  const fotos=datos.getAll("fotos");
  if(fotos.length>2) throw fallo(422,"El límite es de dos imágenes.");
  for(const foto of fotos){
    if(typeof foto==="string" || !foto.size || foto.size>maxFoto) throw fallo(422,"Imagen vacía o demasiado grande.");
    const bytes=Buffer.from(await foto.arrayBuffer());
    const png=foto.type==="image/png" && bytes.subarray(0,8).equals(Buffer.from("89504e470d0a1a0a","hex"));
    const jpg=foto.type==="image/jpeg" && bytes.subarray(0,3).equals(Buffer.from("ffd8ff","hex"));
    if(!png && !jpg) throw fallo(422,"Solo se admiten fotos JPG o PNG.");
    aviso.fotos.push({tipo:foto.type,nombre:"foto-"+(aviso.fotos.length+1)+(png?".png":".jpg"),base64:bytes.toString("base64")});
  }
  return aviso;
}

export function crearServidor({empresa=cargarEmpresa(),webhook=process.env.HD_GLOBAL_WEBHOOK,token=process.env.HD_GLOBAL_WEBHOOK_TOKEN,
  enviar=fetch,registrar=console.info}={}) {
  const solicitudes=new Map(),recibos=new Map(),pendientes=new Set();
  let ultimoBarrido=0;
  const servidor=http.createServer(async(req,res)=>{
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Referrer-Policy","same-origin");
    res.setHeader("Permissions-Policy","geolocation=(self), camera=(), microphone=()");
    try {
      const ruta=new URL(req.url,"http://local.invalid").pathname;
      if(ruta.startsWith("/api/")){
        if(req.method!=="POST") throw fallo(405,"Usa POST.");
        if(!empresa.activa || (ruta==="/api/avisos" && !empresa.envio)) throw fallo(503,"El envío de avisos no está activo.");
        if(req.headers.origin!==empresa.dominio) throw fallo(403,"Origen no permitido.");
        const ahora=Date.now();
        if(ahora-ultimoBarrido>minuto){
          for(const [k,v] of solicitudes) if(v.fin<=ahora) solicitudes.delete(k);
          for(const [k,v] of recibos) if(v<=ahora) recibos.delete(k);
          ultimoBarrido=ahora;
        }
        // Usa el par TCP. Un proxy compartido debe aplicar el límite por cliente antes de reenviar.
        const ip=req.socket.remoteAddress, clave=ruta+" "+ip;
        let ventana=solicitudes.get(clave);
        if(!ventana || ventana.fin<=ahora){ventana={n:0,fin:ahora+minuto};solicitudes.set(clave,ventana);}
        if(++ventana.n>(ruta==="/api/avisos"?20:120)) throw fallo(429,"Demasiadas solicitudes. Reintenta en un minuto.");
        if(ruta==="/api/eventos" && empresa.medicion){
          let evento;
          const cuerpo=await leerCuerpo(req,150);
          try{evento=JSON.parse(cuerpo).evento;}catch{throw fallo(400,"Evento inválido.");}
          if(!["telefono","whatsapp","correo"].includes(evento)) throw fallo(422,"Evento inválido.");
          registrar(JSON.stringify({dia:new Date().toISOString().slice(0,10),evento}));
          return responder(res,200,{ok:true});
        }
        if(ruta!=="/api/avisos") throw fallo(404,"Recurso inexistente.");
        const mime=req.headers["content-type"]||"";
        if(!mime.startsWith("multipart/form-data;")) throw fallo(415,"Formato no admitido.");
        const bytes=await leerCuerpo(req,2*maxFoto+32*1024);
        let datos;
        try{datos=await new Response(bytes,{headers:{"Content-Type":mime}}).formData();}catch{throw fallo(400,"Formulario inválido.");}
        const aviso=await validarAviso(datos),id=aviso.referencia;
        if(recibos.has(id)) return responder(res,200,{referencia:id});
        if(pendientes.has(id)) throw fallo(409,"Este aviso está en curso. Espera un momento antes de reintentar.");
        pendientes.add(id);
        try{
          const headers={"Content-Type":"application/json","Idempotency-Key":id};
          if(token) headers.Authorization="Bearer "+token;
          const destino=await enviar(webhook,{method:"POST",headers,body:JSON.stringify(aviso),signal:AbortSignal.timeout(12000),redirect:"error"});
          await destino.body?.cancel();
          if(!destino.ok) throw Error();
          recibos.set(id,Date.now()+24*60*minuto);
          if(empresa.medicion) registrar(JSON.stringify({dia:new Date().toISOString().slice(0,10),evento:"aviso_recibido"}));
          return responder(res,201,{referencia:id});
        }catch{throw fallo(502,"No se ha podido confirmar la recepción. Reintenta con el mismo aviso o utiliza otro canal.");}
        finally{pendientes.delete(id);}
      }
      if(!["GET","HEAD"].includes(req.method)) throw fallo(405,"Método no admitido.");
      const zona=empresa.activa && empresa.zonas.find(z=>ruta==="/zonas/"+z.slug+".html");
      const nombre=zona?"cobertura.html":ruta==="/"?"index.html":ruta.slice(1);
      const fotoPublica = /^media\/fotos\/[a-z0-9][a-z0-9_-]*\.(jpg|jpeg|png|webp|avif)$/.test(nombre);
      const portadaSocial = /^media\/compartir\/[a-z0-9-]+\.png$/.test(nombre);
      if(!publicos.has(nombre) && !fotoPublica && !portadaSocial) {
        if (nombre === "404.html" || req.headers.accept?.includes("text/html")) {
          const plantilla = await readFile(new URL("404.html",raiz),"utf8");
          const pagina = plantilla.replace(/<base href="[^"]+">/, '<base href="/">');
          const cuerpo = Buffer.from(renderizar(pagina,"/404.html",empresa));
          res.writeHead(404,{"Content-Type":tipos.html,"Cache-Control":"no-store","Content-Length":cuerpo.length});
          return res.end(req.method==="HEAD" ? undefined : cuerpo);
        }
        throw fallo(404,"Página no encontrada.");
      }
      const ext=nombre.split(".").pop();
      let contenido=await readFile(new URL(nombre,raiz)).catch(error => {
        if(error.code === "ENOENT") throw fallo(404,"Recurso inexistente.");
        throw error;
      });
      if(empresa.activa && nombre==="sitemap.xml") contenido=Buffer.from(mapa(empresa.dominio,empresa.zonas));
      if(empresa.activa && nombre==="robots.txt") contenido=Buffer.from(robots(empresa.dominio));
      if(ext==="html") contenido=Buffer.from(renderizar(contenido.toString(),ruta,empresa,zona));
      res.writeHead(200,{"Content-Type":tipos[ext],"Cache-Control":"no-cache","Content-Length":contenido.length});
      res.end(req.method==="HEAD"?undefined:contenido);
    } catch(error) {
      if(!res.headersSent) responder(res,error.codigo || 500,{error:error.codigo?error.message:"Error interno."});
    }
  });
  servidor.requestTimeout=30000;
  servidor.headersTimeout=15000;
  return servidor;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const port=Number(process.env.PORT || 8080);
  crearServidor().listen(port,process.env.HOST || "127.0.0.1",()=>console.info("H&D GLOBAL SERVICES S.L. escuchando en el puerto "+port));
}
