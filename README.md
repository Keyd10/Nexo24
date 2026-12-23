# H&D Global Services

La marca comercial figura en títulos y navegación. La titular es H&D 2025 GLOBAL SERVICES S.L. (sociedad unipersonal). La identidad pública se define en `empresa.ejemplo.json`. Ejecuta `npm run seo` tras actualizar titular, unipersonalidad, NIF, domicilio o inscripción y comprueba la entrega con `npm test`. Mantén fuera del repositorio los documentos fiscales y los identificadores personales.

Web de asistencia urgente para fontanería, electricidad, albañilería, cerrajería, pocería, carpintería, instalación de puertas, pladur, piscinas, jardinería y limpieza especializada. La web publicada en GitHub Pages ofrece llamadas, WhatsApp y correo. Se atienden las 11 especialidades las 24 horas en toda la Comunidad de Madrid.

## Abrir el proyecto

Las dos líneas de H&D Global Services son **603 326 111** y **603 331 984**. Todas las páginas incluyen enlaces de llamada. Al activar el servidor se configuran mediante los campos `telefono` y `telefono2` del archivo de empresa.

WhatsApp abre el **603 326 111**. Cada especialidad prepara un saludo específico y el cliente decide si envía el mensaje y añade fotos. La web estática no pide datos de contacto ni muestra el formulario. La llegada se estima en 30 minutos, sujeta al tráfico, la ubicación y la disponibilidad. El seguro de responsabilidad civil se indica sin cuantía.

La sección «Sobre nosotros» de la portada carga el vídeo de Instagram únicamente al pulsar su portada. El enlace externo permite abrirlo directamente si la inserción está restringida.

El HTML, los estilos y el dibujo funcionan abriendo `index.html` o usando GitHub Pages. Para ejecutar la versión con servidor, utiliza Node.js 22 o superior en la raíz del proyecto. No se necesitan paquetes externos.

```powershell
node servidor.mjs
```

Abre `http://localhost:8080`. Ejecuta las pruebas con `npm test`. Las entregas de prueba utilizan un receptor local, sin contactar con un negocio.

## Guía de mantenimiento

| Cambio | Dónde hacerlo | Comprobación |
|---|---|---|
| Añadir un ejemplo de avería | Lista `ejemplos` de `buscador.js` | Escribe la frase en portada y comprueba los oficios que se muestran. |
| Asociar varios profesionales | Función `orientar` de `buscador.js` | Añade un caso en `pruebas/navegacion.test.mjs` y ejecuta `npm test`. |
| Modificar una respuesta | Bloque `id="preguntas"` en `index.html` | Abre y cierra la pregunta con el teclado. |
| Actualizar la presentación de un oficio | Ficha en `servicios/` y tarjeta de portada | Revisa la descripción de la página y ejecuta `npm run seo`. |
| Cambiar las fotografías | Sigue el apartado de galerías | Comprueba la portada, la miniatura, el visor y el texto alternativo. |
| Renovar un teléfono o el correo | Revisa todos los HTML, incluida la página 404, y `empresa.ejemplo.json` | Actualiza los datos de las pruebas, el manual y la configuración privada del servidor si está en uso. |

Para cambiar un teléfono en Visual Studio Code, usa Ctrl+Mayús+H y busca las dos variantes, por ejemplo `603 326 111` y `34603326111`. Revisa las coincidencias antes de sustituirlas. Conserva el prefijo `tel:+34` en los enlaces españoles y actualiza también sus etiquetas accesibles. Después regenera los metadatos con `npm run seo` y revisa los cambios con `git diff`. El primer número se destaca en la barra fija.

El buscador combina palabras clave y reglas locales. Si no encuentra una coincidencia, ofrece la llamada directa. Las galerías se abren al pulsar una foto. Las flechas permiten avanzar y retroceder, Inicio y Fin saltan a los extremos y Escape cierra la vista ampliada. En móvil también se puede deslizar.

Las señales de peligro tienen prioridad sobre los oficios. Al probar el buscador con «fuga de gas» o «sale humo del cuadro», comprueba que muestra el aviso del 112 y oculta los botones comerciales flotantes. No pulses el enlace de emergencia durante las pruebas. Comprueba después que «el fregadero no traga» recupera las dos líneas de la empresa y las tarjetas de fontanería y pocería. La detección funciona por reglas y puede no reconocer todas las expresiones.

