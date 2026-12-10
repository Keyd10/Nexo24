# H&D GLOBAL SERVICES S.L.

Web de asistencia integral para fontanería, albañilería, electricidad y cerrajería. La Comunidad de Madrid es el ámbito **previsto** del piloto. El formulario se puede probar con datos ficticios. El modo demostración no envía avisos.

## Abrir el proyecto

La llamada directa y el botón flotante abren el marcador con **615 937 615**, contacto de H&D GLOBAL SERVICES S.L. Todos los oficios comparten ese teléfono. El formulario del piloto sigue siendo de demostración.

El HTML, los estilos y el dibujo funcionan abriendo `index.html` o usando GitHub Pages. Para ejecutar la versión con servidor, utiliza Node.js 22 o superior en la raíz del proyecto. No se necesitan paquetes externos.

```powershell
node servidor.mjs
```

Abre `http://localhost:8080`. Ejecuta las pruebas con `npm test`. Las entregas de prueba utilizan un receptor local, sin contactar con un negocio.

## Activar la recepción

1. Copia `empresa.ejemplo.json` a `empresa.local.json`. Introduce la identidad del operador, los teléfonos en formato internacional, el origen HTTPS y los datos de privacidad que correspondan a los proveedores y al CRM reales. Para cada municipio verificado, añade un objeto con `nombre` y `detalle` a `zonas`. Ejemplo de estructura: `[{"nombre":"NOMBRE CONFIRMADO","detalle":"CONDICIONES REALES"}]`. Cada registro genera una página en `/zonas/`. Completa `respuesta`, `seguroRC` y `registro` únicamente con datos comprobados. Los cuatro casos son ejemplos. No se han incorporado reseñas atribuidas a clientes.
2. Configura estas variables en el servicio de alojamiento. `NEXO_ACTIVA=1` activa los datos publicados. `NEXO_EMPRESA` apunta al JSON privado. `NEXO_WEBHOOK` identifica un receptor HTTPS bajo control de la empresa. `NEXO_WEBHOOK_TOKEN` es un secreto opcional para autenticar la entrega. Con teléfono o WhatsApp y sin webhook se muestran esos canales y el formulario sigue en demostración.
3. Ejecuta `node servidor.mjs` en un servicio Node con HTTPS terminado por el proveedor. Ajusta `PORT` al puerto asignado y `HOST=0.0.0.0` si la plataforma lo requiere. Asocia el dominio autorizado, sigue las instrucciones DNS del proveedor y activa el certificado. El servidor local escucha en la interfaz de bucle local por defecto. El despliegue estático en GitHub Pages conserva el piloto.
4. Prueba los canales con el coordinador. Envía un aviso acordado, comprueba la referencia en destino, las dos fotos y la notificación a la persona de guardia. Un aviso recibido no equivale a un desplazamiento confirmado. Revisa las condiciones comerciales, los textos y la cobertura antes de abrir la atención al público.

El proyecto incluye un Dockerfile para alojamientos con contenedores. Configura el puerto 8080, monta el JSON de empresa como secreto o archivo de configuración y termina HTTPS en el proveedor. El contenedor ejecuta el servidor con un usuario sin privilegios.

## Contrato del receptor

El servidor transmite un POST JSON con `referencia`, `inmueble`, `prioridad`, `telefono`, `zona`, `incidencia`, `fotos` y, si el visitante lo solicita, `ubicacion`. Cada foto viaja como `{tipo,nombre,base64}` (hasta dos imágenes JPG o PNG de 2 MiB cada una). El teléfono y el token del receptor no se usan como etiquetas de medición. El navegador no recibe el destino ni el secreto del webhook.

El receptor debe guardar el aviso o encolarlo de manera duradera **antes** de contestar 2xx. Debe deduplicar usando `Idempotency-Key` y aceptar reintentos de la misma referencia, incluso después de reinicios. Devuelve error si la entrega falla. H&D GLOBAL SERVICES S.L. espera hasta 12 segundos por los encabezados de respuesta. Una respuesta incierta permite reintentar sin cambiar la referencia mientras no se edite el formulario. La caché local de recibos dura 24 horas y es por proceso. El receptor gestiona la conservación permanente, el acceso a adjuntos, el envío a correo/CRM y su política de eliminación. Evita registrar cuerpos o tokens en el proxy y en el receptor. En instalaciones detrás de un proxy compartido aplica allí los límites por cliente.

## Medición y privacidad

Con `analitica: true` y la empresa activada, el proceso escribe eventos JSON en la salida estándar con solo día y tipo del evento: `telefono`, `whatsapp` y `aviso_recibido`. El último se registra al confirmar el webhook. Los clics miden intención de contacto; una conversación o llamada atendida se comprueba en el canal correspondiente. El piloto no instala cookies, herramientas publicitarias ni etiquetas de terceros. La ubicación es opcional, solo se solicita mediante un botón en el formulario operativo y puede retirarse antes del envío. Revisa también los registros y las políticas propios del proveedor de alojamiento, WhatsApp y el receptor.

## Publicar fotos en una galería

1. Guarda las fotos en `media/fotos/`. Usa nombres en minúsculas, sin espacios ni acentos, con guiones y extensión jpg, jpeg, png, webp o avif.
2. En `galerias.js` busca la lista con el nombre de la página. Por ejemplo, sustituye `fontaneria: [],` por lo siguiente (usa fotos que existan en la carpeta):

   ```js
   fontaneria: [
     { archivo: "fuga-antes.webp", descripcion: "Tubería antes de la reparación" },
     { archivo: "fuga-despues.webp", descripcion: "Tubería reparada" }
   ],
   ```

3. Guarda y publica el archivo y las fotos en el mismo commit. El orden de la lista es el orden del carrusel. Cada página tiene su lista. Las páginas de municipio usan la de cobertura.
4. Para probar fotos antes de publicarlas, abre cualquier página con `?editar=1` al final (por ejemplo `servicios/fontaneria.html?editar=1#titulo-galeria`). El selector permite previsualizar varias fotos en tu navegador. No las sube ni las conserva al recargar.
