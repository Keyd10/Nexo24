export const oficios = {
  "fontaneria": "Fontanería",
  "electricidad": "Electricidad",
  "albanileria": "Albañilería",
  "cerrajeria": "Cerrajería",
  "poceria": "Pocería",
  "carpinteria": "Carpintería",
  "puertas": "Instalación de puertas",
  "pladur": "Pladur",
  "piscinas": "Piscinas",
  "jardineria": "Jardinería",
  "limpieza": "Limpieza especializada"
};
export const escapar = valor => String(valor ?? "").replace(/[&<>"']/g, c =>
  ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