Las fichas incluyen tres preguntas frecuentes cada una en el bloque `#dudas`. Las cinco intervenciones son ejemplos de coordinación. Antes de cambiar las respuestas, confirma el alcance de cada servicio con la empresa.

### Comprobaciones antes de publicar

1. Ejecuta `npm test`. Revisa la navegación en móvil y escritorio, los dos enlaces de teléfono, el correo y la recuperación de una dirección inexistente.
2. Usa `git status` para comprobar los archivos que se van a subir. Deja fuera las credenciales, configuraciones privadas y fotos sin autorización.
3. Antes de una entrega, crea una copia del último commit con `git archive --format=zip -o ../hd-web.zip HEAD`. Guarda la configuración privada por separado.
4. Revisa las pruebas de GitHub Actions en el pull request y, tras la publicación, comprueba los cambios en el sitio público.
5. Antes del lanzamiento comercial, confirma la inscripción registral de la sociedad y revisa con la empresa el tratamiento de datos, los proveedores, la conservación y las transferencias. El formulario del servidor queda desactivado mientras no se configure un receptor.

En GitHub Actions, el flujo «Auditoría de la web» genera informes de Lighthouse para la portada, fontanería y casos tras actualizar la rama principal. También admite ejecución manual. Revisa el resumen de cada ejecución y descarga los informes HTML o JSON durante los 14 días siguientes. Se mide una copia local en el ejecutor de GitHub, por lo que las cifras pueden diferir del alojamiento definitivo.

## Activar la recepción

1. Copia `empresa.ejemplo.json` a `empresa.local.json`. Introduce la identidad del operador, los teléfonos en formato internacional, el origen HTTPS y los datos de privacidad que correspondan a los proveedores y al CRM reales. Para cada zona verificada, añade un objeto con `nombre` y `detalle` a `zonas`. Ejemplo de estructura: `[{"nombre":"NOMBRE CONFIRMADO","detalle":"CONDICIONES REALES"}]`. Cada registro genera una página en `/zonas/`. Completa `respuesta`, `seguroRC` y `registro` únicamente con datos comprobados. Los cinco casos son ejemplos. No se han incorporado reseñas atribuidas a clientes.
2. Configura estas variables en el servicio de alojamiento. `HD_GLOBAL_ACTIVA=1` activa los datos publicados. `HD_GLOBAL_EMPRESA` apunta al JSON privado. `HD_GLOBAL_WEBHOOK` identifica un receptor HTTPS bajo control de la empresa. `HD_GLOBAL_WEBHOOK_TOKEN` es un secreto opcional para autenticar la entrega. Con teléfono o WhatsApp y sin webhook se muestran esos canales.
3. Ejecuta `node servidor.mjs` en un servicio Node con HTTPS terminado por el proveedor. Ajusta `PORT` al puerto asignado y `HOST=0.0.0.0` si la plataforma lo requiere. Asocia el dominio autorizado, sigue las instrucciones DNS del proveedor y activa el certificado. El servidor local escucha en la interfaz de bucle local por defecto. El despliegue estático en GitHub Pages ofrece contacto directo.
4. Prueba los canales con el coordinador. Envía un aviso acordado, comprueba la referencia en destino, las dos fotos y la notificación a la persona de guardia. Un aviso recibido no equivale a un desplazamiento confirmado. Revisa las condiciones comerciales, los textos y la cobertura antes de abrir la atención al público.

El proyecto incluye un Dockerfile para alojamientos con contenedores. Configura el puerto 8080, monta el JSON de empresa como secreto o archivo de configuración y termina HTTPS en el proveedor. El contenedor ejecuta el servidor con un usuario sin privilegios.

## Contrato del receptor

El servidor transmite un POST JSON con `referencia`, `inmueble`, `prioridad`, `telefono`, `zona`, `incidencia`, `fotos` y, si el visitante lo solicita, `ubicacion`. Cada foto viaja como `{tipo,nombre,base64}` (hasta dos imágenes JPG o PNG de 2 MiB cada una). El teléfono y el token del receptor no se usan como etiquetas de medición. El navegador no recibe el destino ni el secreto del webhook.

