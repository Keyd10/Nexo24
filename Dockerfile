FROM node:24-alpine
WORKDIR /app
COPY --chown=node:node sitemap.xml robots.txt *.html *.css *.js *.mjs empresa.ejemplo.json formulario.inc ./
COPY --chown=node:node servicios/ ./servicios/
COPY --chown=node:node media/ ./media/
ENV HOST=0.0.0.0 PORT=8080
EXPOSE 8080
USER node
CMD ["node", "servidor.mjs"]
