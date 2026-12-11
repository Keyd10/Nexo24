<form id="request-form" method="post" enctype="multipart/form-data">
      <fieldset id="campos" disabled><legend>Datos del aviso</legend>
        <div class="campos-dobles">
          <label>Inmueble<select name="inmueble"><option>Vivienda</option><option>Comunidad</option><option>Negocio</option></select></label>
          <label>Prioridad<select name="prioridad"><option>Urgente</option><option>Hoy</option><option>Programable</option></select></label>
          <label>Teléfono de contacto<input name="telefono" type="tel" autocomplete="tel" maxlength="24" required></label>
          <label>Municipio o barrio<input name="zona" maxlength="90" required></label>
        </div>
        <label for="incidencia">¿Qué ha ocurrido?</label>
        <textarea id="incidencia" name="incidencia" rows="3" maxlength="1500" required placeholder="Ej. Fuga de agua en el cuarto de contadores cerrado."></textarea>
        <label for="fotos">Fotos de la avería (opcional)</label>
        <input id="fotos" name="fotos" type="file" accept="image/jpeg,image/png" multiple aria-describedby="ayuda-fotos">
        <small id="ayuda-fotos">Hasta dos imágenes JPG o PNG de 2 MB cada una. Evita caras y documentos.</small>
        <div class="ubicacion"><button type="button" class="copy" id="localizar" hidden>Añadir mi ubicación</button> <button type="button" class="copy" id="quitar" hidden>Quitar ubicación</button><small id="geo-estado" role="status"></small></div>
        <p class="info-datos" data-privacidad>Los datos se utilizan para atender tu solicitud. <a href="privacidad.html">Cómo se usan los datos</a>.</p>
        <button class="button primary" id="enviar" type="submit">Enviar aviso <span aria-hidden="true">↗</span></button>
      </fieldset>
      <noscript>Activa JavaScript para usar este formulario.</noscript>
      <p id="status" role="status" tabindex="-1"></p>
    </form>