El receptor debe guardar el aviso o encolarlo de manera duradera **antes** de contestar 2xx. Debe deduplicar usando `Idempotency-Key` y aceptar reintentos de la misma referencia, incluso después de reinicios. Devuelve error si la entrega falla. H&D Global Services espera hasta 12 segundos por los encabezados de respuesta. Una respuesta incierta permite reintentar sin cambiar la referencia mientras no se edite el formulario. La caché local de recibos dura 24 horas y es por proceso. El receptor gestiona la conservación permanente, el acceso a adjuntos, el envío a correo/CRM y su política de eliminación. Evita registrar cuerpos o tokens en el proxy y en el receptor. En instalaciones detrás de un proxy compartido aplica allí los límites por cliente.

## Medición y privacidad

Con `analitica: true` y la empresa activada, el proceso escribe eventos JSON en la salida estándar con solo día y tipo del evento: `telefono`, `correo`, `whatsapp` y `aviso_recibido`. El último se registra al confirmar el webhook. Los clics miden intención de contacto; una conversación o llamada atendida se comprueba en el canal correspondiente. La web no instala cookies propias. Instagram solo se carga si el visitante abre el vídeo. La ubicación es opcional, solo se solicita mediante un botón en el formulario operativo y puede retirarse antes del envío. Revisa también los registros y las políticas propios del proveedor de alojamiento, WhatsApp y el receptor.

La integración opcional de GA4 permanece inactiva. No hay identificador de medición ni se carga la etiqueta de Google. El adaptador de `asistencia.js` requiere medición activa, `window.hdConsentimientoAnalitica === true` y una función `gtag` instalada por la integración de consentimiento. Los nombres de los eventos son `click_telefono`, `click_correo`, `click_whatsapp` y `generate_lead`. La última señal requiere confirmación del receptor. Antes de activarla revisa las políticas de privacidad y cookies y prueba también el rechazo.

## Actualizar el mapa del sitio y los enlaces compartidos

Las imágenes para compartir se guardan en `media/compartir/`. Cada PNG de 1200 × 630 píxeles tiene el mismo nombre que la página sin su extensión. Las fichas de municipios usan la portada de cobertura. Al sustituir una imagen, conserva su nombre y tamaño. Las vistas previas de terceros pueden tardar en renovarse.

La versión estática incluye un mapa de las 18 páginas, direcciones canónicas, metadatos de Open Graph y datos estructurados de la empresa y sus especialidades. Tras editar títulos, descripciones o portadas de galería, ejecuta `npm run seo` y después `npm test`. El comando usa la dirección pública actual de GitHub Pages. Conserva las mayúsculas de la ruta del repositorio.

Al migrar la versión estática a un dominio confirmado, ejecuta `npm run seo -- https://dominio-confirmado.example/` sustituyendo la URL por la definitiva, con la barra final. El servidor activo utiliza el dominio configurado y añade al mapa las zonas confirmadas.

En GitHub Pages el proyecto está en una subcarpeta. Para registrar el mapa en Search Console usa la URL completa de `sitemap.xml` indicada en `robots.txt`. Los rastreadores buscan este último archivo en la raíz del dominio. Al migrar, publícalo en esa raíz.

## Publicar fotos en una galería

1. Guarda las fotos en `media/fotos/`. Usa nombres en minúsculas, sin espacios ni acentos, con guiones y extensión jpg, jpeg, png, webp o avif.
2. En `galerias.js` busca la lista con el nombre de la página. Por ejemplo, sustituye `poceria: [],` por lo siguiente (usa fotos que existan en la carpeta):

   ```js
   poceria: [
     { archivo: "fuga-antes.webp", descripcion: "Tubería antes de la reparación" },
     { archivo: "fuga-despues.webp", descripcion: "Tubería reparada" }
   ],
   ```

3. Guarda y publica el archivo y las fotos en el mismo commit. El orden de la lista es el orden del carrusel. Cada página tiene su lista. Las páginas de municipio usan la de cobertura.
4. Para probar fotos en tu equipo antes de publicarlas, abre la web localmente con localhost, 127.0.0.1 o desde el archivo HTML. Añade `?editar=1` al final (por ejemplo `servicios/fontaneria.html?editar=1#titulo-galeria`). El selector permite previsualizar varias fotos en tu navegador. No las sube ni las conserva al recargar.

Las 37 fotos iniciales tienen una copia WebP para la vista principal y una miniatura para el selector. Los JPEG originales se conservan. Puedes añadir el campo opcional `miniatura: "foto-mini.webp"` junto a `archivo` para evitar descargar una imagen grande por cada botón. Si añades fotos a una sección vacía, actualiza también la primera figura del HTML y retira el atributo `hidden` de la sección para que la portada esté disponible sin JavaScript. Después regenera los metadatos.

## Guía breve para el equipo de atención

Al recibir una consulta, pregunta por el municipio y la incidencia. Pide la dirección exacta cuando haya que coordinar una visita. Explica que los 30 minutos son orientativos y confirma con el técnico el tiempo para ese aviso. No pidas documentos, claves de acceso ni imágenes de personas para valorar una avería.

### Conservación mínima de datos

La web estática no borra mensajes de Gmail o WhatsApp ni registros de los teléfonos. El equipo debe aplicar el criterio descrito en la política de privacidad en todos los canales. Antes de empezar, asignad a una persona la revisión de los avisos y acordad con la gestoría qué documentos deben conservarse y durante cuánto tiempo.

1. Al resolver una consulta sin encargo, retira de uso sus mensajes, fotos, anotaciones y teléfonos. Si procede un bloqueo legal, separa los datos y restringe su acceso antes de suprimir las copias de uso diario.
2. En un trabajo contratado, comparte con cada técnico solo los datos que necesita. Al cerrar el parte, revisa qué fotos y mensajes ya no son necesarios y retíralos de los canales de uso diario.
3. Revisa las copias descargadas en los móviles, los dispositivos vinculados, las papeleras, las copias de seguridad y las copias de los técnicos. Archivar una conversación no la elimina. No prometas borrar las copias ajenas a la empresa.
4. Si hay una factura, garantía o reclamación, separa la documentación que deba mantenerse, anota el motivo y su fecha de revisión. No guardes toda la conversación por defecto. Destruye los datos bloqueados cuando finalice el plazo aplicable.
5. Canaliza las solicitudes de derechos a la persona responsable. Registra la fecha y tramita la solicitud sin difundir los datos por grupos. Revisa los proveedores, transferencias y accesos con la empresa antes de la entrega.

Consulta la [guía de información de la AEPD](https://www.aepd.es/derechos-y-deberes/conoce-tus-derechos/derecho-de-informacion) y el [artículo 32 de la LOPDGDD](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673#a32).

### Cobertura y mantenimiento

La lista de cobertura procede del [directorio de la Comunidad de Madrid](https://www.comunidad.madrid/administracion-local/municipios-comunidad-madrid). Se edita en `cobertura.html`, dentro de `#municipios`. El buscador lee esta lista localmente y solo usa nombres del directorio en el enlace de WhatsApp. No incluye una dirección ni toma la ubicación del dispositivo. Si cambia el alcance del servicio, actualiza la lista, la portada, las fichas y `empresa.ejemplo.json`. Ejecuta `npm run seo` y `npm test` después de modificarlos.

### Preparar una entrega estática sin modificar el repositorio

Ejecuta `npm run preparar` para crear una copia para la URL actual o `npm run preparar -- https://dominio-confirmado.example/` con el dominio definitivo, incluyendo la barra final. La consola indica una carpeta nueva dentro de `dist/`. Cada ejecución genera otra carpeta y conserva las anteriores. Solo se empaquetan las páginas, los recursos públicos y las fotos de las galerías. No se incluyen los archivos privados, el servidor ni las pruebas.

Antes de publicarla en otro alojamiento, revisa los textos sobre proveedores y registros de conexión, la inscripción mercantil, HTTPS y la página de error. Configura el alojamiento para servir `404.html` con estado 404. Comprueba los dos teléfonos, el correo y la recepción de un WhatsApp acordado con el equipo. Publica el contenido de la carpeta generada y conserva la entrega anterior por si necesitas volver atrás. El comando de preparación no publica ni contrata servicios.

## Entrega a la empresa

Consulta [el recorrido de presentación y las comprobaciones](docs/ENTREGA.md). La copia estática excluye la vista previa local y las galerías ocultas. La portada reúne automáticamente las fotos de las fichas y activa los filtros que tienen contenido. Al estrenar una galería, actualiza el enlace de la cabecera de la ficha para que apunte a `#titulo-galeria` y regenera el SEO.

Tras cada envío a `main` que supere las pruebas, el flujo «Verificar la web» prepara un archivo descargable en GitHub Actions durante 30 días. Busca el identificador de la versión en su nombre. Para restaurar una versión en un alojamiento estático, extrae el archivo y publica el contenido de la carpeta que contiene `index.html` en la misma URL de esa entrega. El flujo conserva la copia y mantiene el método de publicación existente.
